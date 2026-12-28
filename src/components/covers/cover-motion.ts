"use client";

import { useLayoutEffect, useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";

/**
 * Shared engine for the animated project covers. The SVG markup is each cover's finished frame, so that is what
 * shows without JavaScript and with reduced motion. Otherwise the timeline plays only while the cover is on screen,
 * and one switch (CoverToggle) pauses or plays every cover on the page.
 */
const REDUCED = "(prefers-reduced-motion: reduce)";
let paused = false;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};
export function toggleCovers() {
  paused = !paused;
  listeners.forEach((cb) => cb());
}
export const useCoversPaused = () => useSyncExternalStore(subscribe, () => paused, () => false);

export const useReducedMotion = () =>
  useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCED);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Build = (q: (selector: string) => Element[], root: SVGSVGElement) => gsap.core.Timeline;

/** `build` must be a stable, module-level function. Everything it changes is reverted on unmount. */
export function useCoverTimeline(build: Build) {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();

  useIsoLayoutEffect(() => {
    const root = ref.current;
    // Read directly too: during hydration `reduced` is still the server's value, and the finished frame must stay as is.
    if (!root || reduced || window.matchMedia(REDUCED).matches) return;
    let tl: gsap.core.Timeline | undefined;
    let visible = false;
    const ctx = gsap.context(() => {
      tl = build((s) => Array.from(root.querySelectorAll(s)), root).pause(0);
    }, root);
    const sync = () => (visible && !paused ? tl?.play() : tl?.pause());
    const unsubscribe = subscribe(sync);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    io.observe(root);
    // Lets a test step the cover to an exact time.
    (root as SVGSVGElement & { coverTimeline?: gsap.core.Timeline }).coverTimeline = tl;
    return () => {
      io.disconnect();
      unsubscribe();
      ctx.revert();
    };
  }, [build, reduced]);

  return ref;
}
