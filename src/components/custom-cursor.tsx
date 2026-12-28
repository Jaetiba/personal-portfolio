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

/** The frame's line, and how far it sits outside the picture it goes around. */
const FRAME = 5;
/** How quickly the ink flows, in milliseconds. Lower is quicker. */
const FLOW = 55;

/**
 * Where the ink goes over an element:
 * - line: highlights the words under the pointer, like "trust" in the headline (on dark, it colours them)
 * - frame: runs around a project or a picture
 * - pool: gathers under a footer character's feet
 * - grip: rings the handle of the before and after slider, which is the part that moves
 * - fill: the button fills itself, starting from the pointer (.btn-fill)
 * - close: the dot becomes a cross
 * - tap: the dot turns lime, where the ink can't go
 * - field: nothing, the native text cursor shows
 * - none: it stays in the dot
 */
type Kind = "none" | "line" | "frame" | "pool" | "grip" | "fill" | "close" | "field" | "tap";
type Goal = { kind: Kind; el: Element | null };
type Box = [x: number, y: number, w: number, h: number];

/** Buttons and menu rows, which fill themselves on hover, so they need no highlight. */
const hasOwnSurface = (el: Element) => {
  if (el.matches('.btn-fill, [class*="hover:bg-"]')) return true;
  const s = getComputedStyle(el);
  return !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor) || s.borderTopWidth !== "0px";
};

function goalFor(el: Element): Goal {
  if (el.closest(TEXT_FIELD)) return { kind: "field", el: null };
  const toggle = el.closest("[data-cover-toggle]");
  if (toggle) return { kind: "fill", el: toggle };
  const card = el.closest("[data-card]");
  if (card) return { kind: "frame", el: card.querySelector("a") };
  const slider = el.closest("[data-cursor-drag]");
  if (slider) return { kind: "grip", el: slider.querySelector('[role="slider"]') };
  const member = el.closest("[data-member]");
  if (member) return { kind: "pool", el: member };
  const zoom = el.closest("[data-zoom]");
  if (zoom && !el.closest("button[aria-label]"))
    return zoom.getAttribute("data-zoom") === "Close" ? { kind: "close", el: null } : { kind: "frame", el: zoom };
  const hit = el.closest(CLICKABLE);
  if (!hit) return { kind: "none", el: null };
  // The ink can't get above a dialog, so there the dot does the work instead.
  if (hit.closest("dialog")) {
    if (/^close/i.test(hit.getAttribute("aria-label") ?? "")) return { kind: "close", el: null };
    return hasOwnSurface(hit) ? { kind: "fill", el: hit } : { kind: "tap", el: null };
  }
  if (hasOwnSurface(hit)) return { kind: "fill", el: hit };
  return { kind: hit.getBoundingClientRect().height > 110 ? "frame" : "line", el: hit };
}

/** The line of words under the pointer, or the icon when a link has no visible words. */
function lineOf(el: Element, y: number): { box: DOMRect; em: number } {
  const lines: DOMRect[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let em = 0;
  while (walk.nextNode()) {
    const node = walk.currentNode;
    const holder = node.parentElement;
    if (!holder || !node.textContent?.trim() || holder.closest(".sr-only")) continue;
    // Words waiting their turn, like "Copied" under "Email", don't count.
    if (!holder.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 2) continue;
      em ||= parseFloat(getComputedStyle(holder).fontSize);
      const same = lines.findIndex((l) => Math.abs(l.bottom - r.bottom) < r.height / 2);
      if (same < 0) lines.push(r);
      else {
        const l = lines[same];
        const left = Math.min(l.left, r.left);
        lines[same] = new DOMRect(left, l.top, Math.max(l.right, r.right) - left, l.height);
      }
    }
  }
  if (!lines.length) {
    const box = (el.querySelector("svg, img") ?? el).getBoundingClientRect();
    return { box: new DOMRect(box.left - 3, box.top, box.width + 6, box.height + 1), em: box.height };
  }
  const off = (r: DOMRect) => Math.abs((r.top + r.bottom) / 2 - y);
  return { box: lines.reduce((a, b) => (off(b) < off(a) ? b : a)), em };
}

function boxFor({ kind, el }: Goal, y: number, dark: boolean): Box | null {
  if (!el) return null;
  if (kind === "line") {
    const { box, em } = lineOf(el, y);
    const pad = em * 0.08;
    // On dark the ink covers the whole line and turns the words lime. On light it is the lower half, like a marker.
    return dark
      ? [box.left, box.top, box.width, box.height]
      : [box.left - pad, box.bottom - em * 0.6, box.width + pad * 2, em * 0.5];
  }
  const r = el.getBoundingClientRect();
  if (kind === "frame" || kind === "grip") return [r.left - FRAME, r.top - FRAME, r.width + FRAME * 2, r.height + FRAME * 2];
  if (kind === "pool") return [r.left - 6, r.bottom - 12, r.width + 12, 20];
  return null;
}

