import { orderedCaseStudies } from "@/content/site";
import { BackLink } from "./back-link";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The running header at the top of every case study: one fixed-height row in the page grid (no rule: the nav above has its own border).
 * Left, over the left rail: "Back". Middle, over the content column: the category. Right, at the container's
 * right edge: the folio, this case study's place in the fixed order ("02 / 05"). One mono style for all three,
 * rendered on the server and never changing after load. On small screens the category is dropped so the row
 * stays on one line.
 */
export function KickerRow({ slug, category }: { slug: string; category: string }) {
  const order = orderedCaseStudies();
  const index = order.findIndex((p) => p.slug === slug);
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-9">
      <div data-reveal-block="kicker" className="mt-6 h-12 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">
        <div className="flex h-full items-center justify-between whitespace-nowrap lg:grid lg:grid-cols-[240px_minmax(0,1fr)_auto] lg:gap-x-3">
          <BackLink />
          <span className="hidden truncate lg:block">{category}</span>
          {index >= 0 && (
            <span className="tabular-nums">
              {pad(index + 1)} / {pad(order.length)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
