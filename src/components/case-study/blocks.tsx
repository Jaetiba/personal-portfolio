import type { ReactNode } from "react";
import { RevealSection } from "../reveal-section";
import { Eyebrow } from "../ui";

/**
 * A case-study section. Uses the homepage's reveal: the title animates in word by word
 * when the section scrolls into view. Eyebrows, images and cards stay static,
 * as on the homepage.
 *
 * Sections stack with no gaps between them (spacing is padding inside each),
 * which the sidebar's scroll-spy relies on. scroll-margin puts the section's
 * first line near the top of the screen.
 */
export function CaseSection({
  id,
  eyebrow,
  title,
  divider = false,
  spyFor,
  children,
}: {
  id: string;
  eyebrow?: string;
  title?: ReactNode;
  divider?: boolean;
  /** Sidebar section this one counts as for the scroll-spy when it has no link of its own. */
  spyFor?: string;
  children?: ReactNode;
}) {
  return (
    <RevealSection id={id} data-spy-for={spyFor} tabIndex={-1} className={`scroll-mt-10 pt-14 pb-8 focus:outline-none clean:border-0 clean:pt-12 clean:pb-8 clean:md:pt-[4.5rem] clean:md:pb-12 ${divider ? "border-t border-line" : ""}`}>
      {eyebrow && <CaseEyebrow>{eyebrow}</CaseEyebrow>}
      {title && <CaseTitle className={eyebrow ? "mt-5 clean:mt-0" : ""}>{title}</CaseTitle>}
      {children}
    </RevealSection>
  );
}

export function CaseEyebrow({ children }: { children: ReactNode }) {
  return <Eyebrow className="font-medium text-muted clean:hidden">{children}</Eyebrow>;
}

export function CaseTitle({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <h2
      data-reveal
      className={`font-serif text-[1.75rem] font-light leading-[1.4] tracking-[-0.01em] text-coal md:text-[2rem] ${className}`}
    >
      {children}
    </h2>
  );
}

/** A titled list block (outcome lists): no fill, a display title and hairline rows, like the Impact section. */
export function CaseCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-serif text-[1.5rem] leading-[1.25] font-light text-coal in-data-[cursor=on-dark]:text-stone">{title}</h3>
      <div className="mt-5 text-[0.9375rem] leading-relaxed text-ink in-data-[cursor=on-dark]:text-stone">{children}</div>
    </div>
  );
}

/** True in `next dev`, false in production builds. Drafts only ever render in dev. */
/** Temporary: which pages have the visual clean-up while it is being approved. */
export const isClean = (slug: string) => slug === "carbon-teardown";

export const SHOW_DRAFTS = process.env.NODE_ENV !== "production";

/** A reminder to add real details. Dev only: renders nothing in production builds. */
export function DraftNote({ prompts }: { prompts: string[] }) {
  if (!SHOW_DRAFTS) return null;
  return (
    <div className="mt-6 border border-dashed border-coal/50 bg-paper p-5 text-sm text-ink">
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-coal">
        Draft note. Visible in dev only, hidden in production.
      </p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5">
        {prompts.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ul>
    </div>
  );
}

/** A whole section that still needs real content. Dev only: renders nothing in production builds. */
export function DraftSection({
  id,
  eyebrow,
  title,
  prompts,
}: {
  id: string;
  eyebrow: string;
  title: string;
  prompts: string[];
}) {
  if (!SHOW_DRAFTS) return null;
  return (
    <CaseSection id={id} eyebrow={eyebrow} title={title}>
      <DraftNote prompts={prompts} />
    </CaseSection>
  );
}
