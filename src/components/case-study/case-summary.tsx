import { caseSummaries } from "@/content/case-summaries";

const ROWS = [
  { key: "problem", label: "Problem" },
  { key: "did", label: "What I did" },
  { key: "result", label: "Result" },
] as const;

/** Problem / What I did / Result, fed by content/case-summaries.ts. Renders nothing until filled. */
export function CaseSummary({ slug }: { slug: string }) {
  const summary = caseSummaries[slug];
  const rows = summary ? ROWS.filter(({ key }) => summary[key].trim()) : [];
  if (rows.length === 0) return null;

  return (
    <section aria-label="Summary" className="mt-10 border-y border-line py-2">
      <dl className="divide-y divide-line">
        {rows.map(({ key, label }) => (
          <div key={key} className="grid gap-1 py-4 md:grid-cols-[8rem_1fr] md:gap-6">
            <dt className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">{label}</dt>
            <dd className="text-[1.0625rem] leading-snug text-ink">{summary[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
