"use client";

import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/motion";
import { whenPageReady } from "@/lib/page-ready";
import { Container } from "./ui";

/**
 * One headline and one line about me, then straight into the work: on a laptop the first covers are already on
 * screen. After a swipe, the shared page reveal brings in the headline and the line (see PageReveal); the lime
 * highlight behind "trust" then sweeps in once the page is ready.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    let timer: number | undefined;
    const cancel = whenPageReady(() => {
      // The headline's sequence slot ends a little after the page is ready; the highlight follows it.
      timer = window.setTimeout(() => el.setAttribute("data-underline", "on"), MOTION.sequenceStagger * 3);
    });
    return () => {
      cancel();
      window.clearTimeout(timer);
      el.removeAttribute("data-underline");
    };
  }, []);

  return (
    <section ref={root} id="hero" data-cursor="on-light" className="bg-stone text-coal">
      <Container className="grid gap-5 pt-12 pb-10 md:pt-16 md:pb-14 lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-10">
        <h1
          data-hero-headline
          data-reveal
          className="font-serif text-[clamp(2.125rem,9vw,2.75rem)] font-light leading-[1.06] tracking-[-0.02em] sm:text-5xl xl:text-[3.75rem]"
        >
          I make complex products <br className="hidden sm:block" />
          easy to use and <span className="trust-underline">trust</span>.
        </h1>
        <p data-reveal-block="meta" className="max-w-xl text-base leading-relaxed text-muted lg:pb-1.5">
          I&rsquo;m Nifemi, a product designer who can build. I design websites and
          products for real estate, transport, delivery, finance and communities.
        </p>
      </Container>
    </section>
  );
}
