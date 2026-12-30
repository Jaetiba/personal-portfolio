"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { trackAnimation, whenPageReady } from "@/lib/page-ready";

// Only a count that starts below the first screen is armed: numbers already in view show their final value.
const belowFold = (el: Element) => el.getBoundingClientRect().top + window.scrollY >= window.innerHeight;

type Fact = { numeral: string; label: string; count?: number };

const DURATION = 0.9;

/**
 * The impact teaser: three stat blocks with the numeral as the hero, a short label under
 * each, separated by hairlines (side by side from 768px, stacked below). Numerals with a
 * `count` go from 0 to their value over 900ms, ease-out, once, when the section first
 * reaches 40 percent visible. The real numeral always holds its full width in the layout
 * (tabular figures) and stays in the page for assistive tech, while a decorative overlay
 * does the counting, so nothing shifts. Reduced motion shows the final values at once.
 */
export function ImpactFacts({ facts, open = false }: { facts: Fact[]; /** No lines, two wide columns and more room around them. */ open?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    // Only counts when it is below the first screen: numbers already in view show their final value from the first frame.
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !belowFold(el)) return;
    const slots = Array.from(el.querySelectorAll<HTMLElement>("[data-count]"));
    const tweens: gsap.core.Tween[] = [];
    const parts = (slot: HTMLElement) => ({
      real: slot.querySelector<HTMLElement>("[data-real]")!,
      overlay: slot.querySelector<HTMLElement>("[data-overlay]")!,
    });

    const run = () =>
      slots.forEach((slot) => {
        const { real, overlay } = parts(slot);
        const state = { n: 0 };
        tweens.push(
          trackAnimation(gsap.to(state, {
            n: Number(slot.dataset.count),
            duration: DURATION,
            ease: "power2.out",
            onUpdate: () => (overlay.textContent = `${Math.round(state.n)}${slot.dataset.suffix ?? ""}`),
            onComplete: () => {
              real.style.opacity = "1";
              overlay.style.display = "none";
            },
          })),
        );
      });

    // Arm the count: hide the real numerals and show the zeroed overlays (so nothing is blank without scripting).
    slots.forEach((slot) => {
      const { real, overlay } = parts(slot);
      real.style.opacity = "0";
      overlay.textContent = `0${slot.dataset.suffix ?? ""}`;
      overlay.style.display = "";
    });
    let cancelReady = () => {};
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        // After the swipe, never during it.
        cancelReady = whenPageReady(run);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      cancelReady();
      io.disconnect();
      tweens.forEach((t) => t.kill());
      slots.forEach((slot) => {
        const { real, overlay } = parts(slot);
        real.style.opacity = "";
        overlay.style.display = "none";
      });
    };
  }, []);

  return (
    <div
      ref={root}
      data-reveal-block="block"
      className={
        open
          ? "my-14 grid max-w-[44rem] gap-12 md:my-20 md:grid-cols-2 md:gap-16"
          : "mt-8 grid divide-y divide-line border-y border-line md:grid-cols-3 md:divide-x md:divide-y-0"
      }
    >
      {facts.map(({ numeral, label, count }) => (
        <div key={numeral} className={open ? undefined : "py-8 md:px-8 md:py-10 md:first:pl-0 md:last:pr-0"}>
          <p
            {...(count !== undefined ? { "data-count": count, "data-suffix": numeral.replace(/\d+/, "") } : {})}
            className="relative font-serif text-[3.5rem] leading-none font-light tracking-[-0.02em] text-coal tabular-nums in-data-[cursor=on-dark]:text-stone md:text-[4.5rem]"
          >
            <span data-real>{numeral}</span>
            {count !== undefined && (
              <span aria-hidden data-overlay style={{ display: "none" }} className="absolute top-0 left-0">
                {`0${numeral.replace(/\d+/, "")}`}
              </span>
            )}
          </p>
          <p className={`${open ? "mt-5" : "mt-3"} max-w-[20rem] text-[0.9375rem] leading-snug text-muted`}>{label}</p>
        </div>
      ))}
    </div>
  );
}
