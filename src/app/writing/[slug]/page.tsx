import type { Metadata } from "next";
import { ArticlePage } from "@/components/writing/article-page";
import { pageMetadata } from "@/lib/site-metadata";
import { allArticles, articlePath, getArticle, previewUrl } from "@/lib/writing";

type Props = { params: Promise<{ slug: string }> };

/** Only the articles in src/content/writing exist; any other address is not found. */
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await allArticles()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { title, description, previewAlt } = await getArticle(slug);
  return pageMetadata({ title: `${title} | Nifemi Adetiba`, description, path: articlePath(slug), picture: { url: previewUrl(slug), alt: previewAlt } });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <ArticlePage article={await getArticle(slug)} />;
}
