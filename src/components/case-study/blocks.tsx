import type { CSSProperties, ReactNode } from "react";
import { Eyebrow } from "../ui";

/**
 * A case-study section. Sections stack with no gaps between them (spacing is
 * padding inside each), which the sidebar's scroll-spy relies on.
 * scroll-margin puts the section's first line ~32px below the 64px sticky header.
 */
export function CaseSection({
  id,
  eyebrow,
  title,
  divider = false,
  animate = false,
  children,
}: {
  id: string;
  eyebrow?: string;
  title?: ReactNode;
  divider?: boolean;
  /** Fade the section's content in on first scroll into view. */
  animate?: boolean;
  children?: ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-10 pt-14 pb-8 ${divider ? "border-t border-line" : ""}`}>
      {/* The wrapper animates, not the <section>: the sidebar's scroll-spy observes sections. */}
      <div data-animate={animate ? "" : undefined}>
        {eyebrow && <CaseEyebrow>{eyebrow}</CaseEyebrow>}
        {title && <CaseTitle className={eyebrow ? "mt-5" : ""}>{title}</CaseTitle>}
        {children}
      </div>
    </section>
  );
}

export function CaseEyebrow({ children }: { children: ReactNode }) {
  return <Eyebrow className="font-medium text-muted">{children}</Eyebrow>;
}

export function CaseTitle({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <h2 className={`font-serif text-[1.75rem] font-light leading-[1.4] tracking-[-0.01em] text-burgundy md:text-[2rem] ${className}`}>
      {children}
    </h2>
  );
}

/** Burgundy card used for the shipped/designed and founders/recruiters pairs; fades in on scroll, staggered by `index`. */
export function CaseCard({ title, index = 0, children }: { title: string; index?: number; children: ReactNode }) {
  return (
    <div
      data-animate=""
      style={{ "--animate-delay": `${index * 80}ms` } as CSSProperties}
      className="bg-burgundy p-6 text-cream"
    >
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-3 text-[0.8125rem] leading-relaxed text-cream/80">{children}</div>
    </div>
  );
}
