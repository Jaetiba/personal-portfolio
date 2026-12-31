"use client";

import { useEffect, useRef } from "react";
import { useCoversPaused, useReducedMotion } from "../covers/cover-motion";
import { FACE, poseFace } from "./face";
import { lookAt, runScene, type SceneHandle } from "./loop";

/** The moustache face: its eyes follow the pointer and its tiles keep turning. Fills the box it is given. */
export function FaceCover({ className = "" }: { className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const scene = useRef<SceneHandle>(null);
  const hovered = useRef(false);
  const reduced = useReducedMotion();
  const paused = useCoversPaused();

  useEffect(() => {
    const el = root.current!;
    const part = (name: string) => el.querySelector(`[data-${name}]`)!;
    const tiles = [...el.querySelectorAll("[data-t]")];
    const [eyes, pupils, moustache] = [part("e"), part("pp"), part("big")];
    let hover = 0;
    scene.current = runScene(
      el,
      (t) => {
        hover += (Number(hovered.current) - hover) * 0.1;
        const pose = poseFace(t, hover, reduced ? [0, 0] : lookAt(el, 0.5, 0.43));
        tiles.forEach((tile, i) => tile.setAttribute("transform", pose.tiles[i]));
        pupils.setAttribute("transform", pose.pupils);
        eyes.setAttribute("transform", pose.eyes);
        moustache.setAttribute("transform", pose.moustache);
      },
      1,
      reduced,
    );
    return () => scene.current?.stop();
  }, [reduced]);

  useEffect(() => scene.current?.pause(paused), [paused, reduced]);

  return (
    <span
      ref={root}
      aria-hidden
      className={`block overflow-hidden ${className}`}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      dangerouslySetInnerHTML={MARKUP}
    />
  );
}

/** One object, so React never writes the drawing again over its moving parts. */
const MARKUP = { __html: FACE };
