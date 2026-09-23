"use client";

import { type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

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

  gsap.set(elements, { visibility: "visible" });
  return { tl, split };
}

/** Runs `setup` once webfonts are ready, only when motion is allowed. */
export function whenMotionAllowed(setup: () => void | (() => void)) {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", (context) => {
    let cancelled = false;
    // Wait for fonts so word boxes are measured with the final typeface.
    document.fonts.ready.then(() => {
      if (!cancelled) context.add(setup);
    });
    return () => {
      cancelled = true;
    };
  });
  return mm;
}

/** Reveals every `[data-reveal]` element inside `scope` when it scrolls into view. */
export function useSectionReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const section = scope.current!;
        const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]", section);
        if (!elements.length) return;

        const { tl, split } = createWordReveal(elements);
        ScrollTrigger.create({
          trigger: section,
          start: REVEAL_START,
          once: true,
          onEnter: () => tl.play(),
        });
        return () => split.revert();
      });
    },
    { scope },
  );
}
