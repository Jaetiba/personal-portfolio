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
  opening: { photo: null, intro: "", lookingFor: "" },
  principles: [],
  path: [],
  offScreen: { blocks: [], photos: [] },
  scrapLab: [],
  now: { learning: "", building: "", availability: "" },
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
