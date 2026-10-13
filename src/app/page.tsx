import { About } from "@/components/about";
import { AudienceDoors } from "@/components/audience-doors";
import { ContactCta } from "@/components/contact-cta";
import { Hero } from "@/components/hero";
import { SelectedWorks } from "@/components/selected-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero>
          <AudienceDoors className="mt-12 md:mt-14" />
        </Hero>
        <SelectedWorks />
        <About />
        <ContactCta />
      </main>
      <SiteFooter />
    </div>
  );
}
