import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import { AskDohertyTrigger } from "@/components/ask-doherty/ask-doherty";
import { CaseCard, CaseEyebrow, CaseSection } from "@/components/case-study/blocks";
import { CaseStudySidebar, type CaseStudySection } from "@/components/case-study/case-study-sidebar";
import { RevealOnScroll } from "@/components/case-study/reveal-on-scroll";
import { ContactCta } from "@/components/contact-cta";
import { Mustache } from "@/components/icons/mustache";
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

/** Stagger for the hero's page-load entrance (`enter-up`): each index adds 80ms. */
const enterAt = (index: number) => ({ "--enter-index": index }) as CSSProperties;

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

        <main className="min-w-0">
          {/* Hero — counts as "Overview" for the scroll-spy. */}
          <header data-spy-for="overview" className="pt-14">
            <div style={enterAt(0)} className="enter-up">
              <CaseEyebrow>Zenvyra · Real Estate Proptech · 2026</CaseEyebrow>
            </div>
            <h1 style={enterAt(0)} className="enter-up mt-5 max-w-3xl font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-burgundy sm:text-5xl lg:text-[4rem]">
              Designing the trust layer for modern real estate.
            </h1>
            <p style={enterAt(1)} className="enter-up mt-6 inline-block rounded-full bg-burgundy px-4 py-2 font-mono text-[0.625rem] font-medium text-cream sm:text-[0.6875rem]">
              Design complete · Engagement paused before launch
            </p>

            <dl style={enterAt(2)} className="enter-up mt-10 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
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

            <Image
              src={hero}
              alt="Zenvyra homepage: “Tired of Ghost Listings?” headline above a search bar and an illustrated house."
              priority
              sizes="(min-width: 1024px) 912px, 100vw"
              style={enterAt(4)}
              className={`enter-up mt-8 h-auto w-full ${screenFrame}`}
            />
          </header>

          <CaseSection
            id="overview"
            eyebrow="Overview"
            title="How do you make trust visible before a buyer ever picks up the phone?"
          >
            <p className="mt-6 text-[1.0625rem] text-ink">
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
            animate
            eyebrow="The Trust Problem"
            title="Unverified agents turn every listing into a gamble — verification had to become the foundation, not a feature."
          >
            <p className="mt-6 text-[1.0625rem] leading-[1.7] text-ink">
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
                <figure
                  key={title}
                  className="grid items-end gap-5 md:grid-cols-[minmax(0,620fr)_minmax(0,272fr)]"
                >
                  <div data-animate="">{screen}</div>
                  <figcaption data-animate="" style={{ "--animate-delay": "100ms" } as CSSProperties}>
                    <h3 className="font-serif text-2xl font-light leading-[1.5] text-burgundy">{title}</h3>
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{caption}</p>
                  </figcaption>
                </figure>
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
            <div data-animate="" className="mt-8 grid gap-6 sm:grid-cols-2">
              {[
                { name: "Navy", hex: "#022658" },
                { name: "Teal", hex: "#1D9E75" },
              ].map(({ name, hex }) => (
                <div key={name}>
                  <div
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
            <p className="mt-3 text-[1.0625rem] text-ink">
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
              <CaseCard title="In progress when it paused" index={1}>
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
              <CaseCard title="For recruiters" index={1}>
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
            <div className="flex flex-col gap-6 bg-burgundy px-6 py-10 text-cream sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-12">
              <div>
                <h2 className="font-serif text-[1.625rem] font-light">Questions about this project?</h2>
                <p className="mt-3 text-[0.9375rem] text-cream/75">
                  Ask Doherty — trained on my actual project notes, not a polished recap.
                </p>
              </div>
              <AskDohertyTrigger className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 self-start bg-paper px-6 py-3 text-sm font-medium text-burgundy transition-colors hover:bg-cream sm:self-auto">
                <Mustache aria-hidden className="size-5" strokeWidth={1.5} />
                Ask Doherty
              </AskDohertyTrigger>
            </div>
          </div>
        </main>
      </div>

      <div data-spy-for="what-this-demonstrates">
        <ContactCta />
        <SiteFooter />
      </div>

      <RevealOnScroll />
    </div>
  );
}
