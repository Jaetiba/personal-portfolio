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
        alt: "Animation: a white route on green spells LOOP. An orange dot rides along it and around each letter, from Picked up, to On the way, to Delivered.",
      }}
    />
  );
}
