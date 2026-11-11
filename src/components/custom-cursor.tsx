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

type Rgb = [number, number, number];
// The two palette colours the cursor can take (the site's --color-cream and --color-burgundy tokens).
const CREAM: Rgb = [247, 243, 234];
const BURGUNDY: Rgb = [92, 26, 46];
/** Below this contrast against the surface, the opposite-colour outline is the cue that keeps the cursor visible. */
const MIN_CONTRAST = 3;

/** Cream on dark surfaces, burgundy on light ones, from the nearest [data-cursor] marker. Light when unmarked. */
function toneFor(el: Element | null) {
  const marker = el?.closest("[data-cursor]")?.getAttribute("data-cursor");
  return marker === "on-dark" ? "cream" : "burgundy";
}

const luminance = ([r, g, b]: Rgb) => {
  const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Any CSS colour (rgb, color(srgb ...), color-mix results) as RGBA, read back through a 1px canvas. */
let probe: CanvasRenderingContext2D | null = null;
function parseColor(css: string): [number, number, number, number] | null {
  if (!css || css === "transparent") return null;
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return null;
  probe.canvas.width = probe.canvas.height = 1;
  probe.fillStyle = "#000";
  probe.fillStyle = css;
  probe.clearRect(0, 0, 1, 1);
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}

/**
 * The colour actually painted under the pointer: the first non-transparent background walking up from the element,
 * blended over the ones above it. A hovered button's sweep-in fill is a covering ::before layer (the button's own
 * background never changes), so while an element is hovered, a ::before/::after that covers it counts as its
 * background. Returns null over a picture or a gradient, where no single colour exists.
 */
function surfaceUnder(el: Element): Rgb | null {
  if (/^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName)) return null;
  const layers: [number, number, number, number][] = [];
  for (let n: Element | null = el; n; n = n.parentElement) {
    if (n.matches(":hover")) {
      for (const pseudo of ["::before", "::after"] as const) {
        const ps = getComputedStyle(n, pseudo);
        if (ps.content === "none" || ps.position !== "absolute" || Number(ps.opacity) < 0.5) continue;
        if (parseFloat(ps.width) < n.clientWidth - 1 || parseFloat(ps.height) < n.clientHeight - 1) continue;
        const c = parseColor(ps.backgroundColor);
        if (c && c[3] > 0) layers.push(c);
        if (c && c[3] >= 0.99) return composite(layers);
      }
    }
    const cs = getComputedStyle(n);
    if (cs.backgroundImage !== "none") return null;
    const c = parseColor(cs.backgroundColor);
    if (c && c[3] > 0) {
      layers.push(c);
      if (c[3] >= 0.99) break;
    }
  }
  return composite(layers);
}