/**
 * The cursor is ink. At rest it is one small dot, exactly on the pointer. Over something you can click, lime ink runs
 * out of the dot into that thing: it highlights a link's words, frames a project, fills a button. When you leave, it
 * runs back. The dot never lags; only the ink flows. Its look is the .ink-* rules in globals.css. Fine pointers only;
 * text fields keep the native cursor.
 */
export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE).matches,
    () => false,
  );
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const dot = dotRef.current;
    const ink = inkRef.current;
    if (!enabled || !layer || !dot || !ink) return;
    const html = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    html.classList.add("has-custom-cursor");

    // An open dialog is in the browser's top layer, above any z-index. The dot joins it as a popover and is shown
    // again whenever a dialog opens, so it stays on top. Without popovers, dialogs keep the native cursor (globals.css).
    let watch: MutationObserver | undefined;
    if (typeof layer.showPopover === "function") {
      const raise = () => {
        try {
          if (layer.matches(":popover-open")) layer.hidePopover();
          layer.showPopover();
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
    let over: Element | null = null;
    let goal: Goal = { kind: "none", el: null };
    let dark = false;
    let box: Box | null = null; // where the ink is now; null while it is all in the dot
    let arrived = false;
    let frame = 0;
    let before = 0;

    const flow = (now: number) => {
      frame = 0;
      const dt = Math.min(now - before, 40);
      before = now;
      if (goal.el && !goal.el.isConnected) goal = { kind: "none", el: null };
      const to = boxFor(goal, y, dark);
      const end: Box = to ?? [x, y, 0, 0];
      if (!box) {
        if (!to) return;
        // A highlight starts as a thin stroke at the pointer, everything else as the dot itself.
        box = goal.kind === "line" ? [Math.min(Math.max(x, to[0]), to[0] + to[2]), to[1], 0, to[3]] : [x - 5, y - 5, 10, 10];
      }
      const pull = arrived || still.matches ? 1 : 1 - Math.exp(-dt / FLOW);
      box = box.map((v, i) => v + (end[i] - v) * pull) as Box;
      if (box.every((v, i) => Math.abs(v - end[i]) < 0.6)) {
        arrived = true;
        box = to;
      }
      ink.dataset.on = String(!!box);
      if (!box) return;
      ink.style.transform = `translate3d(${box[0]}px,${box[1]}px,0)`;
      ink.style.width = `${box[2]}px`;
      ink.style.height = `${box[3]}px`;
      // Keeps going while the ink is out, because what it is on can move: scrolling, or a character walking.
      frame = requestAnimationFrame(flow);
    };
    const run = () => {
      if (frame) return;
      before = performance.now() - 16;
      frame = requestAnimationFrame(flow);
    };

    const look = (el: Element | null) => {
      if (!el || (el === over && goal.kind !== "none")) return;
      over = el;
      const next = goalFor(el);
      dark = el.closest("[data-cursor]")?.getAttribute("data-cursor") === "on-dark";
      dot.dataset.tone = dark ? "light" : "dark";
      if (next.kind === goal.kind && next.el === goal.el) return;
      goal = next;
      arrived = false;
      dot.dataset.kind = goal.kind;
      ink.dataset.dark = String(dark);
      // On its way back the ink keeps the look it had.
      if (boxFor(goal, y, dark)) ink.dataset.kind = goal.kind;
      if (goal.kind === "fill" && goal.el instanceof HTMLElement) {
        const r = goal.el.getBoundingClientRect();
        goal.el.style.setProperty("--ink-x", `${x - r.left}px`);
        goal.el.style.setProperty("--ink-y", `${y - r.top}px`);
      }
      run();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      [x, y] = [e.clientX, e.clientY];
      dot.dataset.shown = "true";
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      look(e.target as Element);
    };
    // The page can also move, or change, under a pointer that is standing still.
    let check = 0;
    const recheck = () => {
      check ||= requestAnimationFrame(() => {
        check = 0;
        if (dot.dataset.shown === "true") look(document.elementFromPoint(x, y));
      });
    };
    const onDown = () => (dot.dataset.pressed = ink.dataset.pressed = "true");
    const onUp = () => {
      dot.dataset.pressed = ink.dataset.pressed = "false";
      recheck();
    };
    const onLeave = () => {
      dot.dataset.shown = "false";
      over = null;
      goal = { kind: "none", el: null };
      arrived = false;
      run();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", recheck, { passive: true, capture: true });
    html.addEventListener("mouseleave", onLeave);
    return () => {
      html.classList.remove("has-custom-cursor", "cursor-top-layer");
      watch?.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(check);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", recheck, true);
      html.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={inkRef} aria-hidden className="ink" />
      {/* A popover's default box (centred, padded, bordered) is reset: this only carries the dot. */}
      <div ref={layerRef} popover="manual" aria-hidden className="pointer-events-none fixed inset-auto top-0 left-0 m-0 size-0 overflow-visible border-0 bg-transparent p-0">
        <div ref={dotRef} data-kind="none" className="ink-dot">
          <span />
        </div>
      </div>
    </>
  );
}
