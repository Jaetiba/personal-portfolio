import { links, newTab } from "@/content/site";
import type { Article } from "@/lib/writing";
import { BackAnchor } from "../case-study/back-link";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { buttonClass, NewTabHint } from "../ui";

/** The one layout for every article: title and intro, the opening picture, the body, then the follow button. */
export function ArticlePage({ article: { title, intro, opening: Opening, body } }: { article: Article }) {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="bg-stone focus:outline-none">
        <article data-article className="relative pt-3 pb-24 min-[901px]:pt-7">
          {/* Where there is an empty margin beside the text, Back stays in view until the article ends. */}
          <div className="px-5.5 min-[901px]:px-9 xl:pointer-events-none xl:sticky xl:top-6 xl:z-9 xl:-mt-1 xl:h-0">
            <div className="pointer-events-auto inline-flex h-11 items-center text-base">
              <BackAnchor to="/writing" />
            </div>
          </div>

          <header className="mx-auto w-[min(1060px,100%-44px)]">
            <h1 className="max-w-[12ch] pt-6.5 text-balance font-serif text-[clamp(46px,6.6vw,96px)] leading-[1.08] text-coal min-[901px]:pt-11 xl:pt-23">{title}</h1>
            <p className="mt-6.5 max-w-115 text-[22px] leading-normal">{intro}</p>
          </header>
          <div className="relative mt-11 mb-13 h-90 min-[901px]:mt-16 min-[901px]:mb-19 min-[901px]:h-[min(66vh,600px)]">
            <Opening still={false} />
          </div>

          {body}

          <div className="mx-auto w-[min(680px,100%-44px)] pt-5">
            <a href={links.instagram} {...newTab} className={buttonClass("lime", "min-h-12.5 px-6! text-lg!")}>
              Follow me on Instagram
              <NewTabHint target="_blank" />
            </a>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
