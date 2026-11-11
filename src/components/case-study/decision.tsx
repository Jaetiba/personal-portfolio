import { SHOW_DRAFTS } from "./blocks";
import type { CaseDecision } from "@/content/case-studies";

const FIELDS = [
  { key: "chosen", label: "What I chose" },
  { key: "rejected", label: "What I rejected" },
  { key: "why", label: "Why" },
] as const;

export const isCompleteDecision = (d: CaseDecision) => FIELDS.every(({ key }) => d[key].trim());

const mono = "font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted";

/**
 * One decision, drawn like the Impact section: no fill, hairlines, display type.
 * Left (about 40 percent): the mono caption, a large numeral and, if there is one, the
 * title. Right: the rows (label left, text right) between hairlines. A short burgundy rule
 * anchors the top-left corner. Single column below 768px, numeral above the title.
 */
export function DecisionBlock({
  index,
  title,
  rows,
}: {
  index: number;
  title?: string;
  rows: { label: string; text: string; draft?: boolean }[];
}) {
  return (
    <li data-reveal-block="block" className="relative border-t border-(--hairline) py-12">
      <span aria-hidden className="absolute -top-px left-0 h-0.5 w-12 bg-burgundy" />
      <div className="grid gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
        <div>
          <p className={mono}>Decision</p>
          <p className="mt-3 font-serif text-[3.5rem] leading-none font-light tracking-[-0.02em] text-burgundy tabular-nums in-data-[cursor=on-dark]:text-cream md:text-[4.5rem]">
            {String(index + 1).padStart(2, "0")}
          </p>
          {title && (
            <h3 className="mt-5 font-serif text-[1.5rem] leading-[1.25] font-light text-ink in-data-[cursor=on-dark]:text-cream md:text-[2rem]">
              {title}
            </h3>
          )}
        </div>
        <dl className="divide-y divide-(--hairline) border-y border-(--hairline)">
          {rows.map(({ label, text, draft }) => (
            <div key={label} className="grid gap-1 py-5 md:grid-cols-[140px_1fr] md:gap-6">
              <dt className={mono}>{label}</dt>
              <dd
                className={`text-[0.9375rem] leading-relaxed ${draft ? "font-mono text-xs text-burgundy" : "text-ink in-data-[cursor=on-dark]:text-cream"}`}
              >
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </li>
  );
}

/** A teardown decision (chosen, rejected, why). Missing fields show a dev-only placeholder. */
export function Decision({ decision, index }: { decision: CaseDecision; index: number }) {
  const rows = FIELDS.flatMap(({ key, label }) => {
    const value = decision[key].trim();
    if (!value && !SHOW_DRAFTS) return [];
    return [{ label, text: value || "[Draft: write this yourself]", draft: !value }];
  });
  return <DecisionBlock index={index} rows={rows} />;
}
