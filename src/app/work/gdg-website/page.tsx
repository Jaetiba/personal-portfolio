import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { CaseStudyPage } from "@/components/case-study/case-study-page";
import { ZoomImage } from "@/components/case-study/lightbox";
import { ButtonLink } from "@/components/ui";
import { newTab } from "@/content/site";

import home from "@/assets/work/gdg/home.webp";
import tracks from "@/assets/work/gdg/tracks.webp";
import partner from "@/assets/work/gdg/partner.webp";
import footer from "@/assets/work/gdg/footer.webp";

export const metadata: Metadata = pageMetadata({
  title: "GDG on Campus CU case study | Nifemi Adetiba",
  description: "Giving a student developer community its first website, from interviews to a live site.",
  path: "/work/gdg-website",
});

const META = [
  { label: "Role", value: ["Designer and builder"] },
  { label: "Timeline", value: ["One week, December 2026"] },
  { label: "Research", value: ["UI/UX Track members"] },
  { label: "Built with", value: ["Next.js, TypeScript", "Tailwind, PostHog"] },
];

const wide = "(min-width: 1024px) 912px, 100vw";

const SCREENS = [
  {
    id: "home",
    title: "A full room, first",
    src: home,
    alt: "The GDG on Campus Covenant University home page: a large photo of a DevFest audience above the headline “Come Curious. Leave Capable.”, with Join the community and Explore Tracks beside it.",
  },
  {
    id: "tracks",
    title: "A scene for every track",
    src: tracks,
    alt: "The Tracks page, titled “Find your Groove”, with cards for UI/UX Design, Frontend Development and Backend Development, each with its own illustration and a Join button.",
  },
  {
    id: "partner",
    title: "Easy to partner with",
    src: partner,
    alt: "The partner page: “Build the next wave of tech talent with us”, a button to download the partnership deck, a preview of the deck, and a form for organisations.",
  },
  {
    id: "footer",
    title: "Where the colour goes",
    src: footer,
    alt: "The blue footer with a collage of GDG shapes in green, yellow, pink and orange above a large Join the community link.",
  },
];

export default function GdgWebsiteCaseStudy() {
  return (
    <CaseStudyPage
      slug="gdg-website"
      cover="gdg"
      eyebrow="Community website"
      title="The chapter with no front door"
      meta={META}
      hero={{
        src: home,
        alt: "Animated illustration: colourful GDG shapes stack into a building with a missing door. A blue door arrives, the sign above it changes from 404 to 200 OK, it opens, and people walk in and appear at the windows.",
      }}
      question="How do you give a community of 120 students a front door?"
      screens={SCREENS.map(({ id, title, src, alt }) => ({ id, title, media: <ZoomImage src={src} sizes={wide} alt={alt} /> }))}
      screensExtra={
        <div>
          <ButtonLink href="https://gdgcu-website.vercel.app" {...newTab}>
            Visit the live site
          </ButtonLink>
        </div>
      }
    />
  );
}
