import { About } from "@/components/about";
import { CapabilityFlow } from "@/components/capability-flow";
import { ContactCta } from "@/components/contact-cta";
import { Hero } from "@/components/hero";
import { HowIWork } from "@/components/how-i-work";
import { SelectedWorks } from "@/components/selected-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <SelectedWorks />
        {/* Services & Process spans both blocks. */}
        <div id="services-process" className="scroll-mt-16">
          <CapabilityFlow />
          <HowIWork />
        </div>
        <About />
        <ContactCta />
      </main>
      <SiteFooter />
    </div>
  );
}
