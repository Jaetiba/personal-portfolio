"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const FINE = "(pointer: fine)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const TEXT_FIELD =
  'textarea, select, [contenteditable=""], [contenteditable="true"], input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"])';
const CLICKABLE = 'a[href], button, [role="button"], summary, label[for], input, [data-member]';

/** What the cursor shows over an element: nothing special, "this is clickable", or a word that says what happens. */
type State = { mode: "rest" | "link" | "word" | "hidden"; word: string };

function stateFor(el: Element): State {
  const word = (text: string): State => ({ mode: "word", word: text });
  if (el.closest(TEXT_FIELD)) return { mode: "hidden", word: "" };
  if (el.closest("[data-cover-toggle]")) return { mode: "link", word: "" };
  if (el.closest("[data-card]")) return word("View project");
  if (el.closest("[data-cursor-drag]")) return word("Drag");
  const zoom = el.closest("[data-zoom]");
  if (zoom && !el.closest("button[aria-label]")) return word(zoom.getAttribute("data-zoom") || "Expand");
  return { mode: el.closest(CLICKABLE) ? "link" : "rest", word: "" };
}

/**
 * One small square that sits exactly on the pointer, with no ring and no lag. It is dark on light sections and light
 * on dark ones, turns lime over anything clickable, and stretches into a lime highlight with a word in it where the
 * action needs naming (View project, Drag, Expand). Its look and its transitions are the .cursor-* rules in
 * globals.css. Fine pointers only; text fields keep the native cursor.
 */
export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE).matches,
    () => false,
  );
  const layer = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const shape = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const top = layer.current;
    const at = mover.current;
    const box = shape.current;
    const text = label.current;
    if (!enabled || !top || !at || !box || !text) return;
    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    // An open dialog is in the browser's top layer, above any z-index. The cursor joins it as a popover and is shown
    // again whenever a dialog opens, so it stays on top. Without popovers, dialogs keep the native cursor (globals.css).
    let watch: MutationObserver | undefined;
    if (typeof top.showPopover === "function") {
      const raise = () => {
        try {
          if (top.matches(":popover-open")) top.hidePopover();
          top.showPopover();
        } catch {}
      };
      raise();
      html.classList.add("cursor-top-layer");
      watch = new MutationObserver((records) => {
        if (records.some((r) => r.target instanceof HTMLDialogElement && r.target.open)) raise();
      });
      watch.observe(html, { subtree: true, attributes: true, attributeFilter: ["open"] });
    }

    let [x, y] = [0, 0];
    let last: Element | null = null;
    let frame = 0;

    const look = (el: Element | null) => {
      if (!el || el === last) return;
      last = el;
      const { mode, word } = stateFor(el);
      box.dataset.mode = mode;
      box.dataset.tone = el.closest("[data-cursor]")?.getAttribute("data-cursor") === "on-dark" ? "light" : "dark";
      if (!word) return;
      text.textContent = word;
      box.style.setProperty("--cursor-word", `${text.offsetWidth}px`);
    };
    const place = () => {
      at.style.transform = `translate3d(${x}px,${y}px,0)`;
      // Near the right edge the word opens to the left, so it is never cut off.
      box.dataset.side = x > window.innerWidth - 150 ? "left" : "right";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      [x, y] = [e.clientX, e.clientY];
      at.dataset.shown = "true";
      place();
      look(e.target as Element);
    };
    // The page can also move, or change, under a pointer that is standing still.
    const recheck = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        if (at.dataset.shown === "true") look(document.elementFromPoint(x, y));
      });
    };
    const onDown = () => (box.dataset.pressed = "true");
    const onUp = () => {
      box.dataset.pressed = "false";
      recheck();
    };
    const onLeave = () => (at.dataset.shown = "false");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", recheck, { passive: true, capture: true });
    html.addEventListener("mouseleave", onLeave);
    return () => {
      html.classList.remove("has-custom-cursor", "cursor-top-layer");
      watch?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", recheck, true);
      html.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    // A popover's default box (centred, padded, bordered) is reset: this only carries the cursor.
    <div ref={layer} popover="manual" aria-hidden className="pointer-events-none fixed inset-auto top-0 left-0 m-0 size-0 overflow-visible border-0 bg-transparent p-0">
      <div ref={mover} className="cursor-mover">
        <div ref={shape} data-mode="rest" className="cursor-shape">
          <span ref={label} className="cursor-word" />
        </div>
      </div>
    </div>
  );
}
