"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
  CustomEase.create("lightboxOut", "0.34, 1.3, 0.64, 1"); // leaves the frame with a small overshoot
  CustomEase.create("lightboxBack", "0.22, 1, 0.36, 1"); // returns without overshoot
}

const OPEN_EVENT = "lightbox:open";
const OPEN = { time: 0.42, ease: "lightboxOut", backdrop: 0.94, uiDelay: 0.18 };
const CLOSE = { time: 0.3, ease: "lightboxBack" };
const SWAP = 0.2;
const REDUCED = 0.15;
const MAX_W = 0.88;
const MAX_H = 0.84;

type Item = { id: string; button: HTMLButtonElement; media: HTMLElement; src: StaticImageData; alt: string; cover: boolean };

// Every ZoomImage on the page registers here, so one shared lightbox can step through all of them.
const registry = new Map<string, Item>();

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A screen you can click to enlarge. The thumbnail and the enlarged view both use the
 * original file untouched (`unoptimized`). Clicking opens the shared lightbox
 * (`LightboxHost`, rendered once in the root layout), which flies the image out of
 * its frame. On hover the image scales to 1.015 and the arrow nudges up and right.
 */
export function ZoomImage({
  src,
  alt,
  sizes,
  className = "",
  cover = false,
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className?: string;
  /** Fixed 4:3 thumbnail filled edge to edge, for grids; the enlarged view is unchanged. */
  cover?: boolean;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const media = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!button.current || !media.current) return;
    registry.set(id, { id, button: button.current, media: media.current, src, alt, cover });
    return () => {
      registry.delete(id);
    };
  }, [id, src, alt, cover]);

  const zoom = "transition-transform duration-250 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100";
  return (
    <button
      ref={button}
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }))}
      aria-haspopup="dialog"
      data-zoom="Expand"
      className={`group relative block w-full cursor-zoom-in overflow-hidden border border-burgundy text-left ${className}`}
    >
      {cover ? (
        <span ref={media} className={`relative block aspect-[4/3] w-full ${zoom}`}>
          <Image src={src} alt={alt} fill quality={90} sizes={sizes} unoptimized className="object-cover" />
        </span>
      ) : (
        <Image
          ref={media as React.Ref<HTMLImageElement>}
          src={src}
          alt={alt}
          quality={90}
          sizes={sizes}
          unoptimized
          className={`h-auto w-full ${zoom}`}
        />
      )}
      <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 bg-burgundy px-2 py-1 font-mono text-[0.625rem] text-cream">
        Click to enlarge
        <ArrowUpRight
          aria-hidden
          className="size-3 transition-transform duration-200 ease-out group-hover:-translate-y-[3px] group-hover:translate-x-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
          strokeWidth={1.75}
        />
      </span>
    </button>
  );
}

// ---- The shared lightbox -----------------------------------------------------------

/** The size and place an image takes when enlarged: centred, at most 88vw by 84vh, aspect kept. */
function fit(item: Item) {
  const iw = item.src.width;
  const ih = item.src.height;
  const k = Math.min((window.innerWidth * MAX_W) / iw, (window.innerHeight * MAX_H) / ih);
  const W = iw * k;
  const H = ih * k;
  // Centred across, and centred in the top 90 percent of the height so the caption and counter keep clear space below.
  return { W, H, x: (window.innerWidth - W) / 2, y: (window.innerHeight * 0.9 - H) / 2 };
}

/**
 * The transform that makes the enlarged image sit exactly over the thumbnail (translate plus
 * one uniform scale). A cover thumbnail crops the picture, so a matching clip-path is
 * returned too; it opens to inset(0) as the image grows.
 */
function overThumb(item: Item, W: number, H: number) {
  const r = item.media.getBoundingClientRect();
  const s = Math.max(r.width / W, r.height / H);
  const insetX = ((1 - r.width / (s * W)) / 2) * 100;
  const insetY = ((1 - r.height / (s * H)) / 2) * 100;
  return {
    x: r.left + r.width / 2 - (W * s) / 2,
    y: r.top + r.height / 2 - (H * s) / 2,
    scale: s,
    clipPath: `inset(${insetY.toFixed(3)}% ${insetX.toFixed(3)}% ${insetY.toFixed(3)}% ${insetX.toFixed(3)}%)`,
  };
}


