import type { CaseDecision } from "@/content/case-studies";

const FIELDS = [
  { key: "chosen", label: "What I chose" },
  { key: "rejected", label: "What I rejected" },
  { key: "why", label: "Why" },
] as const;

/** One decision in one readable column: a heading, then short paragraphs with bold lead-ins. */
export function DecisionBlock({ title, rows }: { title: string; rows: { label: string; text: string }[] }) {
  return (
    <li data-reveal-block="block" className="max-w-[40rem]">
      <h3 className="font-serif text-2xl leading-[1.25] font-light text-balance text-coal">{title}</h3>
      <dl className="mt-5 space-y-4 md:mt-6 md:space-y-6">
        {rows.map(({ label, text }) => (
          <div key={label}>
            <dt className="font-semibold text-ink">{label}</dt>
            <dd className="mt-1 text-[1.0625rem] leading-[1.7] text-ink">{text}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

/** Decisions, 64px apart (44px on phones). */
export const decisionList = "mt-10 space-y-11 md:mt-12 md:space-y-16";

/** A decision in the chosen, rejected, why form. Parts that aren't written yet are left out. */
export function Decision({ decision }: { decision: CaseDecision }) {
  const { title } = decision;
  const rows = FIELDS.map(({ key, label }) => {
    const text = decision[key].trim();
    // The heading is the first sentence of "What I chose", so it isn't said twice.
    return { label, text: key === "chosen" && text.startsWith(`${title}. `) ? text.slice(title.length + 2) : text === `${title}.` ? "" : text };
  });
  return <DecisionBlock title={title} rows={rows.filter((row) => row.text)} />;
}
