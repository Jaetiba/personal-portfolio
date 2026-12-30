import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import { BackLink } from "./back-link";
import { caseStudies, hasEvidence } from "@/content/case-studies";
import { RevealSection } from "../reveal-section";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { CaseCard, CaseSection, SHOW_DRAFTS, isClean } from "./blocks";
import { NextCaseStudy } from "./next-case-study";
import { CaseFacts, type CaseFact } from "./case-facts";
import { CaseStudySidebar, type CaseStudySection } from "./case-study-sidebar";
import { CaseSummary } from "./case-summary";
import { Decision, isCompleteDecision } from "./decision";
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

const screenFrame = "border border-coal clean:border-0";
// Clips a trailing hero element so it rises into view like the headline's words.
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";
const filled = (lines: string[]) => lines.some((line) => line.trim());
const DRAFT = "[Draft: write this yourself]";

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

function DraftBlock({ text = DRAFT }: { text?: string }) {
  if (!SHOW_DRAFTS) return null;
  return <p className="clean:hidden mt-6 border border-dashed border-coal/50 bg-paper p-5 font-mono text-xs text-coal">{text}</p>;
}

/** Shared case study layout: Context, Problem, Constraints, Decisions, Rejection states, Final screens, Outcome, What I would do differently. */
export function CaseStudyPage({ slug, title, meta, hero, cover, question, screens, screensExtra, problemExtra, evidenceRequired }: Props) {
  const c = caseStudies[slug];
  const clean = isClean(slug);
  const drafts = SHOW_DRAFTS && !clean;
  // Cleaned pages show every decision that has been written, without its unfinished parts.
  const decisions = clean ? c.decisions.filter((d) => d.chosen.trim()) : drafts ? c.decisions : c.decisions.filter(isCompleteDecision);
  const changes = c.changes ?? [];
  const quotes = c.quotes ?? [];
  const hasOutcome = filled(c.outcome) || c.outcomeLists.length > 0;

  // Which standard sections appear: filled ones always, empty ones only in dev (as drafts).
  const sections: (CaseStudySection & { show: boolean })[] = [
    { id: "overview", label: "Overview", show: true },
    { id: "impact", label: "Impact", show: (c.impact ?? []).length > 0 },
    { id: "problem", label: "Problem", show: filled(c.problem) || drafts },
    { id: "constraints", label: "Constraints", show: filled(c.constraints) || drafts },
    { id: "research", label: "Research", show: !!c.research },
    { id: "decisions", label: "Decisions", show: decisions.length > 0 || changes.length > 0 || drafts },
    { id: "rejection-states", label: "Rejection and error states", show: filled(c.rejectionStates) },
    { id: "final-screens", label: "Final screens", show: true },
    { id: "outcome", label: "Outcome and status", show: hasOutcome || drafts },
    { id: "differently", label: "What I would do differently", show: filled(c.differently) || drafts },
  ];
  const visible = sections.filter((s) => s.show);
  const show = (id: string) => visible.some((s) => s.id === id);
  const lastId = visible.at(-1)!.id;

  return (
    <div id="top" data-clean={clean || undefined}>
      <SiteHeader progress />
      <BackLink />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:grid lg:grid-cols-[240px_minmax(0,912px)] lg:gap-x-3 lg:px-9">
        {/* Sticky within the grid row: pinned near the top while the
            article scrolls, and released (not overlapping) when the article ends. */}
        <aside className="hidden lg:sticky lg:top-10 lg:mt-4 lg:block lg:self-start">
          <CaseStudySidebar sections={visible.map(({ id, label }) => ({ id, label }))} />
        </aside>

        <main id="main-content" data-cursor="on-light" tabIndex={-1} className="min-w-0 focus:outline-none">
          <RevealSection as="header" data-spy-for="overview" className="pt-2 lg:pt-4">
            <h1 data-reveal className="max-w-3xl text-balance font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl lg:text-[4rem]">
              {title}
            </h1>
            {c.status.trim() ? (
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{c.status}</p>
            ) : (
              SHOW_DRAFTS && (
                <p className="mt-5 font-mono text-xs text-coal">
                  [Draft: say where the project stands, as a sentence, in src/content/case-studies.ts]
                </p>
              )
            )}

            <div data-reveal-block="meta" className={`mt-10 ${revealMask}`}>
              <CaseFacts facts={meta} />
            </div>

            {cover ? (
              <div data-reveal-block="cover" className={`relative mt-8 aspect-[4/3] w-full overflow-hidden sm:aspect-[3/2] ${screenFrame}`}>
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
              className={`mt-8 h-auto w-full ${screenFrame}`}
            />
            )}
          </RevealSection>

          <CaseSummary slug={slug} />

          <CaseSection id="overview" eyebrow="Overview" title={question}>
            {filled(c.context) ? <Paragraphs lines={c.context.slice(0, 3)} /> : <DraftBlock />}
          </CaseSection>

          {show("impact") && (
            <CaseSection id="impact" title="Impact">
              <ImpactFacts facts={c.impact ?? []} />
            </CaseSection>
          )}

          {show("problem") && (
            <CaseSection id="problem" title="Problem">
              {filled(c.problem) ? <Paragraphs lines={c.problem} /> : <DraftBlock />}
              {evidenceRequired && (
                <div className="mt-8 border-l-4 border-lime pl-5 clean:mt-10 clean:border-0 clean:pl-0">
                  <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted clean:font-sans clean:text-sm clean:normal-case clean:tracking-normal">Evidence</p>
                  {hasEvidence(slug) ? (
                    <>
                      <ul className="mt-4 space-y-3 text-[0.9375rem] leading-relaxed text-ink">
                        {c.evidence.filter((line) => line.trim()).map((line) => (
                          <li key={line}>
                            <Linkified text={line} />
                          </li>
                        ))}
                      </ul>
                      <DraftBlock text="[Reminder, dev only: Re-check the live Play Store rating before publishing.]" />
                    </>
                  ) : (
                    <DraftBlock text="[Draft: which reviews, how many, and when you pulled them. The homepage claim stays hidden until this is filled.]" />
                  )}
                </div>
              )}
              {quotes.length > 0 && c.quotesLabel && (
                <p className="mt-8 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">{c.quotesLabel}</p>
              )}
              {quotes.length > 0 && (
                <ul className={`${c.quotesLabel ? "mt-4" : "mt-8"} grid gap-x-12 gap-y-10 md:grid-cols-2`}>
                  {quotes.map((q) => (
                    <li key={q.name + q.date} className="border-l-4 border-lime pl-6">
                      <blockquote className="font-serif text-xl font-light leading-snug text-coal">“{q.text}”</blockquote>
                      <p className="mt-4 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">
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
              {filled(c.constraints) ? <Paragraphs lines={c.constraints} /> : <DraftBlock />}
            </CaseSection>
          )}

          {show("research") && c.research && (
            <CaseSection id="research" eyebrow="Research" title={c.research.heading}>
              <Paragraphs lines={[c.research.intro]} />
              <ImpactFacts facts={c.research.stats} />
              <Paragraphs lines={[c.research.closing]} />
            </CaseSection>
          )}

          {show("decisions") && (
            <CaseSection id="decisions" title="Decisions">
              {changes.length > 0 && (
                <>
                  <p className="mt-6 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted clean:font-sans clean:text-sm clean:normal-case clean:tracking-normal">What I changed</p>
                  <ol className="mt-4 list-decimal space-y-3 pl-6 text-[1.0625rem] leading-[1.7] text-ink">
                    {changes.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                </>
              )}
              {decisions.length > 0 ? (
                <ul className="mt-10 clean:mt-12 clean:space-y-11 clean:md:space-y-16">
                  {decisions.map((d, i) => (
                    <Decision key={i} decision={d} index={i} clean={clean} />
                  ))}
                </ul>
              ) : (
                changes.length === 0 && <DraftBlock />
              )}
            </CaseSection>
          )}

          {show("rejection-states") && (
            <CaseSection id="rejection-states" title="Rejection and error states">
              <Paragraphs lines={c.rejectionStates} />
            </CaseSection>
          )}

          <CaseSection id="final-screens" title="Final screens">
            <div className="mt-10 flex flex-col gap-14">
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
                      {caption ? (
                        caption.split(/\n\s*\n/).map((p) => (
                          <p key={p} className="mt-3 text-[0.9375rem] leading-relaxed text-ink">
                            {p}
                          </p>
                        ))
                      ) : (
                        <DraftBlock text="[Draft: write your reasoning for this screen]" />
                      )}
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
                      <ul className="divide-y divide-(--hairline) border-y border-(--hairline) clean:space-y-4 clean:divide-y-0 clean:border-0 clean:md:space-y-6">
                        {items.map((item) => (
                          <li key={item} className="py-4 clean:py-0">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </CaseCard>
                  ))}
                </div>
              )}
              {!filled(c.outcome) && c.outcomeLists.length === 0 && <DraftBlock />}
            </CaseSection>
          )}

          {show("differently") && (
            <CaseSection id="differently" title="What I would do differently">
              {filled(c.differently) ? <Paragraphs lines={c.differently} /> : <DraftBlock />}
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
