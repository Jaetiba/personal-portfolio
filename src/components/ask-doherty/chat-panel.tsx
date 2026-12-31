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
import { DohertyFace } from "@/components/crew/doherty-face";
import { suggestionsFor } from "@/content/doherty-suggestions";

export const PANEL_ID = "ask-doherty-panel";

/** Text sent in from outside the panel (the selection pill). `id` changes on every request. */
export type Prefill = { id: number; text: string; selectedText?: string };

type Props = { open: boolean; modal: boolean; onClose: () => void; prefill?: Prefill | null };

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
        className="group flex min-h-11 w-full cursor-pointer items-start gap-2.5 py-2.5 text-left text-sm leading-relaxed text-muted transition-colors duration-150 hover:text-ink"
      >
        <CornerDownRight
          aria-hidden
          className="mt-[0.2rem] size-3.5 shrink-0 text-muted/70 transition-colors duration-150 group-hover:text-coal"
          strokeWidth={1.5}
        />
        {children}
      </button>
    </li>
  );
}

export function ChatPanel({ open, modal, onClose, prefill }: Props) {
  const pathname = usePathname();
  const suggestions = suggestionsFor(pathname);
  // On a /work/[slug] case study page, every message carries this so Doherty
  // scopes its answer to the project the visitor is actually looking at.
  const projectSlug = pathname.startsWith("/work/") ? pathname.slice("/work/".length).split("/")[0] : undefined;
  // Highlighted or pasted text waiting to go with the next question that contains `marker`.
  const attach = useRef<{ text: string; marker: string; via: "selection" | "paste" } | null>(null);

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

  // A prefilled prompt is sent at once, unless there is already an unsent message or a reply
  // streaming; then it is appended to the input instead, never sent.
  function receive(text: string, selectedText?: string) {
    if (input.trim() || pending) {
      if (selectedText) attach.current = { text: selectedText, marker: text.slice(0, 40), via: "selection" };
      setInput((prev) => (prev.trim() ? `${prev.trimEnd()} ${text}` : text));
    } else void ask(text, selectedText ? { text: selectedText, via: "selection" } : undefined);
  }
  useEffect(() => {
    // Reacting to an outside request (the selection pill), so the effect is the right place for it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (prefill) receive(prefill.text, prefill.selectedText);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill?.id]);

  // Escape closes the panel from anywhere on the page, not just from inside it.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Keep the newest content in view as the conversation grows.
  useEffect(() => {
    const list = listRef.current;
    if (!list || messages.length === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ top: list.scrollHeight, behavior: reduced || pending ? "auto" : "smooth" });
  }, [messages, pending]);

  async function ask(question: string, selection?: { text: string; via: "selection" | "paste" }) {
    const content = question.trim();
    if (!content || pending) return;

    // The visible bubble stays short; the full text rides along in the request only.
    let selected = selection;
    const held = attach.current;
    if (!selected && held && content.includes(held.marker)) selected = { text: held.text, via: held.via };
    attach.current = null;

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
        { page: pathname, slug: projectSlug, ...(selected ? { selectedText: selected.text, via: selected.via } : {}) },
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
    "flex size-11 items-center justify-center rounded-md text-muted sm:size-8 transition-colors duration-150 hover:bg-lime hover:text-coal disabled:pointer-events-none disabled:opacity-40";

  // What a screen reader announces: a note while the reply streams in (announcing
  // every chunk would be unreadable), then the finished reply once.
  const announcement = pending
    ? "Doherty is replying."
    : last?.role === "assistant"
      ? toParagraphs(last.content).join(" ")
      : "";

  return (
    <div
      id={PANEL_ID}
      role="dialog"
      aria-modal={modal}
      aria-labelledby="ask-doherty-title"
      inert={!open}
      // Visibility flips immediately on open (so the input can take focus) but
      // is transitioned on close so the panel stays visible while sliding out.
      className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-line bg-stone duration-300 ease-out motion-reduce:transition-none sm:w-[400px] ${
        open
          ? "visible translate-x-0 transition-[translate]"
          : "invisible translate-x-full transition-[translate,visibility]"
      }`}
    >
      <div className="shrink-0 border-b border-line">
        <div className="flex h-14 items-center justify-between pl-5 pr-3">
          <div className="flex items-center gap-1">
            <DohertyFace className="mr-2 h-8" />
            <h2 id="ask-doherty-title" className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              Doherty
            </h2>
            <span className="ml-1.5 rounded-[3px] bg-coal px-1.5 py-0.5 font-mono text-[0.625rem] font-medium leading-none text-stone">
              AI
            </span>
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
        <p className="-mt-1 px-5 pb-3 text-xs text-muted">Answers from my published work.</p>
        {infoOpen && (
          <p id="doherty-info" className="px-5 pb-4 text-xs leading-relaxed text-muted">
            Doherty is an AI assistant that answers questions about Nifemi&rsquo;s work using what&rsquo;s on
            this site. It can make mistakes.
          </p>
        )}
      </div>

      <div
        ref={listRef}
        role="log"
        aria-live="off"
        className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-6"
      >
        {messages.length === 0 ? (
          // Empty state: greeting sits ~60% of the way down the panel (5:1 spacers,
          // since the suggestion list below it takes up room).
          <div className="flex flex-1 flex-col">
            <div className="flex-[5]" />
            <p className="font-serif text-[1.75rem] font-light text-coal">Hey, ask away.</p>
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
              <div aria-hidden className="flex items-center gap-1 py-1">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-1.5 motion-safe:animate-pulse rounded-full bg-muted/60"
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
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>
        <label htmlFor="ask-doherty-input" className="sr-only">
          Message Doherty
        </label>
        <div className="relative rounded-xl border border-muted bg-paper transition-colors duration-150 focus-within:border-coal focus-within:ring-1 focus-within:ring-coal">
          <input
            ref={inputRef}
            id="ask-doherty-input"
            type="text"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPaste={(e) => {
              // Pasted text of 20+ characters rides along; the server attaches it only if it matches a case study.
              const pasted = e.clipboardData.getData("text").trim();
              if (pasted.length >= 20) attach.current = { text: pasted.slice(0, 1200), marker: pasted.slice(0, 20), via: "paste" };
            }}
            placeholder={suggestions.placeholder}
            className="w-full bg-transparent py-4 pr-14 pl-4 sm:py-3.5 sm:pr-12 text-sm text-ink caret-coal placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || pending}
            aria-label="Send message"
            className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 sm:size-8 items-center justify-center rounded-lg bg-coal text-stone transition-colors duration-150 hover:bg-lime hover:text-coal disabled:bg-transparent disabled:text-muted"
          >
            <ArrowUp aria-hidden className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </form>
    </div>
  );
}
