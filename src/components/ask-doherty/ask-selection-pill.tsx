"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Mustache } from "../icons/mustache";
import { useAskDoherty } from "./ask-doherty";

const FINE = "(pointer: fine)";
const MIN = 12; // shortest selection that gets the pill
const MAX = 600; // longest selection that gets the pill
const CAP = 400; // longest passage sent to Doherty
const EXCERPT = 120; // how much of the selection the chat bubble shows
const SETTLE_MS = 250;
const GAP = 8;
const PAD = 12;
// Anywhere in these, a selection never gets the pill.
const EXCLUDED = 'header, nav, footer, aside, #hero, input, textarea, select, button, dialog, [role="dialog"], #ask-doherty-panel, [contenteditable="true"]';

// Entrance: about 260ms. Exit: 120ms.
const ENTER = { rise: 12, from: 0.9, overshoot: 1.05, fade: 0.14, up: 0.16, settle: 0.1, tilt: 8, tiltTime: 0.22, tiltDelay: 0.08, ring: 0.4 };
const EXIT = { time: 0.12, drop: 4 };

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

type Shown = { text: string; excerpt: string; dark: boolean; path: string };

const isCasePage = (p: string) => p === "/about" || p.startsWith("/work/");
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isWordChar = (c: string | undefined) => !!c && /[\p{L}\p{N}'’-]/u.test(c);

/**
 * The selected text, widened to whole words so it is never cut mid-word. The
 * browser's own selection string keeps block breaks (heading, then paragraph);
 * only the cut-off word pieces at either end are added to it.
 */
function wholeWords(sel: Selection, range: Range) {
  const r = range.cloneRange();
  const start = r.startContainer;
  if (start.nodeType === Node.TEXT_NODE) {
    const t = start.textContent ?? "";
    let o = r.startOffset;
    while (o > 0 && isWordChar(t[o - 1]) && isWordChar(t[o])) o--;
    r.setStart(start, o);
  }
  const end = r.endContainer;
  if (end.nodeType === Node.TEXT_NODE) {
    const t = end.textContent ?? "";
    let o = r.endOffset;
    while (o < t.length && isWordChar(t[o - 1]) && isWordChar(t[o])) o++;
    r.setEnd(end, o);
  }
  const before = document.createRange();
  before.setStart(r.startContainer, r.startOffset);
  before.setEnd(range.startContainer, range.startOffset);
  const after = document.createRange();
  after.setStart(range.endContainer, range.endOffset);
  after.setEnd(r.endContainer, r.endOffset);
  return (before.toString() + sel.toString() + after.toString()).replace(/\s+/g, " ").trim();
}

/** About 400 characters at most, cut at a sentence end when there is one past the halfway mark, else at a word. */
function capText(text: string) {
  if (text.length <= CAP) return text;
  const cut = text.slice(0, CAP);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (sentence >= CAP / 2) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).trimEnd();
}

/** The first 120 characters, ending at a word boundary, with an ellipsis when shortened. */
function excerptOf(text: string) {
  if (text.length <= EXCERPT) return text;
  const cut = text.slice(0, EXCERPT);
  return `${cut.slice(0, cut.lastIndexOf(" ")).trimEnd()}…`;
}

/**
 * Reads the current selection and returns what the pill needs, or null when
 * the pill should stay hidden: wrong page, outside the main text, or a
 * selection shorter than 12 or longer than 600 characters.
 */
function readSelection(path: string): Shown | null {
  if (!isCasePage(path)) return null;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
  const raw = sel.toString().replace(/\s+/g, " ").trim();
  if (raw.length < MIN || raw.length > MAX) return null;

  const range = sel.getRangeAt(0);
  const host = (n: Node) => (n.nodeType === Node.ELEMENT_NODE ? (n as Element) : n.parentElement);
  const ends = [host(range.startContainer), host(range.endContainer), host(range.commonAncestorContainer)];
  if (ends.some((el) => !el || !el.closest("main") || el.closest(EXCLUDED))) return null;
  if (!Array.from(range.getClientRects()).some((r) => r.width > 0 || r.height > 0)) return null;

  const text = capText(wholeWords(sel, range));
  const marker = ends[1]?.closest("[data-cursor]")?.getAttribute("data-cursor");
  return { text, excerpt: excerptOf(text), dark: marker === "on-dark", path };
}

