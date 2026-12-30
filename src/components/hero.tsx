"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { MOTION } from "@/lib/motion";
import { whenPageReady } from "@/lib/page-ready";
import { buttonClass, Container } from "./ui";

/**
 * The headline across the full width, then a few lines about me and the two ways on. The space around it is 64px on phones
 * and 120px on a 1440px screen, so the tops of the first covers are still on a laptop screen. The lime highlight
 * behind "sense" sweeps in once the page is ready.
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
          I make confusing products{" "}
          <span className="whitespace-nowrap">
            make <span className="trust-underline">sense</span>.
          </span>
        </h1>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <div data-reveal-block="meta" className="max-w-2xl space-y-4 text-base leading-relaxed text-muted">
            <p>
              I&rsquo;m Nifemi, a product designer who builds his own work. I&rsquo;ll move a button two pixels, stare at
              it, then move it back. I never use pure black, I don&rsquo;t trust a red button that isn&rsquo;t warning me
              about something, and I&rsquo;ve yet to meet an arrow icon I wanted to keep.
            </p>
            <p>I think design is art that has to work. You should be able to tell that someone cared.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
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
