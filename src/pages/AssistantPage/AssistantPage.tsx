import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, SquareIcon } from "lucide-react";
import { useIntlayer } from "react-intlayer";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Spinner } from "@/components/ui/spinner";
import { useUser } from "@/lib/auth";
import {
  cancelTurn,
  loadModels,
  loadThread,
  readStoredModelId,
  readStoredThreadId,
  storeModelId,
  storeThreadId,
  streamTurn,
  type AssistantModel,
  type AssistantStreamEvent,
} from "@/lib/assistant";
import { ApiError } from "@/lib/queryClient";

type Turn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  reasoning: string;
  tools: string[];
  citations: string[];
  cancelled: boolean;
};

export function AssistantPage() {
  const tr = useIntlayer("assistant");
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <Spinner />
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

  return <AssistantDesk />;
}

function AssistantDesk() {
  const tr = useIntlayer("assistant");
  const [threadId, setThreadId] = useState<string | null>(readStoredThreadId);
  const [models, setModels] = useState<AssistantModel[]>([]);
  const [modelId, setModelId] = useState<string | null>(readStoredModelId);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const turnIdRef = useRef<string | null>(null);
  const generation = useRef(0);
  const stoppedRef = useRef(false);
  const settledRef = useRef(false);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadModels()
      .then((list) => {
        if (cancelled) {
          return;
        }
        setModels(list.models);
        const stored = readStoredModelId();
        const known = new Set(list.models.map((item) => item.id));
        const chosen = stored && known.has(stored) ? stored : list.default;
        setModelId(chosen);
        storeModelId(chosen);
      })
      .catch(() => {
        if (!cancelled) {
          setModelId(readStoredModelId());
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const stored = readStoredThreadId();
    if (!stored) {
      return;
    }
    let cancelled = false;
    void loadThread(stored)
      .then((thread) => {
        if (cancelled) {
          return;
        }
        setThreadId(thread.id);
        setTurns(
          thread.messages
            .map((item) => ({
              id: `${item.role}-${item.content.slice(0, 12)}-${item.content.length}`,
              role: item.role as "user" | "assistant",
              text: item.content,
              reasoning: "",
              tools: [],
              citations: [],
              cancelled: false,
            })),
        );
      })
      .catch((reason: unknown) => {
        if (cancelled) {
          return;
        }
        if (reason instanceof ApiError && reason.status === 404) {
          storeThreadId(null);
          setThreadId(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stop = () => {
    const ticket = generation.current;
    stoppedRef.current = true;
    const id = turnIdRef.current;
    const active = abortRef.current;
    void (async () => {
      if (id) {
        try {
          const stopped = await cancelTurn(id);
          if (ticket !== generation.current) {
            return;
          }
          if (!stopped) {
            stoppedRef.current = false;
            return;
          }
        } catch {
          if (ticket !== generation.current) {
            return;
          }
        }
      }
      if (ticket !== generation.current) {
        return;
      }
      active?.abort();
    })();
  };

  const send = (text: string) => {
    const body = text.trim();
    if (!body || pending) {
      return;
    }
    const ticket = generation.current + 1;
    generation.current = ticket;
    const userId = newId();
    const assistantId = newId();
    const controller = new AbortController();
    abortRef.current = controller;
    turnIdRef.current = null;
    stoppedRef.current = false;
    settledRef.current = false;
    setDraft("");
    setError(null);
    setPending(true);
    setTurns((current) => [
      ...current,
      { id: userId, role: "user", text: body, reasoning: "", tools: [], citations: [], cancelled: false },
      { id: assistantId, role: "assistant", text: "", reasoning: "", tools: [], citations: [], cancelled: false },
    ]);
    void streamTurn(
      threadId,
      body,
      (event) => {
        if (event.event === "status" && event.status === "running" && event.turn_id) {
          turnIdRef.current = event.turn_id;
        }
        if (
          event.event === "done" ||
          event.event === "error" ||
          (event.event === "status" && event.status !== "running")
        ) {
          settledRef.current = true;
        }
        applyEvent(assistantId, event, setTurns, setThreadId);
      },
      controller.signal,
      modelId,
    )
      .catch((reason: unknown) => {
        if (ticket !== generation.current) {
          return;
        }
        if (stoppedRef.current && !settledRef.current) {
          setTurns((current) =>
            current.map((item) => (item.id === assistantId ? { ...item, cancelled: true } : item)),
          );
          return;
        }
        if (isAbort(reason)) {
          return;
        }
        const detail = reason instanceof ApiError ? reason.detail : String(tr.unavailable);
        setError(detail);
        setTurns((current) =>
          current.filter((item) => item.id !== assistantId || item.text || item.reasoning || item.tools.length > 0),
        );
      })
      .finally(() => {
        if (ticket !== generation.current) {
          return;
        }
        setPending(false);
        abortRef.current = null;
        turnIdRef.current = null;
      });
  };

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col text-left">
      <header className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="font-medium">{tr.title}</span>
        <div className="flex items-center gap-2">
          {models.length > 0 && modelId ? (
            <Select
              value={modelId}
              onValueChange={(value) => {
                if (typeof value !== "string" || !models.some((item) => item.id === value)) {
                  return;
                }
                setModelId(value);
                storeModelId(value);
              }}
            >
              <SelectTrigger aria-label={String(tr.model)} className="max-w-48 bg-muted">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {models.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              storeThreadId(null);
              setThreadId(null);
              setTurns([]);
              setError(null);
            }}
          >
            {tr.newChat}
          </Button>
        </div>
      </header>
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="mx-auto w-full max-w-3xl px-4 py-4">
              {turns.length === 0 ? <p className="text-sm text-muted-foreground">{tr.empty}</p> : null}
              {turns.map((turn) => (
                <MessageScrollerItem key={turn.id} messageId={turn.id} scrollAnchor={turn.role === "user"}>
                  <Message align={turn.role === "user" ? "end" : "start"}>
                    <MessageContent>
                      {turn.citations.map((citation, index) => (
                        <p key={`${turn.id}-citation-${index}`} className="text-xs text-muted-foreground">
                          {tr.citation}: {citation}
                        </p>
                      ))}
                      {turn.role === "assistant" ? (
                        <div className="mb-1 max-w-[80%] text-xs leading-relaxed text-muted-foreground">
                          <p>{tr.reasoning}</p>
                          {turn.reasoning ? <p className="whitespace-pre-wrap pt-1">{turn.reasoning}</p> : null}
                        </div>
                      ) : null}
                      {turn.text ? (
                        <Bubble align={turn.role === "user" ? "end" : "start"} variant={turn.role === "user" ? "default" : "muted"}>
                          <BubbleContent>{turn.text}</BubbleContent>
                        </Bubble>
                      ) : pending && turn.role === "assistant" && !turn.cancelled && !turn.reasoning ? (
                        <Spinner />
                      ) : null}
                      {turn.cancelled ? <p className="text-xs text-muted-foreground">{tr.stopped}</p> : null}
                      {turn.tools.map((name, index) => (
                        <p key={`${turn.id}-tool-${index}`} className="text-xs text-muted-foreground">
                          {tr.tool}: {name}
                        </p>
                      ))}
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <form
        className="mx-auto w-full max-w-3xl p-3"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <InputGroup>
          <InputGroupTextarea
            value={draft}
            placeholder={String(tr.placeholder)}
            aria-label={String(tr.placeholder)}
            rows={2}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send(draft);
              }
            }}
          />
          <InputGroupAddon align="block-end">
            {pending ? (
              <InputGroupButton
                type="button"
                size="icon-sm"
                variant="default"
                className="ml-auto rounded-full"
                onClick={stop}
                aria-label={String(tr.stop)}
              >
                <SquareIcon />
              </InputGroupButton>
            ) : (
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                className="ml-auto rounded-full"
                disabled={!draft.trim()}
                aria-label={String(tr.send)}
              >
                <ArrowUpIcon />
              </InputGroupButton>
            )}
          </InputGroupAddon>
        </InputGroup>
        {error ? <p className="pt-2 text-sm text-destructive">{error}</p> : null}
      </form>
    </div>
  );
}

function applyEvent(
  assistantId: string,
  event: AssistantStreamEvent,
  setTurns: (value: (current: Turn[]) => Turn[]) => void,
  setThreadId: (threadId: string) => void,
) {
  if (event.event === "done") {
    storeThreadId(event.thread_id);
    setThreadId(event.thread_id);
    return;
  }
  setTurns((current) =>
    current.map((item) => {
      if (item.id !== assistantId) {
        return item;
      }
      if (event.event === "delta") {
        return { ...item, text: item.text + event.text };
      }
      if (event.event === "reasoning") {
        return { ...item, reasoning: item.reasoning + event.text };
      }
      if (event.event === "tool") {
        return { ...item, tools: [...item.tools, event.name] };
      }
      if (event.event === "citation") {
        return { ...item, citations: [...item.citations, event.text] };
      }
      if (event.event === "error") {
        return { ...item, text: item.text || event.detail };
      }
      if (event.event === "status" && event.status === "cancelled") {
        return { ...item, cancelled: true };
      }
      return item;
    }),
  );
}

function isAbort(reason: unknown): boolean {
  return reason instanceof DOMException && reason.name === "AbortError";
}

function newId(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
