import type { StaticImageData } from "next/image";
import { aboutHasContent } from "./about";
import { caseStudyOrder } from "./home";
import type { CoverName } from "@/components/covers/project-cover";

import shuttlersPreview from "@/assets/work/shuttlers/shuttlers-redesign-1.png";
import zenvyraPreview from "@/assets/work/Hero-Zenyra.png";
import gdgPreview from "@/assets/work/gdg/home.webp";
import carbonPreview from "@/assets/work/carbon/carbon-redesign.png";
import hslPreview from "@/assets/work/HSL-Hero-Light.png";
import retourPreview from "@/assets/work/Retour-Preview.png";
import taxnovaPreview from "@/assets/work/taxnova-hero (1).png";
import auraPreview from "@/assets/work/aura-hero.png";
import loopPreview from "@/assets/work/loop/loop-logo-green.png";

// TODO: switch to the custom-domain address once it's set up.
export const emailAddress = "nadetiba@gmail.com";

/**
 * The one resume PDF (public/Nifemi_Adetiba_CV.pdf). Every resume link reads this. The ?v= query
 * busts browser and CDN caches: change it whenever the PDF is replaced.
 */
export const resumePath = "/Nifemi_Adetiba_CV.pdf?v=20261228-2";

export const links = {
  bookCall: "https://calendly.com/nadetiba/30min",
  telegram: "https://t.me/nifemi_adetiba",
  email: `mailto:${emailAddress}`,
  linkedin: "https://linkedin.com/in/nifemi-adetiba-b17476321",
  github: "https://github.com/Jaetiba",
  resume: resumePath,
};

/** For links that open in a new tab: Calendly, LinkedIn, and the resume PDF (viewed in-browser, not downloaded). */
export const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

/** /about once it has content (always in dev, so it can be filled in); the homepage About section until then. */
export const aboutHref = aboutHasContent() || process.env.NODE_ENV !== "production" ? "/about" : "/#about";

export const navItems = [
  { label: "Work", href: "/#selected-works" },
  { label: "About", href: aboutHref },
  { label: "Freelance", href: "/#freelance" },
];

export type Project = {
  slug: string;
  name: string;
  tag: string;
  teaser: string;
  href: string;
  /** Placeholder background until real screenshots are added. */
  tone: string;
  /** Text colour for the placeholder label; must contrast with `tone`. */
  toneText: string;
  /** Tailwind aspect-ratio class; varies to create the staggered grid. */
  aspect: string;
  image?: StaticImageData;
  /** An animated cover, shown instead of `image`. */
  cover?: CoverName;
  /** How the image fills the card tile; "contain" keeps a logo from being cropped. Defaults to cover. */
  fit?: "cover" | "contain";
  /** Accessible description of the card image. Defaults to empty (decorative). */
  imageAlt?: string;
  /** The teaser makes a factual claim; it stays hidden until the case study has evidence for it. */
  claimNeedsEvidence?: boolean;
};

export const projects: Project[] = [
  {
    slug: "bachs-credit-billing",
    name: "Bachs Credits",
    tag: "Fintech · Unsolicited Concept",
    teaser: "What happens when a customer runs out of credits halfway through?",
    href: "/work/bachs-credit-billing",
    tone: "bg-[#3d57ea]",
    toneText: "text-white",
    aspect: "aspect-[4/3]",
    cover: "bachs",
  },
  {
    slug: "shuttlers-teardown",
    name: "Shuttlers Teardown",
    tag: "Mobility · UX Teardown",
    teaser: "What should a bus app say when it can’t tell where the bus is?",
    href: "/work/shuttlers-teardown",
    tone: "bg-[#22e884]",
    toneText: "text-ink",
    aspect: "aspect-[4/3]",
    image: shuttlersPreview,
    cover: "shuttlers",
  },
  {
    slug: "zenvyra",
    name: "Zenvyra",
    tag: "Proptech · Trust & Verification",
    teaser: "How do you get strangers to trust an agent they've never met?",
    href: "/work/zenvyra",
    tone: "bg-[#e3e1dc]",
    toneText: "text-ink",
    aspect: "aspect-[7/5]",
    image: zenvyraPreview,
    cover: "zenvyra",
  },
  {
    slug: "gdg-website",
    name: "GDG on Campus CU",
    tag: "Community · Website",
    teaser: "How do you give a community of 120 students a front door?",
    href: "/work/gdg-website",
    tone: "bg-[#f2f2f2]",
    toneText: "text-ink",
    aspect: "aspect-[7/5]",
    image: gdgPreview,
    cover: "gdg",
  },
  {
    slug: "carbon-teardown",
    name: "Carbon Teardown",
    tag: "Fintech · UX Teardown",
    teaser: "Rated 4.4 on Google Play, yet users kept reporting loan limit cuts with no explanation.",
    claimNeedsEvidence: true,
    href: "/work/carbon-teardown",
    tone: "bg-[#4b2bd6]",
    toneText: "text-white",
    aspect: "aspect-[4/3]",
    image: carbonPreview,
    cover: "carbon",
  },
  {
    slug: "hsl-hub",
    name: "HSL Hub",
    tag: "Startup Community · Dashboard",
    teaser: "Rebuilding a community's home base from the ground up.",
    href: "#",
    tone: "bg-[#2a2a2a]",
    toneText: "text-white",
    aspect: "aspect-[9/5]",
    image: hslPreview,
  },
  {
    slug: "retour",
    name: "Retour",
    tag: "Fintech · Founder-led",
    teaser: "What if a flight refund didn't take months to land?",
    href: "#",
    tone: "bg-[#1f5f46]",
    toneText: "text-white",
    aspect: "aspect-[7/5]",
    image: retourPreview,
  },
  {
    slug: "auratradebot",
    name: "AURA TradeBot",
    tag: "Fintech · Trading Platform",
    teaser: "Designing a trading bot platform Nigerian traders can actually trust.",
    href: "/work/auratradebot",
    tone: "bg-[#111827]",
    toneText: "text-white",
    aspect: "aspect-[7/5]",
    image: auraPreview,
    cover: "aura",
  },
  {
    slug: "loop",
    name: "Loop",
    tag: "Product Design and Management",
    teaser: "Tracking and proof of delivery for Nigerian sellers who use riders they already trust. I led product and design direction.",
    href: "/work/loop",
    tone: "bg-[#316c51]",
    toneText: "text-white",
    aspect: "aspect-[7/5]",
    image: loopPreview,
    cover: "loop",
    fit: "contain",
    imageAlt: "Loop logo",
  },
  {
    slug: "taxnova",
    name: "Taxnova",
    tag: "Tax-tech · UX Audit",
    teaser: "A cold outreach audit turned into a redesign proposal for a US R&D tax-credit platform.",
    href: "#",
    tone: "bg-[#f5f4f1]",
    toneText: "text-ink",
    aspect: "aspect-[9/5]",
    image: taxnovaPreview,
  },
];

/** Published case studies in the fixed order from caseStudyOrder (home.ts); any published one not listed there follows. */
export function orderedCaseStudies(): Project[] {
  const published = projects.filter((p) => p.href.startsWith("/"));
  const listed = caseStudyOrder.flatMap((slug) => published.filter((p) => p.slug === slug));
  return [...listed, ...published.filter((p) => !listed.includes(p))];
}
