import { ApiError } from "@/lib/queryClient";

const BASE_URL = "/api/v1";
const THREAD_KEY = "assistant-thread-id";
const MODEL_KEY = "assistant-model-id";

export type AssistantModel = {
  id: string;
  label: string;
};

export type AssistantModelList = {
  default: string;
  models: AssistantModel[];
};

export type AssistantMessage = {
  role: string;
  content: string;
};

export type AssistantThread = {
  id: string;
  messages: AssistantMessage[];
};

export type AssistantStreamEvent =
  | { event: "delta"; text: string }
  | { event: "reasoning"; text: string }
  | { event: "citation"; document_id: string; text: string }
  | { event: "tool"; name: string }
  | { event: "done"; thread_id: string }
  | { event: "error"; detail: string }
  | { event: "status"; status: "running" | "done" | "error" | "cancelled"; turn_id?: string };

export function readStoredThreadId(): string | null {
  return sessionStorage.getItem(THREAD_KEY);
}

export function storeThreadId(threadId: string | null): void {
  if (threadId) {
    sessionStorage.setItem(THREAD_KEY, threadId);
    return;
  }
  sessionStorage.removeItem(THREAD_KEY);
}

export function readStoredModelId(): string | null {
  return sessionStorage.getItem(MODEL_KEY);
}

export function storeModelId(modelId: string | null): void {
  if (modelId) {
    sessionStorage.setItem(MODEL_KEY, modelId);
    return;
  }
  sessionStorage.removeItem(MODEL_KEY);
}

export async function loadModels(): Promise<AssistantModelList> {
  const response = await fetch(`${BASE_URL}/assistant/models`, { credentials: "include" });
  if (!response.ok) {
    const detail = await readDetail(response);
    throw new ApiError(response.status, detail);
  }
  return response.json() as Promise<AssistantModelList>;
}

export async function loadThread(threadId: string): Promise<AssistantThread> {
  const response = await fetch(`${BASE_URL}/assistant/threads/${threadId}`, { credentials: "include" });
  if (!response.ok) {
    const detail = await readDetail(response);
    throw new ApiError(response.status, detail);
  }
  return response.json() as Promise<AssistantThread>;
}

export async function cancelTurn(turnId: string): Promise<boolean> {
  const response = await fetch(`${BASE_URL}/assistant/turns/${turnId}/cancel`, {
    method: "POST",
    credentials: "include",
  });
  if (response.status === 404) {
    return false;
  }
  if (!response.ok) {
    throw new ApiError(response.status, await readDetail(response));
  }
  return true;
}

export async function streamTurn(
  threadId: string | null,
  text: string,
  onEvent: (event: AssistantStreamEvent) => void,
  signal?: AbortSignal,
  model?: string | null,
): Promise<void> {
  const payload: { thread_id: string | null; text: string; model?: string } = { thread_id: threadId, text };
  if (model) {
    payload.model = model;
  }
  const response = await fetch(`${BASE_URL}/assistant/turns`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) {
    throw new ApiError(response.status, await readDetail(response));
  }
  if (!response.body) {
    throw new ApiError(502, "пустой ответ");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) {
      break;
    }
    buffer += decoder.decode(chunk.value, { stream: true });
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    const events = frames.flatMap((frame) => {
      const event = parseFrame(frame);
      return event ? [event] : [];
    });
    const burst = events.filter((event) => event.event === "reasoning").length > 1;
    for (const event of events) {
      onEvent(event);
      if (burst && event.event === "reasoning") {
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => resolve());
        });
      }
    }
  }
}

function parseFrame(frame: string): AssistantStreamEvent | null {
  let name = "message";
  const data: string[] = [];
  for (const line of frame.split("\n")) {
    if (line.startsWith("event:")) {
      name = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      data.push(line.slice(5).trim());
    }
  }
  if (data.length === 0) {
    return null;
  }
  let payload: unknown;
  try {
    payload = JSON.parse(data.join("\n"));
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") {
    return null;
  }
  const record = payload as Record<string, unknown>;
  if (name === "delta" && typeof record.text === "string") {
    return { event: "delta", text: record.text };
  }
  if (name === "reasoning" && typeof record.text === "string") {
    return { event: "reasoning", text: record.text };
  }
  if (name === "citation" && typeof record.text === "string") {
    return {
      event: "citation",
      document_id: typeof record.document_id === "string" ? record.document_id : "",
      text: record.text,
    };
  }
  if (name === "tool" && typeof record.name === "string") {
    return { event: "tool", name: record.name };
  }
  if (name === "done" && typeof record.thread_id === "string") {
    return { event: "done", thread_id: record.thread_id };
  }
  if (name === "error" && typeof record.detail === "string") {
    return { event: "error", detail: record.detail };
  }
  if (
    name === "status" &&
    (record.status === "running" ||
      record.status === "done" ||
      record.status === "error" ||
      record.status === "cancelled")
  ) {
    return {
      event: "status",
      status: record.status,
      turn_id: typeof record.turn_id === "string" ? record.turn_id : undefined,
    };
  }
  return null;
}

async function readDetail(response: Response): Promise<string> {
  const data: unknown = await response.json().catch(() => null);
  if (data && typeof data === "object" && "detail" in data && typeof data.detail === "string" && data.detail) {
    return data.detail;
  }
  return "Ошибка запроса";
}
