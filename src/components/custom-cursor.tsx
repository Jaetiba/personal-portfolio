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
type State = { mode: "rest" | "text" | "word" | "hidden"; word?: string; height?: number };

/** The font size of the text exactly under a point, or 0 when there is none (a gap between words still counts). */
function textAt(x: number, y: number): number {
  let node: Node | null = null;
  let offset = 0;
  if (document.caretPositionFromPoint) {
    const at = document.caretPositionFromPoint(x, y);
    [node, offset] = [at?.offsetNode ?? null, at?.offset ?? 0];
  } else if (document.caretRangeFromPoint) {
    const at = document.caretRangeFromPoint(x, y);
    [node, offset] = [at?.startContainer ?? null, at?.startOffset ?? 0];
  }
  // Words drawn inside a picture, like the ones on the project covers, are part of the picture.
  if (!(node instanceof Text) || !node.data.trim() || !node.parentElement || node.parentElement.closest("svg")) return 0;
  // The browser answers with the nearest text, however far away it is, so check that the point is really on it.
  const range = document.createRange();
  range.setStart(node, Math.max(0, offset - 1));
  range.setEnd(node, Math.min(node.length, offset + 1));
  const on = [...range.getClientRects()].some((r) => x >= r.left - 2 && x <= r.right + 2 && y >= r.top && y <= r.bottom);
  return on ? parseFloat(getComputedStyle(node.parentElement).fontSize) : 0;
}

function stateFor(el: Element, x: number, y: number): State {
  if (el.closest(TEXT_FIELD)) return { mode: "hidden" };
  if (el.closest("[data-cover-toggle]")) return { mode: "rest" };
  const size = textAt(x, y);
  // On a project the picture says "View project"; its name and question below are ordinary text.
  const link = el.closest("[data-card] a, [data-next] a");
  if (link && !size) return { mode: "word", word: "View project" };
  if (el.closest("[data-cursor-drag]")) return { mode: "word", word: "Drag" };
  const own = el.closest("[data-cursor-word]")?.getAttribute("data-cursor-word");
  if (own) return { mode: "word", word: own };
  const zoom = el.closest("[data-zoom]");
  if (zoom && !el.closest("button[aria-label]")) return { mode: "word", word: zoom.getAttribute("data-zoom") || "Expand" };
  return size ? { mode: "text", height: Math.min(Math.max(size, 18), 64) } : { mode: "rest" };
}

/**
 * One small square, exactly on the pointer. Over text it becomes a caret as tall as the words, and over a project it
 * opens into a small rectangle that says "View project" (also Drag, Expand, Close, and Play on a film). It never changes colour to say
 * that something can be clicked: the lime highlight on the words does that. Its look is the .cursor-* rules in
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
    let frame = 0;

    const look = (el: Element | null) => {
      if (!el) return;
      const { mode, word, height } = stateFor(el, x, y);
      box.dataset.mode = mode;
      // Hovered buttons change colour, so there the caret goes by the colour they change to.
      const onDark = el.closest('.btn-fill-lime, [class*="hover:bg-coal"]')
        ? true
        : !el.closest(".btn-fill") && el.closest("[data-cursor]")?.getAttribute("data-cursor") === "on-dark";
      box.dataset.tone = onDark ? "light" : "dark";
      if (height) box.style.setProperty("--cursor-caret", `${Math.round(height)}px`);
      if (!word || text.textContent === word) return;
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
    window.addEventListener("cursor:recheck", recheck);
    html.addEventListener("mouseleave", onLeave);
    return () => {
      html.classList.remove("has-custom-cursor", "cursor-top-layer");
      watch?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", recheck, true);
      window.removeEventListener("cursor:recheck", recheck);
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
