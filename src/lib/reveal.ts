"use client";

import { type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { whenRevealsReleased } from "./reveal-gate";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const REVEAL_START = "top 80%";

type RevealOptions = {
  /** Extra elements animated as trailing "words" of the first element. */
  appendToFirst?: Element[];
  onComplete?: () => void;
};

/**
 * Splits each element into masked words and returns a paused timeline that
 * slides them up word by word. Text is restored to plain DOM when it finishes.
 * Elements should carry `data-reveal` so CSS hides them until this runs.
 */
export function createWordReveal(elements: HTMLElement[], { appendToFirst = [], onComplete }: RevealOptions = {}) {
  const split = new SplitText(elements, {
    type: "words",
    mask: "words",
    wordsClass: "reveal-word",
    aria: "none",
  });

  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: "power3.out", duration: 0.9 },
    onComplete: () => {
      split.revert();
      onComplete?.();
    },
  });

  elements.forEach((el, i) => {
    const words: Element[] = split.words.filter((w) => el.contains(w));
    if (i === 0) words.push(...appendToFirst);
    // ~0.04s per word, capped so long descriptions don't drag.
    const amount = Math.min((words.length - 1) * 0.04, 0.6);
    tl.from(words, { yPercent: 100, opacity: 0, stagger: { amount } }, i === 0 ? 0 : "-=0.6");
  });

  gsap.set([...elements, ...appendToFirst], { visibility: "visible" });
  return { tl, split };
}

/** Runs `setup` once webfonts are ready, only when motion is allowed. */
export function whenMotionAllowed(setup: () => void | (() => void)) {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", (context) => {
    let cancelled = false;
    // Wait for fonts so word boxes are measured with the final typeface.
    // Also wait out a page transition, so headings play after the wipe.
    document.fonts.ready
      .then(() => whenRevealsReleased())
      .then(() => {
        if (!cancelled) context.add(setup);
      });
    return () => {
      cancelled = true;
    };
  });
  return mm;
}

/**
 * Reveals the `[data-reveal]` text inside `scope` when it scrolls into view,
 * followed by any `[data-reveal-trail]` elements. `scope` must carry
 * `data-reveal-scope` (RevealSection adds it).
 */
export function useSectionReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const section = scope.current!;
        // Only this region's own text: a nested reveal region handles its own.
        const own = (el: Element) => el.closest("[data-reveal-scope]") === section;
        const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]", section).filter(own);
        if (!elements.length) return;
        // Non-text elements (e.g. a badge) that rise in after the first line's words.
        const trail = gsap.utils.toArray<HTMLElement>("[data-reveal-trail]", section).filter(own);

        const { tl, split } = createWordReveal(elements, { appendToFirst: trail });
        // onToggle (not onEnter) so a landing that's already past the trigger line —
        // a #hash link, a fast fling, End/Page Down — still reveals: it reports the
        // current state immediately on creation, not just on a later crossing.
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: REVEAL_START,
          onToggle: (self) => {
            if (self.isActive) {
              tl.play();
              self.kill();
            }
          },
        });
        return () => {
          trigger.kill();
          split.revert();
        };
      });
    },
    { scope },
  );
}
