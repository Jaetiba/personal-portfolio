"use client";

import { useEffect } from "react";

const REVEAL_AT = 0.2; // fraction of the element visible before it animates in

/**
 * Fades `[data-animate]` elements in the first time they enter the viewport.
 * One IntersectionObserver per element (like the sidebar's scroll-spy), each
 * disconnected after it fires, so nothing re-animates on scroll back up.
 *
 * Content is never hidden up front: an element is only marked "hidden" once
 * its observer confirms it's fully off screen, so text already in view (or
 * with JS disabled / reduced motion) is simply shown as-is.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observers = [...document.querySelectorAll<HTMLElement>("[data-animate]")].map((el) => {
      let initial = true;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (initial) {
            initial = false;
            if (entry.intersectionRatio > 0) {
              observer.disconnect(); // already (partly) on screen: leave it be
              return;
            }
            el.dataset.animate = "hidden";
            return;
          }
          if (entry.intersectionRatio >= REVEAL_AT) {
            el.dataset.animate = "shown";
            observer.disconnect();
          }
        },
        { threshold: [0, REVEAL_AT] },
      );
      observer.observe(el);
      return observer;
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return null;
}
