import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { BachsCaseStudyPage } from "@/components/case-study/bachs-case-study-page";
import { bachsSummary } from "@/content/bachs";

export const metadata: Metadata = pageMetadata({
  title: "Bachs Credits case study | Nifemi Adetiba",
  description: bachsSummary,
  path: "/work/bachs-credit-billing",
  picture: {
    url: "/og/bachs-credits-cover.jpg",
    alt: "The Bachs Credits cover: 3 credits left, a row of spent credits with three still standing, and a button to buy 500 more for $5.",
  },
});

export default function BachsCreditBillingCaseStudy() {
  return <BachsCaseStudyPage slug="bachs-credit-billing" />;
}
