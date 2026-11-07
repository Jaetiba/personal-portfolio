import type { CaseTableData } from "@/content/loop";

/**
 * A plain table in the case-study card style. Only cells with content render:
 * a row shorter than the header spans its last cell across the remaining columns.
 * Under 768px each row stacks as a labelled card, so nothing scrolls sideways.
 */
export function CaseTable({ headers, rows, caption }: CaseTableData & { caption: string }) {
  return (
    <div className="mt-8 border border-line bg-paper">
      <table className="w-full border-collapse text-left text-[0.9375rem] leading-relaxed text-ink max-md:block">
        <caption className="sr-only">{caption}</caption>
        <thead className="max-md:sr-only">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="border-b border-line px-5 py-3 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-line last:border-b-0 max-md:block max-md:py-3">
              {row.map((cell, i) => {
                const last = i === row.length - 1;
                return (
                  <td
                    key={cell}
                    colSpan={last ? headers.length - i : undefined}
                    className="px-5 py-4 align-top max-md:block max-md:py-1.5"
                  >
                    <span className="mb-0.5 block font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted md:hidden">
                      {headers[i]}
                    </span>
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
