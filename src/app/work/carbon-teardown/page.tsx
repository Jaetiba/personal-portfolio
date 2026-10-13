import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AskDohertyTrigger } from "@/components/ask-doherty/ask-doherty";
import { CaseCard, CaseEyebrow, CaseSection, DraftNote, DraftSection, SHOW_DRAFTS } from "@/components/case-study/blocks";
import { CaseStudySidebar, type CaseStudySection } from "@/components/case-study/case-study-sidebar";
import { LoanDashboardPhone } from "@/components/case-study/loan-dashboard";
import { ContactCta } from "@/components/contact-cta";
import { Mustache } from "@/components/icons/mustache";
import { RevealSection } from "@/components/reveal-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import hero from "@/assets/work/carbon/carbon-redesign.png";

export const metadata: Metadata = {
  title: "Carbon Teardown case study — Nifemi Adetiba",
  description: "Redesigning Carbon’s loan dashboard so a limit cut explains itself.",
};

// In scroll order. The hero counts as "Overview" for the scroll-spy.
// Draft sections (dev only) follow the case study template: Summary, Problem, Role & team,
// Approach, Challenges, Solution, Results & impact, Next steps. Fill them in, then they ship.
const SECTIONS: CaseStudySection[] = [
  { id: "overview", label: "Overview" },
  { id: "the-problem", label: "The Problem" },
  ...(SHOW_DRAFTS
    ? [
        { id: "approach", label: "Approach" },
        { id: "challenges", label: "Challenges" },
      ]
    : []),
  { id: "the-fix", label: "The Fix" },
  { id: "final-screens", label: "Final Screens" },
  ...(SHOW_DRAFTS
    ? [
        { id: "results-impact", label: "Results & Impact" },
        { id: "next-steps", label: "Next Steps" },
      ]
    : []),
  { id: "what-this-demonstrates", label: "What This Demonstrates" },
];

const META = [
  { label: "Role", value: ["UX Designer"] },
  { label: "Team", value: ["Solo, unsolicited teardown"] },
  { label: "Timeline", value: ["Under 1 day"] },
  { label: "Skills", value: ["Loan UX", "Transparency Design"] },
];

const OVERVIEW = [
  {
    title: "The Problem",
    body: "Loan limits dropped with no explanation on screen, leaving borrowers confused and distrustful.",
  },
  {
    title: "The Work",
    body: "A reason banner and a limit-deduction badge, placed exactly where the number itself changed.",
  },
  {
    title: "The Outcome",
    body: "A dashboard where every limit change explains itself, no support ticket required.",
  },
];

const FIXES = [
  {
    title: "A reason banner, inline with the limit.",
    body: "When a limit changes, the dashboard now states why in plain language: “Repaid 4 days late. Pay on time to recover it.” No digging through a notifications tab, no contacting support to ask what happened, the explanation sits right where the number changed.",
  },
  {
    title: "A limit deduction badge on the number itself.",
    body: "The dashboard shows the exact amount removed (-$100) directly next to the loan limit, so the change is visible at a glance, not just explained in a sentence someone might skim past.",
  },
];

const SCREENS = [
  {
    variant: "before" as const,
    title: "Before",
    label:
      "Carbon loan dashboard before the redesign: a $4,000 loan limit, a Get a loan now button and a repayment history list with Active, Due, Settled and Overdue badges.",
    body: "The loan dashboard shows the loan limit, a “Get a loan now” CTA, and a repayment history list with status badges (Active, Due, Settled, Overdue). No explanation appears anywhere for why a limit changed.",
  },
  {
    variant: "after" as const,
    title: "After",
    label:
      "Carbon loan dashboard after the redesign: a $4,000 loan limit with a -$100 deduction badge and a banner reading “Repaid 4 days late. Pay on time to recover it.” above the repayment history.",
    body: "The same dashboard now surfaces a reason banner above the limit and a limit-deduction badge inline with the number itself, so the “why” is answered before the borrower has to ask.",
  },
];

const screenFrame = "border border-burgundy";

// Clips a trailing hero element so it rises into view like the headline's words.
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";

