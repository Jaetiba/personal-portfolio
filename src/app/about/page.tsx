import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { CaseFooter } from "@/components/case-study/case-footer";
import { ZoomImage } from "@/components/case-study/lightbox";
import {
  AboutSection,
  DraftBlock,
  Field,
  filled,
} from "@/components/about/draft";
import { WorkingWithMe } from "@/components/about/working-with-me";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { RevealSection } from "@/components/reveal-section";
import { Container, NewTabHint } from "@/components/ui";
import { SHOW_DRAFTS } from "@/components/case-study/blocks";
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

const label =
  "font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted";
const card = "border border-line bg-paper p-6";

export default function AboutPage() {
  const { opening, workingWithMe, path, offScreen, scrapLab, now, outsideDesign } = about;

  // In production an entry needs all its required fields; in dev any
  // filled field keeps it visible so the missing ones show as drafts.
  const workRows = workingWithMe.filter((r) => filled(r.label) && filled(r.text));
  // "What it changed" is optional: its label hides when it is empty.
  const pathItems = path.filter((p) =>
    SHOW_DRAFTS
      ? filled(p.when) || filled(p.did) || filled(p.changed)
      : filled(p.when) && filled(p.did)
  );
  const blocks = offScreen.blocks.filter(filled);
  // Link and image are optional extras; name, what and learned are required.
  const labCards = scrapLab
    .filter((c) =>
      SHOW_DRAFTS
        ? filled(c.name) ||
          filled(c.what) ||
          filled(c.learned) ||
          filled(c.link) ||
          c.image
        : filled(c.name) && filled(c.what) && filled(c.learned)
    )
    .slice(0, 6);
  const nowItems = (
    [
      ["Learning", now.learning],
      ["Building", now.building],
      ["Availability", now.availability],
    ] as const
  ).filter(([, value]) => SHOW_DRAFTS || filled(value));

  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <RevealSection className="bg-cream">
          <Container className="pt-16 pb-24 md:pt-20">
            <h1
              data-reveal
              className="font-serif text-4xl font-light tracking-[-0.02em] text-burgundy md:text-6xl"
            >
              About
            </h1>

            {/* Opening */}
            {(opening.photo ||
              filled(opening.intro) ||
              filled(opening.lookingFor) ||
              SHOW_DRAFTS) && (
              <div className="mt-12 grid gap-10 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-14">
                <div>
                  {opening.photo ? (
                    <div className="relative aspect-square w-full max-w-72 overflow-hidden">
                      <Image
                        src={opening.photo.src}
                        alt={opening.photo.alt}
                        fill
                        quality={90}
                        unoptimized
                        priority
                        sizes="(min-width: 768px) 288px, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <DraftBlock text="[Draft: add a photo in src/content/about.ts]" />
                  )}
                </div>
                <div className="space-y-6">
                  <Field
                    value={opening.intro}
                    className="font-serif text-2xl font-light leading-snug text-ink md:text-3xl"
                  />
                  {(filled(opening.lookingFor) || SHOW_DRAFTS) && (
                    <div>
                      <p className={label}>Looking for</p>
                      <div className="mt-2">
                        <Field
                          value={opening.lookingFor}
                          className="text-[1.0625rem] leading-relaxed text-ink"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Container>
        </RevealSection>

        <div className="bg-cream">
          <Container className="pb-0">
            {/* Working with me */}
            <AboutSection id="working-with-me" title="Working with me" show={workRows.length > 0}>
              <WorkingWithMe rows={workRows} />
            </AboutSection>

            {/* My path */}
            <AboutSection
              id="my-path"
              title="My path"
              show={pathItems.length > 0}
            >
              {pathItems.length > 0 ? (
                <ol className="relative ml-2 space-y-12 border-l border-burgundy/40 pl-8">
                  {pathItems.map((item, i) => (
                    <li key={i} className="relative">
                      <span
                        aria-hidden
                        className="absolute top-1.5 -left-[2.4rem] size-3 rounded-full bg-burgundy"
                      />
                      <Field
                        value={item.when}
                        className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-burgundy"
                      />
                      <div className="mt-3 max-w-2xl space-y-4">
                        <Field
                          value={item.did}
                          className="text-[1.0625rem] leading-relaxed text-ink"
                        />
                        {(filled(item.changed) || SHOW_DRAFTS) && (
                          <div>
                            <p className={label}>What it changed</p>
                            <div className="mt-1.5">
                              <Field
                                value={item.changed}
                                className="text-[0.9375rem] leading-relaxed text-ink"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <DraftBlock text="[Draft: write this yourself] Timeline entries: when, what I did, what it changed." />
              )}
            </AboutSection>

            {/* Off the screen */}
            <AboutSection
              id="off-the-screen"
              title="Off the screen"
              show={blocks.length > 0 || offScreen.photos.length > 0}
            >
              {blocks.length > 0 ? (
                <div className="max-w-2xl space-y-4">
                  {blocks.map((text) => (
                    <p
                      key={text}
                      className="text-[1.0625rem] leading-relaxed text-ink"
                    >
                      {text}
                    </p>
                  ))}
                </div>
              ) : (
                <DraftBlock />
              )}
              {offScreen.photos.length > 0 ? (
                <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                  {offScreen.photos.map(({ src, alt }) => (
                    <li key={alt}>
                      <ZoomImage
                        cover
                        src={src}
                        alt={alt}
                        sizes="(min-width: 768px) 400px, 50vw"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                SHOW_DRAFTS && (
                  <div className="mt-10">
                    <DraftBlock text="[Draft: add photos in src/content/about.ts]" />
                  </div>
                )
              )}
            </AboutSection>

            {/* The scrap lab */}
            <AboutSection
              id="scrap-lab"
              title="The scrap lab"
              show={labCards.length > 0}
            >
              {labCards.length > 0 ? (
                <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {labCards.map((c, i) => (
                    <li key={i} className={`${card} flex flex-col`}>
                      {c.image && (
                        <div className="relative -mx-6 -mt-6 mb-6 aspect-[16/10] overflow-hidden border-b border-line">
                          <Image
                            src={c.image.src}
                            alt={c.image.alt}
                            fill
                            quality={90}
                            unoptimized
                            sizes="(min-width: 1280px) 400px, (min-width: 768px) 45vw, 100vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <Field value={c.name}>
                        {(name) => (
                          <h3 className="text-xl font-semibold tracking-tight text-ink">
                            {name}
                          </h3>
                        )}
                      </Field>
                      <dl className="mt-4 space-y-4">
                        <div>
                          <dt className={label}>What it was</dt>
                          <dd className="mt-1.5">
                            <Field
                              value={c.what}
                              className="text-[0.9375rem] leading-relaxed text-ink"
                            />
                          </dd>
                        </div>
                        <div>
                          <dt className={label}>
                            Why it stopped, what I learned
                          </dt>
                          <dd className="mt-1.5">
                            <Field
                              value={c.learned}
                              className="text-[0.9375rem] leading-relaxed text-ink"
                            />
                          </dd>
                        </div>
                      </dl>
                      {filled(c.link) && (
                        <a
                          href={c.link}
                          {...newTab}
                          className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-burgundy pointer-coarse:min-h-11"
                        >
                          View
                          <ExternalLink
                            aria-hidden
                            className="size-3.5"
                            strokeWidth={1.75}
                          />
                          <NewTabHint target="_blank" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <DraftBlock text="[Draft: write this yourself] Up to six cards: name, what it was, why it stopped and what I learned, link or screenshot." />
              )}
            </AboutSection>

            {/* Right now */}
            <AboutSection
              id="right-now"
              title="Right now"
              show={
                filled(now.learning) ||
                filled(now.building) ||
                filled(now.availability)
              }
            >
              <dl className="grid gap-8 md:grid-cols-3 md:gap-6">
                {nowItems.map(([name, value]) => (
                  <div key={name}>
                    <dt className={label}>{name}</dt>
                    <dd className="mt-2">
                      <Field
                        value={value}
                        className="text-[1.0625rem] leading-relaxed text-ink"
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            </AboutSection>

            {/* Outside design */}
            <AboutSection id="outside-design" title="Outside design" show={filled(outsideDesign)}>
              <Field value={outsideDesign} className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink" />
            </AboutSection>

            <div className="mt-24">
              <CaseFooter />
            </div>
          </Container>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
