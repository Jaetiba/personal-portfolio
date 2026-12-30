"use client";

import { useEffect, useRef } from "react";
import { useCoversPaused, useReducedMotion } from "./cover-motion";

/**
 * Bachs Credits: three credits left and the button that fixes it. A rendered 8-second loop instead of an SVG, but it
 * follows the same rules as the other covers: it plays only on screen, the pause button stops it, and with reduced
 * motion the finished still stays.
 */
export function BachsCover({ className = "", label, wide = false }: { className?: string; label?: string; /** The 2:1 version, for the full-width homepage card. */ wide?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const paused = useCoversPaused();
  const reduced = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused || reduced) {
      video.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        // play() rejects when the browser blocks it or a pause interrupts it; the still stays up.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [paused, reduced]);

  return (
    <video
      ref={ref}
      data-cover
      src={wide ? "/work/bachs/cover-wide.mp4" : "/work/bachs/cover.mp4"}
      poster={wide ? "/work/bachs/cover-wide.jpg" : "/work/bachs/cover.jpg"}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      className={`absolute inset-0 block size-full bg-[#3d57ea] object-cover ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
