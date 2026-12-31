import type { MetadataRoute } from "next";
import { aboutHasContent } from "@/content/about";
import { projects } from "@/content/site";
import { allArticles, articlePath } from "@/lib/writing";
import { SITE_URL } from "@/lib/site-metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = (await allArticles()).map((a) => articlePath(a.slug));
  const caseStudies = projects.filter((p) => p.href.startsWith("/")).map((p) => p.href);
  const paths = ["/", ...(aboutHasContent() ? ["/about"] : []), "/services", "/writing", ...articles, ...caseStudies];
  return paths.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));
}
