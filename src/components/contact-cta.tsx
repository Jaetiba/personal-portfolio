import { AudienceDoors } from "./audience-doors";
import { Container } from "./ui";
import { RevealSection } from "./reveal-section";

export function ContactCta() {
  return (
    <RevealSection id="cta" aria-labelledby="cta-heading" className="scroll-mt-16 bg-burgundy text-cream">
      <Container className="py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="cta-heading" data-reveal className="font-serif text-3xl font-light leading-tight tracking-[-0.015em] md:text-[2.75rem]">
            Hiring a designer, or have a project <em>in mind?</em>
          </h2>
          <p data-reveal className="mx-auto mt-5 max-w-lg text-cream/80">
            Pick the path that fits and I&rsquo;ll take it from there.
          </p>
        </div>

        <AudienceDoors headingAs="h3" className="mt-12" />
      </Container>
    </RevealSection>
  );
}
