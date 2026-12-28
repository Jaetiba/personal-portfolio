import Image from "next/image";
import { howIUseAi } from "@/content/about-ai";
import { links, newTab } from "@/content/site";
import { CopyEmail } from "./copy-email";
import { ButtonLink, Container, Eyebrow } from "./ui";
import { RevealSection } from "./reveal-section";

import headshot from "@/assets/work/headshot.jpeg";

const education = [
  "Computer Science, Covenant University",
  "Google's Foundations of User Experience (UX) Design, Coursera (issued Dec 2025)",
  "Start the UX Design Process: Empathize, Define, and Ideate, Coursera (issued Dec 2025)",
  "Microsoft PL-300 (Power BI Data Analyst Associate): passed, score 850",
];

export function About() {
  return (
    <RevealSection id="about" data-cursor="on-light" className="scroll-mt-16 bg-cream">
      <Container className="grid gap-10 py-20 md:grid-cols-[minmax(0,14rem)_1fr] md:gap-12 md:py-24 lg:grid-cols-[minmax(0,16rem)_1fr] lg:gap-16">
        <div className="relative aspect-square w-full max-w-64 overflow-hidden">
          <Image
            src={headshot}
            alt="Portrait of Nifemi Adetiba"
            fill
            sizes="(min-width: 768px) 16rem, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <h2 data-reveal className="font-serif text-3xl font-light tracking-[-0.015em] text-burgundy md:text-4xl">
            About Nifemi
          </h2>
          <p className="mt-5 max-w-3xl leading-relaxed text-muted">
            I&rsquo;m a product designer working with startups, founders and growing
            businesses. I design websites and products, help decide what&rsquo;s worth
            building, and can build the site too. I co-founded Skafold, a web design
            studio that shipped 5+ client products across healthcare, non-profit,
            manufacturing and retail. I&rsquo;m also the founder of Retour, a refund
            management product for merchants.
          </p>

          {howIUseAi.length > 0 && (
            <div className="mt-10">
              <h3 className="font-serif text-2xl font-light text-burgundy">How I use AI</h3>
              <div className="mt-4 max-w-3xl space-y-3 leading-relaxed text-muted">
                {howIUseAi.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}

          <Eyebrow className="mt-8 text-ink">Education</Eyebrow>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            {education.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <ButtonLink href={links.resume} {...newTab}>
              View resume
            </ButtonLink>
            <CopyEmail textLink className="text-ink">
              Email me
            </CopyEmail>
          </div>
        </div>
      </Container>
    </RevealSection>
  );
}
