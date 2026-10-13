import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowLeft, CircleCheckBig, Handshake, MessageSquareCheck, Pencil, RotateCcw, type LucideIcon } from "lucide-react";
import { AskDohertyTrigger } from "@/components/ask-doherty/ask-doherty";
import { CaseCard, CaseEyebrow, CaseSection } from "@/components/case-study/blocks";
import { CaseStudySidebar, type CaseStudySection } from "@/components/case-study/case-study-sidebar";
import { ContactCta } from "@/components/contact-cta";
import { Mustache } from "@/components/icons/mustache";
import { RevealSection } from "@/components/reveal-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import hero from "@/assets/work/zenvyra/hero.webp";
import verificationLagos from "@/assets/work/zenvyra/agent-flow-3.png";
import documentUpload from "@/assets/work/zenvyra/agent-flow-4.png";
import verifiedProfile from "@/assets/work/zenvyra/agent-snapshot.png";
// TODO: still the 908px-wide export; swap in the original when it's added.
import entryPoint from "@/assets/work/zenvyra/entry-point-results.png";
import findVerifiedAgent from "@/assets/work/zenvyra/agent-directory.png";
import builtForAgents from "@/assets/work/zenvyra/Agent Profile - Edit.png";
import zenvyraFooter from "@/assets/work/zenvyra/footer.webp";

export const metadata: Metadata = {
  title: "Zenvyra case study — Nifemi Adetiba",
  description: "Designing the trust layer for modern real estate.",
};

// In scroll order. "What This Demonstrates" and the closing CTA have no link of
// their own; they count as "Shipped vs. Designed" for the scroll-spy.
const SECTIONS: CaseStudySection[] = [
  { id: "overview", label: "Overview" },
  { id: "the-trust-problem", label: "The Trust Problem" },
  { id: "the-verification-flow", label: "The Verification Flow" },
  { id: "entry-point", label: "Entry Point" },
  { id: "find-a-verified-agent", label: "Find a Verified Agent" },
  { id: "built-for-agents", label: "Built for Agents" },
  { id: "the-trust-process", label: "The Trust Process" },
  { id: "the-outcome", label: "The Outcome" },
  { id: "design-system", label: "Design System" },
  { id: "what-shipped", label: "Shipped vs. Designed" },
];

const META = [
  { label: "Role", value: ["Lead UX Designer"] },
  { label: "Timeline", value: ["8 weeks"] },
  { label: "Team", value: ["2 Developers", "1 Designer (Me)"] },
  { label: "Skills", value: ["Trust & Verification UX", "Design Systems"] },
];

const OVERVIEW = [
  { title: "The Problem", body: "Unverified agents, no way to tell a real listing from a risk." },
  { title: "The Work", body: "Verification flow, status states, and a trust pattern reusable across the platform." },
];

// The five steps of Zenvyra's "How Listing Works" page, labelled as in the design reference.
const TRUST_STEPS: { label: string; Icon: LucideIcon }[] = [
  { label: "Create a listing", Icon: Pencil },
  { label: "Submit for verification", Icon: MessageSquareCheck },
  { label: "Get approved", Icon: CircleCheckBig },
  { label: "Reach buyers & renters", Icon: Handshake },
  { label: "Manage and update", Icon: RotateCcw },
];

const screenFrame = "border border-burgundy";

/**
 * A full-width screen inside the burgundy frame, cropped to its first `cropTo`
 * source rows. The directory export's last pixel row is semi-transparent, which
 * would otherwise show as a faint line against the frame.
 */
function CroppedScreen({ src, alt, cropTo }: { src: StaticImageData; alt: string; cropTo: number }) {
  return (
    <div className={`relative mt-5 w-full overflow-hidden ${screenFrame}`} style={{ aspectRatio: `${src.width} / ${cropTo}` }}>
      <Image
        src={src}
        alt={alt}
        quality={90}
        sizes="(min-width: 1024px) 912px, 100vw"
        className="absolute inset-x-0 top-0 h-auto w-full"
      />
    </div>
  );
}

// Clips a trailing hero element so it rises into view like the headline's words.
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";

