import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";

/** One article. Its words live in src/content/writing/<slug>.tsx (see the README there). */
export type Article = {
  title: string;
  /** Under the title, on the article itself. */
  intro: string;
  /** Under the title on the Writing page. */
  teaser: string;
  /** For search engines and link previews. */
  description: string;
  /** Only decides the order on the Writing page. It is never shown. YYYY-MM-DD. */
  added: string;
  /** What the preview picture shows, for people who can't see it. */
  previewAlt: string;
  /** The opening picture: working on the article, a still of itself on the Writing page. It fills its box. */
  opening: (props: { still: boolean }) => ReactNode;
  body: ReactNode;
};

const FOLDER = join(process.cwd(), "src/content/writing");
const slugs = () => readdirSync(FOLDER).filter((name) => name.endsWith(".tsx")).map((name) => name.slice(0, -4));

export const articlePath = (slug: string) => `/writing/${slug}`;

export async function getArticle(slug: string): Promise<Article & { slug: string }> {
  const { article } = (await import(`@/content/writing/${slug}.tsx`)) as { article: Article };
  return { ...article, slug };
}

/** Every file in the folder is an article. Newest first. */
export async function allArticles() {
  const articles = await Promise.all(slugs().map(getArticle));
  return articles.sort((a, b) => b.added.localeCompare(a.added));
}

/** public/og/<slug>.jpg, or the Writing page's own picture until there is one. */
export const previewUrl = (slug: string) => `/og/${existsSync(join(process.cwd(), "public/og", `${slug}.jpg`)) ? slug : "writing"}.jpg`;
