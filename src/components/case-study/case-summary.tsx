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
    <section aria-label="Summary" className="mt-10 border-y border-line py-2 clean:mt-11 clean:border-0 clean:pt-0 clean:pb-8 clean:md:mt-16 clean:md:pb-12">
      <dl className="divide-y divide-line clean:space-y-4 clean:divide-y-0 clean:md:space-y-6">
        {rows.map(({ key, label }) => (
          <div key={key} className="grid gap-1 py-4 md:grid-cols-[8rem_1fr] md:gap-6 clean:py-0 clean:md:items-baseline">
            <dt className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted clean:font-sans clean:text-sm clean:normal-case clean:tracking-normal">{label}</dt>
            <dd className="text-[1.0625rem] leading-snug text-ink">{summary[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
