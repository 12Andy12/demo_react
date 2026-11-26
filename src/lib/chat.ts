import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/queryClient";

export type ChatMessage = {
  id: number;
  conversation_id: string;
  sender_id: string;
  body: string;
  client_msg_id: string;
  created_at: string;
};

export type Conversation = {
  id: string;
  peer_id: string;
  peer_login: string;
  last_message: ChatMessage | null;
  unread_count: number;
  last_read_message_id: number | null;
};

export type MessagePage = {
  messages: ChatMessage[];
};

export const conversationsKey = ["conversations"] as const;

export function messagesKey(conversationId: string) {
  return ["messages", conversationId] as const;
}

export function useConversations(enabled: boolean) {
  return useQuery({
    queryKey: conversationsKey,
    queryFn: () => apiFetch<Conversation[]>("/conversations"),
    enabled,
  });
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: conversationId ? messagesKey(conversationId) : ["messages", "none"],
    queryFn: () => apiFetch<MessagePage>(`/conversations/${conversationId}/messages`),
    enabled: Boolean(conversationId),
  });
}

export function useOpenConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (login: string) =>
      apiFetch<Conversation>("/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: conversationsKey });
    },
  });
}
