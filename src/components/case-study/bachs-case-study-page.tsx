import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  PROTOTYPE_URL,
  bachsDecisions,
  bachsDesign,
  bachsFounder,
  bachsMeasure,
  bachsMeta,
  bachsMoments,
  bachsOverview,
  bachsShipping,
  bachsStatus,
  bachsTitle,
  bachsUnknown,
  bachsWhy,
} from "@/content/bachs";
import { newTab } from "@/content/site";
import { RevealSection } from "../reveal-section";
import { SiteFooter } from "../site-footer";
import { SiteHeader } from "../site-header";
import { CaseSection } from "./blocks";
import { CaseFacts } from "./case-facts";
import { CaseStudySidebar } from "./case-study-sidebar";
import { CaseTable } from "./case-table";
import { DecisionBlock } from "./decision";
import { ImpactFacts } from "./impact-facts";
import { KickerRow } from "./kicker-row";
import { ZoomImage } from "./lightbox";
import { NextCaseStudy } from "./next-case-study";

import buyInsideApp from "@/assets/work/bachs/buy-inside-app.webp";
import checkout from "@/assets/work/bachs/checkout.webp";
import createCreditType from "@/assets/work/bachs/create-credit-type.webp";
import customerCredits from "@/assets/work/bachs/customer-credits.webp";
import founderHistory from "@/assets/work/bachs/founder-history.webp";
import imageMade from "@/assets/work/bachs/image-made.webp";
import includeCredits from "@/assets/work/bachs/include-credits.webp";
import sandboxCustomer from "@/assets/work/bachs/sandbox-customer.webp";
import sandboxPortal from "@/assets/work/bachs/sandbox-portal.webp";
import testBeforePublish from "@/assets/work/bachs/test-before-publish.webp";
import twoCreditTypes from "@/assets/work/bachs/two-credit-types.webp";
import twoCreditsShort from "@/assets/work/bachs/two-credits-short.webp";

const SHOTS: Record<string, { src: StaticImageData; alt: string }> = {
  "create-credit-type": {
    src: createCreditType,
    alt: "Create credit type panel for Image credits, with three actions, their costs and code names.",
  },
  "include-credits": {
    src: includeCredits,
    alt: "Product form with Include credits switched on. Customers get 1,000 image credits. An image costs 5, an upscale 2 and a video 20. Unused credits roll over up to 200. A phone preview shows the checkout and the pack offered when credits run out.",
  },
  "two-credit-types": {
    src: twoCreditTypes,
    alt: "The same form with Image credits and Video credits both chosen: 1,000 image credits and 100 video credits, each with its own action costs.",
  },
  "test-before-publish": {
    src: testBeforePublish,
    alt: "Test before publishing panel. A test image took 5 credits and the test customer’s balance is now 995. The Publish button is on.",
  },
  checkout: {
    src: checkout,
    alt: "Checkout for the $10 Creator plan, with two added lines: Image credits, 1,000 every month, and Unused credits, up to 200 roll over.",
  },
  "two-credits-short": {
    src: twoCreditsShort,
    alt: "Pixel AI with a blocky unfinished picture and a card that says Two credits short, with three of five credit squares filled and a Buy more credits button.",
  },
  "buy-inside-app": {
    src: buyInsideApp,
    alt: "Buy credits panel open inside Pixel AI: 500 credits for $5.00 that never expire, a test card, and options for bank transfer and crypto. It says Secured by Bachs.",
  },
  "image-made": {
    src: imageMade,
    alt: "Pixel AI showing the finished picture of a red fox in the snow, with 498 credits left.",
  },
  "customer-credits": {
    src: customerCredits,
    alt: "Aisha’s credits in the customer portal: 498 image credits, the next 1,000 on January 1, 2027, and a history of each action with its cost and the balance after it.",
  },
  "founder-history": {
    src: founderHistory,
    alt: "The founder’s customer page for Aisha, open at Credit history. The last image is expanded and shows 3 credits taken from the monthly plan and 2 from the pack.",
  },
  "sandbox-customer": {
    src: sandboxCustomer,
    alt: "A customer page in the Bachs sandbox showing revenue and one $10.00 payment, with no credit balance. IDs are removed.",
  },
  "sandbox-portal": {
    src: sandboxPortal,
    alt: "The Bachs sandbox customer portal, showing No subscriptions and No invoices yet.",
  },
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "why", label: "Why it matters" },
  { id: "founder", label: "Using Bachs first" },
  { id: "design", label: "The design" },
  { id: "decisions", label: "Decisions" },
  { id: "shipping", label: "Shipping it" },
  { id: "measure", label: "Measuring it" },
  { id: "unknown", label: "What I don’t know" },
];
const LAST = "unknown";

