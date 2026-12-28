import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { ProductCaseStudyPage } from "@/components/case-study/product-case-study-page";
import { loopMeta, loopSummary } from "@/content/loop";

import hero from "@/assets/work/loop/loop-logo-green.png";

export const metadata: Metadata = pageMetadata({
  title: "Loop case study | Nifemi Adetiba",
  description: loopSummary,
  path: "/work/loop",
});

export default function LoopCaseStudy() {
  return (
    <ProductCaseStudyPage
      slug="loop"
      eyebrow="Product Design and Management"
      title="Loop"
      meta={loopMeta}
      cover="loop"
      hero={{
        src: hero,
        alt: "Animation: a parcel pulls a striped ribbon through the frame, and the ribbon spells LOOP in one unbroken line.",
      }}
    />
  );
}