const FLOW = [
  {
    title: "Verification built on real regulatory credentials.",
    caption:
      "Designed for Lagos, where agents are licensed and regulated: license type, LASRERA permit, and ESVARBON registration separate a real agent from a listing name. The same flow adapts to any market that licenses its agents.",
    screen: (
      <Image
        src={verificationLagos}
        alt="Zenvyra agent verification, step 2: professional info form asking for license type, Lagos base, LASRERA permit and ESVARBON registration numbers."
        quality={90}
        sizes="(min-width: 1024px) 620px, 100vw"
        className={`h-auto w-full ${screenFrame}`}
      />
    ),
  },
  {
    title: "Document upload, one step at a time",
    caption:
      "Government ID, proof of address, and an optional ESVARBON certificate collected in a single, clearly labeled step.",
    screen: (
      <Image
        src={documentUpload}
        alt="Zenvyra agent verification, step 3: document upload with separate drop zones for government ID, proof of address and an optional ESVARBON certificate."
        quality={90}
        sizes="(min-width: 1024px) 620px, 100vw"
        className={`h-auto w-full ${screenFrame}`}
      />
    ),
  },
  {
    title: "The verified badge on the live profile",
    caption:
      "Rating, membership date, and verified credentials shown together, where a buyer would actually see them.",
    screen: (
      <div className={`flex aspect-[2/1] items-center justify-center bg-[#e8dce2] px-[9%] ${screenFrame}`}>
        <Image
          src={verifiedProfile}
          alt="Verified agent profile card for Guillemio Giovanni of ApexRealty Group, showing a Verified Agent badge, rating, membership date and verified credentials."
          quality={90}
          sizes="(min-width: 1024px) 520px, 85vw"
          className="h-auto w-full"
        />
      </div>
    ),
  },
];

