"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { holdReveals, releaseReveals } from "@/lib/reveal-gate";

if (typeof window !== "undefined") gsap.registerPlugin(CustomEase);
const WIPE = "pageWipe";
if (typeof window !== "undefined") CustomEase.create(WIPE, "0.76, 0, 0.24, 1");

/**
 * Seconds. Click: a 60ms impact frame, then the sweep, then the reveal, about 640ms in all;
 * the route change starts once the sweep is 70 percent done, so it overlaps the sweep.
 * Back and forward run the reveal only. Under 768px everything is scaled by 0.85.
 */
const FORWARD = { impact: 0.06, sweep: 0.28, reveal: 0.3 };
const BACK = { reveal: 0.45 };
const PUSH_AT = 0.7; // share of the sweep that has run when router.push is called
const NARROW_SCALE = 0.85;
/** Safety net only: if the route never commits, uncover the page instead of leaving the panel up. */
const ROUTE_TIMEOUT_MS = 5000;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const timing = () => {
  const k = window.matchMedia("(max-width: 767px)").matches ? NARROW_SCALE : 1;
  return {
    impact: FORWARD.impact * k,
    sweep: FORWARD.sweep * k,
    reveal: FORWARD.reveal * k,
    backReveal: BACK.reveal * k,
  };
};

type Ctx = {
  navigate: (href: string, card?: HTMLElement | null) => void;
  clipRef: RefObject<HTMLDivElement | null>;
  shiftRef: RefObject<HTMLDivElement | null>;
};

const TransitionContext = createContext<Ctx | null>(null);

function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition must be used inside TransitionProvider");
  return ctx;
}

