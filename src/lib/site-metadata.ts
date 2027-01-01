import type { Metadata } from "next";

export const SITE_URL = "https://www.nifemiadetiba.com";

/**
 * Title, description, canonical URL and social tags for one page. `path` is the page's own route.
 * The link preview is a 1200 x 630 picture in public/og: a case study shows its own cover, every other page the
 * name card. Apps keep a preview for a long time, so give a changed picture a new file name.
 */
export function pageMetadata({ title, description, path, picture }: { title: string; description: string; path: string; /** A page's own preview picture. */ picture?: { url: string; alt: string } }): Metadata {
  const project = path.startsWith("/work/") ? path.slice("/work/".length) : null;
  const image = {
    url: picture?.url ?? `/og/${project ?? "nifemi-adetiba"}.jpg`,
    width: 1200,
    height: 630,
    alt: picture ? picture.alt : project ? title : "Nifemi Adetiba. I design and manage digital products. A moustache sits above the words.",
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", title, description, url: path, siteName: "Nifemi Adetiba", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