const setThumbHidden = (item: Item, hidden: boolean) => {
  item.button.style.visibility = hidden ? "hidden" : "";
};

/** Sizes an image layer to the enlarged fit and returns where it belongs. */
function place(layer: HTMLImageElement, item: Item) {
  const { W, H, x, y } = fit(item);
  layer.src = item.src.src;
  layer.alt = item.alt;
  layer.style.width = `${W}px`;
  layer.style.height = `${H}px`;
  return { W, H, x, y };
}

// Lock page scroll without shifting the layout: the scrollbar's gutter stays reserved.
let saved: { overflow: string; gutter: string } | null = null;
function lockScroll() {
  const el = document.documentElement;
  saved = { overflow: el.style.overflow, gutter: el.style.scrollbarGutter };
  el.style.scrollbarGutter = "stable";
  el.style.overflow = "hidden";
  document.getElementById("top")?.setAttribute("inert", "");
}
function unlockScroll() {
  const el = document.documentElement;
  if (saved) {
    el.style.overflow = saved.overflow;
    el.style.scrollbarGutter = saved.gutter;
    saved = null;
  }
  document.getElementById("top")?.removeAttribute("inert");
}

const ZERO_CLIP = "inset(0% 0% 0% 0%)";
const pad = (n: number) => String(n).padStart(2, "0");

