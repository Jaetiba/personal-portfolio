import { links, newTab } from "@/content/site";
import { EmailLink } from "./email-link";
import { RevealSection } from "./reveal-section";
import { ArrowLink, ButtonLink, Container } from "./ui";

export function Freelance() {
  return (
    <RevealSection id="freelance" className="scroll-mt-16 border-t border-line bg-paper">
      <Container className="py-16 md:py-20">
        <h2 data-reveal className="font-serif text-3xl font-light tracking-[-0.015em] text-burgundy md:text-4xl">
          Freelance
        </h2>
        <p className="mt-4 max-w-xl text-muted">
          Websites and product design for startups, with a clear process and fast turnaround.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink href={links.telegram} {...newTab}>
            Message me on Telegram
          </ButtonLink>
          <ArrowLink href={links.bookCall} {...newTab} className="text-ink">
            Book a call
          </ArrowLink>
          <ArrowLink href="/services" className="text-ink">
            Services &amp; process
          </ArrowLink>
          <EmailLink arrow className="text-ink">
            Send an email
          </EmailLink>
        </div>
      </Container>
    </RevealSection>
  );
}