/**
 * A small "Ask Doherty" pill that appears below the end of a text selection on
 * case study pages and the About page. Click sends the selection to the chat.
 * It never takes focus on its own, so the selection and copying are untouched;
 * Tab jumps to it while it is visible. Fine pointers only. It re-positions on
 * scroll and resize, never covers the selected text, and flips above the
 * selection when there is no room below or the Doherty button is in the way.
 */
export function AskSelectionPill() {
  const fine = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE).matches,
    () => false,
  );
  const pathname = usePathname();
  const { askAbout } = useAskDoherty();
  const [shown, setShown] = useState<Shown | null>(null);
  const shownRef = useRef<Shown | null>(null);
  const leaving = useRef(false);

  const outer = useRef<HTMLDivElement>(null);
  const animator = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLSpanElement>(null);

  const mounted = fine && shown !== null && shown.path === pathname;

  const commit = (next: Shown | null) => {
    shownRef.current = next;
    setShown(next);
  };

  /** Below the end of the selection, right-aligned to its last rect; above the first rect if that does not fit. */
  function place() {
    const el = outer.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const rects = Array.from(sel.getRangeAt(0).getClientRects()).filter((r) => r.width > 0 || r.height > 0);
    if (!rects.length) return;
    const first = rects[0];
    const last = rects[rects.length - 1];
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const x = Math.min(Math.max(last.right - w, PAD), vw - w - PAD);
    const fab = document.querySelector('[aria-label^="Ask Doherty,"]')?.getBoundingClientRect();
    const hitsFab = (top: number) =>
      !!fab && x < fab.right + GAP && x + w > fab.left - GAP && top < fab.bottom + GAP && top + h > fab.top - GAP;

    let below = true;
    let y = last.bottom + GAP;
    if (y + h > vh - PAD || hitsFab(y)) {
      below = false;
      y = first.top - h - GAP;
      if (y < PAD) {
        below = true;
        y = Math.min(last.bottom + GAP, vh - h - PAD);
      }
    }
    el.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
    // The entrance grows out of the end of the selection.
    if (animator.current) animator.current.style.transformOrigin = `${Math.round(last.right - x)}px ${below ? 0 : h}px`;
    el.style.visibility = last.bottom < 0 || first.top > vh ? "hidden" : "visible";
  }

  /** Fade out and drop 4px in 120ms, then unmount. Reduced motion: fade only. */
  function dismiss() {
    if (!shownRef.current || leaving.current) return;
    leaving.current = true;
    window.clearTimeout(settleTimer.current);
    const finish = () => {
      leaving.current = false;
      commit(null);
    };
    if (!animator.current) return finish();
    gsap.killTweensOf(animator.current);
    gsap.to(animator.current, {
      opacity: 0,
      y: reducedMotion() ? 0 : EXIT.drop,
      duration: EXIT.time,
      ease: "none",
      overwrite: true,
      onComplete: finish,
    });
  }

  const settleTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!fine) return;
    let pointerDown = false;

    const settle = () => {
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => {
        // Focus on the pill itself (reached with Tab) must not hide it.
        if (document.activeElement === button.current) return;
        const next = readSelection(window.location.pathname);
        if (!next) return dismiss();
        // A new selection while the pill is leaving brings it straight back, without replaying the entrance.
        if (leaving.current && animator.current) {
          leaving.current = false;
          gsap.killTweensOf(animator.current);
          gsap.to(animator.current, { opacity: 1, y: 0, duration: EXIT.time, ease: "none", overwrite: true });
        }
        commit(next);
      }, SETTLE_MS);
    };

    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        window.clearTimeout(settleTimer.current);
        return dismiss();
      }
      if (!pointerDown) settle(); // a mouse selection settles on pointerup instead
    };
    const onPointerDown = (e: PointerEvent) => {
      if (outer.current?.contains(e.target as Node)) return;
      pointerDown = true;
      window.clearTimeout(settleTimer.current);
      dismiss();
    };
    const onPointerUp = () => {
      if (!pointerDown) return;
      pointerDown = false;
      settle();
    };

    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", onPointerUp, true);
    return () => {
      window.clearTimeout(settleTimer.current);
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", onPointerUp, true);
    };
    // dismiss and commit only touch refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fine]);

  // While visible: Escape hides the pill, Tab jumps to it (it sits at the end of the document),
  // and scrolling or resizing keeps it anchored to the selection.
  useEffect(() => {
    if (!mounted) return;
    let frame = 0;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
      else if (e.key === "Tab" && !e.shiftKey && document.activeElement !== button.current) {
        e.preventDefault();
        button.current?.focus({ preventScroll: true });
      }
    };
    const reposition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", reposition, { passive: true, capture: true });
    window.addEventListener("resize", reposition);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Entrance, once per appearance (re-selecting while visible just moves the pill).
  useLayoutEffect(() => {
    if (!mounted) return;
    place();
    const a = animator.current;
    if (!a) return;
    const tl = gsap.timeline();
    if (reducedMotion()) {
      tl.fromTo(a, { opacity: 0 }, { opacity: 1, duration: EXIT.time, ease: "none" });
    } else {
      // Rise 12px and grow from 0.9 with a 5 percent overshoot, fading in over the first 140ms.
      tl.fromTo(a, { opacity: 0 }, { opacity: 1, duration: ENTER.fade, ease: "none" }, 0)
        .fromTo(a, { y: ENTER.rise }, { y: 0, duration: ENTER.up + ENTER.settle, ease: "power3.out" }, 0)
        .fromTo(a, { scale: ENTER.from }, { scale: ENTER.overshoot, duration: ENTER.up, ease: "power2.out" }, 0)
        .to(a, { scale: 1, duration: ENTER.settle, ease: "sine.inOut" }, ENTER.up)
        // one tilt of the mark, one soft ring
        .fromTo(icon.current, { rotation: -ENTER.tilt }, { rotation: 0, duration: ENTER.tiltTime, ease: "power2.out" }, ENTER.tiltDelay)
        .fromTo(ring.current, { scale: 1, opacity: 0.4 }, { scale: 1.25, opacity: 0, duration: ENTER.ring, ease: "power1.out" }, 0);
    }
    return () => {
      tl.kill();
    };
  }, [mounted]);

  // A new selection while visible: keep the pill, move it.
  useLayoutEffect(() => {
    if (mounted) place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown?.text]);

  if (!mounted || !shown) return null;

  const tone = shown.dark ? "bg-cream text-burgundy" : "bg-burgundy text-cream";
  const ringTone = shown.dark ? "border-cream" : "border-burgundy";
  return (
    <div ref={outer} className="pointer-events-none fixed top-0 left-0 z-[120]">
      {/* One soft ring behind the pill on arrival, in the pill's colour. */}
      <div ref={ring} aria-hidden className={`absolute inset-0 rounded-full border opacity-0 ${ringTone}`} />
      <div ref={animator} className="pointer-events-auto">
        <button
          ref={button}
          type="button"
          aria-label="Ask Doherty about the selected text"
          // Keeps the text selected and focus where it is when the pill is pressed.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            askAbout(`Tell me more about: "${shown.excerpt}"`, shown.text);
            window.getSelection()?.removeAllRanges();
            dismiss();
          }}
          // The cursor tone follows the pill's own surface, not the page behind it.
          data-cursor={shown.dark ? "on-light" : "on-dark"}
          className={`relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap shadow-[0_2px_10px_rgb(28_20_23/0.2)] transition-transform duration-150 hover:-translate-y-px active:scale-[0.96] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:bg-paper after:opacity-0 after:transition-opacity after:duration-150 hover:after:opacity-[0.06] ${tone}`}
        >
          <span ref={icon} className="inline-flex">
            <Mustache aria-hidden className="size-4" strokeWidth={1.5} />
          </span>
          Ask Doherty
        </button>
      </div>
    </div>
  );
}
