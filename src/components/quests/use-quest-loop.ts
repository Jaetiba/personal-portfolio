"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { useCoversPaused } from "../covers/cover-motion";

/** Seconds for one loop: the quests, the thief's run, then the reset. */
const LOOP = 10;

/** Pauses every CSS animation inside an element marked data-playing="false". */
export const PAUSABLE = "[&[data-playing=false]_*]:[animation-play-state:paused]!";

/**
 * The attributes that drive quest scenes: they play on one shared loop, only while on screen, and stop with the cover
 * pause button. `stopped` takes every animation away, leaving the finished scenes.
 */
export function useQuestLoop(ref: RefObject<HTMLElement | null>, stopped = false) {
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);
  const paused = useCoversPaused();

  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        setReady(true);
        setSeen(entry.isIntersecting);
      },
      { threshold: 0.25 },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [ref]);

  return {
    "data-quests": ready && !stopped ? "ready" : undefined,
    "data-playing": seen && !paused,
    style: { "--loop": `${LOOP}s` } as CSSProperties,
  };
}
