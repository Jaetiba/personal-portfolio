import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { CaseStudyPage } from "@/components/case-study/case-study-page";
import { CompareSlider } from "@/components/case-study/compare-slider";
import { LoanDashboardPhone } from "@/components/case-study/loan-dashboard";

import hero from "@/assets/work/carbon/carbon-redesign.webp";

export const metadata: Metadata = pageMetadata({
  title: "Carbon Teardown case study | Nifemi Adetiba",
  description: "Redesigning Carbon’s loan dashboard so a limit cut explains itself.",
  path: "/work/carbon-teardown",
});

const META = [
  { label: "Role", value: ["UX Designer"] },
  { label: "Team", value: ["Solo, unsolicited teardown"] },
  { label: "Timeline", value: ["Under 1 day"] },
  { label: "Skills", value: ["Loan UX", "Transparency Design"] },
];

const SCREENS = [
  {
    variant: "before" as const,
    title: "Before",
    label:
      "Carbon loan dashboard before the redesign: a $4,000 loan limit, a Get a loan now button and a repayment history list with Active, Due, Settled and Overdue badges.",
  },
  {
    variant: "after" as const,
    title: "After",
    label:
      "Carbon loan dashboard after the redesign: a $4,000 loan limit with a -$100 deduction badge and a banner reading “Repaid 4 days late. Pay on time to recover it.” above the repayment history.",
  },
];

export default function CarbonTeardownCaseStudy() {
  return (
    <CaseStudyPage
      slug="carbon-teardown"
      cover="carbon"
      eyebrow="Fintech UX"
      title="Redesigning Carbon’s loan dashboard so a limit cut explains itself."
      meta={META}
      hero={{
        src: hero,
        alt: "Animation: a loan app on a phone. The loan limit rolls from $4,100 to $4,000 and a note opens: Repaid 4 days late, pay on time to recover it. The next loan is paid on time and the limit rolls back to $4,100.",
      }}
      question="How do you turn a loan limit cut from a silent penalty into something a borrower can actually trust?"
      evidenceRequired
      screens={[
        {
          id: "before-after",
          title: "Before and after",
          media: (
            <CompareSlider
              label="Carbon loan dashboard: before and after the redesign"
              before={<LoanDashboardPhone variant="before" label={SCREENS[0].label} />}
              after={<LoanDashboardPhone variant="after" label={SCREENS[1].label} />}
            />
          ),
        },
      ]}
    />
  );
}
