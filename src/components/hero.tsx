"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { MOTION } from "@/lib/motion";
import { whenPageReady } from "@/lib/page-ready";
import { buttonClass, Container } from "./ui";

/**
 * The headline across the full width, then a line about me and the two ways on. The space around it is 64px on phones
 * and 120px on a 1440px screen, so the tops of the first covers are still on a laptop screen. The lime highlight
 * behind "trust" sweeps in once the page is ready.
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
      <Container className="py-[clamp(4rem,2.7rem+5.333vw,7.5rem)]">
        <h1
          data-hero-headline
          className="font-serif text-[clamp(2.5rem,1.757rem+3.048vw,4.5rem)] font-light leading-[1.06] tracking-[-0.02em]"
        >
          I design for the moment people have to <span className="trust-underline">trust</span> what they can&rsquo;t see.
        </h1>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
          <p data-reveal-block="meta" className="text-base leading-relaxed text-muted">
            I&rsquo;m Nifemi, a product designer who can build.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#selected-works" className={buttonClass("lime")}>
              See my work
            </a>
            <Link href="/services" className={buttonClass("outline")}>
              Work with me
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
