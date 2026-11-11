"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { MOTION } from "@/lib/motion";
import { onSwipeEnd, whenPageReady } from "@/lib/page-ready";

/**
 * The one reveal system for every page. Mark what should animate:
 *  - headings and display text (`data-reveal`): rolled in letter by letter, each letter rising from below through a
 *    clipped window, one after another, so a ripple runs along the text;
 *  - everything else (`data-reveal-block="kicker | meta | cover | block"`): a simple fade-up (12px, 380 to 420ms).
 * Body text, long paragraphs, the sticky rail and anything inside `[data-no-reveal]` never animate. Reveals never
 * block clicks.
 *
 * - The server HTML is fully visible. Hiding happens after hydration, and only for things that will definitely
 *   animate: everything below the first screen (it reveals once, as it scrolls into view), plus, when a swipe brought
 *   the page in, the first screen too.
 * - After a forward swipe, the first screen reveals as a sequence in page order starting on the swipe's last frame:
 *   the kicker first, the heading's roll 70ms later, then the subtitle, meta and cover 70ms apart.
 * - On first load, a direct visit or a refresh the first screen simply is there, with no animation.
 * - After a back swipe nothing is hidden: the page is restored as it was.
 * - Failsafes: if the page is not ready 1200ms after mount, everything is shown at once; an element whose reveal
 *   throws (or whose split would change the heading's height) falls back to the fade or is shown; reduced motion and
 *   no JavaScript show everything with no animation.
 */
export function PageReveal() {
  const pathname = usePathname();
  useLayoutEffect(() => setup(), [pathname]);
  return null;
}

const SELECTOR = "[data-reveal], [data-reveal-block]";
type Kind = keyof typeof MOTION.sequenceDuration;

const kindOf = (el: HTMLElement): Kind => {
  const kind = el.getAttribute("data-reveal-block") as Kind | "";
  return kind && kind in MOTION.sequenceDuration ? kind : "block";
};

type Split = { letters: HTMLElement[]; revert: () => void };

/**
 * Splits a heading into words (nowrap inline blocks, so wrapping is unchanged), then letters, each in a clipped
 * window and parked below it. Inline markup inside the heading (the underline on "trust") is kept: elements are
 * cloned around their words, so the underline stays one continuous line. The original nodes are kept aside and put
 * back afterwards, so React's own nodes are never lost. Returns null if the split would change the heading's height.
 */
function splitLetters(el: HTMLElement): Split | null {
  const originals = Array.from(el.childNodes);
  const before = el.getBoundingClientRect().height;
  const letters: HTMLElement[] = [];

  const convert = (node: Node): Node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      for (const part of (node.textContent ?? "").split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.append(part);
          continue;
        }
        const word = document.createElement("span");
        word.className = "rl-word";
        word.setAttribute("aria-hidden", "true");
        for (const char of Array.from(part)) {
          const win = document.createElement("span");
          win.className = "rl-win";
          const ch = document.createElement("span");
          ch.className = "rl-ch";
          ch.textContent = char;
          win.append(ch);
          word.append(win);
          letters.push(ch);
        }
        frag.append(word);
      }
      return frag;
    }
    const copy = node.cloneNode(false);
    node.childNodes.forEach((child) => copy.appendChild(convert(child)));
    return copy;
  };

  const converted = originals.map(convert);
  const label = el.getAttribute("aria-label");
  el.replaceChildren(...converted);
  // Screen readers keep the full text: the letters are aria-hidden and the heading carries its text as its label.
  if (label === null && /^H[1-6]$/.test(el.tagName)) el.setAttribute("aria-label", (el.textContent ?? "").replace(/\s+/g, " ").trim());

  const revert = () => {
    el.replaceChildren(...originals);
    if (label === null) el.removeAttribute("aria-label");
  };
  if (!letters.length || Math.abs(el.getBoundingClientRect().height - before) > 0.5) {
    revert();
    return null;
  }
  return { letters, revert };
}

