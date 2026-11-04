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
  /** Three cards. */
  principles: { principle: string; showedUp: string; wentWrong: string }[];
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
};

export const about: AboutContent = {
  opening: {
    photo: null,
    intro:
      "I’m a second year computer science student at Covenant University in Ota, Nigeria. I design digital products from 0 to 1, and I specialise in fintech products and product redesigns.",
    lookingFor: "Part-time remote roles and freelance work.",
  },
  principles: [
    {
      principle: "I give updates on progress and raise any blockers I hit.",
      showedUp: "",
      wentWrong: "",
    },
    {
      principle: "I take feedback, think it over, and iterate if it makes sense.",
      showedUp: "",
      wentWrong: "",
    },
    {
      principle:
        "When I disagree with someone, I try to see it from their side and reason with them. If neither of us backs down, we find a middle ground or escalate it.",
      showedUp: "",
      wentWrong: "",
    },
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
      when: "Jul 2026 to now",
      did: "I’m the product manager on Loop, a courier-agnostic tracking and proof-of-delivery layer for Nigerian social sellers. I lead 12 people in 1-week sprints.",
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
    building: "Retour, a fintech startup. There are two of us, working toward a pilot launch.",
    availability: "15 to 20 hours a week, for part-time remote roles and freelance work.",
  },
};

const any = (...values: (string | null | undefined)[]) => values.some((v) => v && v.trim());

/** True once any /about field is filled. Until then the nav points at the homepage About section and /about stays out of the sitemap. */
export function aboutHasContent() {
  const { opening, principles, path, offScreen, scrapLab, now } = about;
  return Boolean(
    opening.photo ||
      any(opening.intro, opening.lookingFor, now.learning, now.building, now.availability) ||
      principles.some((p) => any(p.principle, p.showedUp, p.wentWrong)) ||
      path.some((p) => any(p.when, p.did, p.changed)) ||
      offScreen.blocks.some((b) => any(b)) ||
      offScreen.photos.length > 0 ||
      scrapLab.some((c) => any(c.name, c.what, c.learned, c.link) || c.image),
  );
}
