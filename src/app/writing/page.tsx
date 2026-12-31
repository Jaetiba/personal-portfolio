import type { Metadata } from "next";
import Link from "next/link";
import { RevealSection } from "@/components/reveal-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Container } from "@/components/ui";
import { pageMetadata } from "@/lib/site-metadata";
import { allArticles, articlePath, type Article } from "@/lib/writing";

const LINE = "What I think about design, one small idea at a time.";

export const metadata: Metadata = pageMetadata({
  title: "Writing | Nifemi Adetiba",
  description: LINE,
  path: "/writing",
  picture: { url: "/og/writing.jpg", alt: `Writing. ${LINE}` },
});

/** Its opening picture, title and one line. The title is the link, and it covers the whole block. */
function ArticleCard({ article, large = false }: { article: Article & { slug: string }; large?: boolean }) {
  const Opening = article.opening;
  return (
    <article data-article-card className="relative">
      <div aria-hidden className={`relative ${large ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[4/3]"}`}>
        <Opening still />
      </div>
      <h2 className={`text-balance font-serif text-coal ${large ? "mt-7 text-4xl leading-[1.08] md:text-[3.5rem]" : "mt-5 text-[1.75rem] leading-[1.15] md:text-4xl"}`}>
        <span className="card-title">
          <Link href={articlePath(article.slug)} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </span>
      </h2>
      <p className={`leading-relaxed text-muted ${large ? "mt-3 text-lg" : "mt-2"}`}>{article.teaser}</p>
    </article>
  );
}

export default async function WritingPage() {
  const [newest, ...older] = await allArticles();
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="bg-stone focus:outline-none">
        <RevealSection as="header">
          <Container className="pt-16 pb-10 md:pt-20">
            <h1 data-reveal className="font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl xl:text-[3.75rem]">
              Writing
            </h1>
            <p className="mt-4 leading-relaxed text-muted">{LINE}</p>
          </Container>
        </RevealSection>

        <Container className="pb-20 md:pb-28">
          <ArticleCard article={newest} large />
          {older.length > 0 && (
            <div className="mt-16 grid gap-16 md:grid-cols-2">
              {older.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          )}
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
