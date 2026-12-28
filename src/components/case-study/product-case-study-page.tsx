import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import {
  loopChanged,
  loopDecisions,
  loopDecisionsIntro,
  loopDifferently,
  loopHook,
  loopIa,
  loopImpact,
  loopInsight,
  loopLeadership,
  loopOutcome,
  loopRole,
} from "@/content/loop";
import { RevealSection } from "../reveal-section";
import { CoverToggle, ProjectCover, type CoverName } from "../covers/project-cover";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { CaseSection } from "./blocks";
import { NextCaseStudy } from "./next-case-study";
import { KickerRow } from "./kicker-row";
import { CaseStudySidebar } from "./case-study-sidebar";
import { CaseTable } from "./case-table";
import { DecisionBlock } from "./decision";
import { ImpactFacts } from "./impact-facts";

type Props = {
  slug: string;
  eyebrow: string;
  title: string;
  meta: { label: string; value: string[] }[];
  hero: { src: StaticImageData; alt: string };
  /** An animated cover, shown instead of the hero image. `hero.alt` describes it. */
  cover?: CoverName;
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "role", label: "Role and constraints" },
  { id: "insight", label: "The insight" },
  { id: "impact", label: "Impact" },
  { id: "decisions", label: "Decisions" },
  { id: "ia-audit", label: "Information architecture" },
  { id: "changed-my-mind", label: "What changed my mind" },
  { id: "leadership", label: "Design leadership" },
  { id: "outcome", label: "Outcome" },
  { id: "differently", label: "What I would do differently" },
];

const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";
const monoLabel = "font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted";

function Paragraphs({ lines }: { lines: string[] }) {
  return lines
    .filter((line) => line.trim())
    .map((p) => (
      <p key={p} className="mt-4 text-[1.0625rem] leading-[1.7] text-ink first-of-type:mt-6">
        {p}
      </p>
    ));
}

function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-4 list-disc space-y-3 pl-6 text-[1.0625rem] leading-[1.7] text-ink marker:text-coal">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * Design-led case study for Loop. Same header, sidebar, headings, cards and
 * footer as the other case studies; the content comes from content/loop.ts.
 */
export function ProductCaseStudyPage({ slug, eyebrow, title, meta, hero, cover }: Props) {
  return (
    <div id="top">
      <SiteHeader progress />
      <KickerRow slug={slug} category={eyebrow} />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:grid lg:grid-cols-[240px_minmax(0,912px)] lg:gap-x-3 lg:px-9">
        <aside className="hidden lg:sticky lg:top-24 lg:mt-14 lg:block lg:self-start">
          <CaseStudySidebar sections={SECTIONS} />
        </aside>

        <main id="main-content" data-cursor="on-light" tabIndex={-1} className="min-w-0 focus:outline-none">
          <RevealSection as="header" data-spy-for="overview" className="pt-6 lg:pt-14">
            <h1 data-reveal className="max-w-3xl font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl lg:text-[4rem]">
              {title}
            </h1>

            <div data-reveal-block="meta" className={`mt-10 ${revealMask}`}>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
                {meta.map(({ label, value }) => (
                  <div key={label}>
                    <dt className={monoLabel}>{label}</dt>
                    <dd className="mt-3 text-[0.8125rem] leading-snug text-ink">
                      {value.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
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
              className="mt-8 h-auto w-full border border-coal"
            />
            )}
          </RevealSection>

          <CaseSection id="overview" eyebrow="Overview" title={loopHook.question}>
            <Paragraphs lines={loopHook.body} />
          </CaseSection>

          <CaseSection id="role" title="Role and constraints">
            <Paragraphs lines={loopRole.body} />
            <p className={`mt-8 ${monoLabel}`}>{loopRole.constraintsLabel}</p>
            <Bullets items={loopRole.constraints} />
          </CaseSection>

          <CaseSection id="insight" title="The insight">
            <Paragraphs lines={loopInsight} />
          </CaseSection>

          <CaseSection id="impact" title="Impact">
            <ImpactFacts facts={loopImpact} />
          </CaseSection>

          <CaseSection id="decisions" title="Decisions">
            <Paragraphs lines={[loopDecisionsIntro]} />
            <ul className="mt-10">
              {loopDecisions.map((d, i) => (
                <DecisionBlock key={d.title} index={i} title={d.title} rows={d.fields} />
              ))}
            </ul>
          </CaseSection>

          <CaseSection id="ia-audit" title="Information architecture audit">
            <Paragraphs lines={[loopIa.intro]} />
            <p className={`mt-8 ${monoLabel}`}>{loopIa.problemsLabel}</p>
            <Bullets
              items={loopIa.problems.map((p) => (
                <span key={p.lead}>
                  <strong className="font-semibold">{p.lead}.</strong> {p.text}
                </span>
              ))}
            />
            <p className={`mt-8 ${monoLabel}`}>{loopIa.fixLabel}</p>
            <CaseTable {...loopIa.fix} caption="The four dashboard layers" />
            <Paragraphs lines={loopIa.after} />
          </CaseSection>

          <CaseSection id="changed-my-mind" title="What changed my mind">
            <CaseTable {...loopChanged} caption="What changed my mind" />
          </CaseSection>

          <CaseSection id="leadership" title="Design leadership">
            <Paragraphs lines={loopLeadership} />
          </CaseSection>

          <CaseSection id="outcome" title="Outcome">
            <Paragraphs lines={loopOutcome} />
          </CaseSection>

          <CaseSection id="differently" title="What I would do differently">
            <Bullets items={loopDifferently} />
          </CaseSection>

        </main>
      </div>

      <div data-spy-for="differently">
        <NextCaseStudy slug={slug} />
      </div>

      <div data-spy-for="differently">
        <SiteFooter />
      </div>
    </div>
  );
}
