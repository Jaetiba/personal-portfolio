"use client";

import { useSyncExternalStore } from "react";
import type { CaseTableData } from "@/content/loop";

const WIDE = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * A table drawn like the Impact section: no fill or box, hairlines between rows, a mono
 * caption header. The first column is in the display font, later columns in body text (the
 * third onward muted). Only cells with content render: a row shorter than the header spans
 * its last cell across the remaining columns. Under 768px each row stacks with its labels.
 */
export function CaseTable({ headers, rows, caption }: CaseTableData & { caption: string }) {
  // Rows are focusable only in the side-by-side layout, where the row focus effect (a burgundy
  // bar, other rows dimmed) exists. The stacked mobile layout skips it entirely.
  const wide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  return (
    <div data-reveal-block="block" className="mt-8">
      <table className="case-table w-full border-collapse text-left text-[0.9375rem] leading-relaxed text-ink in-data-[cursor=on-dark]:text-cream max-md:block">
        <caption className="sr-only">{caption}</caption>
        <thead className="max-md:sr-only">
          <tr>
            {headers.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={`border-y border-(--hairline) py-3 pr-6 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted ${i === 0 ? "pl-5" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block max-md:border-t max-md:border-(--hairline)">
          {rows.map((row) => (
            <tr key={row[0]} tabIndex={wide ? 0 : undefined} className="border-b border-(--hairline) max-md:block max-md:py-5">
              {row.map((cell, i) => {
                const last = i === row.length - 1;
                return (
                  <td
                    key={cell}
                    colSpan={last ? headers.length - i : undefined}
                    className={`py-5 pr-6 align-top max-md:block max-md:py-1.5 max-md:pr-0 ${
                      i === 0
                        ? "md:pl-5 md:font-serif md:text-xl md:leading-snug md:font-light"
                        : i >= 2
                          ? "text-muted"
                          : ""
                    }`}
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