export function LightboxHost() {
  const [session, setSession] = useState<{ items: Item[]; start: number } | null>(null);
  const [index, setIndex] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLImageElement | null)[]>([null, null]);
  const ui = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const active = useRef(0); // which of the two image layers is showing
  const busy = useRef(false);
  const current = useRef(0);
  const closing = useRef(false);
  const titleId = useId();

  // Open on a ZoomImage click: order the registered images as they appear on the page.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const items = [...registry.values()].sort((a, b) =>
        a.button.compareDocumentPosition(b.button) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
      const start = items.findIndex((it) => it.id === id);
      if (start === -1) return;
      closing.current = false;
      busy.current = false;
      current.current = start;
      setIndex(start);
      setSession({ items, start });
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // The opening flight (or, with reduced motion, a 150ms crossfade).
  useLayoutEffect(() => {
    if (!session) return;
    const item = session.items[session.start];
    const layer = layers.current[0]!;
    active.current = 0;
    lockScroll();
    const { W, H, x, y } = place(layer, item);
    gsap.set(layers.current[1], { opacity: 0 });
    gsap.set(backdrop.current, { opacity: 0 });
    gsap.set([ui.current, controls.current], { opacity: 0 });

    if (reduced()) {
      gsap.set(layer, { x, y, scale: 1, clipPath: ZERO_CLIP, opacity: 0, transformOrigin: "0 0" });
      setThumbHidden(item, true);
      gsap.to([backdrop.current], { opacity: OPEN.backdrop, duration: REDUCED, ease: "none" });
      gsap.to([layer, ui.current, controls.current], { opacity: 1, duration: REDUCED, ease: "none" });
    } else {
      const from = overThumb(item, W, H);
      gsap.set(layer, { ...from, opacity: 1, transformOrigin: "0 0" });
      // The thumbnail stays put but hidden, so the picture looks like one object on the move.
      setThumbHidden(item, true);
      gsap.to(backdrop.current, { opacity: OPEN.backdrop, duration: OPEN.time, ease: "none" });
      gsap.to(layer, { x, y, scale: 1, clipPath: ZERO_CLIP, duration: OPEN.time, ease: OPEN.ease });
      gsap.to(controls.current, { opacity: 1, duration: OPEN.time, ease: "none" });
      gsap.fromTo(ui.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, delay: OPEN.uiDelay, ease: "power2.out" });
    }
    closeButton.current?.focus({ preventScroll: true });
  }, [session]);

  const close = useCallback(() => {
    if (!session || closing.current) return;
    closing.current = true;
    const item = session.items[current.current];
    const layer = layers.current[active.current]!;
    const done = () => {
      setThumbHidden(item, false);
      unlockScroll();
      setSession(null);
      closing.current = false;
      item.button.focus({ preventScroll: true });
    };
    if (reduced()) {
      gsap.to([backdrop.current, layer, ui.current, controls.current], { opacity: 0, duration: REDUCED, ease: "none", onComplete: done });
      return;
    }
    // Re-measure: the page may have scrolled since opening.
    const { W, H } = fit(item);
    const back = overThumb(item, W, H);
    gsap.to(layer, { ...back, duration: CLOSE.time, ease: CLOSE.ease, onComplete: done });
    gsap.to(backdrop.current, { opacity: 0, duration: CLOSE.time, ease: "none" });
    gsap.to([ui.current, controls.current], { opacity: 0, duration: 0.15, ease: "none" });
  }, [session]);

  const go = useCallback(
    (delta: number) => {
      if (!session || busy.current || closing.current || session.items.length < 2) return;
      busy.current = true;
      const from = session.items[current.current];
      const next = (current.current + delta + session.items.length) % session.items.length;
      const to = session.items[next];
      const outgoing = layers.current[active.current]!;
      const incomingSlot = 1 - active.current;
      const incoming = layers.current[incomingSlot]!;
      const { x, y } = place(incoming, to);
      gsap.set(incoming, { x, y, scale: 1, clipPath: ZERO_CLIP, opacity: 0, transformOrigin: "0 0" });
      setThumbHidden(to, true);
      gsap.to(outgoing, { opacity: 0, duration: SWAP, ease: "none" });
      gsap.to(incoming, {
        opacity: 1,
        duration: SWAP,
        ease: "none",
        onComplete: () => {
          setThumbHidden(from, false);
          active.current = incomingSlot;
          busy.current = false;
        },
      });
      current.current = next;
      setIndex(next);
    },
    [session],
  );

  // Keys: Escape closes, arrows step through the images, Tab stays inside the dialog.
  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && root.current) {
        const focusables = Array.from(root.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const at = document.activeElement;
        if (!root.current.contains(at)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && at === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && at === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const onResize = () => {
      const it = session.items[current.current];
      const layer = layers.current[active.current];
      if (!layer) return;
      const { x, y } = place(layer, it);
      gsap.set(layer, { x, y });
    };
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", onResize);
    };
  }, [session, close, go]);

  // Safety: never leave the page locked if the host unmounts while open.
  useEffect(() => () => unlockScroll(), []);

  if (!session) return null;
  const many = session.items.length > 1;
  const item = session.items[index];
  const layerClass = "absolute top-0 left-0 max-w-none cursor-zoom-out select-none will-change-transform";
  const iconButton =
    "pointer-events-auto flex size-11 cursor-pointer items-center justify-center rounded-full text-cream transition-colors duration-150 hover:bg-cream/15";
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-cursor="on-dark"
      className="fixed inset-0 z-[180]"
    >
      {/* Solid dark burgundy at 0.94: no cream, no blur, nothing light behind it to tint it. */}
      <div ref={backdrop} data-zoom="Close" onClick={close} className="absolute inset-0 bg-burgundy-deep opacity-0" />
      {[0, 1].map((slot) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={slot}
          ref={(el) => {
            layers.current[slot] = el;
          }}
          alt=""
          draggable={false}
          data-zoom="Close"
          onClick={close}
          className={layerClass}
        />
      ))}

      <div ref={controls} className="pointer-events-none absolute inset-0">
        <button ref={closeButton} type="button" aria-label="Close enlarged image" onClick={close} className={`${iconButton} absolute top-4 right-4`}>
          <X aria-hidden className="size-6" strokeWidth={1.5} />
        </button>
        {many && (
          <>
            <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={`${iconButton} absolute top-1/2 left-3 -translate-y-1/2`}>
              <ChevronLeft aria-hidden className="size-6" strokeWidth={1.5} />
            </button>
            <button type="button" aria-label="Next image" onClick={() => go(1)} className={`${iconButton} absolute top-1/2 right-3 -translate-y-1/2`}>
              <ChevronRight aria-hidden className="size-6" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>

      <div ref={ui} className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-16 pb-4 text-center">
        <p id={titleId} className="line-clamp-2 max-w-2xl text-[0.8125rem] leading-snug text-cream/85">
          {item.alt}
        </p>
        {many && (
          <p aria-live="polite" className="font-mono text-[0.6875rem] font-medium tracking-[0.08em] text-cream">
            {pad(index + 1)} / {pad(session.items.length)}
          </p>
        )}
      </div>
    </div>
  );
}
