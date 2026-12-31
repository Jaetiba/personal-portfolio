import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { CaseFooter } from "@/components/case-study/case-footer";
import { ZoomImage } from "@/components/case-study/lightbox";
import { AboutSection, filled } from "@/components/about/section";
import { LabelRows } from "@/components/about/label-rows";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { RevealSection } from "@/components/reveal-section";
import { Container, NewTabHint } from "@/components/ui";
import { about, aboutHasContent } from "@/content/about";
import { newTab } from "@/content/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "About | Nifemi Adetiba",
    description:
      "About Nifemi Adetiba, a product designer and founder of Retour.",
    path: "/about",
  }),
  // Stays out of search until there is something on it.
  robots: aboutHasContent() ? undefined : { index: false },
};

const label = "text-sm font-medium text-muted";
const body = "text-[1.0625rem] leading-relaxed text-ink";

/** Only what has been written in content/about.ts is shown; the rest is left out, title included. */
export default function AboutPage() {
  const { opening, workingWithMe, path, offScreen, scrapLab, now, outsideDesign } = about;
  const workRows = workingWithMe.filter((r) => filled(r.label) && filled(r.text));
  const pathItems = path.filter((p) => filled(p.when) && filled(p.did));
  const blocks = offScreen.blocks.filter(filled);
  // Link and image are optional extras; name, what and learned are required.
  const labCards = scrapLab.filter((c) => filled(c.name) && filled(c.what) && filled(c.learned)).slice(0, 6);
  const nowItems = [
    { label: "Learning", text: now.learning },
    { label: "Building", text: now.building },
    { label: "Availability", text: now.availability },
  ].filter(({ text }) => filled(text));

  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="bg-stone focus:outline-none">
        <RevealSection>
          <Container className="pt-16 md:pt-20">
            <h1 data-reveal className="font-serif text-4xl font-light tracking-[-0.02em] text-coal md:text-6xl">
              About
            </h1>

            <div className={`mt-10 md:mt-12 ${opening.photo ? "grid gap-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14" : "max-w-3xl"}`}>
              {opening.photo && (
                <div className="relative aspect-square w-full max-w-72 overflow-hidden">
                  <Image src={opening.photo.src} alt={opening.photo.alt} fill quality={90} unoptimized priority sizes="(min-width: 768px) 288px, 100vw" className="object-cover" />
                </div>
              )}
              <div className="space-y-6">
                {filled(opening.intro) && <p className="font-serif text-2xl font-light leading-snug text-ink md:text-3xl">{opening.intro}</p>}
                {filled(opening.lookingFor) && (
                  <div>
                    <p className={label}>Looking for</p>
                    <p className={`mt-1 ${body}`}>{opening.lookingFor}</p>
                  </div>
                )}
              </div>
            </div>
          </Container>
        </RevealSection>

        <Container>
          <AboutSection id="working-with-me" title="Working with me" show={workRows.length > 0}>
            <LabelRows rows={workRows} />
          </AboutSection>

          <AboutSection id="my-path" title="My path" show={pathItems.length > 0}>
            <ol data-reveal-block="block" className="space-y-6">
              {pathItems.map((item) => (
                <li key={item.when + item.did} className="grid gap-1 md:grid-cols-[200px_1fr] md:items-baseline md:gap-8">
                  <p className={label}>{item.when}</p>
                  <div className="max-w-2xl">
                    <p className={body}>{item.did}</p>
                    {filled(item.changed) && <p className={`mt-3 ${body}`}>{item.changed}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </AboutSection>

          <AboutSection id="off-the-screen" title="Off the screen" show={blocks.length > 0 || offScreen.photos.length > 0}>
            {blocks.length > 0 && (
              <div className="mb-10 max-w-2xl space-y-4">
                {blocks.map((text) => (
                  <p key={text} className={body}>
                    {text}
                  </p>
                ))}
              </div>
            )}
            {offScreen.photos.length > 0 && (
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                {offScreen.photos.map(({ src, alt }) => (
                  <li key={alt}>
                    <ZoomImage cover src={src} alt={alt} sizes="(min-width: 768px) 400px, 50vw" />
                  </li>
                ))}
              </ul>
            )}
          </AboutSection>

          <AboutSection id="scrap-lab" title="The scrap lab" show={labCards.length > 0}>
            <ul className="grid gap-x-8 gap-y-11 md:grid-cols-2 md:gap-y-16 xl:grid-cols-3">
              {labCards.map((c) => (
                <li key={c.name} className="flex flex-col">
                  {c.image && (
                    <div className="relative mb-6 aspect-[16/10] overflow-hidden">
                      <Image src={c.image.src} alt={c.image.alt} fill quality={90} unoptimized sizes="(min-width: 1280px) 400px, (min-width: 768px) 45vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{c.name}</h3>
                  <dl className="mt-4 space-y-4">
                    <div>
                      <dt className={label}>What it was</dt>
                      <dd className="mt-1 text-[0.9375rem] leading-relaxed text-ink">{c.what}</dd>
                    </div>
                    <div>
                      <dt className={label}>Why it stopped, what I learned</dt>
                      <dd className="mt-1 text-[0.9375rem] leading-relaxed text-ink">{c.learned}</dd>
                    </div>
                  </dl>
                  {filled(c.link) && (
                    <a href={c.link} {...newTab} className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-coal pointer-coarse:min-h-11">
                      View
                      <ExternalLink aria-hidden className="size-3.5" strokeWidth={1.75} />
                      <NewTabHint target="_blank" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </AboutSection>

          <AboutSection id="right-now" title="Right now" show={nowItems.length > 0}>
            <LabelRows rows={nowItems} />
          </AboutSection>

          <AboutSection id="outside-design" title="Outside design" show={filled(outsideDesign)}>
            <p className={`max-w-2xl ${body}`}>{outsideDesign}</p>
          </AboutSection>

          <div className="mt-20 md:mt-[7.5rem]">
            <CaseFooter />
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
