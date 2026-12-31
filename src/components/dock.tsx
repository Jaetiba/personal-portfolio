"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MOTION } from "@/lib/motion";
import { LogoMark } from "./logo-mark";

const SIZE = 52; // the round button
const EDGE = 24; // its distance from the right and bottom of the screen
const DOWN_FROM_TOP = 80;
/** Smaller moves than this, either way, are ignored, so it never flickers. */
const TURN = 40;
/** Things the round button must never sit on. It fades out while one of them is in its corner. */
const KEEP_CLEAR = "[data-cover-toggle], [data-dock-clear]";

/**
 * The dock's panel. On the way down a page it shrinks into a round button in the bottom right corner, and on the way
 * up, or when the button is pressed, it grows back. It never shrinks while one of its menus is open or while someone
 * is using it with a keyboard. Everything is written straight to the elements, so scrolling never touches React.
 */
export function Dock({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const skin = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const open = useRef<() => void>(null);

  useEffect(() => {
    const [el, back, inside, round] = [box.current!, skin.current!, content.current!, button.current!];
    const header = el.parentElement!;
    const ease = getComputedStyle(document.documentElement).getPropertyValue("--ease-grow").trim() || MOTION.ease;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const height = el.offsetHeight;
    const trim = (height - SIZE) / 2;
    const position = () => Math.min(Math.max(window.scrollY, 0), document.documentElement.scrollHeight - window.innerHeight);

    let small = false;
    let turn = position(); // the highest point since it opened, or the lowest since it shrank
    let need = DOWN_FROM_TOP;

    /** Where everything goes: the panel slides to the corner while all but its last 52px are cut away. */
    const shape = () => {
      const width = parseFloat(getComputedStyle(el).width); // exact, where offsetWidth is rounded
      const cut = small ? width - SIZE : 0;
      const [inset, radius] = small ? [trim, SIZE / 2] : [0, 16];
      const below = parseFloat(getComputedStyle(header).bottom);
      const x = small ? (header.clientWidth - width) / 2 - EDGE : 0; // it rests in the middle of the screen
      const y = small ? below - Math.max(EDGE, below) + trim : 0;
      return {
        box: { transform: `translate(${x}px, ${y}px)` },
        skin: { top: `${inset}px`, bottom: `${inset}px`, left: `${cut}px`, borderRadius: `${radius}px` },
        inside: { clipPath: `inset(${inset}px 0px ${inset}px ${cut}px round ${radius}px)` },
      };
    };
    const place = () => {
      const to = shape();
      Object.assign(el.style, to.box);
      Object.assign(back.style, to.skin);
      // At rest and open there is no cutting, because the menus open outside the panel.
      inside.style.clipPath = small ? to.inside.clipPath : "";
      inside.style.opacity = small ? "0" : "";
      round.style.opacity = small ? "1" : "0";
      return to;
    };

    const change = (next: boolean) => {
      if (small === next) return;
      small = next;
      turn = position();
      need = TURN;
      inside.inert = small;
      round.inert = !small;
      if (!small) el.removeAttribute("data-away");

      const parts = [el, back, inside, round];
      // Starting from how it looks now, so turning round halfway is smooth too.
      const now = parts.map((part) => pick(getComputedStyle(part)));
      parts.forEach((part) => part.getAnimations().forEach((a) => a.id === "dock" && a.cancel()));
      const to = place();
      if (reduced.matches) {
        el.animate({ opacity: [0, 1] }, { duration: 150, id: "dock" });
        return;
      }
      const move = { duration: MOTION.dock, easing: ease, id: "dock" };
      el.animate([{ transform: now[0].transform === "none" ? "translate(0px, 0px)" : now[0].transform }, to.box], move);
      back.animate([{ top: now[1].top, bottom: now[1].bottom, left: now[1].left, borderRadius: now[1].borderRadius }, to.skin], move);
      inside.animate([{ clipPath: now[2].clipPath === "none" ? "inset(0px 0px 0px 0px round 16px)" : now[2].clipPath }, to.inside], move);
      const fade = { duration: MOTION.dock * 0.45, fill: "backwards", id: "dock" } as const;
      const late = MOTION.dock * 0.35;
      inside.animate({ opacity: [Number(now[2].opacity), small ? 0 : 1] }, { ...fade, delay: small ? 0 : late });
      round.animate({ opacity: [Number(now[3].opacity), small ? 1 : 0] }, { ...fade, delay: small ? late : 0 });
    };

    const inUse = () => header.querySelector('[aria-expanded="true"]') || inside.querySelector(":focus-visible");

    /** Fades the round button out while something it must not cover is in its corner. */
    const clear = () => {
      if (!small) return;
      const right = header.clientWidth - EDGE + 8;
      const bottom = window.innerHeight - EDGE + 8;
      const side = SIZE + 16;
      const away = [...document.querySelectorAll(KEEP_CLEAR)].some((thing) => {
        const r = thing.getBoundingClientRect();
        return r.width > 0 && r.right > right - side && r.left < right && r.bottom > bottom - side && r.top < bottom;
      });
      el.toggleAttribute("data-away", away);
      round.inert = away;
    };

    const onScroll = () => {
      const y = position();
      if (small) {
        turn = Math.max(turn, y);
        if (turn - y >= TURN || y <= 0) change(false);
      } else if (inUse()) {
        turn = y;
      } else {
        turn = Math.min(turn, y);
        if (y >= DOWN_FROM_TOP && y - turn >= need) change(true);
      }
      if (y <= 0) need = DOWN_FROM_TOP;
      clear();
    };
    const onResize = () => {
      place();
      clear();
    };

    open.current = () => {
      change(false);
      // The button has gone, so the keyboard carries on from the start of the dock.
      inside.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      ref={box}
      data-cursor="on-light"
      className="group/dock pointer-events-auto relative transition-opacity duration-150 data-away:pointer-events-none data-away:opacity-0 motion-reduce:transition-none"
    >
      <div ref={skin} aria-hidden className="absolute inset-0 rounded-2xl bg-paper shadow-[0_12px_36px_rgb(20_20_19/0.18)]" />
      <div ref={content} className="relative flex h-14 items-center pr-2 pl-1">
        {children}
      </div>
      <button
        ref={button}
        type="button"
        inert
        aria-label="Open menu"
        onClick={() => open.current?.()}
        className="absolute top-0.5 right-0 flex size-13 cursor-pointer items-center justify-center rounded-full text-coal opacity-0"
      >
        <LogoMark className="h-auto w-8" />
      </button>
    </div>
  );
}

const pick = ({ transform, top, bottom, left, borderRadius, clipPath, opacity }: CSSStyleDeclaration) => ({ transform, top, bottom, left, borderRadius, clipPath, opacity });
