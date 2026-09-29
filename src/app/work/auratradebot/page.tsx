import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AskDohertyTrigger } from "@/components/ask-doherty/ask-doherty";
import { CaseCard, CaseEyebrow, CaseSection } from "@/components/case-study/blocks";
import { CaseStudySidebar, type CaseStudySection } from "@/components/case-study/case-study-sidebar";
import { ContactCta } from "@/components/contact-cta";
import { Mustache } from "@/components/icons/mustache";
import { RevealSection } from "@/components/reveal-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import hero from "@/assets/work/aura-hero.png";
import dashboard from "@/assets/work/aura-dashboard-quick-look.png";
import control from "@/assets/work/aura-control.png";
import footer from "@/assets/work/aura-footer.png";

export const metadata: Metadata = {
  title: "AURA TradeBot case study — Nifemi Adetiba",
  description: "Designing trust into an automated trading bot.",
};

// In scroll order. The hero counts as "Overview" for the scroll-spy.
const SECTIONS: CaseStudySection[] = [
  { id: "overview", label: "Overview" },
  { id: "the-problem", label: "The Problem" },
  { id: "the-design-approach", label: "The Design Approach" },
  { id: "final-screens", label: "Final Screens" },
  { id: "what-this-demonstrates", label: "What This Demonstrates" },
];

const META = [
  { label: "Role", value: ["UI/UX Designer"] },
  { label: "Skills", value: ["Trading UX", "Onboarding", "Design Systems"] },
  { label: "Team", value: ["1 Designer (me)", "1 Frontend Developer"] },
];

const OVERVIEW = [
  {
    title: "The Problem",
    body: "Users distrust automated trading bots. Brokerless setups, black box logic, and no way to intervene mid-trade erode confidence before anyone even signs up.",
  },
  {
    title: "The Work",
    body: "A progressive trust funnel: paper trading first, user-controlled parameters, and a transparent monitoring dashboard that shows what the bot is doing and why.",
  },
  {
    title: "The Outcome",
    body: "A trading experience where users stay in control at every stage, from first simulation to live execution. The focus is on building trust through transparency, not persuasion.",
  },
];

const APPROACH = [
  {
    title: "Choose your mode and set your parameters.",
    body: "Users start in paper trading mode: simulated trades with real market data but no real money at risk. They set their own risk tolerance, choose which assets to track, and define stop-loss thresholds before a single trade executes. The bot doesn’t decide for them; it operates within the boundaries they draw. When they’re ready, switching to live mode is a deliberate, reversible choice, not a default they got opted into.",
  },
  {
    title: "Monitor with clarity — see what the bot is doing, and why.",
    body: "The monitoring dashboard doesn’t just show profit and loss. It surfaces the bot’s reasoning: why it entered a position, what signal triggered a sell, where the user’s parameters constrained a decision it would have otherwise made. Every action links back to a rule the user set, so nothing feels like a black box.",
  },
];

const SCREENS = [
  {
    image: hero,
    alt: "AURA TradeBot landing page: “Trade automatically. Stay in control.” headline beside a candlestick chart with entry, stop, and take-profit markers.",
    title: "Landing Page Hero",
    body: "The hero section introduces AURA TradeBot’s value proposition: automated trading that keeps the user in control, with a clear CTA to start in paper trading mode, lowering the barrier to entry.",
  },
  {
    image: dashboard,
    alt: "AURA TradeBot monitoring dashboard showing why the bot entered a trade, current risk exposure, daily drawdown, an emergency stop control, and the full trade history.",
    title: "Monitoring Dashboard",
    body: "The live monitoring view surfaces the bot’s reasoning alongside every trade: what triggered the action, which user-defined parameter constrained it, and how it maps to the user’s risk tolerance settings.",
  },
  {
    image: control,
    alt: "Comparison table: “With AURA TradeBot” lists explicit paper/live mode choice, opt-in live trading, restricted API scopes, user-defined limits, and drawdown-focused reporting, against “Typical Trading Bots” with opaque logic, default-live accounts, broad API scopes, fixed risk parameters, and hidden drawdowns.",
    title: "AURA TradeBot vs. Common Pitfalls",
    body: "A direct comparison showing how AURA TradeBot addresses the trust failures that plague most automated trading products — transparency over opacity, user control over blind delegation.",
  },
  {
    image: footer,
    alt: "AURA TradeBot site footer on a black-to-blue gradient: “Be first to try transparent automated trading.” above a waitlist form, utility links, and a large AURA wordmark reading “Trading you can see into.”",
    title: "Footer: a bold, conversion-focused endpoint.",
    body: "Instead of trailing off into standard link lists, the footer restates the brand at full scale and gives visitors one clear action: join the waitlist. Everything above builds trust; the footer is where that trust converts. Utility links (terms, safety, socials) still live here, but they sit quietly beneath the primary CTA, not competing with it.",
  },
];

