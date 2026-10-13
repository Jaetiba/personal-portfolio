"use client";

import { useRef, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { createWordReveal, REVEAL_START, whenMotionAllowed } from "@/lib/reveal";
import { Container } from "./ui";

/**
 * Headline, availability line and (via `children`) the two-door audience
 * splitter. Everything a visitor needs is visible without scrolling or waiting
 * on an animation; only the headline and subhead words slide in.
 */
export function Hero({ children }: { children?: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const el = root.current!;
        const headline = el.querySelector<HTMLElement>("[data-hero-headline]")!;
        const subhead = el.querySelector<HTMLElement>("[data-hero-subhead]")!;

        const { tl: reveal, split } = createWordReveal([headline, subhead]);
        ScrollTrigger.create({
          trigger: el,
          start: REVEAL_START,
          once: true,
          onEnter: () => reveal.play(),
        });

        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="bg-burgundy text-cream">
      <Container className="py-16 md:py-20 lg:py-24">
        <p className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-cream/85">
          <span aria-hidden className="size-1.5 rounded-full bg-cream" />
          Open to full-time and internship roles. Also taking select freelance projects.
        </p>
        <h1
          data-hero-headline
          data-reveal
          className="mt-6 max-w-4xl font-serif text-[clamp(1.875rem,8vw,2.5rem)] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[4rem]"
        >
          I turn confusing money moments into <em>clear product decisions.</em>
        </h1>
        <p
          data-hero-subhead
          data-reveal
          className="mt-6 max-w-xl text-base text-cream/80 md:text-lg"
        >
          I&rsquo;m Nifemi, a product designer and founder of Retour, a fintech
          speeding up airline refunds. I design the flows, and I help decide
          what gets built.
        </p>
        {children}
      </Container>
    </section>
  );
}
