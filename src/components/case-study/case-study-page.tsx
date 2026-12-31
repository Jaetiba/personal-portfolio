import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import { BackLink } from "./back-link";
import { caseStudies, hasEvidence } from "@/content/case-studies";
import { RevealSection } from "../reveal-section";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { CaseCard, CaseSection, subLabel } from "./blocks";
import { NextCaseStudy } from "./next-case-study";
import { CaseFacts, type CaseFact } from "./case-facts";
import { CaseStudySidebar, type CaseStudySection } from "./case-study-sidebar";
import { CaseSummary } from "./case-summary";
import { Decision, decisionList } from "./decision";
import { ImpactFacts } from "./impact-facts";
import { CoverToggle, ProjectCover, type CoverName } from "../covers/project-cover";

export type CaseScreen = {
  id: string;
  title: string;
  media: ReactNode;
  /** Narrow media with the caption beside it (md and up). */
  side?: boolean;
};

type Props = {
  slug: string;
  title: string;
  meta: CaseFact[];
  hero: { src: StaticImageData; alt: string };
  /** An animated cover, shown instead of the hero image. `hero.alt` describes it. */
  cover?: CoverName;
  /** The one-line question under "Overview". */
  question: string;
  screens: CaseScreen[];
  /** Extra material after the last screen, inside "Final screens". */
  screensExtra?: ReactNode;
  /** Extra material at the end of "Problem", after the evidence and quotes (e.g. process screenshots). */
  problemExtra?: ReactNode;
  /** Whether the Problem section must carry evidence for a homepage claim (Carbon). */
  evidenceRequired?: boolean;
};

// Clips a trailing hero element so it rises into view like the headline's words.
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";
const filled = (lines: string[]) => lines.some((line) => line.trim());

function Paragraphs({ lines }: { lines: string[] }) {
  return lines
    .filter((line) => line.trim())
    .flatMap((line) => line.split(/\n\s*\n/))
    .map((p) => (
      <p key={p} className="mt-4 text-[1.0625rem] leading-[1.7] text-ink first-of-type:mt-6">
        {p}
      </p>
    ));
}

/** Plain text with its URLs turned into links. */
function Linkified({ text }: { text: string }) {
  return text.split(/(https?:\/\/\S+)/).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-coal underline underline-offset-2">
        {part}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ) : (
      part
    ),
  );
}

