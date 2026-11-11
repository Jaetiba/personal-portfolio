/**
 * Everything on /about that only you can write. Empty fields show
 * "[Draft: write this yourself]" in `next dev` and nothing in production; a
 * section whose fields are all empty is hidden in production.
 *
 * Photos are imported images, e.g.
 *   import portrait from "@/assets/about/portrait.jpg";
 * then `photo: portrait`. Use the original, full-resolution file.
 */
import type { StaticImageData } from "next/image";

export type Photo = { src: StaticImageData; alt: string };

export type AboutContent = {
  opening: {
    photo: Photo | null;
    /** One line. */
    intro: string;
    /** One line: what you are looking for. */
    lookingFor: string;
  };
  /** "Working with me": a label and one or two plain sentences per row. */
  workingWithMe: { label: string; text: string }[];
  /** Vertical timeline, oldest first. */
  path: { when: string; did: string; changed: string }[];
  offScreen: {
    /** Short text blocks: baking and anything else. */
    blocks: string[];
    photos: Photo[];
  };
  /** Up to six cards. `link` is a URL; `image` is a screenshot. */
  scrapLab: { name: string; what: string; learned: string; link: string; image: Photo | null }[];
  now: { learning: string; building: string; availability: string };
  /** One short paragraph, shown after "Right now". */
  outsideDesign: string;
};

export const about: AboutContent = {
  opening: {
    photo: null,
    intro:
      "I’m a second year computer science student at Covenant University in Ota, Nigeria. I design digital products from 0 to 1, and I specialise in fintech products and product redesigns.",
    lookingFor: "Part-time remote roles and freelance work.",
  },
  workingWithMe: [
    { label: "Availability", text: "15 to 20 hours a week for part-time remote roles, contracts and freelance projects." },
    {
      label: "Time zone",
      text: "West Africa Time (UTC+1). Overlaps with the UK and Europe, and with US East Coast mornings.",
    },
    {
      label: "Communication",
      text: "I give written updates on progress and raise blockers the same day. I take feedback, think it over and iterate when it makes sense. If I disagree, I explain my side, and if we still differ we find a middle ground or escalate.",
    },
    { label: "Best fit", text: "Early-stage fintech, product redesigns and trust-heavy flows." },
  ],
  path: [
    {
      when: "Mar 2023 to Aug 2025",
      did: "I co-founded Skafold, a web design studio. We shipped 5+ client products across healthcare, non-profit, manufacturing and retail.",
      changed: "",
    },
    {
      when: "2025",
      did: "I placed in the top 10 nationally in the UTME (score 371) and became an MTN Foundation Scholar. I now study Computer Science at Covenant University.",
      changed: "",
    },
    {
      when: "2026",
      did: "I started freelancing as a product designer. I ran a cold outreach campaign that paired founder emails with custom UX audits and led to discovery calls with the CEOs of Taxnova (US) and Lizcore (Spain).",
      changed: "",
    },
    {
      when: "2026 to now",
      did: "I lead the UI/UX track at GDG and serve as General Secretary of Korabytes at Covenant University.",
      changed: "",
    },
    {
      when: "Jul 2026 to Sep 2026",
      did: "I was the product manager on Loop, a courier-agnostic tracking and proof-of-delivery layer for Nigerian social sellers. I led 12 people in 1-week sprints and took it to a week-4 demo day before the cohort ended.",
      changed: "",
    },
    {
      when: "Aug 2026 to now",
      did: "I founded Retour, a fintech startup. There are two of us, working toward a pilot launch, and I own the Figma design system and core flows.",
      changed: "",
    },
  ],
  offScreen: { blocks: [], photos: [] },
  scrapLab: [],
  now: {
    learning: "Time management and prioritisation, by balancing school, career, personal life and Retour.",
    building: "Retour, working toward a pilot launch.",
    availability: "15 to 20 hours a week, for part-time remote roles and freelance work.",
  },
  outsideDesign:
    "I bake, mostly for family and friends, and I’m happiest when someone asks for a second slice. I also go for the occasional jog, which is where a lot of my layout problems get solved.",
};

const any = (...values: (string | null | undefined)[]) => values.some((v) => v && v.trim());

/** True once any /about field is filled. Until then the nav points at the homepage About section and /about stays out of the sitemap. */
export function aboutHasContent() {
  const { opening, workingWithMe, path, offScreen, scrapLab, now, outsideDesign } = about;
  return Boolean(
    opening.photo ||
      any(opening.intro, opening.lookingFor, now.learning, now.building, now.availability, outsideDesign) ||
      workingWithMe.some((r) => any(r.label, r.text)) ||
      path.some((p) => any(p.when, p.did, p.changed)) ||
      offScreen.blocks.some((b) => any(b)) ||
      offScreen.photos.length > 0 ||
      scrapLab.some((c) => any(c.name, c.what, c.learned, c.link) || c.image),
  );
}
