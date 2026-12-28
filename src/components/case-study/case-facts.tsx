export type CaseFact = { label: string; value: string[]; /** A small line under the value. */ note?: string };

const columns: Record<number, string> = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" };

/** The facts under a case study's title: equal columns, each under its own rule, sized to be read at a glance. */
export function CaseFacts({ facts }: { facts: CaseFact[] }) {
  return (
    <dl className={`grid grid-cols-2 gap-x-5 gap-y-8 md:gap-x-6 ${columns[facts.length] ?? "md:grid-cols-3"}`}>
      {facts.map(({ label, value, note }) => (
        <div key={label} className="border-t border-coal/25 pt-3">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-2 text-lg leading-snug font-medium tracking-tight text-ink">
            {value.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            {note && <span className="mt-1 block text-sm leading-normal font-normal tracking-normal text-muted">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
