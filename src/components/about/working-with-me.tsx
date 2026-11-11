/**
 * "Working with me": a mono label on the left and one or two plain sentences on the right, between hairlines like
 * the Impact section (no boxes or fills; stacked below 768px). The list is one block for the shared page reveal.
 */
export function WorkingWithMe({ rows }: { rows: { label: string; text: string }[] }) {
  return (
    <ul data-reveal-block="block" className="divide-y divide-(--hairline) border-y border-(--hairline)">
      {rows.map(({ label, text }) => (
        <li key={label} className="grid gap-2 py-6 md:grid-cols-[200px_1fr] md:gap-8 md:py-7">
          <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted md:pt-1">{label}</p>
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink">{text}</p>
        </li>
      ))}
    </ul>
  );
}
