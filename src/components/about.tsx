import { Image as ImageIcon } from "lucide-react";
import { links, newTab } from "@/content/site";
import { ArrowLink, ButtonLink, Container, Eyebrow } from "./ui";
import { RevealSection } from "./reveal-section";

const education = [
  "Computer Science, Covenant University",
  "Google's Foundations of User Experience (UX) Design — Coursera (issued Dec 2025)",
  "Start the UX Design Process: Empathize, Define, and Ideate — Coursera (issued Dec 2025)",
  "Microsoft PL-300 (Power BI Data Analyst Associate) — passed, score 850",
];

export function About() {
  return (
    <RevealSection id="about" className="scroll-mt-16 bg-cream">
      <Container className="grid gap-10 py-20 md:grid-cols-[minmax(0,14rem)_1fr] md:gap-12 md:py-24 lg:grid-cols-[minmax(0,16rem)_1fr] lg:gap-16">
        {/* TODO: swap for next/image portrait (keep alt="Portrait of Nifemi Adetiba"). */}
        <div
          role="img"
          aria-label="Portrait of Nifemi Adetiba"
          className="flex aspect-square w-full max-w-64 flex-col items-center justify-center gap-3 border border-dashed border-muted/50 bg-paper"
        >
          <ImageIcon aria-hidden className="size-5 text-muted" strokeWidth={1.25} />
          <span className="font-mono text-[11px] text-muted">
            [Nifemi Portrait Placeholder]
          </span>
        </div>

        <div>
          <h2 data-reveal className="font-serif text-3xl font-light tracking-[-0.015em] text-burgundy md:text-4xl">
            About Nifemi
          </h2>
          <p data-reveal className="mt-5 max-w-3xl leading-relaxed text-muted">
            I&rsquo;m a Computer Science undergraduate at Covenant University and a
            freelance product designer, currently focused on fintech UX, product
            strategy, and financial analysis. I&rsquo;ve shipped work for startups
            and founders, from real estate proptech to QA tooling, and I&rsquo;m
            building toward a career at the intersection of design, product, and
            data.
          </p>

          <Eyebrow className="mt-8 text-ink">Education</Eyebrow>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            {education.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <ButtonLink href={links.bookCall} {...newTab}>
              Book a call
            </ButtonLink>
            <ArrowLink href={links.resume} {...newTab} className="text-ink">
              View resume
            </ArrowLink>
          </div>
        </div>
      </Container>
    </RevealSection>
  );
}
