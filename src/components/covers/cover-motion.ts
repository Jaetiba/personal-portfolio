"use client";

import { useLayoutEffect, useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";

/**
 * Shared engine for the animated project covers. Every cover has its own look and medium; what they share is this:
 * a finished still for reduced motion, and a timeline that otherwise plays only while the cover is on screen,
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

/** An SVG cover animates its own markup. A canvas cover draws every frame itself. */
type Root = SVGSVGElement | HTMLCanvasElement;
type Build<R extends Root> = (q: (selector: string) => Element[], root: R) => gsap.core.Timeline;

/**
 * `build` must be a stable, module-level function. Everything it changes is reverted on unmount. With reduced motion
 * an SVG cover keeps its markup as it is; a canvas has no markup, so it passes `stillAt`, the second to hold.
 */
export function useCoverTimeline<R extends Root>(build: Build<R>, stillAt?: number) {
  const ref = useRef<R>(null);
  const reduced = useReducedMotion();

  useIsoLayoutEffect(() => {
    const root = ref.current;
    // Read directly too: during hydration `reduced` is still the server's value, and the finished frame must stay as is.
    const still = reduced || window.matchMedia(REDUCED).matches;
    if (!root || (still && stillAt === undefined)) return;
    let tl: gsap.core.Timeline | undefined;
    let visible = false;
    const ctx = gsap.context(() => {
      tl = build((s) => Array.from(root.querySelectorAll(s)), root).pause(still ? stillAt : 0, false);
    }, root);
    if (still) return () => ctx.revert();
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
    (root as Root & { coverTimeline?: gsap.core.Timeline }).coverTimeline = tl;
    return () => {
      io.disconnect();
      unsubscribe();
      ctx.revert();
    };
  }, [build, reduced, stillAt]);

  return ref;
}
