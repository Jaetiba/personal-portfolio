import { orderedCaseStudies } from "@/content/site";
import { getCaseStudyText } from "@/lib/case-study-text";
import { NextCaseStudyBlock } from "./next-case-study-block";

/**
 * The end of every case study: one large "Up next" block pointing at the next case study in the
 * fixed order (caseStudyOrder in home.ts; the last wraps to the first).
 */
export function NextCaseStudy({ slug }: { slug: string }) {
  const order = orderedCaseStudies();
  const next = order[(order.findIndex((p) => p.slug === slug) + 1) % order.length];
  if (!next || next.slug === slug) return null;
  const text = getCaseStudyText(next.slug);
  const minutes = text ? Math.max(1, Math.round(text.split(/\s+/).length / 200)) : undefined;
  return <NextCaseStudyBlock project={next} minutes={minutes} />;
}
