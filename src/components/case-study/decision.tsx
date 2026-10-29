import { SHOW_DRAFTS } from "./blocks";
import type { CaseDecision } from "@/content/case-studies";

const FIELDS = [
  { key: "chosen", label: "What I chose" },
  { key: "rejected", label: "What I rejected" },
  { key: "why", label: "Why" },
] as const;

export const isCompleteDecision = (d: CaseDecision) => FIELDS.every(({ key }) => d[key].trim());

/** One decision: what I chose, what I rejected, why. Missing fields show a dev-only placeholder. */
export function Decision({ decision, index }: { decision: CaseDecision; index: number }) {
  return (
    <li className="border border-line bg-paper p-6">
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">
        Decision {index + 1}
      </p>
      <dl className="mt-4 space-y-5">
        {FIELDS.map(({ key, label }) => {
          const value = decision[key].trim();
          if (!value && !SHOW_DRAFTS) return null;
          return (
            <div key={key}>
              <dt className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-burgundy">{label}</dt>
              <dd className={`mt-1.5 text-[0.9375rem] leading-relaxed ${value ? "text-ink" : "font-mono text-xs text-burgundy"}`}>
                {value || "[Draft: write this yourself]"}
              </dd>
            </div>
          );
        })}
      </dl>
    </li>
  );
}
