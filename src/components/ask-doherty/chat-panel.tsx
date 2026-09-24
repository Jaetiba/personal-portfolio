"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, CornerDownRight, Info, RotateCcw, X } from "lucide-react";
import {
  DohertyError,
  parseReply,
  streamDohertyReply,
  type ChatMessage,
  type ScrollTarget,
} from "@/lib/ask-doherty";
import { suggestionsFor } from "@/content/doherty-suggestions";

export const PANEL_ID = "ask-doherty-panel";

type Props = { open: boolean; onClose: () => void };

/** Scrolls the main page (not the chat) to a section; the panel stays open. */
function scrollToSection(id: ScrollTarget) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

const SENTENCE_BREAK = /(?<=[.!?])\s+(?=["“‘(]?[A-Z])/;

/**
 * Plain-text paragraphs: strips markdown syntax models add despite the prompt,
 * and splits any paragraph longer than three sentences into pairs so answers
 * read as short paragraphs even when the model returns one block.
 */
function toParagraphs(text: string) {
  return text
    .replace(/\*\*|__|`/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .split(/\n\s*\n/)
    .flatMap((p) => {
      const sentences = p.trim().split(SENTENCE_BREAK);
      if (sentences.length <= 3) return [p.trim()];
      const pairs: string[] = [];
      for (let i = 0; i < sentences.length; i += 2) pairs.push(sentences.slice(i, i + 2).join(" "));
      return pairs;
    })
    .filter(Boolean);
}

function Chip({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="group flex w-full cursor-pointer items-start gap-2.5 py-1.5 text-left text-sm leading-relaxed text-muted transition-colors duration-150 hover:text-ink"
      >
        <CornerDownRight
          aria-hidden
          className="mt-[0.2rem] size-3.5 shrink-0 text-muted/70 transition-colors duration-150 group-hover:text-burgundy"
          strokeWidth={1.5}
        />
        {children}
      </button>
    </li>
  );
}

export function ChatPanel({ open, onClose }: Props) {
  const pathname = usePathname();
  const suggestions = suggestionsFor(pathname);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  // id of the assistant message currently streaming in, if any
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const pending = streamingId !== null;
  // Show the typing dots until the first chunk of the reply arrives.
  const waiting = pending && !messages.find((m) => m.id === streamingId)?.content;
  const last = messages.at(-1);
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.content.toLowerCase()));
  const followUps = [...suggestions.followUps, ...suggestions.starters]
    .filter((q, i, all) => !asked.has(q.toLowerCase()) && all.indexOf(q) === i)
    .slice(0, 3);
  const showFollowUps = !pending && last?.role === "assistant" && last.id !== failedId && followUps.length > 0;

  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Keep the newest content in view as the conversation grows.
  useEffect(() => {
    const list = listRef.current;
    if (!list || messages.length === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ top: list.scrollHeight, behavior: reduced || pending ? "auto" : "smooth" });
  }, [messages, pending]);

  async function ask(question: string) {
    const content = question.trim();
    if (!content || pending) return;

    const history: ChatMessage[] = [...messages, { id: `m${nextId.current++}`, role: "user", content }];
    const replyId = `m${nextId.current++}`;
    const setReply = (text: string) =>
      setMessages((prev) => prev.map((m) => (m.id === replyId ? { ...m, content: text } : m)));

    setMessages([...history, { id: replyId, role: "assistant", content: "" }]);
    setInput("");
    setStreamingId(replyId);

    const controller = new AbortController();
    abortRef.current = controller;
    let received = "";
    let scrolled = false;
    try {
      // Doherty integration: streams from /api/doherty (Groq). See src/app/api/doherty.
      await streamDohertyReply(
        history,
        (chunk) => {
          received += chunk;
          // Re-parse the whole reply so scroll markers never reach the panel,
          // even when split across chunks.
          const { text, scrollTo } = parseReply(received);
          setReply(text);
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
      const partial = parseReply(received).text;
      setReply(partial ? `${partial}\n\n(${note})` : note);
      setFailedId(replyId);
    } finally {
      if (!controller.signal.aborted) setStreamingId(null);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    ask(input);
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    setStreamingId(null);
    setFailedId(null);
    setInput("");
    inputRef.current?.focus();
  }

  const iconButton =
    "flex size-8 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-burgundy hover:text-[#FAFAFA] disabled:pointer-events-none disabled:opacity-40";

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
      <header className="shrink-0 border-b border-line">
        <div className="flex h-14 items-center justify-between pl-5 pr-3">
          <div className="flex items-center gap-1">
            <h2 id="ask-doherty-title" className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              Doherty
            </h2>
            <button
              type="button"
              onClick={() => setInfoOpen((v) => !v)}
              aria-expanded={infoOpen}
              aria-controls="doherty-info"
              aria-label="About Doherty"
              className={iconButton}
            >
              <Info aria-hidden className="size-3.5" strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={reset}
              disabled={messages.length === 0}
              aria-label="Start a new conversation"
              className={iconButton}
            >
              <RotateCcw aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
            <button type="button" onClick={onClose} aria-label="Close Doherty" className={iconButton}>
              <X aria-hidden className="size-[1.125rem]" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        {infoOpen && (
          <p id="doherty-info" className="px-5 pb-4 text-xs leading-relaxed text-muted">
            Doherty is an AI assistant that answers questions about Nifemi&rsquo;s work using what&rsquo;s on
            this site. It can make mistakes.
          </p>
        )}
      </header>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-busy={pending}
        className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-6"
      >
        {messages.length === 0 ? (
          // Empty state: greeting sits ~60% of the way down the panel (5:1 spacers,
          // since the suggestion list below it takes up room).
          <div className="flex flex-1 flex-col">
            <div className="flex-[5]" />
            <p className="font-serif text-[1.75rem] font-light text-burgundy">Hey, ask away.</p>
            <ul aria-label="Suggested questions" className="mt-5 space-y-1">
              {suggestions.starters.map((q) => (
                <Chip key={q} onClick={() => ask(q)}>
                  {q}
                </Chip>
              ))}
            </ul>
            <div className="flex-1" />
          </div>
        ) : (
          <div className="flex flex-col gap-6 py-6">
            {messages.map((m) =>
              m.role === "user" ? (
                <p
                  key={m.id}
                  className="ml-auto w-fit max-w-[85%] rounded-lg border border-line px-4 py-2.5 text-sm leading-relaxed text-ink"
                >
                  <span className="sr-only">You: </span>
                  {m.content}
                </p>
              ) : m.content ? (
                <div key={m.id} className="space-y-3 text-[0.9375rem] leading-relaxed whitespace-pre-line text-ink">
                  {toParagraphs(m.content).map((p, i) => (
                    <p key={i}>
                      {i === 0 && <span className="sr-only">Doherty: </span>}
                      {p}
                    </p>
                  ))}
                </div>
              ) : null,
            )}

            {waiting && (
              <div className="flex items-center gap-1 py-1">
                <span className="sr-only">Doherty is typing</span>
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    aria-hidden
                    className="size-1.5 animate-pulse rounded-full bg-muted/60"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            )}

            {showFollowUps && (
              <div className="border-t border-line pt-4">
                <ul aria-label="Follow-up questions" className="space-y-1">
                  {followUps.map((q) => (
                    <Chip key={q} onClick={() => ask(q)}>
                      {q}
                    </Chip>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <label htmlFor="ask-doherty-input" className="sr-only">
          Message Doherty
        </label>
        <div className="relative rounded-xl border border-line bg-paper transition-colors duration-150 focus-within:border-burgundy/40">
          <input
            ref={inputRef}
            id="ask-doherty-input"
            type="text"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={suggestions.placeholder}
            className="w-full bg-transparent py-3.5 pr-12 pl-4 text-sm text-ink caret-burgundy placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || pending}
            aria-label="Send message"
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg bg-burgundy text-cream transition-colors duration-150 hover:bg-burgundy-deep disabled:bg-transparent disabled:text-muted"
          >
            <ArrowUp aria-hidden className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </form>
    </aside>
  );
}
