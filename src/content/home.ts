/**
 * Homepage fields you fill in yourself. Empty fields render nothing in
 * production; in `next dev` the hero eyebrow shows a placeholder.
 */

/** Small sentence-case line above the hero headline (availability, roles, location). */
export const heroEyebrow = "Product design and websites for startups and growing businesses.";

/**
 * The case study to start with: it leads Selected Works (larger, with a "Start here" label), the
 * "View work" button takes focus to it, and every case study's "Next case study" order starts with
 * it. A slug from src/content/site.ts; if it is not a published case study the first one is used.
 */
export const featuredCaseStudy = "zenvyra";

/** Every case study slug. Add a new one here when its page goes live. */
const caseStudySlugs = ["zenvyra", "gdg-website", "shuttlers-teardown", "loop", "carbon-teardown", "auratradebot"];

/**
 * The one fixed order of the case studies, starting with the featured one. "Next case study" is the
 * entry after the current one; the last wraps to the first.
 */
export const caseStudyOrder = [featuredCaseStudy, ...caseStudySlugs.filter((slug) => slug !== featuredCaseStudy)];

/** Line under the "Selected Works" heading. */
export const worksSubtitle = "Six projects: what I decided, what I rejected, and why.";
