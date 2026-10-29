import type { ReactNode } from "react";
import { SHOW_DRAFTS } from "../case-study/blocks";
import { RevealSection } from "../reveal-section";

export const filled = (value: string | null | undefined) => Boolean(value?.trim());

/** A field: its content when filled, a dev-only placeholder when empty, nothing in production. */
export function Field({ value, className = "", children }: { value: string; className?: string; children?: (v: string) => ReactNode }) {
  if (filled(value)) return <>{children ? children(value) : <p className={className}>{value}</p>}</>;
  if (!SHOW_DRAFTS) return null;
  return <p className="border border-dashed border-burgundy/50 bg-paper px-3 py-2 font-mono text-xs text-burgundy">[Draft: write this yourself]</p>;
}

/** Dev-only placeholder for a whole list or photo slot. */
export function DraftBlock({ text = "[Draft: write this yourself]" }: { text?: string }) {
  if (!SHOW_DRAFTS) return null;
  return <p className="border border-dashed border-burgundy/50 bg-paper p-5 font-mono text-xs text-burgundy">{text}</p>;
}

/** A page section: hidden in production unless `show`, always shown in dev so drafts are visible. */
export function AboutSection({ id, title, show, children }: { id: string; title: string; show: boolean; children: ReactNode }) {
  if (!show && !SHOW_DRAFTS) return null;
  return (
    <RevealSection id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-16 pt-24">
      <h2 id={`${id}-heading`} data-reveal className="font-serif text-3xl font-light tracking-[-0.015em] text-burgundy md:text-4xl">
        {title}
      </h2>
      <div className="mt-10">{children}</div>
    </RevealSection>
  );
}
