import { FreelanceCta } from "./freelance-cta";
import { RevealSection } from "./reveal-section";
import { Container } from "./ui";

export function Freelance() {
  return (
    <RevealSection id="freelance" data-cursor="on-light" className="scroll-mt-16 on-lime bg-lime">
      <Container className="py-16 md:py-20">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] text-coal md:text-6xl">
          Freelance
        </h2>
        <p className="mt-4 max-w-xl text-lg text-coal">
          Websites and product design for startups and growing businesses, with a clear process and fast turnaround.
        </p>
        <div className="mt-8">
          <FreelanceCta showSteps showServicesLink />
        </div>
      </Container>
    </RevealSection>
  );
}
