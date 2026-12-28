"use client";

import { useEffect, useRef } from "react";
import { heroEyebrow } from "@/content/home";
import { MOTION } from "@/lib/motion";
import { whenPageReady } from "@/lib/page-ready";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { links, newTab } from "@/content/site";
import { ArrowLink, ButtonLink, Container } from "./ui";

/**
 * Eyebrow, headline, subhead and the primary calls to action. Everything a visitor needs is visible without
 * waiting on an animation. After a swipe, the shared page reveal brings in the eyebrow, headline and subhead
 * (see PageReveal); the underline under "trust" then draws once the page is ready.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    let timer: number | undefined;
    const cancel = whenPageReady(() => {
      // The headline's sequence slot ends a little after the page is ready; the underline follows it.
      timer = window.setTimeout(() => el.setAttribute("data-underline", "on"), MOTION.sequenceStagger * 3);
    });
    return () => {
      cancel();
      window.clearTimeout(timer);
      el.removeAttribute("data-underline");
    };
  }, []);

  return (
    <section ref={root} id="hero" data-cursor="on-light" className="border-b border-line bg-stone text-coal">
      <Container className="py-14 md:py-[72px] lg:py-[100px]">
        {heroEyebrow ? (
          <p data-reveal-block="kicker" className="text-sm text-muted">{heroEyebrow}</p>
        ) : (
          SHOW_DRAFTS && (
            <p className="text-sm text-stone/60">[Draft, dev only: fill heroEyebrow in src/content/home.ts]</p>
          )
        )}
        <h1
          data-hero-headline
          data-reveal
          className="mt-6 max-w-4xl font-serif text-[clamp(1.875rem,8vw,2.5rem)] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[4rem]"
        >
          I design websites and products people{" "}
          <span className="trust-underline">trust</span>.
        </h1>
        <p data-reveal-block="meta" className="mt-6 max-w-xl text-base text-muted md:text-lg">
          I&rsquo;m Nifemi, a product designer who can build. My work covers real
          estate, transport, delivery, finance and community products. I design
          the flows, and I help decide what gets built.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink
            href="/#selected-works"
            variant="coal"
            onClick={(e) => {
              if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              const section = document.getElementById("selected-works");
              if (!section) return;
              e.preventDefault();
              const featured = document.getElementById("featured-case-study");
              history.replaceState(null, "", "#selected-works");
              // Reduced motion jumps; otherwise the page's normal smooth scroll runs (html scroll-behavior,
              // with the section's scroll margin clearing the sticky header).
              const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              section.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
              // Focus goes to the featured card once the scroll has finished, without moving the page.
              // Only a keyboard-triggered click (Enter on the button has detail 0) moves focus, so a mouse or
              // touch click never leaves a focus ring on the card. Keyboard users get the :focus-visible ring.
              const fromKeyboard = e.detail === 0;
              const focusFeatured = () => {
                if (fromKeyboard) featured?.focus({ preventScroll: true });
              };
              if (reduced) return focusFeatured();
              let done = false;
              const finish = () => {
                if (done) return;
                done = true;
                window.removeEventListener("scrollend", finish);
                window.clearTimeout(timer);
                focusFeatured();
              };
              const timer = window.setTimeout(finish, 900);
              window.addEventListener("scrollend", finish, { once: true });
            }}
          >
            View work
          </ButtonLink>
          <ArrowLink href={links.resume} {...newTab} className="text-ink">
            Resume
          </ArrowLink>
        </div>
      </Container>
    </section>
  );
}
