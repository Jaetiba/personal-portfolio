export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export const GREETING: ChatMessage = {
  id: "greeting",
  role: "assistant",
  content:
    "Hi, I'm Doherty, Nifemi's assistant. Ask me about Nifemi's work, process, or how to book a call.",
};

/** Page sections Doherty may scroll to, via a `[[scroll:<id>]]` marker in its reply. */
export const SCROLL_TARGETS = ["selected-works", "services-process", "about", "cta"] as const;
export type ScrollTarget = (typeof SCROLL_TARGETS)[number];

const MARKER = /\s*\[\[scroll:([a-z-]+)\]\]\s*/g;

/**
 * Splits a (possibly partial) streamed reply into visible text and the first
 * valid scroll target. Markers are always stripped, and an unfinished marker
 * at the end of a partial stream (e.g. "[[scro") is held back so it never flashes.
 */
export function parseReply(raw: string): { text: string; scrollTo?: ScrollTarget } {
  let scrollTo: ScrollTarget | undefined;
  let text = raw.replace(MARKER, (_, id: string) => {
    if (!scrollTo && (SCROLL_TARGETS as readonly string[]).includes(id)) scrollTo = id as ScrollTarget;
    return " ";
  });
  const open = text.lastIndexOf("[[");
  if (open !== -1 && !text.includes("]]", open)) text = text.slice(0, open);
  else if (text.endsWith("[")) text = text.slice(0, -1);
  return { text: text.trimEnd(), scrollTo };
}

/** An error whose message is safe to show in the chat. */
export class DohertyError extends Error {
  constructor(message = "Doherty couldn't respond just now. Please try again.") {
    super(message);
    this.name = "DohertyError";
  }
}

/**
 * Sends the conversation to /api/doherty and calls `onText` with each chunk
 * of the reply as it streams in. Throws DohertyError (user-facing message) on
 * API errors; network failures surface as regular errors.
 */
export async function streamDohertyReply(
  history: ChatMessage[],
  onText: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch("/api/doherty", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      // The canned greeting is UI-only; the model doesn't need it.
      messages: history
        .filter((m) => m.id !== GREETING.id)
        .map(({ role, content }) => ({ role, content })),
    }),
    signal,
  });

  if (!response.ok || !response.body) {
    const data = await response.json().catch(() => null);
    throw new DohertyError(data?.error);
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) onText(value);
  }
}
