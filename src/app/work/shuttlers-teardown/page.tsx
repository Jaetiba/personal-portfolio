import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { CaseStudyPage } from "@/components/case-study/case-study-page";
import { ZoomImage } from "@/components/case-study/lightbox";

import hero from "@/assets/work/shuttlers/shuttlers-redesign-1.webp";
import redesignTwo from "@/assets/work/shuttlers/shuttlers-redesign-2.webp";
import reviews from "@/assets/work/shuttlers/shuttlers-reviews.webp";

export const metadata: Metadata = pageMetadata({
  title: "Shuttlers Teardown case study | Nifemi Adetiba",
  description: "What a bus app should say when it can’t tell where the bus is.",
  path: "/work/shuttlers-teardown",
});

const META = [
  { label: "Type", value: ["Unsolicited UX teardown"] },
  { label: "Sector", value: ["Mobility"] },
  { label: "Date", value: ["October 2026"] },
  { label: "Market", value: ["Nigeria (Lagos)"] },
];

const wide = "(min-width: 1024px) 912px, 100vw";

const BEFORE_AFTER_ALT =
  "Shuttlers “Track my ride” screen before and after the redesign, on a green background. Before: “Arriving in 8 min” with a single bus position on the route. After: “Arriving in 7–9 min” with a “Live · updated 12s ago” tag and a “Bus late or missed?” card offering Rebook 7:50 AM and Get help.";

const NO_SIGNAL_ALT =
  "Two redesigned Shuttlers tracking screens. Left, active: “Live · updated 12s ago”, “Arriving in 7–9 min” and a “Bus late or missed?” card. Right, no signal: a dashed route with a “Last seen” marker, a “Signal lost · last seen 2 min ago” tag, “About 10 min” marked as an estimate while live GPS is paused, and a “Bus delayed? You can rebook now” card.";

const REVIEWS_ALT =
  "Google Play ratings and reviews for Shuttlers, rated 4.6 from 4.76K reviews. An open reviews panel shows a 3-star review by Obi Comfort dated April 13, 2026 about app glitches and having to uninstall and reinstall to track a bus, and a 1-star review by Michelle Mgbajah dated December 8, 2022 about a mismatched vehicle plate and trip time.";

export default function ShuttlersTeardownCaseStudy() {
  return (
    <CaseStudyPage
      slug="shuttlers-teardown"
      cover="shuttlers"
      eyebrow="Mobility UX"
      title="What should a bus app say when it can’t tell where the bus is?"
      meta={META}
      hero={{
        src: hero,
        alt: "Animation: a white bus drives along under the words Your bus is 8 min away. The signal drops, the bus fades to a dashed outline and the words change to off the map. It returns with 7 to 9 min away, then reaches the stop.",
      }}
      question="How do you keep a rider informed when the app can’t tell where the bus is?"
      evidenceRequired
      problemExtra={
        <figure className="mt-10">
          <p className="mb-4 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted">Process: the reviews</p>
          <ZoomImage src={reviews} sizes={wide} alt={REVIEWS_ALT} />
        </figure>
      }
      screens={[
        {
          id: "before-after",
          title: "Before and after",
          media: <ZoomImage src={hero} sizes={wide} alt={BEFORE_AFTER_ALT} />,
        },
        {
          id: "no-signal",
          title: "Active and signal lost",
          media: <ZoomImage src={redesignTwo} sizes={wide} alt={NO_SIGNAL_ALT} />,
        },
      ]}
    />
  );
}
