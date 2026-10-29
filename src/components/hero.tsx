"use client";

import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { createWordReveal, REVEAL_START, whenMotionAllowed } from "@/lib/reveal";
import { heroEyebrow } from "@/content/home";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { links, newTab } from "@/content/site";
import { ArrowLink, ButtonLink, Container } from "./ui";

/**
 * Eyebrow, headline, subhead and the primary calls to action. Everything a visitor needs is visible without
 * waiting on an animation; only the headline words slide in.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const el = root.current!;
        const headline = el.querySelector<HTMLElement>("[data-hero-headline]")!;

        const { tl: reveal, split } = createWordReveal([headline]);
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
    <section ref={root} id="hero" className="bg-burgundy text-cream">
      <Container className="py-14 md:py-[72px] lg:py-[100px]">
        {heroEyebrow ? (
          <p className="text-sm text-cream/85">{heroEyebrow}</p>
        ) : (
          SHOW_DRAFTS && (
            <p className="text-sm text-cream/60">[Draft, dev only: fill heroEyebrow in src/content/home.ts]</p>
          )
        )}
        <h1
          data-hero-headline
          data-reveal
          className="mt-6 max-w-4xl font-serif text-[clamp(1.875rem,8vw,2.5rem)] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[4rem]"
        >
          I turn confusing money moments into screens people{" "}
          <span className="underline decoration-2 underline-offset-[6px]">trust</span>.
        </h1>
        <p className="mt-6 max-w-xl text-base text-cream/80 md:text-lg">
          I&rsquo;m Nifemi, a product designer and founder of Retour, a fintech
          speeding up airline refunds. I design the flows, and I help decide
          what gets built.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink href="/#selected-works" variant="cream">
            View work
          </ButtonLink>
          <ArrowLink href={links.resume} {...newTab} className="text-cream">
            Resume
          </ArrowLink>
        </div>
      </Container>
    </section>
  );
}
