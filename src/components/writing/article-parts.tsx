import type { ReactNode } from "react";

/** The reading column: paragraphs and headings. */
export function Reading({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-[min(680px,100%-44px)] [&>h2]:mt-19 [&>h2]:mb-6.5 [&>h2]:text-balance [&>h2]:font-serif [&>h2]:text-[clamp(32px,3.4vw,44px)] [&>h2]:leading-[1.08] [&>p]:mb-6 [&>p]:text-[19px] [&>p]:leading-[1.7] min-[901px]:[&>h2]:mt-26">
      {children}
    </div>
  );
}

/** A diagram or picture between paragraphs. `wide` lets it run past the reading column. The caption is optional. */
export function Figure({ children, caption, wide = false }: { children: ReactNode; caption?: string; wide?: boolean }) {
  return (
    <figure className={`mx-auto mt-14 mb-16 ${wide ? "w-[min(1060px,100%-44px)]" : "w-[min(680px,100%-44px)]"}`}>
      {children}
      {caption && <figcaption className={captionClass}>{caption}</figcaption>}
    </figure>
  );
}
export const captionClass = "mt-4.5 text-base leading-normal text-muted";

/** One question across the whole screen. */
export function Question({ children }: { children: ReactNode }) {
  return (
    <div className="mt-16 mb-18 bg-lime py-13 text-coal min-[901px]:py-18">
      <p className="mx-auto w-[min(1060px,100%-44px)] text-balance font-serif text-[clamp(38px,5.6vw,80px)] leading-[1.06]">{children}</p>
    </div>
  );
}

/** A short exchange of messages. "me" is the reader's side. `name` says who is speaking, for screen readers only. */
export function Messages({ messages }: { messages: { from: "me" | "them"; name: string; text: string }[] }) {
  return (
    <div>
      {messages.map(({ from, name, text }) => (
        <p
          key={text}
          data-cursor={from === "me" ? "on-dark" : undefined}
          className={`mt-3 w-fit max-w-[80%] rounded-2xl px-5 py-4 text-lg leading-[1.4] ${from === "me" ? "ml-auto rounded-br-[3px] bg-coal text-paper" : "rounded-bl-[3px] bg-line"}`}
        >
          <span className="sr-only">{name}: </span>
          {text}
        </p>
      ))}
    </div>
  );
}
