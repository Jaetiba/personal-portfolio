import { orderedCaseStudies } from "@/content/site";
import { NextCaseStudyBlock } from "./next-case-study-block";

/**
 * The end of every case study: one large "Up next" block pointing at the next case study in the
 * fixed order (caseStudyOrder in home.ts; the last wraps to the first).
 */
export function NextCaseStudy({ slug }: { slug: string }) {
  const order = orderedCaseStudies();
  const next = order[(order.findIndex((p) => p.slug === slug) + 1) % order.length];
  if (!next || next.slug === slug) return null;
  return <NextCaseStudyBlock project={next} />;
}
