import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { BachsCaseStudyPage } from "@/components/case-study/bachs-case-study-page";
import { bachsSummary } from "@/content/bachs";

export const metadata: Metadata = pageMetadata({
  title: "Bachs Credits case study | Nifemi Adetiba",
  description: bachsSummary,
  path: "/work/bachs-credit-billing",
});

export default function BachsCreditBillingCaseStudy() {
  return <BachsCaseStudyPage slug="bachs-credit-billing" eyebrow="Fintech Concept" />;
}
