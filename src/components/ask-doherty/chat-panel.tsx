"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, X } from "lucide-react";
import {
  DohertyError,
  GREETING,
  parseReply,
  streamDohertyReply,
  type ChatMessage,
  type ScrollTarget,
} from "@/lib/ask-doherty";
import { Mustache } from "../icons/mustache";

export const PANEL_ID = "ask-doherty-panel";

type Props = { open: boolean; onClose: () => void };

/** Scrolls the main page (not the chat) to a section; the panel stays open. */
function scrollToSection(id: ScrollTarget) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

/** Renders **bold** (models add it despite the prompt); everything else stays plain text. */
function renderContent(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

export function ChatPanel({ open, onClose }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  // id of the assistant message currently streaming in, if any
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const pending = streamingId !== null;
  // Show the typing dots until the first chunk of the reply arrives.
  const waiting = pending && !messages.find((m) => m.id === streamingId)?.content;

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Keep the newest message (or typing indicator) in view.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Instant while streaming so it keeps up with each chunk.
    list.scrollTo({ top: list.scrollHeight, behavior: reduced || pending ? "auto" : "smooth" });
  }, [messages, pending]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const content = input.trim();
    if (!content || pending) return;

    const history: ChatMessage[] = [
      ...messages,
      { id: `m${nextId.current++}`, role: "user", content },
    ];
    const replyId = `m${nextId.current++}`;
    const setReply = (update: (text: string) => string) =>
      setMessages((prev) => prev.map((m) => (m.id === replyId ? { ...m, content: update(m.content) } : m)));

    setMessages([...history, { id: replyId, role: "assistant", content: "" }]);
    setInput("");
    setStreamingId(replyId);

    const controller = new AbortController();
    abortRef.current = controller;
    let received = "";
    let scrolled = false;
    try {
      await streamDohertyReply(
        history,
        (chunk) => {
          received += chunk;
          // Re-parse the whole reply so scroll markers never reach the bubble,
          // even when split across chunks.
          const { text, scrollTo } = parseReply(received);
          setReply(() => text);
          if (scrollTo && !scrolled) {
            scrolled = true;
            scrollToSection(scrollTo);
          }
        },
        controller.signal,
      );
      if (!parseReply(received).text) throw new DohertyError();
    } catch (error) {
      if (controller.signal.aborted) return;
      const note = error instanceof DohertyError ? error.message : new DohertyError().message;
      setReply((text) => (text ? `${text}\n\n(${note})` : note));
    } finally {
      if (!controller.signal.aborted) setStreamingId(null);
    }
  }

  return (
    <aside
      id={PANEL_ID}
      role="dialog"
      aria-modal="false"
      aria-labelledby="ask-doherty-title"
      inert={!open}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      // Visibility flips immediately on open (so the input can take focus) but
      // is transitioned on close so the panel stays visible while sliding out.
      className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-line bg-cream duration-300 ease-out motion-reduce:transition-none sm:w-[400px] ${
        open
          ? "visible translate-x-0 transition-[translate]"
          : "invisible translate-x-full transition-[translate,visibility]"
      }`}
    >
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-5 pr-3">
        <h2 id="ask-doherty-title" className="flex items-center gap-2.5 font-serif text-xl text-burgundy">
          <Mustache aria-hidden className="size-6" strokeWidth={1.5} />
          Ask Doherty
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Ask Doherty"
          className="flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink"
        >
          <X aria-hidden className="size-5" strokeWidth={1.5} />
        </button>
      </header>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-busy={pending}
        className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-6"
      >
        {messages.filter((m) => m.content).map((m) => (
          <p
            key={m.id}
            className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              m.role === "user"
                ? "ml-auto rounded-br-sm bg-burgundy text-cream"
                : "rounded-bl-sm border border-line bg-paper text-ink"
            }`}
          >
            <span className="sr-only">{m.role === "user" ? "You: " : "Doherty: "}</span>
            {renderContent(m.content)}
          </p>
        ))}
        {waiting && (
          <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-3.5">
            <span className="sr-only">Doherty is typing</span>
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                aria-hidden
                className="size-1.5 animate-pulse rounded-full bg-muted"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-line px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <label htmlFor="ask-doherty-input" className="sr-only">
          Message Doherty
        </label>
        <input
          ref={inputRef}
          id="ask-doherty-input"
          type="text"
          autoComplete="off"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Nifemi's work…"
          className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-burgundy focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || pending}
          aria-label="Send message"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-burgundy text-cream transition-colors hover:bg-burgundy-deep disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUp aria-hidden className="size-4" strokeWidth={1.75} />
        </button>
      </form>
    </aside>
  );
}
