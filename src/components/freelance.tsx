import { FreelanceCta } from "./freelance-cta";
import { RevealSection } from "./reveal-section";
import { Container } from "./ui";

export function Freelance() {
  return (
    <RevealSection id="freelance" data-cursor="on-light" className="scroll-mt-16 border-t border-line bg-paper">
      <Container className="py-20 md:py-28">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] text-coal md:text-5xl">
          Freelance
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
          Websites and product design for startups and growing businesses, with a clear process and fast turnaround.
        </p>
        <div className="mt-12">
          <FreelanceCta showSteps showServicesLink />
        </div>
      </Container>
    </RevealSection>
  );
}