/**
 * Burgundy page transition. Click: the card squashes with a brief flash, a
 * burgundy panel with a bright streak sweeps up, the route changes under it,
 * then the new page is wiped in bottom to top behind a second streak. Back and
 * forward run the reveal only. Reduced motion becomes a 150ms crossfade.
 * Only transform, opacity and clip-path animate.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const clipRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const bottomStreakRef = useRef<HTMLDivElement>(null);

  const busy = useRef(false);
  const own = useRef(false); // the pending route change was started by navigate()
  const swept = useRef(false); // the sweep has fully covered the screen
  const committed = useRef(false); // the new route has rendered
  const lastPath = useRef(pathname);
  const timeout = useRef<number | undefined>(undefined);

  const finish = useCallback(() => {
    const overlay = overlayRef.current;
    if (overlay) {
      overlay.style.visibility = "hidden";
      overlay.style.pointerEvents = "none";
    }
    if (clipRef.current) gsap.set(clipRef.current, { clearProps: "clipPath,opacity" });
    if (shiftRef.current) gsap.set(shiftRef.current, { clearProps: "transform" });
    gsap.set("[data-card]", { clearProps: "scale" });
    busy.current = false;
    own.current = false;
    swept.current = false;
    committed.current = false;
    releaseReveals();
  }, []);

  /** The panel exits upward while the page wipes in from the bottom; same ease, so the edges stay together. */
  const reveal = useCallback(
    (duration: number) => {
      const clip = clipRef.current;
      const shift = shiftRef.current;
      const overlay = overlayRef.current!;
      overlay.style.visibility = "visible";
      overlay.style.pointerEvents = "auto";
      // The panel already covers the screen (or is put there now), so the old page never shows.
      gsap.set(panelRef.current, { yPercent: 0 });
      gsap.set(flashRef.current, { opacity: 0 });
      gsap.set(bottomStreakRef.current, { opacity: 1 });
      gsap.set(clip, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(shift, { y: 24 });

      const tl = gsap.timeline({ onComplete: finish });
      tl.to(panelRef.current, { yPercent: -100, duration, ease: WIPE }, 0);
      tl.to(clip, { clipPath: "inset(0% 0% 0% 0%)", duration, ease: WIPE }, 0);
      tl.to(shift, { y: 0, duration, ease: "power3.out" }, 0);
      // Headings start their own reveal once the wipe is mostly done.
      tl.call(releaseReveals, undefined, duration * 0.6);
    },
    [finish],
  );

  const navigate = useCallback(
    (href: string, card?: HTMLElement | null) => {
      if (busy.current) return;
      busy.current = true;
      own.current = true;
      swept.current = false;
      committed.current = false;
      holdReveals();

      const go = () => {
        window.clearTimeout(timeout.current);
        timeout.current = window.setTimeout(finish, ROUTE_TIMEOUT_MS);
        router.push(href);
      };

      if (reduced()) {
        gsap.to(clipRef.current, { opacity: 0, duration: 0.075, ease: "none", onComplete: go });
        return;
      }

      const overlay = overlayRef.current!;
      overlay.style.visibility = "visible";
      overlay.style.pointerEvents = "auto";
      gsap.set(panelRef.current, { yPercent: 100 });
      gsap.set(bottomStreakRef.current, { opacity: 0 });
      gsap.set(flashRef.current, { opacity: 0 });

      const t = timing();
      // When the sweep has covered the screen: reveal at once if the new page is ready, else hold the panel until it is.
      const tl = gsap.timeline({
        onComplete: () => {
          swept.current = true;
          if (committed.current) reveal(t.reveal);
        },
      });
      // a) impact frame: a short squash plus a single flash of the lightest surface
      if (card) tl.to(card, { scale: 0.97, duration: t.impact, ease: "power2.out" }, 0);
      tl.to(flashRef.current, { opacity: 0.7, duration: t.impact * 0.3, ease: "none" }, 0);
      tl.to(flashRef.current, { opacity: 0, duration: t.impact * 0.7, ease: "none" }, t.impact * 0.3);
      // b) the burgundy panel rises right after; its top edge carries the streak
      tl.to(panelRef.current, { yPercent: 0, duration: t.sweep, ease: WIPE }, t.impact);
      // c) the route change starts while the sweep is still running
      tl.call(go, undefined, t.impact + t.sweep * PUSH_AT);
    },
    [finish, reveal, router],
  );

  // c) and d): runs when the new route has committed, before the browser paints it.
  useLayoutEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    window.clearTimeout(timeout.current);

    const ours = own.current;
    busy.current = true;
    holdReveals();
    if (ours) window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    const clip = clipRef.current;

    if (reduced()) {
      gsap.set(clip, { opacity: 0 });
      gsap.to(clip, { opacity: 1, duration: ours ? 0.075 : 0.15, ease: "none", onComplete: finish });
      return;
    }

    const t = timing();
    if (ours && !swept.current) {
      // The new page is ready before the sweep has finished: keep it hidden and let the sweep complete first.
      committed.current = true;
      gsap.set(clip, { clipPath: "inset(100% 0% 0% 0%)" });
      return;
    }
    reveal(ours ? t.reveal : t.backReveal);
  }, [pathname, finish, reveal]);

  const value = useMemo(() => ({ navigate, clipRef, shiftRef }), [navigate]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div
        ref={overlayRef}
        aria-hidden
        className="pointer-events-none invisible fixed inset-0 z-[150] overflow-clip"
      >
        {/* The impact flash sits under the panel, so nothing light is ever painted over it. */}
        <div ref={flashRef} className="absolute inset-0 bg-paper opacity-0" />
        {/* The panel is flat, opaque burgundy. The streaks are solid lighter-burgundy lines with no glow or shadow. */}
        <div ref={panelRef} className="absolute inset-0 bg-burgundy will-change-transform">
          <div className="absolute inset-x-0 top-0 h-[5px] bg-burgundy-streak" />
          <div ref={bottomStreakRef} className="absolute inset-x-0 bottom-0 h-[5px] bg-burgundy-streak opacity-0" />
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

/** Wraps the page content (not the floating button) so the reveal can clip and settle it. */
export function PageFrame({ children }: { children: ReactNode }) {
  const { clipRef, shiftRef } = useTransition();
  return (
    <div ref={clipRef}>
      <div ref={shiftRef}>{children}</div>
    </div>
  );
}

/**
 * Click and keyboard handlers for a real <a>. Modified and middle clicks fall
 * through to the browser, and Space activates the link like Enter does.
 */
export function useTransitionLink(href: string) {
  const { navigate } = useTransition();
  const router = useRouter();
  const go = (el: HTMLElement) => navigate(href, el.closest<HTMLElement>("[data-card]"));
  // Warm the route on hover and keyboard focus so the page is ready when the sweep ends.
  const prefetch = () => router.prefetch(href);
  return {
    onPointerEnter: prefetch,
    onFocus: prefetch,
    onClick(e: MouseEvent<HTMLAnchorElement>) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.currentTarget.target;
      if (target && target !== "_self") return;
      e.preventDefault();
      go(e.currentTarget);
    },
    onKeyDown(e: KeyboardEvent<HTMLAnchorElement>) {
      if (e.key !== " " || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(e.currentTarget);
    },
  };
}
