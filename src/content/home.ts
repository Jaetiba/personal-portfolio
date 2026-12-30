/**
 * The case study to start with: every case study's "Next case study" order starts with it. (The homepage has its own
 * list, in home-projects.ts.) A slug from src/content/site.ts; if it is not a published case study the first one is used.
 */
export const featuredCaseStudy = "gdg-website";

/** Every case study slug. Add a new one here when its page goes live. */
const caseStudySlugs = ["gdg-website", "bachs-credit-billing", "zenvyra", "shuttlers-teardown", "auratradebot", "carbon-teardown", "loop"];

/**
 * The one fixed order of the case studies, starting with the featured one. "Next case study" is the
 * entry after the current one; the last wraps to the first.
 */
export const caseStudyOrder = [featuredCaseStudy, ...caseStudySlugs.filter((slug) => slug !== featuredCaseStudy)];
