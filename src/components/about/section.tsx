import type { ReactNode } from "react";
import { RevealSection } from "../reveal-section";

export const filled = (value: string | null | undefined) => Boolean(value?.trim());

/** A page section: a title and space around it. Left out while it has nothing to show. */
export function AboutSection({ id, title, show, children }: { id: string; title: string; show: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <RevealSection id={id} aria-labelledby={`${id}-heading`} className="pt-20 md:pt-[7.5rem]">
      <h2 id={`${id}-heading`} data-reveal className="font-serif text-3xl font-light tracking-[-0.015em] text-coal md:text-4xl">
        {title}
      </h2>
      <div className="mt-8 md:mt-10">{children}</div>
    </RevealSection>
  );
}
