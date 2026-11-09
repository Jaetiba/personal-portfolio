import { links, newTab } from "@/content/site";
import { CopyEmail } from "./copy-email";
import { RevealSection } from "./reveal-section";
import { ArrowLink, ButtonLink, Container } from "./ui";

export function Freelance() {
  return (
    <RevealSection id="freelance" data-cursor="on-light" className="scroll-mt-16 border-t border-line bg-paper">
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
          <CopyEmail textLink className="text-ink">
            Send an email
          </CopyEmail>
        </div>
      </Container>
    </RevealSection>
  );
}
