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
 * title. Right: the rows (label left, text right) between hairlines. A short lime rule
 * anchors the top-left corner. Single column below 768px, numeral above the title.
 */
export function DecisionBlock({
  index,
  title,
  rows,
  open = false,
  clean = false,
}: {
  index: number;
  title?: string;
  rows: { label: string; text: string; draft?: boolean }[];
  /** No lines or lime bar: spacing alone separates the decisions and their rows. */
  open?: boolean;
  /** One readable column: no lines, label or number, with bold lead-ins. */
  clean?: boolean;
}) {
  if (clean) {
    return (
      <li data-reveal-block="block" className="max-w-[40rem]">
        {title && <h3 className="mb-6 font-serif text-[1.5rem] leading-[1.25] font-light text-balance text-coal md:text-[2rem]">{title}</h3>}
        <dl className="space-y-4 md:space-y-6">
          {rows.filter((row) => !row.draft).map(({ label, text }) => (
            <div key={label}>
              <dt className="font-semibold text-ink">{label}</dt>
              <dd className="mt-1 text-[1.0625rem] leading-[1.7] text-ink">{text}</dd>
            </div>
          ))}
        </dl>
      </li>
    );
  }
  return (
    <li data-reveal-block="block" className={open ? "relative" : "relative border-t border-(--hairline) py-12"}>
      {!open && <span aria-hidden className="absolute -top-px left-0 h-2 w-16 bg-lime" />}
      <div className="grid gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
        <div>
          {!open && <p className={mono}>Decision</p>}
          <p className={`${open ? "" : "mt-3"} font-serif text-[3.5rem] leading-none font-light tracking-[-0.02em] text-coal tabular-nums in-data-[cursor=on-dark]:text-stone md:text-[4.5rem]`}>
            {String(index + 1).padStart(2, "0")}
          </p>
          {title && (
            <h3 className={`mt-5 ${open ? "text-balance " : ""}font-serif text-[1.5rem] leading-[1.25] font-light text-ink in-data-[cursor=on-dark]:text-stone md:text-[2rem]`}>
              {title}
            </h3>
          )}
        </div>
        <dl className={open ? "space-y-8 md:pt-2" : "divide-y divide-(--hairline) border-y border-(--hairline)"}>
          {rows.map(({ label, text, draft }) => (
            <div key={label} className={`grid md:grid-cols-[140px_1fr] md:gap-6 ${open ? "gap-2 md:items-baseline" : "gap-1 py-5"}`}>
              <dt className={mono}>{label}</dt>
              <dd
                className={`text-[0.9375rem] leading-relaxed ${draft ? "font-mono text-xs text-coal" : "text-ink in-data-[cursor=on-dark]:text-stone"}`}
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
export function Decision({ decision, index, clean }: { decision: CaseDecision; index: number; clean?: boolean }) {
  const rows = FIELDS.flatMap(({ key, label }) => {
    const value = decision[key].trim();
    if (!value && !SHOW_DRAFTS) return [];
    return [{ label, text: value || "[Draft: write this yourself]", draft: !value }];
  });
  return <DecisionBlock index={index} rows={rows} clean={clean} />;
}
