"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { trackAnimation, whenPageReady } from "@/lib/page-ready";

const STEP = 5;
const HINT_FROM = 50;
const HINT_TO = 40;

/**
 * Before and after, one over the other. The AFTER sits underneath and the BEFORE on top,
 * clipped with clip-path from the right; a thin handle divides them. Drag with a mouse,
 * finger or pen, click anywhere to jump, or use the keyboard on the handle (arrows move 5%,
 * Home and End jump to the ends). The position is written straight to the elements, never
 * through React state. On first scroll into view the handle nudges from 50% to 40% and back,
 * once; moving it first cancels the hint. Reduced motion: no hint.
 */
export function CompareSlider({
  before,
  after,
  label,
}: {
  before: ReactNode;
  after: ReactNode;
  /** Accessible name for the slider, for example "Before and after the redesign". */
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const beforeLayer = useRef<HTMLDivElement>(null);
  const beforeTag = useRef<HTMLDivElement>(null);
  const afterTag = useRef<HTMLDivElement>(null);
  const handleLayer = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const value = useRef(HINT_FROM);
  const hint = useRef<gsap.core.Tween | null>(null);

  /** `percent` is how much of the BEFORE is showing, from the left. */
  const set = (percent: number) => {
    const p = Math.min(100, Math.max(0, percent));
    value.current = p;
    if (beforeLayer.current) beforeLayer.current.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    // Each label is clipped to its own half, so neither ever crosses the handle.
    if (beforeTag.current) beforeTag.current.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    if (afterTag.current) afterTag.current.style.clipPath = `inset(0 0 0 ${p}%)`;
    // The handle layer is as wide as the slider, so a percentage translate lands exactly on p.
    if (handleLayer.current) handleLayer.current.style.transform = `translateX(${p}%)`;
    const g = grip.current;
    if (g) {
      g.setAttribute("aria-valuenow", String(Math.round(p)));
      g.setAttribute("aria-valuetext", `${Math.round(p)} percent before`);
    }
  };

  useEffect(() => {
    set(HINT_FROM);
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelReady = () => {};
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const state = { p: HINT_FROM };
        // The nudge waits for the swipe to finish.
        cancelReady = whenPageReady(() => {
          hint.current = trackAnimation(
            gsap.to(state, {
              p: HINT_TO,
              duration: 0.35,
              ease: "power2.out",
              yoyo: true,
              repeat: 1,
              onUpdate: () => set(state.p),
            }),
          );
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      cancelReady();
      io.disconnect();
      hint.current?.kill();
    };
  }, []);

  const moveTo = (clientX: number) => {
    const rect = root.current!.getBoundingClientRect();
    hint.current?.kill();
    set(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e.clientX);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next: Record<string, number> = {
      ArrowLeft: value.current - STEP,
      ArrowDown: value.current - STEP,
      ArrowRight: value.current + STEP,
      ArrowUp: value.current + STEP,
      Home: 0,
      End: 100,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    hint.current?.kill();
    set(next[e.key]);
  };

  const tag =
    "pointer-events-none absolute top-0 z-10 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-coal clean:font-sans clean:text-sm clean:normal-case clean:tracking-normal";
  return (
    // The clip wrapper keeps the translated handle layer from widening the page. Its 20px side padding leaves room for
    // the grip, which sits half outside the slider at the 0 and 100 ends, so nothing visible is cut.
    <div className="-mx-5 overflow-x-clip px-5">
      <div
        ref={root}
        data-cursor-drag
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        // pan-y keeps vertical scrolling alive on touch while horizontal drags move the handle
        className="relative mx-auto w-full max-w-[424px] cursor-ew-resize touch-pan-y select-none pt-7"
      >
        {/* The screens; the labels sit in the strip above them. */}
        <div className="relative">
          <div>{after}</div>
          <div ref={beforeLayer} className="absolute inset-0">
            {before}
          </div>
        </div>
        <div ref={beforeTag} aria-hidden className="pointer-events-none absolute inset-0">
          <span className={`${tag} left-0`}>Before</span>
        </div>
        <div ref={afterTag} aria-hidden className="pointer-events-none absolute inset-0">
          <span className={`${tag} right-0`}>After</span>
        </div>

        <div ref={handleLayer} className="pointer-events-none absolute inset-0 will-change-transform">
          <div className="absolute inset-y-0 left-0 w-[1.5px] -translate-x-1/2 bg-coal" />
          <div
            ref={grip}
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
            onKeyDown={onKeyDown}
            className="pointer-events-auto absolute top-1/2 left-0 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-coal text-stone shadow-[0_2px_10px_rgb(28_20_23/0.25)]"
          >
            <ChevronLeft aria-hidden className="-mr-1 size-3.5" strokeWidth={1.75} />
            <ChevronRight aria-hidden className="-ml-1 size-3.5" strokeWidth={1.75} />
          </div>
        </div>
      </div>
    </div>
  );
}
