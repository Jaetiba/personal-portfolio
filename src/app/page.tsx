import type { Metadata } from "next";
import { About } from "@/components/about";
import { Freelance } from "@/components/freelance";
import { Hero } from "@/components/hero";
import { SelectedWorks } from "@/components/selected-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCaseStudyText } from "@/lib/case-study-text";
import { projects } from "@/content/site";

// Title and description come from the layout; this adds the homepage's own canonical URL.
export const metadata: Metadata = { alternates: { canonical: "/" } };

// About 200 words a minute, from the text of each case study.
const readingMinutes = Object.fromEntries(
  projects.flatMap((p) => {
    const text = getCaseStudyText(p.slug);
    return text ? [[p.slug, Math.max(1, Math.round(text.split(/\s+/).length / 200))]] : [];
  }),
);

export default function Home() {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <SelectedWorks readingMinutes={readingMinutes} />
        <About />
        <Freelance />
      </main>
      <SiteFooter />
    </div>
  );
}
