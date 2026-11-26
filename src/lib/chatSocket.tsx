import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useUser } from "@/lib/auth";
import { conversationsKey, messagesKey, type ChatMessage, type Conversation, type MessagePage } from "@/lib/chat";

type ClientFrame =
  | { type: "send"; conversation_id: string; client_msg_id: string; body: string }
  | { type: "read"; conversation_id: string; message_id: number };

type ChatSocketValue = {
  send: (frame: ClientFrame) => boolean;
  status: "idle" | "connecting" | "open";
  lastError: string | null;
  clearError: () => void;
};

const ChatSocketContext = createContext<ChatSocketValue>({
  send: () => false,
  status: "idle",
  lastError: null,
  clearError: () => undefined,
});

export function ChatSocketProvider({ children }: { children: ReactNode }) {
  const { data: user } = useUser();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ChatSocketValue["status"]>("idle");
  const [lastError, setLastError] = useState<string | null>(null);
  const sendRef = useRef<(frame: ClientFrame) => boolean>(() => false);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    userIdRef.current = user ? String(user.id) : null;
  }, [user]);

  useEffect(() => {
    if (!user) {
      setStatus("idle");
      sendRef.current = () => false;
      return;
    }

    let socket: WebSocket | null = null;
    let closed = false;
    let attempt = 0;
    let timer = 0;

    const connect = () => {
      if (closed) return;
      setStatus("connecting");
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(`${protocol}//${window.location.host}/api/v1/ws`);
      socket.onopen = () => {
        attempt = 0;
        setStatus("open");
      };
      socket.onmessage = (event) => {
        const detail = applyChatFrame(queryClient, userIdRef.current, event.data);
        if (detail) setLastError(detail);
      };
      socket.onclose = (event) => {
        if (closed) return;
        if (event.code === 4401) {
          setStatus("idle");
          void queryClient.invalidateQueries({ queryKey: ["user"] });
          return;
        }
        setStatus("connecting");
        const delay = Math.min(1000 * 2 ** attempt, 4000);
        attempt += 1;
        timer = window.setTimeout(connect, delay);
      };
    };

    sendRef.current = (frame) => {
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(JSON.stringify(frame));
      return true;
    };

    connect();
    return () => {
      closed = true;
      window.clearTimeout(timer);
      sendRef.current = () => false;
      socket?.close();
    };
  }, [user, queryClient]);

  const send = useCallback((frame: ClientFrame) => sendRef.current(frame), []);
  const clearError = useCallback(() => setLastError(null), []);

  const value: ChatSocketValue = {
    send,
    status,
    lastError,
    clearError,
  };

  return <ChatSocketContext.Provider value={value}>{children}</ChatSocketContext.Provider>;
}

export function useChatSocket() {
  return useContext(ChatSocketContext);
}

function applyChatFrame(queryClient: QueryClient, userId: string | null, raw: unknown): string | null {
  const frame = parseFrame(raw);
  if (!frame || typeof frame.type !== "string") return null;

  if (frame.type === "error" && typeof frame.detail === "string") {
    return frame.detail;
  }

  if (frame.type === "message") {
    const message = asMessage(frame);
    if (message) storeMessage(queryClient, userId, message);
    return null;
  }

  if (frame.type === "ack") {
    void queryClient.invalidateQueries({ queryKey: ["messages"] });
    void queryClient.invalidateQueries({ queryKey: conversationsKey });
    return null;
  }

  if (
    frame.type === "read" &&
    frame.user_id === userId &&
    typeof frame.conversation_id === "string" &&
    typeof frame.message_id === "number"
  ) {
    const conversationId = frame.conversation_id;
    const messageId = frame.message_id;
    queryClient.setQueryData<Conversation[]>(conversationsKey, (current) =>
      current?.map((item) => {
        if (item.id !== conversationId) return item;
        const lastRead = Math.max(item.last_read_message_id ?? 0, messageId);
        const lastId = item.last_message?.id ?? 0;
        return {
          ...item,
          last_read_message_id: lastRead,
          unread_count: lastRead >= lastId ? 0 : item.unread_count,
        };
      }),
    );
  }

  return null;
}

function storeMessage(queryClient: QueryClient, userId: string | null, message: ChatMessage) {
  const cached = queryClient.getQueryData<MessagePage>(messagesKey(message.conversation_id));
  if (!cached) {
    void queryClient.invalidateQueries({ queryKey: messagesKey(message.conversation_id) });
  } else if (!cached.messages.some((item) => item.id === message.id)) {
    queryClient.setQueryData<MessagePage>(messagesKey(message.conversation_id), {
      messages: [...cached.messages, message].sort((left, right) => left.id - right.id),
    });
  }

  const conversations = queryClient.getQueryData<Conversation[]>(conversationsKey);
  if (!conversations || !conversations.some((item) => item.id === message.conversation_id)) {
    void queryClient.invalidateQueries({ queryKey: conversationsKey });
    return;
  }

  queryClient.setQueryData<Conversation[]>(conversationsKey, (current) =>
    current?.map((item) => {
      if (item.id !== message.conversation_id) return item;
      const isNew = item.last_message?.id !== message.id;
      const fromPeer = message.sender_id !== userId;
      return {
        ...item,
        last_message: message,
        unread_count: fromPeer && isNew ? item.unread_count + 1 : item.unread_count,
      };
    }),
  );
}

function parseFrame(raw: unknown): Record<string, unknown> | null {
  const text = typeof raw === "string" ? raw : null;
  if (!text) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function asMessage(frame: Record<string, unknown>): ChatMessage | null {
  if (
    typeof frame.id !== "number" ||
    typeof frame.conversation_id !== "string" ||
    typeof frame.sender_id !== "string" ||
    typeof frame.body !== "string" ||
    typeof frame.client_msg_id !== "string" ||
    typeof frame.created_at !== "string"
  ) {
    return null;
  }
  return {
    id: frame.id,
    conversation_id: frame.conversation_id,
    sender_id: frame.sender_id,
    body: frame.body,
    client_msg_id: frame.client_msg_id,
    created_at: frame.created_at,
  };
}
