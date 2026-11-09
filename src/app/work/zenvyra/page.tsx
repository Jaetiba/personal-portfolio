import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import Image, { type StaticImageData } from "next/image";
import { CircleCheckBig, Handshake, MessageSquareCheck, Pencil, RotateCcw, type LucideIcon } from "lucide-react";
import { CaseStudyPage } from "@/components/case-study/case-study-page";
import { ZoomImage } from "@/components/case-study/lightbox";
import { caseStudies } from "@/content/case-studies";

import hero from "@/assets/work/zenvyra/hero.webp";
import verificationLagos from "@/assets/work/zenvyra/agent-flow-3.webp";
import documentUpload from "@/assets/work/zenvyra/agent-flow-4.webp";
import verifiedProfile from "@/assets/work/zenvyra/agent-snapshot.webp";
// TODO: still the 908px-wide export; swap in the original when it's added.
import entryPoint from "@/assets/work/zenvyra/entry-point-results.webp";
import findVerifiedAgent from "@/assets/work/zenvyra/agent-directory.webp";
import builtForAgents from "@/assets/work/zenvyra/agent-profile-edit.webp";

export const metadata: Metadata = pageMetadata({
  title: "Zenvyra case study | Nifemi Adetiba",
  description: "Designing the trust layer for modern real estate.",
  path: "/work/zenvyra",
});

const META = [
  { label: "Role", value: ["Sole product designer"] },
  { label: "Timeline", value: ["8 weeks"] },
  { label: "Team", value: ["2 Developers", "1 Designer (Me)"] },
  { label: "Skills", value: ["Trust & Verification UX", "Design Systems"] },
];

// The five steps of Zenvyra's "How Listing Works" page, labelled as in the design reference.
const TRUST_STEPS: { label: string; Icon: LucideIcon }[] = [
  { label: "Create a listing", Icon: Pencil },
  { label: "Submit for verification", Icon: MessageSquareCheck },
  { label: "Get approved", Icon: CircleCheckBig },
  { label: "Reach buyers & renters", Icon: Handshake },
  { label: "Manage and update", Icon: RotateCcw },
];

const frame = "h-auto w-full border border-burgundy";
const wide = "(min-width: 1024px) 912px, 100vw";

/**
 * A full-width screen inside the burgundy frame, cropped to its first `cropTo`
 * source rows. The directory export's last pixel row is semi-transparent, which
 * would otherwise show as a faint line against the frame.
 */
function CroppedScreen({ src, alt, cropTo }: { src: StaticImageData; alt: string; cropTo: number }) {
  return (
    <div className="relative w-full overflow-hidden border border-burgundy" style={{ aspectRatio: `${src.width} / ${cropTo}` }}>
      <Image src={src} alt={alt} quality={90} unoptimized sizes={wide} className="absolute inset-x-0 top-0 h-auto w-full" />
    </div>
  );
}

// TODO: agent-flow-3.png and agent-flow-4.png are full 1920px screenshots with a stock photo beside the
// form. Replace them with 2x PNG exports of the form frame only, then the
// stock photo disappears with no cropping in code. Click-to-enlarge opens the original file.
const SCREENS = [
  {
    id: "verification-lagos",
    title: "Verification built on real regulatory credentials.",
    media: (
      <ZoomImage
        src={verificationLagos}
        sizes={wide}
        alt="Zenvyra agent verification, step 2: professional info form asking for license type, Lagos base, LASRERA permit and ESVARBON registration numbers."
      />
    ),
  },
  {
    id: "document-upload",
    title: "Document upload, one step at a time",
    media: (
      <ZoomImage
        src={documentUpload}
        sizes={wide}
        alt="Zenvyra agent verification, step 3: document upload with separate drop zones for government ID, proof of address and an optional ESVARBON certificate."
      />
    ),
  },
  {
    id: "verified-profile",
    title: "The verified badge on the live profile",
    side: true,
    media: (
      <div className="flex aspect-[2/1] items-center justify-center border border-burgundy bg-[#e8dce2] px-[9%]">
        <Image
          src={verifiedProfile}
          alt="Verified agent profile card for Guillemio Giovanni of ApexRealty Group, showing a Verified Agent badge, rating, membership date and verified credentials."
          quality={90}
          unoptimized
          sizes="(min-width: 768px) 400px, 85vw"
          className="h-auto w-full"
        />
      </div>
    ),
  },
  {
    id: "entry-point",
    title: "Verification starts before you click a single listing.",
    media: (
      <Image
        src={entryPoint}
        alt="Zenvyra search results with the Verified Only toggle in the top bar beside the price, beds and type filters, above a grid of listing cards."
        quality={90}
        unoptimized
        sizes="(min-width: 640px) 520px, 100vw"
        className="h-auto w-full max-w-[520px] border border-burgundy"
      />
    ),
  },
  {
    id: "find-a-verified-agent",
    title: "The badge means nothing if you can’t find the agents who earned it.",
    media: (
      <CroppedScreen
        src={findVerifiedAgent}
        cropTo={1185}
        alt="Zenvyra “Find a Verified Agent (23 Available)” directory with search, location, specialty and rating filters above a grid of eight agent cards showing active listings and ratings."
      />
    ),
  },
  {
    id: "built-for-agents",
    title: "Listing a property should feel as considered as browsing one.",
    media: (
      <Image
        src={builtForAgents}
        alt="Zenvyra “Add a Listing” form with media upload, property details, location and description sections beside a live preview card and a Publish Listing button."
        quality={90}
        unoptimized
        sizes={wide}
        className={frame}
      />
    ),
  },
];

function TrustProcess() {
  const caption = caseStudies.zenvyra.captions["trust-process"]?.trim();
  return (
    <figure>
      <ol className="grid gap-10 md:grid-cols-5 md:gap-0">
        {TRUST_STEPS.map(({ label, Icon }, i) => (
          <li key={label} className="relative flex items-center gap-5 md:flex-col md:gap-3.5">
            <span data-cursor="on-dark" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-burgundy text-cream">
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
      <figcaption className="mt-8">
        <h3 className="font-serif text-2xl font-light leading-[1.4] text-burgundy">
          Five steps, so “verified” stops being a buzzword
        </h3>
        {caption ? (
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink">{caption}</p>
        ) : (
          process.env.NODE_ENV !== "production" && (
            <p className="mt-6 border border-dashed border-burgundy/50 bg-paper p-5 font-mono text-xs text-burgundy">
              [Draft: write your reasoning for this screen]
            </p>
          )
        )}
      </figcaption>
    </figure>
  );
}

export default function ZenvyraCaseStudy() {
  return (
    <CaseStudyPage
      slug="zenvyra"
      eyebrow="Zenvyra · Real Estate Proptech · 2026"
      title="Designing the trust layer for modern real estate."
      meta={META}
      hero={{
        src: hero,
        alt: "Zenvyra homepage: “Tired of Ghost Listings?” headline above a search bar and an illustrated house.",
      }}
      question="How do you make trust visible before a buyer ever picks up the phone?"
      screens={SCREENS}
      screensExtra={<TrustProcess />}
    />
  );
}