const wide = "(min-width: 1024px) 912px, 100vw";
const half = "(min-width: 1024px) 444px, 100vw";
const revealMask = "-mb-[0.12em] overflow-clip pb-[0.12em]";
const monoLabel = "font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted";
const subTitle = "font-serif text-2xl font-light leading-[1.4] text-coal";

/** Text with [words](https://address) turned into links. */
function Rich({ text }: { text: string }): ReactNode {
  return text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (!link) return part;
    return (
      <a key={i} href={link[2]} {...newTab} className="text-coal underline underline-offset-2">
        {link[1]}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  });
}

function Paragraphs({ lines }: { lines: string[] }) {
  return lines.map((p) => (
    <p key={p} className="mt-4 max-w-[44rem] text-[1.0625rem] leading-[1.7] text-ink first-of-type:mt-6">
      <Rich text={p} />
    </p>
  ));
}

function Shot({ id, caption, sizes = wide }: { id: string; caption: string; sizes?: string }) {
  const { src, alt } = SHOTS[id];
  return (
    <figure>
      <ZoomImage src={src} sizes={sizes} alt={alt} />
      <figcaption className="mt-3 max-w-[44rem] text-sm leading-relaxed text-muted">{caption}</figcaption>
    </figure>
  );
}

function PrototypeLink() {
  return (
    <a
      href={PROTOTYPE_URL}
      {...newTab}
      className="group mt-8 inline-flex min-h-11 items-center gap-1.5 text-lg font-medium text-coal underline decoration-1 underline-offset-4"
    >
      Try the prototype
      <ArrowUpRight
        aria-hidden
        className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        strokeWidth={1.75}
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** The Bachs credit billing concept: what Bachs does and why it matters, then the design. All copy is in content/bachs.ts. */
export function BachsCaseStudyPage({ slug, eyebrow }: { slug: string; eyebrow: string }) {
  return (
    <div id="top">
      <SiteHeader progress />
      <KickerRow slug={slug} category={eyebrow} />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:grid lg:grid-cols-[240px_minmax(0,912px)] lg:gap-x-3 lg:px-9">
        <aside className="hidden lg:sticky lg:top-10 lg:mt-14 lg:block lg:self-start">
          <CaseStudySidebar sections={SECTIONS} />
        </aside>

        <main id="main-content" data-cursor="on-light" tabIndex={-1} className="min-w-0 focus:outline-none">
          <RevealSection as="header" data-spy-for="overview" className="pt-6 lg:pt-14">
            <h1 data-reveal className="max-w-3xl text-balance font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl lg:text-[4rem]">
              {bachsTitle}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{bachsStatus}</p>

            <div data-reveal-block="meta" className={`mt-10 ${revealMask}`}>
              <CaseFacts facts={bachsMeta} />
            </div>
          </RevealSection>

          <CaseSection id="overview" title={bachsOverview.title}>
            <Paragraphs lines={bachsOverview.body} />
            <h3 className={`mt-14 ${subTitle}`}>{bachsOverview.creditsTitle}</h3>
            <Paragraphs lines={bachsOverview.credits} />
          </CaseSection>

          <CaseSection id="why" title={bachsWhy.title}>
            <Paragraphs lines={bachsWhy.body} />
            <h3 className={`mt-14 ${subTitle}`}>{bachsWhy.evidenceTitle}</h3>
            <Paragraphs lines={bachsWhy.evidence} />
            <ImpactFacts facts={bachsWhy.stats} open />
            <Paragraphs lines={bachsWhy.close} />
          </CaseSection>

          <CaseSection id="founder" title={bachsFounder.title}>
            <Paragraphs lines={bachsFounder.body} />
            <CaseTable {...bachsFounder.table} caption="What I found in the Bachs sandbox" />
            <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-6">
              {bachsFounder.images.map((shot) => (
                <Shot key={shot.id} {...shot} sizes={half} />
              ))}
            </div>
            <div className="mt-8">
              <Paragraphs lines={bachsFounder.after} />
            </div>
          </CaseSection>

          <CaseSection id="design" title={bachsDesign.title}>
            <Paragraphs lines={bachsDesign.film} />
            {/* The film has music but no speech; every word in it is on screen. */}
            <div data-reveal-block="cover" className="mt-8">
              <video
                controls
                playsInline
                preload="none"
                poster="/work/bachs/film-poster.jpg"
                width={1920}
                height={1080}
                aria-label="57-second film with music. A song stops because the customer is two credits short. The founder switches on credits in Bachs, prices each action, adds a second credit type, lets unused credits roll over and sells it with one link. The customer gets a warning, then pays inside the app through Bachs Elements, which takes the app’s own colours and font. The song finishes, and both sides see the same 498 credits."
                className="block aspect-video h-auto w-full border border-coal bg-[#eef0fb]"
              >
                <source src="/work/bachs/film.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="mt-8">
              <Paragraphs lines={bachsDesign.intro} />
            </div>
            {bachsMoments.map((m, i) => (
              <section key={m.title} className="mt-16 border-t border-line pt-8">
                <p className={monoLabel}>Moment {i + 1}</p>
                <h3 className="mt-3 font-serif text-[1.75rem] font-light leading-[1.3] text-coal md:text-[2rem]">{m.title}</h3>
                <Paragraphs lines={m.before} />
                <div className="mt-8 flex flex-col gap-10">
                  {m.images.map((shot) => (
                    <Shot key={shot.id} {...shot} />
                  ))}
                </div>
                {m.after && (
                  <div className="mt-10">
                    <Paragraphs lines={m.after} />
                  </div>
                )}
                {m.more && (
                  <div className="mt-8 flex flex-col gap-10">
                    {m.more.map((shot) => (
                      <Shot key={shot.id} {...shot} />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </CaseSection>

          <CaseSection id="decisions" title="Decisions">
            <ul className="mt-14 mb-6 space-y-20 md:mt-20 md:mb-14 md:space-y-32">
              {bachsDecisions.map((d, i) => (
                <DecisionBlock key={d.title} index={i} title={d.title} rows={d.fields} open />
              ))}
            </ul>
          </CaseSection>

          <CaseSection id="shipping" title={bachsShipping.title}>
            <Paragraphs lines={bachsShipping.intro} />
            <CaseTable {...bachsShipping.release} caption="The first release" />
            <div className="mt-8">
              <Paragraphs lines={bachsShipping.after} />
            </div>
            <CaseTable {...bachsShipping.refund} caption="Refunding a part-used pack" />
            <div className="mt-8">
              <Paragraphs lines={bachsShipping.close} />
            </div>
          </CaseSection>

          <CaseSection id="measure" title={bachsMeasure.title}>
            <Paragraphs lines={bachsMeasure.intro} />
            <CaseTable {...bachsMeasure.table} caption="What I would measure" />
          </CaseSection>

          <CaseSection id="unknown" title={bachsUnknown.title}>
            <Paragraphs lines={bachsUnknown.body} />
            <PrototypeLink />
          </CaseSection>
        </main>
      </div>

      <div data-spy-for={LAST}>
        <NextCaseStudy slug={slug} />
      </div>

      <div data-spy-for={LAST}>
        <SiteFooter />
      </div>
    </div>
  );
}