export default function ZenvyraCaseStudy() {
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

          {/* Hero — counts as "Overview" for the scroll-spy. Same reveal as the
              homepage hero: headline words, then badge and metadata rise in from
              their masks, as one sequence on load. */}
          <RevealSection as="header" data-spy-for="overview" className="pt-6 lg:pt-14">
            <CaseEyebrow>Zenvyra · Real Estate Proptech · 2026</CaseEyebrow>
            <h1 data-reveal className="mt-5 max-w-3xl font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-burgundy sm:text-5xl lg:text-[4rem]">
              Designing the trust layer for modern real estate.
            </h1>
            <div className={`mt-6 ${revealMask}`}>
              <p data-reveal-trail className="inline-block rounded-full bg-burgundy px-4 py-2 font-mono text-[0.625rem] font-medium text-cream sm:text-[0.6875rem]">
                Design complete · Engagement paused before launch
              </p>
            </div>

            <div className={`mt-10 ${revealMask}`}>
              <dl data-reveal-trail className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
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
              alt="Zenvyra homepage: “Tired of Ghost Listings?” headline above a search bar and an illustrated house."
              priority
              sizes="(min-width: 1024px) 912px, 100vw"
              className={`mt-8 h-auto w-full ${screenFrame}`}
            />
          </RevealSection>

          <CaseSection
            id="overview"
            eyebrow="Overview"
            title="How do you make trust visible before a buyer ever picks up the phone?"
          >
            <p data-reveal className="mt-6 text-[1.0625rem] text-ink">
              Lead UX designer on a 3-person team, 8 weeks, mid-build engagement.
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-6">
              {OVERVIEW.map(({ title, body }) => (
                <div key={title}>
                  <h3 className="font-serif text-2xl font-light text-burgundy">{title}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">{body}</p>
                </div>
              ))}
            </div>
          </CaseSection>

          <CaseSection
            id="the-trust-problem"
            eyebrow="The Trust Problem"
            title="Unverified agents turn every listing into a gamble — so the entire platform had to be built on verification."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              Unverified agents make every listing a gamble. Buyers hesitate, deals slow, and the marketplace
              loses its one real advantage: confidence. Verification had to sit underneath every other feature:
              search, listings, agent profiles, so buyers could trust the platform before they trusted any
              individual agent.
            </p>
            <p data-reveal className="mt-2 text-[1.0625rem] leading-[1.7] text-ink">
              Zenvyra&rsquo;s entire value proposition rests on verification. Without it, listings compete on
              price. With it, they compete on trust.
            </p>
          </CaseSection>

          <CaseSection
            id="the-verification-flow"
            eyebrow="The Verification Flow"
            title="Three steps, each one earning trust before asking for more."
          >
            <div className="mt-10 flex flex-col gap-8">
              {FLOW.map(({ title, caption, screen }) => (
                // Each screen is its own reveal group, triggered as it scrolls in.
                <RevealSection
                  as="figure"
                  key={title}
                  className="grid items-end gap-5 md:grid-cols-[minmax(0,620fr)_minmax(0,272fr)]"
                >
                  {screen}
                  <figcaption>
                    <h3 data-reveal className="font-serif text-2xl font-light leading-[1.5] text-burgundy">
                      {title}
                    </h3>
                    <p data-reveal className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
                      {caption}
                    </p>
                  </figcaption>
                </RevealSection>
              ))}
            </div>
          </CaseSection>

          <CaseSection
            id="entry-point"
            divider
            eyebrow="Entry Point"
            title="Verification starts before you click a single listing."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              Most platforms verify agents after a buyer has already fallen for a listing, when trust is no
              longer optional but urgent. Zenvyra moves it earlier.
            </p>
            <p data-reveal className="mt-2 text-[1.0625rem] leading-[1.7] text-ink">
              The Verified Only toggle sits inside the primary search bar itself, next to price and location
              filters, so a buyer can filter out unverified listings before they see a single photo. Trust
              becomes something buyers can act on at the very start of their search.
            </p>
            <Image
              src={entryPoint}
              alt="Zenvyra search results with the Verified Only toggle in the top bar beside the price, beds and type filters, above a grid of listing cards."
              quality={90}
              sizes="(min-width: 640px) 520px, 100vw"
              className={`mt-5 h-auto w-full max-w-[520px] ${screenFrame}`}
            />
          </CaseSection>

          <CaseSection
            id="find-a-verified-agent"
            eyebrow="Find a Verified Agent"
            title="The badge means nothing if you can’t find the agents who earned it."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              A verification badge on one profile is a promise. A directory of verified agents, searchable by
              location, specialty, and rating, is proof the promise holds at scale. Each card shows active
              listings and a verified rating up front, so a buyer can judge an agent&rsquo;s track record
              before ever opening a conversation.
            </p>
            <CroppedScreen
              src={findVerifiedAgent}
              cropTo={1185}
              alt="Zenvyra “Find a Verified Agent (23 Available)” directory with search, location, specialty and rating filters above a grid of eight agent cards showing active listings and ratings."
            />
          </CaseSection>

          <CaseSection
            id="built-for-agents"
            eyebrow="Built for Agents"
            title="Listing a property should feel as considered as browsing one."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              A marketplace only works if both sides trust it. The agent-facing listing flow walks through
              media, property details, and location in the same clear, unhurried steps as the buyer
              experience, with a live preview panel so agents see exactly what a buyer will see before they
              publish. Nothing goes live without the agent knowing what it looks like first.
            </p>
            <Image
              src={builtForAgents}
              alt="Zenvyra “Add a Listing” form with media upload, property details, location and description sections beside a live preview card and a Publish Listing button."
              quality={90}
              sizes="(min-width: 1024px) 912px, 100vw"
              className={`mt-5 h-auto w-full ${screenFrame}`}
            />
          </CaseSection>

          <CaseSection
            id="the-trust-process"
            eyebrow="The Trust Process"
            title="Five steps, so “verified” stops being a buzzword"
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              A badge earns trust only if people understand what it took to get there. The How Listing Works
              page breaks the verification process into five visible steps, from submission to approval within
              24 hours, with a short FAQ underneath for the questions that come right after: how long does
              this take, is it free, can I edit a listing later. The process becomes the proof.
            </p>
            <ol className="mt-12 grid gap-8 md:grid-cols-5 md:gap-0">
              {TRUST_STEPS.map(({ label, Icon }, i) => (
                <li
                  key={label}
                  className="relative flex items-center gap-4 md:flex-col md:gap-3.5"
                >
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-burgundy text-cream">
                    <Icon aria-hidden className="size-6" strokeWidth={1.5} />
                  </span>
                  <span className="font-mono text-[0.625rem] font-medium uppercase tracking-[0.08em] text-burgundy md:text-center">
                    <span className="sr-only">Step {i + 1}: </span>
                    {label}
                  </span>
                  {i < TRUST_STEPS.length - 1 && (
                    // Hand-drawn-style connector to the next step; desktop only.
                    <svg
                      aria-hidden
                      viewBox="0 0 100 20"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute left-[calc(50%+2.5rem)] top-[18px] hidden h-5 w-[calc(100%-5rem)] text-burgundy/60 md:block"
                    >
                      <path
                        d={i % 2 === 0 ? "M0 12 C 30 -2, 60 22, 100 8" : "M0 8 C 30 22, 60 -2, 100 12"}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  )}
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection
            id="the-outcome"
            eyebrow="Conversion-Focused Footer"
            title="The outcome stated in the product’s own words"
          >
            <p data-reveal className="mt-3 text-[1.0625rem] text-ink">
              Zenvyra&rsquo;s footer puts the result of this work into one line: no fake agents, no ghost listings.
            </p>
            <Image
              src={zenvyraFooter}
              alt="Zenvyra site footer on navy: “No fake agents. No ghost listings.” above link columns and a large ZENVYRA wordmark."
              sizes="(min-width: 1024px) 912px, 100vw"
              className="mt-6 h-auto w-full border border-burgundy/40"
            />
            <div className="mt-10 border-t border-line pt-10">
              <RevealSection as="div" className="bg-burgundy px-6 py-10 text-center text-cream sm:px-12 sm:py-12">
                <h3 data-reveal className="font-serif text-[1.625rem] font-light">
                  No fake agents. No ghost listings
                </h3>
                <p data-reveal className="mx-auto mt-4 max-w-[46rem] text-base leading-relaxed text-cream/90">
                  That line appears on every page of the platform. It is not a tagline bolted on for marketing.
                  It is the design brief the entire system was built to satisfy, from the search bar to the
                  agent dashboard to the fee breakdown nobody has to ask for.
                </p>
              </RevealSection>
            </div>
          </CaseSection>

          <CaseSection
            id="design-system"
            eyebrow="Design System Snapshot"
            title="Navy and teal — institutional colors that read as trust before the copy does."
          >
            {/* Zenvyra brand colors: content, scoped to this snapshot only. */}
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {[
                { name: "Navy", hex: "#022658" },
                { name: "Teal", hex: "#1D9E75" },
              ].map(({ name, hex }) => (
                <div key={name}>
                  <div
                    aria-hidden
                    className="h-36 rounded-md transition-transform duration-200 ease-out hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100"
                    style={{ backgroundColor: hex }}
                  />
                  <p className="mt-4 flex justify-between text-sm text-ink">
                    <span>{name}</span>
                    <span>{hex}</span>
                  </p>
                </div>
              ))}
            </div>
          </CaseSection>

          <CaseSection
            id="what-shipped"
            divider
            eyebrow="What shipped vs. what's designed"
            title="The client rescoped mid-engagement; the design system was already complete and ready for handoff."
          >
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <CaseCard title="Fully designed, ready to build">
                <ul className="list-disc space-y-0.5 pl-5 marker:text-cream/70">
                  <li>Complete verification flow</li>
                  <li>Status states and review hierarchy</li>
                  <li>Verified profile pattern</li>
                  <li>Reusable trust components</li>
                </ul>
              </CaseCard>
              <CaseCard title="In progress when it paused">
                <ul className="list-disc space-y-0.5 pl-5 marker:text-cream/70">
                  <li>Implementation handoff</li>
                  <li>Production validation</li>
                </ul>
              </CaseCard>
            </div>
          </CaseSection>

          <CaseSection
            id="what-this-demonstrates"
            spyFor="what-shipped"
            divider
            eyebrow="What this demonstrates"
            title="From LASRERA credentials to the Verified Only toggle. A complete trust system designed in 8 weeks."
          >
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <CaseCard title="For founders">
                <p>
                  Designed the LASRERA/ESVARBON verification flow, the Verified Only search toggle, and the
                  agent listing preview panel as a solo designer in 8 weeks — moving from an open-ended trust
                  problem to a handoff-ready system.
                </p>
              </CaseCard>
              <CaseCard title="For recruiters">
                <p>
                  Sole UX designer on a live client engagement. Delivered the full verification flow,
                  status-state hierarchy, and reusable trust components. When the client rescoped priorities,
                  the design package held — nothing needed to be reworked for the new direction.
                </p>
              </CaseCard>
            </div>
          </CaseSection>

          {/* Everything below "What This Demonstrates" still counts as "Shipped vs. Designed" for the scroll-spy.
              Spacing lives inside this block so no gap is left uncovered. */}
          <div data-spy-for="what-shipped" className="border-t border-line pt-12 pb-20">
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

      <div data-spy-for="what-shipped">
        <ContactCta />
        <SiteFooter />
      </div>
    </div>
  );
}
