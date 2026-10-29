import type { Metadata } from "next";

export const SITE_URL = "https://nifemi-adetiba.vercel.app";

/** Title, description, canonical URL and social tags for one page. `path` is the page's own route. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", title, description, url: path, siteName: "Nifemi Adetiba", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/twitter-image"] },
  };
}
