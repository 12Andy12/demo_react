import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useUser } from "@/lib/auth";
import { messagesKey, useConversations, useMessages, useOpenConversation, type ChatMessage } from "@/lib/chat";
import { useChatSocket } from "@/lib/chatSocket";
import { ApiError, apiFetch, queryClient } from "@/lib/queryClient";

const PAGE_SIZE = 50;

// randomUUID есть только в безопасном контексте. С телефона сайт открыт по http://192.168.x.x,
// и вызов бросает исключение до отправки кадра.
function newClientMessageId(): string {
  if (typeof crypto.randomUUID === "function") 
      return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function ChatPage() {
  const tr = useIntlayer("chat");
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <Spinner aria-label={String(tr.loading)} />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex flex-1 items-center justify-center text-left">
        <p>{tr.signIn}</p>
      </main>
    );
  }

  return <ChatDesk userId={String(user.id)} />;
}

function ChatDesk({ userId }: { userId: string }) {
  const tr = useIntlayer("chat");
  const conversations = useConversations(true);
  const openConversation = useOpenConversation();
  const socket = useChatSocket();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [login, setLogin] = useState("");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<{ clientMsgId: string; conversationId: string; body: string }[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [threadOpen, setThreadOpen] = useState(false);

  const items = conversations.data ?? [];
  const selected = items.find((item) => item.id === activeId) ?? null;

  useEffect(() => {
    if (!activeId && items[0]) setActiveId(items[0].id);
  }, [activeId, items]);

  const history = useMessages(activeId);
  const messages = history.data?.messages ?? [];
  const visiblePending = pending.filter(
    (item) =>
      item.conversationId === activeId &&
      !messages.some((message) => message.client_msg_id === item.clientMsgId),
  );

  const openError = openConversation.error instanceof ApiError ? openConversation.error.detail : null;

  return (
    <div className="flex min-h-0 w-full flex-1 text-left">
      <aside
        className={`min-h-0 w-full shrink-0 flex-col gap-3 border-border p-3 md:flex md:w-72 md:border-r ${
          threadOpen ? "hidden" : "flex"
        }`}
      >
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const peer = login.trim();
            if (!peer) return;
            openConversation.mutate(peer, {
              onSuccess: (conversation) => {
                setActiveId(conversation.id);
                setThreadOpen(true);
                setLogin("");
              },
            });
          }}
        >
          <Input
            value={login}
            placeholder={String(tr.peerLogin)}
            aria-label={String(tr.peerLogin)}
            onChange={(event) => setLogin(event.target.value)}
          />
          <Button type="submit" disabled={openConversation.isPending}>
            {tr.open}
          </Button>
        </form>
        {openError ? <p className="text-sm text-destructive">{openError}</p> : null}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {items.length === 0 ? <p className="text-sm text-muted-foreground">{tr.emptyList}</p> : null}
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-muted ${
                    item.id === activeId ? "bg-muted" : ""
                  }`}
                  onClick={() => {
                    setActiveId(item.id);
                    setThreadOpen(true);
                  }}
                >
                  <span className="truncate">{item.peer_login}</span>
                  {item.unread_count > 0 ? (
                    <span className="ml-2 rounded-full bg-primary px-2 text-xs text-primary-foreground">
                      {item.unread_count}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <section
        data-pull-refresh="off"
        className={`min-h-0 min-w-0 flex-1 flex-col md:flex ${threadOpen ? "flex" : "hidden"}`}
      >
        {selected ? (
          <Thread
            key={selected.id}
            conversationId={selected.id}
            peerLogin={selected.peer_login}
            userId={userId}
            messages={messages}
            pending={visiblePending}
            loading={history.isLoading}
            onBack={() => setThreadOpen(false)}
            onSend={(body) => {
              const clientMsgId = newClientMessageId();
              setPending((current) => [...current, { clientMsgId, conversationId: selected.id, body }]);
              socket.clearError();
              setLocalError(null);
              const sent = socket.send({
                type: "send",
                conversation_id: selected.id,
                client_msg_id: clientMsgId,
                body,
              });
              if (!sent) {
                setPending((current) => current.filter((item) => item.clientMsgId !== clientMsgId));
                setLocalError(String(tr.notConnected));
              }
            }}
            draft={draft}
            onDraft={setDraft}
            error={localError ?? socket.lastError}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">{tr.pickConversation}</div>
        )}
      </section>
    </div>
  );
}

function Thread({
  conversationId,
  peerLogin,
  userId,
  messages,
  pending,
  loading,
  onSend,
  onBack,
  draft,
  onDraft,
  error,
}: {
  conversationId: string;
  peerLogin: string;
  userId: string;
  messages: ChatMessage[];
  pending: { clientMsgId: string; body: string }[];
  loading: boolean;
  onSend: (body: string) => void;
  onBack: () => void;
  draft: string;
  onDraft: (value: string) => void;
  error: string | null;
}) {
  const tr = useIntlayer("chat");
  const { send, status } = useChatSocket();
  const scroller = useRef<HTMLDivElement>(null);
  const [hasOlder, setHasOlder] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const lastReadSent = useRef(0);

  useEffect(() => {
    if (messages.length > 0 && messages.length < PAGE_SIZE) setHasOlder(false);
  }, [messages.length]);

  useEffect(() => {
    const last = messages.at(-1);
    if (!last || last.id <= lastReadSent.current || status !== "open") return;
    if (send({ type: "read", conversation_id: conversationId, message_id: last.id })) {
      lastReadSent.current = last.id;
    }
  }, [conversationId, messages, send, status]);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight });
  }, [messages.length, pending.length, conversationId]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const pinToBottom = () => {
      const node = scroller.current;
      if (!node) return;
      node.scrollTop = node.scrollHeight;
    };
    viewport.addEventListener("resize", pinToBottom);
    return () => viewport.removeEventListener("resize", pinToBottom);
  }, []);

  return (
    <>
      <header className="flex items-center gap-1 border-b border-border px-2 py-2 font-medium md:px-4 md:py-3">
        <Button type="button" variant="ghost" className="md:hidden" onClick={onBack}>
          {tr.back}
        </Button>
        <span className="truncate">{peerLogin}</span>
      </header>
      <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4">
        {hasOlder && messages.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            disabled={loadingOlder}
            onClick={() => {
              const oldest = messages[0];
              if (!oldest) return;
              setLoadingOlder(true);
              void loadEarlier(conversationId, oldest.id)
                .then((count) => {
                  if (count < PAGE_SIZE) setHasOlder(false);
                })
                .finally(() => setLoadingOlder(false));
            }}
          >
            {tr.earlier}
          </Button>
        ) : null}
        {loading ? <Spinner aria-label={String(tr.loading)} /> : null}
        {messages.map((message) => (
          <MessageBubble key={message.id} mine={message.sender_id === userId} body={message.body} pending={false} />
        ))}
        {pending.map((item) => (
          <MessageBubble key={item.clientMsgId} mine body={item.body} pending />
        ))}
      </div>
      <form
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          const body = draft.trim();
          if (!body) return;
          onSend(body);
          onDraft("");
        }}
      >
        <Input
          value={draft}
          placeholder={String(tr.message)}
          aria-label={String(tr.message)}
          onChange={(event) => onDraft(event.target.value)}
        />
        <Button type="submit" disabled={status !== "open"}>
          {tr.send}
        </Button>
      </form>
      {error ? <p className="px-3 pb-3 text-sm text-destructive">{error}</p> : null}
    </>
  );
}

function MessageBubble({ mine, body, pending }: { mine: boolean; body: string; pending: boolean }) {
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <p
        className={`max-w-[85%] rounded-lg px-3 py-2 wrap-break-word whitespace-pre-wrap md:max-w-[70%] ${
          mine ? "bg-primary text-primary-foreground" : "bg-muted"
        } ${pending ? "opacity-60" : ""}`}
      >
        {body}
      </p>
    </div>
  );
}

async function loadEarlier(conversationId: string, before: number) {
  const page = await apiFetch<{ messages: ChatMessage[] }>(
    `/conversations/${conversationId}/messages?before=${before}&limit=${PAGE_SIZE}`,
  );
  queryClient.setQueryData<{ messages: ChatMessage[] }>(messagesKey(conversationId), (current) => {
    const existing = current?.messages ?? [];
    const known = new Set(existing.map((item) => item.id));
    const older = page.messages.filter((item) => !known.has(item.id));
    return { messages: [...older, ...existing].sort((left, right) => left.id - right.id) };
  });
  return page.messages.length;
}
