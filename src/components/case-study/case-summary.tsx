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
    <section aria-label="Summary" className="mt-11 pb-8 md:mt-16 md:pb-12">
      <dl className="space-y-4 md:space-y-6">
        {rows.map(({ key, label }) => (
          <div key={key} className="grid gap-1 md:grid-cols-[8rem_1fr] md:items-baseline md:gap-6">
            <dt className="text-sm font-medium text-muted">{label}</dt>
            <dd className="text-[1.0625rem] leading-snug text-ink">{summary[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