/** Shared case study layout: Context, Problem, Constraints, Decisions, Rejection states, Final screens, Outcome, What I would do differently. */
export function CaseStudyPage({ slug, title, meta, hero, cover, question, screens, screensExtra, problemExtra, evidenceRequired }: Props) {
  const c = caseStudies[slug];
  // Every decision that has been written. Parts that aren't written yet are left out, never shown as notes.
  const decisions = c.decisions.filter((d) => d.chosen.trim());
  const changes = c.changes ?? [];
  const quotes = c.quotes ?? [];
  const hasOutcome = filled(c.outcome) || c.outcomeLists.length > 0;

  // Which standard sections appear: only the ones with content.
  const sections: (CaseStudySection & { show: boolean })[] = [
    { id: "overview", label: "Overview", show: true },
    { id: "impact", label: "Impact", show: (c.impact ?? []).length > 0 },
    { id: "problem", label: "Problem", show: filled(c.problem) },
    { id: "constraints", label: "Constraints", show: filled(c.constraints) },
    { id: "research", label: "Research", show: !!c.research },
    { id: "decisions", label: "Decisions", show: decisions.length > 0 || changes.length > 0 },
    { id: "rejection-states", label: "Rejection and error states", show: filled(c.rejectionStates) },
    { id: "final-screens", label: "Final screens", show: true },
    { id: "outcome", label: "Outcome and status", show: hasOutcome },
    { id: "differently", label: "What I would do differently", show: filled(c.differently) },
  ];
  const visible = sections.filter((s) => s.show);
  const show = (id: string) => visible.some((s) => s.id === id);
  const lastId = visible.at(-1)!.id;

  return (
    <div id="top">
      <SiteHeader progress />
      <BackLink />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:grid lg:grid-cols-[240px_minmax(0,912px)] lg:gap-x-3 lg:px-9">
        {/* Sticky within the grid row: pinned near the top while the
            article scrolls, and released (not overlapping) when the article ends. */}
        <aside className="hidden lg:sticky lg:top-10 lg:mt-7 lg:block lg:self-start">
          <CaseStudySidebar sections={visible.map(({ id, label }) => ({ id, label }))} />
        </aside>

        <main id="main-content" data-cursor="on-light" tabIndex={-1} className="min-w-0 focus:outline-none">
          <RevealSection as="header" data-spy-for="overview" className="pt-2 lg:pt-4">
            <h1 data-reveal className="max-w-3xl text-balance font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl lg:text-[4rem]">
              {title}
            </h1>
            {c.status.trim() && <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{c.status}</p>}

            <div data-reveal-block="meta" className={`mt-10 ${revealMask}`}>
              <CaseFacts facts={meta} />
            </div>

            {cover ? (
              <div data-reveal-block="cover" className="relative mt-8 aspect-[4/3] w-full overflow-hidden sm:aspect-[3/2]">
                <ProjectCover name={cover} label={hero.alt} />
                <CoverToggle />
              </div>
            ) : (
            <Image
              src={hero.src}
              alt={hero.alt}
              data-reveal-block="cover"
              priority
              quality={90}
              unoptimized
              sizes="(min-width: 1024px) 912px, 100vw"
              className="mt-8 h-auto w-full"
            />
            )}
          </RevealSection>

          <CaseSummary slug={slug} />

          <CaseSection id="overview" title={question}>
            <Paragraphs lines={c.context.slice(0, 3)} />
          </CaseSection>

          {show("impact") && (
            <CaseSection id="impact" title="Impact">
              <ImpactFacts facts={c.impact ?? []} />
            </CaseSection>
          )}

          {show("problem") && (
            <CaseSection id="problem" title="Problem">
              <Paragraphs lines={c.problem} />
              {evidenceRequired && hasEvidence(slug) && (
                <div className="mt-10">
                  <p className={subLabel}>Evidence</p>
                  <ul className="mt-4 space-y-3 text-[0.9375rem] leading-relaxed text-ink">
                    {c.evidence.filter((line) => line.trim()).map((line) => (
                      <li key={line}>
                        <Linkified text={line} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {quotes.length > 0 && c.quotesLabel && (
                <p className={`mt-10 ${subLabel}`}>{c.quotesLabel}</p>
              )}
              {quotes.length > 0 && (
                <ul className={`${c.quotesLabel ? "mt-4" : "mt-8"} grid gap-x-12 gap-y-10 md:grid-cols-2`}>
                  {quotes.map((q) => (
                    <li key={q.name + q.date}>
                      <blockquote className="font-serif text-xl font-light leading-snug text-coal">“{q.text}”</blockquote>
                      <p className="mt-3 text-sm text-muted">
                        {q.name} · {q.store} · {q.date}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {problemExtra}
            </CaseSection>
          )}

          {show("constraints") && (
            <CaseSection id="constraints" title="Constraints">
              <Paragraphs lines={c.constraints} />
            </CaseSection>
          )}

          {show("research") && c.research && (
            <CaseSection id="research" title={c.research.heading}>
              <Paragraphs lines={[c.research.intro]} />
              <ImpactFacts facts={c.research.stats} />
              <Paragraphs lines={[c.research.closing]} />
            </CaseSection>
          )}

          {show("decisions") && (
            <CaseSection id="decisions" title="Decisions">
              {changes.length > 0 && (
                <>
                  <p className={`mt-6 ${subLabel}`}>What I changed</p>
                  <ol className="mt-4 list-decimal space-y-3 pl-6 text-[1.0625rem] leading-[1.7] text-ink">
                    {changes.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                </>
              )}
              {decisions.length > 0 && (
                <ul className={decisionList}>
                  {decisions.map((d) => (
                    <Decision key={d.title} decision={d} />
                  ))}
                </ul>
              )}
            </CaseSection>
          )}

          {show("rejection-states") && (
            <CaseSection id="rejection-states" title="Rejection and error states">
              <Paragraphs lines={c.rejectionStates} />
            </CaseSection>
          )}

          <CaseSection id="final-screens" title="Final screens">
            <div className="mt-10 flex flex-col gap-14 md:gap-16">
              {screens.map(({ id, title: screenTitle, media, side }) => {
                const caption = c.captions[id]?.trim();
                return (
                  <RevealSection
                    as="figure"
                    key={id}
                    className={side ? "grid items-end gap-6 md:grid-cols-[minmax(0,440px)_1fr] md:gap-8" : ""}
                  >
                    {media}
                    <figcaption className={side ? "" : "mt-6"}>
                      <h3 data-reveal className="font-serif text-2xl font-light leading-[1.4] text-coal">
                        {screenTitle}
                      </h3>
                      {caption?.split(/\n\s*\n/).map((p) => (
                        <p key={p} className="mt-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-ink">
                          {p}
                        </p>
                      ))}
                    </figcaption>
                  </RevealSection>
                );
              })}
              {screensExtra}
            </div>
          </CaseSection>

          {show("outcome") && (
            <CaseSection id="outcome" title="Outcome and status">
              {filled(c.outcome) && <Paragraphs lines={c.outcome} />}
              {c.outcomeLists.length > 0 && (
                <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
                  {c.outcomeLists.map(({ title: listTitle, items }) => (
                    <CaseCard key={listTitle} title={listTitle}>
                      <ul className="space-y-4 md:space-y-6">
                        {items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </CaseCard>
                  ))}
                </div>
              )}
            </CaseSection>
          )}

          {show("differently") && (
            <CaseSection id="differently" title="What I would do differently">
              <Paragraphs lines={c.differently} />
            </CaseSection>
          )}

          {/* Everything below the last section still counts as it for the scroll-spy. */}
        </main>
      </div>

      <div data-spy-for={lastId}>
        <NextCaseStudy slug={slug} />
      </div>

      <div data-spy-for={lastId}>
        <SiteFooter />
      </div>
    </div>
  );
}
