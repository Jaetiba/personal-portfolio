"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { usePathname } from "next/navigation";

const FLAG = "doherty-nudge-seen";
const IDLE_MS = 12000; // time on a case study page before the nudge
const RETRY_MS = 2000; // if something blocks the nudge, try again shortly
const TIP_MS = 4000; // how long the tooltip stays
const TIP_FADE_MS = 200; // its fade-out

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
 * A one-time nudge towards Doherty: on case study pages only, 12s in, once per browser session, a tooltip for 4s.
 * Not while the dock is shrunk, the chat is open, text is being selected, or the button is hovered or focused. Opening the chat,
 * hovering or clicking dismisses it at once.
 */
export function useDohertyNudge(open: boolean, button: RefObject<HTMLElement | null>) {
  const pathname = usePathname();
  const [tip, setTip] = useState<"off" | "on" | "fading">("off");
  const hovered = useRef(false);
  const openRef = useRef(open);
  const tipTimer = useRef<number | undefined>(undefined);
  const hideTip = useRef<() => void>(() => {});

  // Chat open: drop the tooltip and mark the nudge as used.
  useEffect(() => {
    openRef.current = open;
    if (!open) return;
    markSeen();
    hideTip.current();
  }, [open]);

  // The idle nudge.
  useEffect(() => {
    const btn = button.current;
    if (!btn || !pathname.startsWith("/work/") || seen()) return;
    let timer: number | undefined;
    let pointerDown = false;
    const onDown = () => (pointerDown = true);
    const onUp = () => (pointerDown = false);

    hideTip.current = () => {
      window.clearTimeout(tipTimer.current);
      setTip("off");
    };
    const onEnter = () => (hovered.current = true);
    const onLeave = () => (hovered.current = false);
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
        hovered.current ||
        btn.matches(":focus-visible") ||
        !!btn.closest("[inert]") || // the dock has shrunk into its round button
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
      tipTimer.current = window.setTimeout(fade, TIP_MS);
    };

    timer = window.setTimeout(attempt, IDLE_MS);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp, true);
    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("pointerenter", dismiss);
    btn.addEventListener("click", dismiss);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(tipTimer.current);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("pointerenter", dismiss);
      btn.removeEventListener("click", dismiss);
      setTip("off");
    };
  }, [pathname, button]);

  return tip;
}
