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

import hero from "@/assets/work/zenvyra/hero.webp";
import verificationLagos from "@/assets/work/zenvyra/verification-lagos.webp";
import documentUpload from "@/assets/work/zenvyra/document-upload.webp";
import verifiedProfile from "@/assets/work/zenvyra/verified-profile.png";
import zenvyraFooter from "@/assets/work/zenvyra/footer.webp";

export const metadata: Metadata = {
  title: "Zenvyra case study — Nifemi Adetiba",
  description: "Designing the trust layer for modern real estate.",
};

const SECTIONS: CaseStudySection[] = [
  { id: "overview", label: "Overview" },
  { id: "the-trust-problem", label: "The Trust Problem" },
  { id: "the-verification-flow", label: "The Verification Flow" },
  { id: "design-system", label: "Design System" },
  { id: "conversion-focused-footer", label: "Conversion-Focused Footer" },
  { id: "what-shipped", label: "What Shipped vs. Designed" },
  { id: "what-this-demonstrates", label: "What This Demonstrates" },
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
  { title: "The Outcome", body: "Fully designed and ready to build when the engagement paused." },
];

const screenFrame = "border border-burgundy";

// Clips a trailing hero element so it rises into view like the headline's words.
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";

const FLOW = [
  {
    title: "Verification built for Lagos real estate.",
    caption:
      "License type, LASRERA permit, and ESVARBON registration, the actual credentials that separate a real agent from a listing name.",
    screen: (
      <Image
        src={verificationLagos}
        alt="Zenvyra agent verification, step 2: professional info form asking for license type, Lagos base, LASRERA permit and ESVARBON registration numbers."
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
            <div className="mt-8 grid gap-8 md:grid-cols-3">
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
            title="Unverified agents turn every listing into a gamble — verification had to become the foundation, not a feature."
          >
            <p data-reveal className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
              Unverified agents make every listing a gamble. Buyers hesitate, deals slow, and the marketplace
              loses its one real advantage: confidence. Verification couldn&rsquo;t be a bolt-on. It had to be
              the foundation everything else stood on.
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
            id="design-system"
            divider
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
            id="conversion-focused-footer"
            divider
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
          </CaseSection>

          <CaseSection
            id="what-shipped"
            divider
            eyebrow="05. What shipped vs. what's designed"
            title="Fully designed and ready to build; paused when the client rescoped, not for lack of readiness."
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
            divider
            eyebrow="06. What this demonstrates"
            title="Turning an abstract trust problem into a buildable system, on my own timeline."
          >
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <CaseCard title="For founders">
                <p>
                  Owned the full trust-and-verification system solo — from a vague &lsquo;agents feel
                  unsafe&rsquo; problem to a shippable flow, in 8 weeks.
                </p>
              </CaseCard>
              <CaseCard title="For recruiters">
                <p>
                  Delivered production-ready design as the sole UX designer on a live client engagement — the
                  work held up even after the client&rsquo;s priorities shifted.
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
