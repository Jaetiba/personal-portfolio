/** Rows of a small label on the left and one or two plain sentences on the right (stacked below 768px). One block for the page reveal. */
export function LabelRows({ rows }: { rows: { label: string; text: string }[] }) {
  return (
    <dl data-reveal-block="block" className="space-y-6">
      {rows.map(({ label, text }) => (
        <div key={label} className="grid gap-1 md:grid-cols-[200px_1fr] md:items-baseline md:gap-8">
          <dt className="text-sm font-medium text-muted">{label}</dt>
          <dd className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink">{text}</dd>
        </div>
      ))}
    </dl>
  );
}
