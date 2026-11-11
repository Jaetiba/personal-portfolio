"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";

const FINE = "(pointer: fine)";
const RING = 20;
const SIZE = { link: 32, card: 56, doherty: 40, drag: 56, copy: 52, zoom: 40 };
const LAG_MS = 45; // time constant of the ring's follow; reads as roughly 80ms of lag

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(FINE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

type Mode = "default" | "link" | "card" | "doherty" | "drag" | "copy" | "zoom" | "text";

function modeFor(el: Element | null): Mode {
  if (!el) return "default";
  if (el.closest('textarea, select, [contenteditable=""], [contenteditable="true"], input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"])')) return "text";
  if (el.closest('[aria-label^="Ask Doherty"]')) return "doherty";
  if (el.closest("[data-card]")) return "card";
  if (el.closest("[data-cursor-drag]")) return "drag";
  if (el.closest("[data-cursor-copy]")) return "copy";
  // Enlargeable images say "Expand", and inside the open lightbox the picture and backdrop say "Close"
  // (its buttons are plain links).
  if (el.closest("[data-zoom]") && !el.closest("button[aria-label]")) return "zoom";
  if (el.closest('a[href], button, [role="button"], summary, label[for]')) return "link";
  return "default";
}

/** Cream on dark surfaces, burgundy on light ones, from the nearest [data-cursor] marker. Light when unmarked. */
function toneFor(el: Element | null) {
  const marker = el?.closest("[data-cursor]")?.getAttribute("data-cursor");
  return marker === "on-dark" ? "var(--color-cream)" : "var(--color-burgundy)";
}

/**
 * A 5px dot at the exact pointer position and a 20px ring that follows with a
 * light lag. Fine pointers only. Moves with transform in one ticker, never
 * through React state. Colour comes from explicit data-cursor markers
 * ("on-dark" or "on-light"), set as a CSS variable, never from blending. The
 * ring's stroke stays 1px at every size (non-scaling stroke). On a case study
 * card the ring becomes a burgundy disc with a cream "View"; text fields keep
 * the native cursor.
 */
export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE).matches,
    () => false,
  );

  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const dotInner = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const ringSvg = useRef<SVGSVGElement>(null);
  const circle = useRef<SVGCircleElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const dragLabel = useRef<HTMLSpanElement>(null);
  const copyLabel = useRef<HTMLSpanElement>(null);
  const zoomPill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    // A modal <dialog> lives in the top layer, above any z-index. The cursor joins the top layer as a manual popover and
    // is re-shown whenever a dialog opens (the last one shown is on top), so it stays visible over the dialog. Without
    // popover support the CSS falls back to the native cursor inside dialogs.
    const el = root.current;
    let promote = () => {};
    let watch: MutationObserver | undefined;
    if (el && typeof el.showPopover === "function") {
      promote = () => {
        try {
          if (el.matches(":popover-open")) el.hidePopover();
          el.showPopover();
        } catch {}
      };
      promote();
      html.classList.add("cursor-top-layer");
      watch = new MutationObserver((records) => {
        if (records.some((r) => r.target instanceof HTMLDialogElement && r.target.open)) promote();
      });
      watch.observe(html, { subtree: true, attributes: true, attributeFilter: ["open"] });
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layers = [dot.current, ring.current];
    gsap.set(layers, { opacity: 0 });

    let tx = -100, ty = -100, rx = -100, ry = -100;
    let seen = false;
    let last: Element | null = null;
    let mode: Mode = "default";
    let tone = "";
    let pressed = false;

    const apply = () => {
      const press = pressed ? 0.9 : 1;
      const o = { duration: 0.2, ease: "power3.out", overwrite: "auto" } as const;
      const hidden = mode === "text";
      const size =
        mode === "card" ? SIZE.card : mode === "drag" ? SIZE.drag : mode === "copy" ? SIZE.copy : mode === "zoom" ? SIZE.zoom : mode === "doherty" ? SIZE.doherty : mode === "link" ? SIZE.link : RING;
      circle.current?.setAttribute("data-fill", mode === "card" || mode === "doherty" ? "true" : "false");
      gsap.to(ringSvg.current, { scale: (size / RING) * press, opacity: hidden ? 0 : 1, ...o });
      gsap.to(label.current, { opacity: mode === "card" ? 1 : 0, ...o });
      gsap.to(dragLabel.current, { opacity: mode === "drag" ? 1 : 0, ...o });
      gsap.to(copyLabel.current, { opacity: mode === "copy" ? 1 : 0, ...o });
      gsap.to(zoomPill.current, { opacity: mode === "zoom" ? 1 : 0, ...o });
      gsap.to(dotInner.current, { scale: mode === "card" || mode === "drag" || mode === "copy" || hidden ? 0 : 1, ...o });
    };

    const show = (v: number) => gsap.to(layers, { opacity: v, duration: 0.15, overwrite: "auto" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        seen = true;
        rx = tx;
        ry = ty;
        show(1);
      }
      if (e.target !== last) {
        last = e.target as Element;
        const nextTone = toneFor(last);
        if (nextTone !== tone) {
          tone = nextTone;
          root.current?.style.setProperty("--cursor-color", tone);
          // The pill is filled with the cursor colour, so its text takes the opposite one.
          root.current?.style.setProperty("--cursor-ink", tone.includes("cream") ? "var(--color-burgundy)" : "var(--color-cream)");
        }
        const zoomLabel = last.closest("[data-zoom]")?.getAttribute("data-zoom");
        if (zoomPill.current && zoomLabel && zoomPill.current.textContent !== zoomLabel) zoomPill.current.textContent = zoomLabel;
        const next = modeFor(last);
        if (next !== mode) {
          mode = next;
          apply();
        }
      }
    };
    const onDown = () => ((pressed = true), apply());
    const onUp = () => ((pressed = false), apply());
    const onLeave = () => show(0);
    const onEnter = () => seen && show(1);

    const tick = (_time: number, delta: number) => {
      const k = motion.matches ? 1 : 1 - Math.exp(-delta / LAG_MS);
      rx += (tx - rx) * k;
      ry += (ty - ry) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${tx}px,${ty}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    html.addEventListener("mouseleave", onLeave);
    html.addEventListener("mouseenter", onEnter);
    // After a copy the "Copy" label says "Copied" for a moment.
    let copiedTimer: number | undefined;
    const onCopied = () => {
      if (!copyLabel.current) return;
      copyLabel.current.textContent = "Copied";
      window.clearTimeout(copiedTimer);
      copiedTimer = window.setTimeout(() => copyLabel.current && (copyLabel.current.textContent = "Copy"), 1600);
    };
    window.addEventListener("email-copied", onCopied);
    gsap.ticker.add(tick);

    return () => {
      html.classList.remove("has-custom-cursor", "cursor-top-layer");
      watch?.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      html.removeEventListener("mouseleave", onLeave);
      html.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("email-copied", onCopied);
      window.clearTimeout(copiedTimer);
      gsap.ticker.remove(tick);
    };
  }, [enabled]);

  if (!enabled) return null;

  const layer = "pointer-events-none fixed top-0 left-0 z-[200] opacity-0";
  return (
    <div
      ref={root}
      popover="manual"
      aria-hidden
      style={{ "--cursor-color": "var(--color-burgundy)" } as React.CSSProperties}
      // A popover's default box (centered, padded, bordered) is reset: this wrapper only carries the cursor layers.
      className="pointer-events-none fixed inset-auto top-0 left-0 m-0 size-0 overflow-visible border-0 bg-transparent p-0"
    >
      <div ref={dot} className={layer}>
        <div
          ref={dotInner}
          className="-ml-[2.5px] -mt-[2.5px] size-[5px] rounded-full bg-(--cursor-color) transition-colors duration-150"
        />
      </div>
      <div ref={ring} className={layer}>
        <svg
          ref={ringSvg}
          width={RING}
          height={RING}
          viewBox={`0 0 ${RING} ${RING}`}
          className="-ml-[10px] -mt-[10px] block overflow-visible"
        >
          <circle
            ref={circle}
            cx={RING / 2}
            cy={RING / 2}
            r={RING / 2 - 0.5}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            data-fill="false"
            className="fill-transparent stroke-(--cursor-color) transition-colors duration-150 data-[fill=true]:fill-burgundy data-[fill=true]:stroke-cream"
          />
        </svg>
        <span
          ref={label}
          className="absolute top-0 left-0 -ml-[28px] -mt-[28px] flex size-[56px] items-center justify-center font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-cream opacity-0"
        >
          View
        </span>
        {/* Over a before and after slider: the ring grows and says "Drag" in the surface's cursor colour. */}
        <span
          ref={dragLabel}
          className="absolute top-0 left-0 -ml-[28px] -mt-[28px] flex size-[56px] items-center justify-center font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-(--cursor-color) opacity-0 transition-colors duration-150"
        >
          Drag
        </span>
        <span
          ref={copyLabel}
          className="absolute top-0 left-0 -ml-[26px] -mt-[26px] flex size-[52px] items-center justify-center font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-(--cursor-color) opacity-0 transition-colors duration-150"
        >
          Copy
        </span>
        {/* Over an enlargeable image: a small mono pill beside the ring, "Expand" (or "Close" in the lightbox). */}
        <span
          ref={zoomPill}
          className="absolute top-0 left-0 ml-[22px] mt-[14px] inline-flex h-5 items-center rounded-full bg-(--cursor-color) px-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] whitespace-nowrap text-(--cursor-ink) opacity-0 transition-colors duration-150"
        >
          Expand
        </span>
      </div>
    </div>
  );
}