function setup(): () => void {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof Element.prototype.animate !== "function" || root.dataset.vt === "back") return () => {};
  const viaSwipe = root.dataset.vt === "forward";

  const hidden = new Set<HTMLElement>();
  const splits = new Map<HTMLElement, Split>();
  const show = (el: HTMLElement) => {
    splits.get(el)?.revert();
    splits.delete(el);
    el.style.opacity = "";
    el.style.translate = "";
    hidden.delete(el);
  };
  const showAll = () => [...hidden].forEach(show);

  const items = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR)).filter(
    (el) => !el.closest("[data-no-reveal]") && !el.closest("[data-reveal-block] [data-reveal]"),
  );
  const above: HTMLElement[] = [];
  const below: HTMLElement[] = [];
  for (const el of items) {
    const top = el.getBoundingClientRect().top + window.scrollY;
    (top < window.innerHeight ? above : below).push(el);
  }
  // A direct load has nothing to wait for: the first screen is just there.
  const toHide = [...(viaSwipe ? above : []), ...below];
  const toSequence = viaSwipe ? above : [];

  for (const el of toHide) {
    try {
      if (el.hasAttribute("data-reveal")) {
        // A heading: park its letters below their windows. If it cannot be split cleanly it fades up instead.
        const split = splitLetters(el);
        if (split) splits.set(el, split);
        else {
          el.style.opacity = "0";
          el.style.translate = `0 ${MOTION.sequenceRise}px`;
        }
      } else {
        el.style.opacity = "0";
        el.style.translate = `0 ${viaSwipe && above.includes(el) ? MOTION.sequenceRise : MOTION.revealRise}px`;
      }
      hidden.add(el);
    } catch {
      show(el);
    }
  }

  /** The fade-up for blocks (and for a heading that could not be split): opacity is done at 70% of the move. */
  const fade = (el: HTMLElement, duration: number, delay: number, rise: number, startAt?: number) => {
    show(el);
    const a = el.animate(
      [
        { opacity: 0, translate: `0 ${rise}px`, offset: 0 },
        { opacity: 1, offset: MOTION.opacityDone },
        { opacity: 1, translate: "0 0", offset: 1 },
      ],
      { duration, delay, easing: MOTION.easeReveal, fill: "backwards" },
    );
    a.id = "page-reveal";
    if (startAt != null) a.startTime = startAt;
  };

  /** The letter roll: each letter rises into its window, `stagger` apart (never more than staggerMax in all). */
  const roll = (el: HTMLElement, split: Split, scrolled: boolean, delay: number, startAt?: number) => {
    const { duration, stagger, staggerMax, scrollDuration, scrollStagger } = MOTION.roll;
    const dur = scrolled ? scrollDuration : duration;
    const n = split.letters.length;
    const step = Math.min(scrolled ? scrollStagger : stagger, n > 1 ? staggerMax / (n - 1) : 0);
    const anims = split.letters.map((ch, i) => {
      const a = ch.animate(
        [
          { transform: "translateY(var(--rl-start))", opacity: 0, offset: 0 },
          { opacity: 1, offset: MOTION.roll.opacityDone },
          { transform: "translateY(0)", opacity: 1, offset: 1 },
        ],
        { duration: dur, delay: startAt == null ? delay + i * step : 0, easing: MOTION.easeReveal, fill: "both" },
      );
      a.id = "page-reveal";
      if (startAt != null) a.startTime = startAt + i * step;
      return a;
    });
    // When the last letter lands the original markup goes back, so nothing is left split.
    Promise.all(anims.map((a) => a.finished)).then(() => show(el), () => show(el));
  };

  const play = (el: HTMLElement, kind: "sequence" | "scroll", duration: number, delay: number, startAt?: number) => {
    try {
      const split = splits.get(el);
      if (split) roll(el, split, kind === "scroll", delay, startAt);
      else fade(el, duration, delay, kind === "scroll" ? MOTION.revealRise : MOTION.sequenceRise, startAt);
    } catch {
      show(el);
    }
  };

  let observer: IntersectionObserver | undefined;
  const failsafe = window.setTimeout(showAll, MOTION.failsafe);

  let started = false;
  /** Starts the first screen's sequence (on `endTime` of the document timeline, or at once) and arms the scroll reveals. */
  const start = (endTime?: number) => {
    if (started) return;
    started = true;
    window.clearTimeout(failsafe);
    // In page order: the kicker first, the heading 70ms later, then the rest 70ms apart. The spacing shrinks if the
    // sequence would run past the cap. No start delay: the first item begins on the swipe's last frame.
    const n = toSequence.length;
    const stagger = MOTION.sequenceStagger;
    toSequence.forEach((el, i) => {
      const delay = i * Math.min(stagger, n > 1 ? MOTION.sequenceMax / (n * 2) : stagger);
      const kind = kindOf(el);
      play(el, "sequence", MOTION.sequenceDuration[kind], endTime == null ? delay : 0, endTime == null ? undefined : endTime + delay);
    });
    // Below the fold: each block (and heading) once, as it scrolls into view. It never replays.
    const waiting = below.filter((el) => hidden.has(el));
    if (!waiting.length) return;
    observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer?.unobserve(entry.target);
          play(entry.target as HTMLElement, "scroll", MOTION.reveal, order++ * MOTION.revealStagger);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );
    waiting.forEach((el) => observer!.observe(el));
  };

  // After a swipe, the first screen starts on the swipe's end time; the page-ready signal is the fallback.
  const cancelSwipe = onSwipeEnd(start);
  const cancelReady = whenPageReady(() => start());

  return () => {
    window.clearTimeout(failsafe);
    cancelSwipe();
    cancelReady();
    observer?.disconnect();
    showAll();
  };
}