function composite(layers: [number, number, number, number][]): Rgb {
  let out: Rgb = [...CREAM]; // the page's own background, if nothing opaque is found
  for (let i = layers.length - 1; i >= 0; i--) {
    const [r, g, b, a] = layers[i];
    out = [out[0] * (1 - a) + r * a, out[1] * (1 - a) + g * a, out[2] * (1 - a) + b * a];
  }
  return out;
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
  const edge = useRef<SVGCircleElement>(null);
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
    // A hovered button's fill sweeps in over about 200ms: the tone is re-read every frame until it settles.
    const SETTLE_MS = 600;
    let settleUntil = 0;
    let rescan = false;
    let pressed = false;

    const apply = () => {
      const press = pressed ? 0.9 : 1;
      // Reduced motion: no easing and no scaling; the tone still resolves.
      const o = { duration: motion.matches ? 0 : 0.2, ease: "power3.out", overwrite: "auto" } as const;
      const hidden = mode === "text";
      const size =
        mode === "card" ? SIZE.card : mode === "drag" ? SIZE.drag : mode === "copy" ? SIZE.copy : mode === "zoom" ? SIZE.zoom : mode === "doherty" ? SIZE.doherty : mode === "link" ? SIZE.link : RING;
      circle.current?.setAttribute("data-fill", mode === "card" ? "true" : "false");
      edge.current?.setAttribute("data-fill", mode === "card" ? "true" : "false");
      gsap.to(ringSvg.current, { scale: motion.matches ? 1 : (size / RING) * press, opacity: hidden ? 0 : 1, ...o });
      gsap.to(label.current, { opacity: mode === "card" ? 1 : 0, ...o });
      gsap.to(dragLabel.current, { opacity: mode === "drag" ? 1 : 0, ...o });
      gsap.to(copyLabel.current, { opacity: mode === "copy" ? 1 : 0, ...o });
      gsap.to(zoomPill.current, { opacity: mode === "zoom" ? 1 : 0, ...o });
      gsap.to(dotInner.current, { scale: mode === "card" || mode === "drag" || mode === "copy" || hidden ? 0 : 1, ...o });
    };

    const show = (v: number) => gsap.to(layers, { opacity: v, duration: 0.15, overwrite: "auto" });

    // The main stroke is whichever palette colour has more contrast with what is painted under the pointer; the
    // outline (--cursor-edge) is always the other one, so the cursor shows on any surface, mid-tones and pictures too.
    const setTone = (main: "cream" | "burgundy", ratio: number) => {
      const r = root.current;
      if (!r) return;
      r.dataset.ratio = ratio.toFixed(1);
      r.dataset.low = String(ratio > 0 && ratio < MIN_CONTRAST); // mid-tone surface: the outline is the visibility cue
      if (main === tone) return;
      tone = main;
      const [color, edge] = main === "cream" ? ["var(--color-cream)", "var(--color-burgundy)"] : ["var(--color-burgundy)", "var(--color-cream)"];
      r.style.setProperty("--cursor-color", color);
      r.style.setProperty("--cursor-edge", edge);
      // The pill is filled with the cursor colour, so its text takes the opposite one.
      r.style.setProperty("--cursor-ink", edge);
      r.dataset.tone = main;
    };
    const updateTone = (target: Element | null) => {
      if (!target) return;
      // Over a dialog's backdrop the target is the dialog itself, but the pixels are the dark backdrop.
      const rect = target instanceof HTMLDialogElement ? target.getBoundingClientRect() : null;
      const onBackdrop = rect && (tx < rect.left || tx > rect.right || ty < rect.top || ty > rect.bottom);
      const surface = onBackdrop ? null : surfaceUnder(target);
      if (!surface) return setTone(toneFor(target), 0);
      const [forCream, forBurgundy] = [contrast(CREAM, surface), contrast(BURGUNDY, surface)];
      setTone(forCream > forBurgundy ? "cream" : "burgundy", Math.max(forCream, forBurgundy));
    };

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
        settleUntil = performance.now() + SETTLE_MS;
        updateTone(last);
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
      if (seen && (rescan || performance.now() < settleUntil)) {
        let target = last;
        if (rescan) {
          rescan = false; // the page scrolled under a still pointer
          target = document.elementFromPoint(tx, ty);
          if (target && target !== last) {
            last = target;
            settleUntil = performance.now() + SETTLE_MS;
          }
        }
        updateTone(target);
      }
      const k = motion.matches ? 1 : 1 - Math.exp(-delta / LAG_MS);
      rx += (tx - rx) * k;
      ry += (ty - ry) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${tx}px,${ty}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    };

    const onScroll = () => (rescan = true);
    const onTransition = (e: Event) => {
      if (last && (e.target as Element).contains(last)) settleUntil = performance.now() + SETTLE_MS;
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("transitionrun", onTransition, true);
    document.addEventListener("transitionend", onTransition, true);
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
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("transitionrun", onTransition, true);
      document.removeEventListener("transitionend", onTransition, true);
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
      style={{ "--cursor-color": "var(--color-burgundy)", "--cursor-edge": "var(--color-cream)" } as React.CSSProperties}
      // A popover's default box (centered, padded, bordered) is reset: this wrapper only carries the cursor layers.
      className="pointer-events-none fixed inset-auto top-0 left-0 m-0 size-0 overflow-visible border-0 bg-transparent p-0"
    >
      <div ref={dot} className={layer}>
        <div
          ref={dotInner}
          className="-ml-[2.5px] -mt-[2.5px] size-[5px] rounded-full bg-(--cursor-color) shadow-[0_0_0_1px_var(--cursor-edge)] transition-colors duration-150 motion-reduce:transition-none"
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
          {/* The 1px outline in the opposite palette colour, just outside the ring: the ring itself is unchanged. */}
          <circle
            ref={edge}
            cx={RING / 2}
            cy={RING / 2}
            r={RING / 2 + 0.5}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            data-fill="false"
            className="fill-transparent stroke-(--cursor-edge) transition-colors duration-150 motion-reduce:transition-none data-[fill=true]:stroke-burgundy"
          />
          <circle
            ref={circle}
            cx={RING / 2}
            cy={RING / 2}
            r={RING / 2 - 0.5}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            data-fill="false"
            className="fill-transparent stroke-(--cursor-color) transition-colors duration-150 motion-reduce:transition-none data-[fill=true]:fill-burgundy data-[fill=true]:stroke-cream"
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
          className="absolute top-0 left-0 -ml-[28px] -mt-[28px] flex size-[56px] items-center justify-center font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-(--cursor-color) opacity-0 transition-colors duration-150 motion-reduce:transition-none"
        >
          Drag
        </span>
        <span
          ref={copyLabel}
          className="absolute top-0 left-0 -ml-[26px] -mt-[26px] flex size-[52px] items-center justify-center font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-(--cursor-color) opacity-0 transition-colors duration-150 motion-reduce:transition-none"
        >
          Copy
        </span>
        {/* Over an enlargeable image: a small mono pill beside the ring, "Expand" (or "Close" in the lightbox). */}
        <span
          ref={zoomPill}
          className="absolute top-0 left-0 ml-[22px] mt-[14px] inline-flex h-5 items-center rounded-full bg-(--cursor-color) px-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] whitespace-nowrap text-(--cursor-ink) opacity-0 transition-colors duration-150 motion-reduce:transition-none"
        >
          Expand
        </span>
      </div>
    </div>
  );
}
