/** The flagship: the full-width card at the top of the homepage work, by slug (see projects in site.ts). */
export const flagshipProject = "bachs-credit-billing";
/** Its name on the homepage only. */
export const flagshipName = "Bachs Credits (concept work)";

/** The smaller cards under it, left to right. The Side quests card always follows. */
export const homeProjects = ["zenvyra", "gdg-website"];

/** Whether a case study is on the homepage. The rest belong to Side quests. */
export const isOnHome = (slug: string) => slug === flagshipProject || homeProjects.includes(slug);