export default function CarbonTeardownCaseStudy() {
  return (
    <div id="top">
      <SiteHeader />

      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:grid lg:grid-cols-[240px_minmax(0,912px)] lg:gap-x-3 lg:px-9">
        {/* Sticky within the grid row: pinned below the 64px header while the
            article scrolls, and released (not overlapping) when the article ends. */}
        <aside className="hidden lg:sticky lg:top-24 lg:mt-14 lg:block lg:self-start">
          <CaseStudySidebar sections={SECTIONS} backHref="/#selected-works" />
        </aside>

        <main id="main-content" tabIndex={-1} className="min-w-0 focus:outline-none">
          {/* Below lg the sidebar is hidden, so this is the way back on small screens. */}
          <Link
            href="/#selected-works"
            className="mt-4 inline-flex items-center gap-2.5 pointer-coarse:min-h-11 font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-ink lg:hidden"
          >
            <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
            Back to selected work
          </Link>

          <RevealSection as="header" data-spy-for="overview" className="pt-6 lg:pt-14">
            <CaseEyebrow>Fintech UX</CaseEyebrow>
            <h1 data-reveal className="mt-5 max-w-3xl font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-burgundy sm:text-5xl lg:text-[4rem]">
              Redesigning Carbon’s loan dashboard so a limit cut explains itself.
            </h1>
            <div className={`mt-6 ${revealMask}`}>
              <p data-reveal-trail className="inline-block rounded-full bg-burgundy px-4 py-2 font-mono text-[0.625rem] font-medium text-cream sm:text-[0.6875rem]">
                *This is an unsolicited design.
              </p>
            </div>

            <div className={`mt-10 ${revealMask}`}>
              <dl data-reveal-trail className="grid grid-cols-2 gap-x-6 gap-y-8 md:flex md:justify-between">
                {META.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">{label}</dt>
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

            <Image
              src={hero}
              alt="Carbon’s loan dashboard on a purple background: the before screen labelled “Before UX” beside the after screen labelled “After UX”."
              priority
              sizes="(min-width: 1024px) 912px, 100vw"
              className={`mt-8 h-auto w-full ${screenFrame}`}
            />
          </RevealSection>

          <CaseSection
            id="overview"
            eyebrow="Overview"
            title="How do you turn a loan limit cut from a silent penalty into something a borrower can actually trust?"
          >
            <p data-reveal className="mt-6 text-[1.0625rem] text-ink">
              Solo teardown, prompted by recurring app store complaints about unexplained limit cuts.
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
              {OVERVIEW.map(({ title, body }) => (
                <div key={title}>
                  <h3 className="font-serif text-2xl font-light text-burgundy">{title}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">{body}</p>
                </div>
              ))}
            </div>
          </CaseSection>

          <CaseSection
            id="the-problem"
            eyebrow="The Problem"
            title="A loan limit cut with no explanation reads like a broken promise."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              Borrowers on Carbon were seeing their loan limit drop between visits with nothing on screen to say
              why. No banner, no note, no link to an explanation, just a smaller number where a bigger one used
              to be. Reviews on the app store confirmed it wasn’t a one-off complaint: users assumed the app was
              broken, or worse, that the platform was quietly working against them.
            </p>
            <p data-reveal className="mt-2 text-[1.0625rem] leading-[1.7] text-ink">
              A loan limit isn’t just a number. It’s a signal of trust between the platform and the borrower.
              Cutting it without saying why doesn’t just confuse someone, it makes them question whether the
              platform is being straight with them at all.
            </p>
            <DraftNote
              prompts={[
                "Back up the homepage claim “A 4.4-star rating was hiding a 2.5-star problem”: which reviews, how many, and when you pulled them. Add a screenshot or a short quote.",
              ]}
            />
          </CaseSection>

          <DraftSection
            id="approach"
            eyebrow="Approach"
            title="How I went from complaints to a fix."
            prompts={[
              "Your strategy in two or three sentences: what you set out to fix and why.",
              "What research you did: how many app store reviews you read and what patterns you found.",
              "Tools or methods you used, if worth naming.",
            ]}
          />

          <DraftSection
            id="challenges"
            eyebrow="Challenges"
            title="What made this harder than it looks."
            prompts={[
              "One or two real trade-offs, for example explaining a cut without exposing how the credit logic works.",
              "What you chose not to change, and why.",
            ]}
          />

          <CaseSection id="the-fix" eyebrow="The Fix" title="Two additions turn a silent cut into an explained one.">
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              The redesign doesn’t touch the loan approval logic, it exposes it. Two changes, both placed exactly
              where the borrower is already looking:
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-6">
              {FIXES.map(({ title, body }) => (
                <div key={title}>
                  <h3 className="font-serif text-2xl font-light leading-[1.5] text-burgundy">{title}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">{body}</p>
                </div>
              ))}
            </div>
            <p data-reveal className="mt-8 text-[1.0625rem] leading-[1.7] text-ink">
              Together, these turn an opaque penalty into a legible one, and give the borrower something concrete
              to act on instead of just something to be upset about.
            </p>
          </CaseSection>

          <CaseSection id="final-screens" eyebrow="Final Screens" title="Before and after, side by side.">
            <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-x-8">
              {SCREENS.map(({ variant, title, label, body }) => (
                <figure key={variant}>
                  <LoanDashboardPhone variant={variant} label={label} />
                  <figcaption className="mt-8">
                    <h3 className="font-serif text-2xl font-light text-burgundy">{title}</h3>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">{body}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </CaseSection>

          <DraftSection
            id="results-impact"
            eyebrow="Results & Impact"
            title="What changed, and how I know."
            prompts={[
              "Real numbers only. This is an unsolicited teardown, so use evidence rather than invented KPIs: the review data behind the problem, any feedback you got, or the result you expect the change to drive.",
              "If anyone at Carbon or a peer reviewed it, add what they said.",
            ]}
          />

          <DraftSection
            id="next-steps"
            eyebrow="Next Steps"
            title="What I would do next."
            prompts={[
              "What you would test next, and how you would measure it.",
              "One thing you learned from doing the teardown.",
            ]}
          />

          <CaseSection
            id="what-this-demonstrates"
            divider
            eyebrow="What this demonstrates"
            title="From a scattered app store complaint to a shipped-ready fix, designed in a day."
          >
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <CaseCard title="For founders">
                <p>
                  Spotted a recurring trust problem in Carbon’s own app store reviews, without being asked, and
                  designed a fix scoped tightly enough to ship fast: a reason banner and a limit-deduction badge,
                  not a full dashboard overhaul.
                </p>
              </CaseCard>
              <CaseCard title="For recruiters">
                <p>
                  Solo, unsolicited teardown from review to redesign in under a day. Demonstrates the ability to
                  read real user complaints, isolate the actual UX failure behind them, and design a targeted fix
                  rather than a sprawling one.
                </p>
              </CaseCard>
            </div>
          </CaseSection>

          {/* Everything below the last section still counts as it for the scroll-spy.
              Spacing lives inside this block so no gap is left uncovered. */}
          <div data-spy-for="what-this-demonstrates" className="border-t border-line pt-12 pb-20">
            <RevealSection
              as="div"
              className="flex flex-col gap-6 bg-burgundy px-6 py-10 text-cream sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-12"
            >
              <div>
                <h2 data-reveal className="font-serif text-[1.625rem] font-light">
                  Questions about this project?
                </h2>
                <p data-reveal className="mt-3 text-[0.9375rem] text-cream/75">
                  Ask Doherty — trained on my actual project notes, not a polished recap.
                </p>
              </div>
              <AskDohertyTrigger className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 self-start bg-paper px-6 py-3 text-sm font-medium text-burgundy transition-colors hover:bg-cream sm:self-auto">
                <Mustache aria-hidden className="size-5" strokeWidth={1.5} />
                Ask Doherty
              </AskDohertyTrigger>
            </RevealSection>
          </div>
        </main>
      </div>

      <div data-spy-for="what-this-demonstrates">
        <ContactCta />
        <SiteFooter />
      </div>
    </div>
  );
}
