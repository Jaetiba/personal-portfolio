import type { CaseTableData } from "@/content/loop";
import { subLabel } from "./blocks";

/**
 * A data table: one line, under the header. Space separates the rows. The first column is in the display font, later
 * columns in body text (the third onward muted). Only cells with content render: a row shorter than the header spans
 * its last cell across the remaining columns. Under 768px each row stacks with its labels.
 */
export function CaseTable({ headers, rows, caption }: CaseTableData & { caption: string }) {
  return (
    <div data-reveal-block="block" className="mt-8">
      <table className="case-table w-full border-collapse text-left text-[0.9375rem] leading-relaxed text-ink max-md:block">
        <caption className="sr-only">{caption}</caption>
        <thead className="max-md:sr-only">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className={`border-b border-line pr-6 pb-3 ${subLabel}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block max-md:space-y-6">
          {rows.map((row) => (
            <tr key={row[0]} className="max-md:block">
              {row.map((cell, i) => {
                const last = i === row.length - 1;
                return (
                  <td
                    key={cell}
                    colSpan={last ? headers.length - i : undefined}
                    className={`py-3 pr-6 align-top max-md:block max-md:py-1 max-md:pr-0 ${
                      i === 0 ? "md:font-serif md:text-xl md:leading-snug md:font-light" : i >= 2 ? "text-muted" : ""
                    }`}
                  >
                    <span className={`mb-0.5 block md:hidden ${subLabel}`}>{headers[i]}</span>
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
