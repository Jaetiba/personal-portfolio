"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useCoversPaused, useReducedMotion } from "../covers/cover-motion";
import { NAMES, stageFooter, TALKS_FOR } from "./footer-stage";
import { runScene, type SceneHandle } from "./loop";

const SMALL = "(max-width: 899px)";
const useSmall = () =>
  useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(SMALL);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(SMALL).matches,
    () => false,
  );

/**
 * The crew at the bottom of every page, each with a pale edge so nobody disappears in front of a doorway of their own
 * colour. Hover, focus or press one and they say something. With reduced motion they
 * stand still and still talk. The box has the drawing's shape before it is filled, so nothing moves on the page.
 */
export function FooterScene() {
  const host = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle>(null);
  const reduced = useReducedMotion();
  const paused = useCoversPaused();
  const small = useSmall();

  useEffect(() => {
    const el = host.current!;
    const stage = stageFooter(el, bubble.current!, small ? "small" : "wide");
    let quiet = 0;
    for (const { kind, el: hit, body } of stage.crew) {
      // Room to tap: at least 44px across on a phone.
      body.insertAdjacentHTML("afterbegin", '<rect x="-72" y="-150" width="144" height="156" fill="none" pointer-events="all"/>');
      hit.setAttribute("role", "button");
      hit.setAttribute("tabindex", "0");
      hit.setAttribute("aria-label", `Say hi to ${NAMES[kind]}`);
      hit.setAttribute("class", "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-coal");
      const press = () => {
        stage.press(kind);
        window.clearTimeout(quiet);
        quiet = window.setTimeout(stage.place, TALKS_FOR * 1000 + 50);
      };
      hit.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && stage.hover(kind));
      hit.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && stage.hover(null));
      hit.addEventListener("focus", () => hit.matches(":focus-visible") && stage.hover(kind));
      hit.addEventListener("blur", () => stage.hover(null));
      hit.addEventListener("click", press);
      hit.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        press();
      });
    }
    scene.current = runScene(el, stage.draw, 1, reduced);
    return () => {
      window.clearTimeout(quiet);
      scene.current?.stop();
      el.replaceChildren();
    };
  }, [reduced, small]);

  useEffect(() => scene.current?.pause(paused), [paused, reduced, small]);

  return (
    <div className="relative -mt-5 max-[899px]:mt-0">
      <div ref={host} className="aspect-[1440/500] max-[899px]:aspect-[760/390] [&_[data-body]]:stroke-stone [&_[data-body]]:[paint-order:stroke] [&_[data-body]]:[stroke-width:9] [&>svg]:block [&>svg]:overflow-visible" />
      <div
        ref={bubble}
        aria-live="polite"
        className="pointer-events-none absolute top-0 left-0 z-10 w-max rounded-lg bg-coal px-3 py-2 text-xs font-medium text-stone opacity-0 transition-opacity duration-150 data-on:opacity-100 motion-reduce:transition-none md:text-sm"
      />
    </div>
  );
}
