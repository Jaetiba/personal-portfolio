import type { ReactNode } from "react";
import { RevealSection } from "../reveal-section";
import { Eyebrow } from "../ui";

/**
 * A case-study section. Uses the homepage's reveal: the title (and any child
 * marked `data-reveal`, e.g. the section's subline) animates in word by word
 * when the section scrolls into view. Eyebrows, images and cards stay static,
 * as on the homepage.
 *
 * Sections stack with no gaps between them (spacing is padding inside each),
 * which the sidebar's scroll-spy relies on. scroll-margin puts the section's
 * first line ~32px below the 64px sticky header.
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
    <RevealSection id={id} data-spy-for={spyFor} tabIndex={-1} className={`scroll-mt-10 pt-14 pb-8 focus:outline-none ${divider ? "border-t border-line" : ""}`}>
      {eyebrow && <CaseEyebrow>{eyebrow}</CaseEyebrow>}
      {title && <CaseTitle className={eyebrow ? "mt-5" : ""}>{title}</CaseTitle>}
      {children}
    </RevealSection>
  );
}

export function CaseEyebrow({ children }: { children: ReactNode }) {
  return <Eyebrow className="font-medium text-muted">{children}</Eyebrow>;
}

export function CaseTitle({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <h2
      data-reveal
      className={`font-serif text-[1.75rem] font-light leading-[1.4] tracking-[-0.01em] text-burgundy md:text-[2rem] ${className}`}
    >
      {children}
    </h2>
  );
}

/** Burgundy card used for the shipped/designed and founders/recruiters pairs. */
export function CaseCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-burgundy p-6 text-cream">
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-3 text-[0.8125rem] leading-relaxed text-cream/80">{children}</div>
    </div>
  );
}
