import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { CapabilityFlow } from "@/components/capability-flow";
import { CopyEmail } from "@/components/copy-email";
import { HowIWork } from "@/components/how-i-work";
import { RevealSection } from "@/components/reveal-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ArrowLink, ButtonLink, Container } from "@/components/ui";
import { links, newTab } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Services & Process | Nifemi Adetiba",
  description:
    "Websites and product design for startups, with a clear process from framing the problem to shipping and learning.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="focus:outline-none">
        <RevealSection as="header" className="bg-cream">
          <Container className="pt-20 pb-8 md:pt-24">
            <h1 data-reveal className="font-serif text-4xl font-light tracking-[-0.02em] text-burgundy md:text-6xl">
              Services &amp; process
            </h1>
            <p className="mt-4 max-w-2xl text-muted">
              For founders and teams who need a website or product design done well. Here is what I do and how
              a project runs.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <ButtonLink href={links.bookCall} {...newTab}>
                Book a call
              </ButtonLink>
              <CopyEmail textLink className="text-ink">
                Send an email
              </CopyEmail>
            </div>
          </Container>
        </RevealSection>
        <CapabilityFlow />
        <HowIWork />
        <section className="bg-cream">
          <Container className="py-16 md:py-20">
            <p className="max-w-xl font-serif text-2xl font-light text-burgundy md:text-3xl">
              Hiring for a role instead?
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <ButtonLink href="/#selected-works">View case studies</ButtonLink>
              <ArrowLink href={links.resume} {...newTab} className="text-ink">
                View resume
              </ArrowLink>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
