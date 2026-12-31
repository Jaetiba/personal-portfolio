import type { ReactNode } from "react";
import { RevealSection } from "../reveal-section";

/**
 * A case-study section: a title and space around it. The title animates in word by word when the section scrolls into
 * view. Sections stack with no gaps between them (spacing is padding inside each), which the sidebar's scroll-spy
 * relies on. scroll-margin puts the title 80px from the top of the screen. The introduction has no id of its own:
 * its link goes to the top of the page, so it only names that link (`spyFor`).
 */
export function CaseSection({ id, spyFor, title, children }: { id?: string; spyFor?: string; title?: ReactNode; children?: ReactNode }) {
  return (
    <RevealSection id={id} data-spy-for={spyFor} tabIndex={-1} className="scroll-mt-8 md:scroll-mt-2 pt-12 pb-8 focus:outline-none md:pt-[4.5rem] md:pb-12">
      {title && <CaseTitle>{title}</CaseTitle>}
      {children}
    </RevealSection>
  );
}

/** A small label above a list or table inside a section. */
export const subLabel = "text-sm font-medium text-muted";

function CaseTitle({ children }: { children: ReactNode }) {
  return (
    <h2
      data-reveal
      className="font-serif text-[1.75rem] font-light leading-[1.4] tracking-[-0.01em] text-coal md:text-[2rem]"
    >
      {children}
    </h2>
  );
}

/** A titled list block (outcome lists): a display title and spaced rows. */
export function CaseCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-serif text-[1.5rem] leading-[1.25] font-light text-coal in-data-[cursor=on-dark]:text-stone">{title}</h3>
      <div className="mt-5 text-[0.9375rem] leading-relaxed text-ink in-data-[cursor=on-dark]:text-stone">{children}</div>
    </div>
  );
}
