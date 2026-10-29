import type { Metadata } from "next";
import { About } from "@/components/about";
import { Freelance } from "@/components/freelance";
import { Hero } from "@/components/hero";
import { SelectedWorks } from "@/components/selected-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Title and description come from the layout; this adds the homepage's own canonical URL.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <SelectedWorks />
        <About />
        <Freelance />
      </main>
      <SiteFooter />
    </div>
  );
}