const screenFrame = "border border-burgundy";

// Clips a trailing hero element so it rises into view like the headline's words.
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";

export default function AuraTradeBotCaseStudy() {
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
              Designing trust into an automated trading bot.
            </h1>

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
              alt="AURA TradeBot landing page: “Trade automatically. Stay in control.” headline beside a candlestick chart with entry, stop, and take-profit markers."
              priority
              sizes="(min-width: 1024px) 912px, 100vw"
              className={`mt-8 h-auto w-full ${screenFrame}`}
            />
          </RevealSection>

          <CaseSection
            id="overview"
            eyebrow="Overview"
            title="How do you get someone to hand a bot control of their money without losing control of the decision?"
          >
            <p data-reveal className="mt-6 text-[1.0625rem] text-ink">
              A team of 2, designing trust into every step of the AURA TradeBot experience from first simulation to
              live execution.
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
            title="Automated trading has a trust problem before it has a features problem."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              People don’t avoid trading bots because they don’t work. They avoid them because the category has
              trained them to be skeptical. Brokerless setups that feel like scams. Dashboards that show outcomes
              but never reasoning. Bots that execute trades with no way for the user to pause, adjust, or understand
              what just happened. The pattern is always the same: hand over your money, hope for the best, and find
              out later whether the bot made good decisions or terrible ones.
            </p>
            <p data-reveal className="mt-2 text-[1.0625rem] leading-[1.7] text-ink">
              Trust isn’t a feature you bolt on after launch. It’s the thing that determines whether someone even
              gets past the landing page. For AURA TradeBot, the design challenge wasn’t making the bot smarter; it
              was making it legible enough that a skeptical user would give it a chance in the first place.
            </p>
          </CaseSection>

          <CaseSection
            id="the-design-approach"
            eyebrow="The Design Approach"
            title="A path from paper trading to live, entirely on the user’s terms."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              The core insight was simple: don’t ask for trust upfront. Let the user build it at their own pace
              through a three-step progression — choose your mode, set your parameters, monitor with clarity.
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-6">
              {APPROACH.map(({ title, body }) => (
                <div key={title}>
                  <h3 className="font-serif text-2xl font-light leading-[1.5] text-burgundy">{title}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">{body}</p>
                </div>
              ))}
            </div>
            <p data-reveal className="mt-8 text-[1.0625rem] leading-[1.7] text-ink">
              The result is a system where someone can stay in paper mode for as long as they need, watching the bot
              prove itself with their own parameters before they ever risk real capital. Trust isn’t asked for — it’s
              earned through legibility.
            </p>
          </CaseSection>

          <CaseSection id="final-screens" eyebrow="Final Screens" title="The landing page, end to end.">
            <div className="mt-10 flex flex-col gap-14">
              {SCREENS.map(({ image, alt, title, body }) => (
                <RevealSection as="figure" key={title}>
                  <Image
                    src={image}
                    alt={alt}
                    sizes="(min-width: 1024px) 912px, 100vw"
                    className={`h-auto w-full ${screenFrame}`}
                  />
                  <figcaption className="mt-6">
                    <h3 data-reveal className="font-serif text-2xl font-light text-burgundy">
                      {title}
                    </h3>
                    <p data-reveal className="mt-3 text-[0.9375rem] leading-relaxed text-ink">
                      {body}
                    </p>
                  </figcaption>
                </RevealSection>
              ))}
            </div>
          </CaseSection>

          <CaseSection
            id="what-this-demonstrates"
            divider
            eyebrow="What this demonstrates"
            title="Trust built into the product, not bolted on after."
          >
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <CaseCard title="For founders">
                <p>
                  Designed a full trust-building funnel for a product category people are inherently skeptical of,
                  from first landing to live trading. The progression from paper trading to live execution gives
                  users control at every step, turning a high-friction signup into a gradual commitment.
                </p>
              </CaseCard>
              <CaseCard title="For recruiters">
                <p>
                  Shows fintech UX judgment applied to a genuinely high-stakes product — automated money movement —
                  not just visual polish. The design decisions here are about reducing real anxiety around real
                  money, not styling a dashboard.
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
