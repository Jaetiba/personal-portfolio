"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

const FLAG = "doherty-nudge-seen";
const IDLE_MS = 12000; // time on a case study page before the nudge
const RETRY_MS = 2000; // if something blocks the nudge, try again shortly
const TIP_MS = 4000; // how long the tooltip stays
const TIP_FADE_MS = 200; // its fade-out
const SHRINK_AFTER = 80; // px scrolled down in one go
const RESTORE_MS = 700; // after scrolling stops
const SHRINK = { scale: 0.85, opacity: 0.8, duration: 0.18 };

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen = () => {
  try {
    return sessionStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
};
const markSeen = () => {
  try {
    sessionStorage.setItem(FLAG, "1");
  } catch {
    // storage blocked: the nudge may repeat on reload, which is harmless
  }
};

/**
 * Two small behaviours for the floating Doherty button, both on `target` (the visual
 * shell, so the click area never changes size or moves).
 *
 * Shrink: after scrolling down 80px in one go the button settles to scale 0.85 and
 * opacity 0.8 (180ms); it returns on scroll up or 700ms after scrolling stops. It never
 * shrinks while the chat is open, or while the button is hovered or keyboard focused.
 *
 * Nudge: on case study pages only, 12s in, once per browser session, one small tilt
 * (-8deg to 0) and a tooltip for 4s. Not while the chat is open, text is being selected,
 * the button is shrunk, hovered or focused. Opening the chat, hovering or clicking
 * dismisses it at once. Reduced motion: no tilt and no shrink, the tooltip only fades.
 */
export function useDohertyMotion(open: boolean, target: RefObject<HTMLElement | null>, button: RefObject<HTMLElement | null>) {
  const pathname = usePathname();
  const [tip, setTip] = useState<"off" | "on" | "fading">("off");
  const shrunk = useRef(false);
  const hovered = useRef(false);
  const openRef = useRef(open);
  const tipTimer = useRef<number | undefined>(undefined);
  const hideTip = useRef<() => void>(() => {});

  // Chat open: restore the button, drop the tooltip and mark the nudge as used.
  useEffect(() => {
    openRef.current = open;
    if (!open) return;
    markSeen();
    hideTip.current();
    if (shrunk.current && target.current) {
      shrunk.current = false;
      gsap.set(target.current, { scale: 1, opacity: 1 });
    }
  }, [open, target]);

  // Shrink while scrolling down, restore on scroll up or when scrolling stops.
  useEffect(() => {
    const el = target.current;
    const btn = button.current;
    if (!el || !btn) return;
    let last = window.scrollY;
    let down = 0;
    let frame = 0;
    let stopTimer: number | undefined;

    const focused = () => btn.matches(":focus-visible");
    const restore = () => {
      down = 0;
      if (!shrunk.current) return;
      shrunk.current = false;
      gsap.to(el, { scale: 1, opacity: 1, duration: SHRINK.duration, ease: "power2.out", overwrite: "auto" });
    };
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - last;
      last = y;
      if (dy < 0) return restore();
      down += dy;
      if (!shrunk.current && down > SHRINK_AFTER && !openRef.current && !hovered.current && !focused() && !reduced()) {
        shrunk.current = true;
        gsap.to(el, { scale: SHRINK.scale, opacity: SHRINK.opacity, duration: SHRINK.duration, ease: "power2.out", overwrite: "auto" });
      }
      window.clearTimeout(stopTimer);
      stopTimer = window.setTimeout(restore, RESTORE_MS);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onEnter = () => {
      hovered.current = true;
      restore();
    };
    const onLeave = () => (hovered.current = false);

    window.addEventListener("scroll", onScroll, { passive: true });
    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("focus", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(stopTimer);
      window.removeEventListener("scroll", onScroll);
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("focus", restore);
    };
  }, [target, button]);

  // The idle nudge.
  useEffect(() => {
    const el = target.current;
    const btn = button.current;
    if (!el || !btn || !pathname.startsWith("/work/") || seen()) return;
    let timer: number | undefined;
    let pointerDown = false;
    const onDown = () => (pointerDown = true);
    const onUp = () => (pointerDown = false);

    hideTip.current = () => {
      window.clearTimeout(tipTimer.current);
      setTip("off");
    };
    const dismiss = () => hideTip.current();
    // After its 4 seconds the tooltip fades out instead of vanishing.
    const fade = () => {
      setTip("fading");
      tipTimer.current = window.setTimeout(() => setTip("off"), TIP_FADE_MS);
    };

    const blocked = () => {
      const sel = window.getSelection();
      return (
        openRef.current ||
        shrunk.current ||
        hovered.current ||
        btn.matches(":focus-visible") ||
        pointerDown ||
        (!!sel && !sel.isCollapsed)
      );
    };
    const attempt = () => {
      if (seen() || openRef.current) return;
      if (blocked()) {
        timer = window.setTimeout(attempt, RETRY_MS);
        return;
      }
      markSeen();
      setTip("on");
      if (!reduced()) gsap.fromTo(el, { rotation: -8 }, { rotation: 0, duration: 0.55, ease: "back.out(3)", overwrite: "auto" });
      tipTimer.current = window.setTimeout(fade, TIP_MS);
    };

    timer = window.setTimeout(attempt, IDLE_MS);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp, true);
    btn.addEventListener("pointerenter", dismiss);
    btn.addEventListener("click", dismiss);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(tipTimer.current);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      btn.removeEventListener("pointerenter", dismiss);
      btn.removeEventListener("click", dismiss);
      setTip("off");
    };
  }, [pathname, target, button]);

  return tip;
}
