import type { MetadataRoute } from "next";
import { aboutHasContent } from "@/content/about";
import { projects } from "@/content/site";
import { SITE_URL } from "@/lib/site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudies = projects.filter((p) => p.href.startsWith("/")).map((p) => p.href);
  const paths = ["/", ...(aboutHasContent() ? ["/about"] : []), "/services", ...caseStudies];
  return paths.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));
}
