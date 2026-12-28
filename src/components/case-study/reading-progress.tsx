"use client";

import { useEffect, useRef } from "react";

const SHOW_AFTER = 40; // px scrolled before the line fades in

/**
 * A 3px reading-progress line along the bottom edge of the dock (render it inside the dock, so nothing can cover
 * it), clipped to its rounded corners: a coal fill on a faint track. It fades in after the first 40px of scroll and out again at the top. The fill
 * is scaleX from the left, written straight to the element from a requestAnimationFrame,
 * so scrolling never touches React state. The initial transform is set inline: a Tailwind
 * scale class would set the separate CSS `scale` property, which multiplies with this
 * transform and keeps the fill at zero width.
 */
export function ReadingProgress() {
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      if (fill.current) fill.current.style.transform = `scaleX(${progress})`;
      if (track.current) track.current.style.opacity = y > SHOW_AFTER ? "1" : "0";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      ref={track}
      aria-hidden
      style={{ opacity: 0 }}
      className="pointer-events-none absolute inset-0 flex items-end overflow-hidden rounded-2xl transition-opacity duration-150 motion-reduce:transition-none"
    >
      <div className="h-[3px] w-full bg-coal/10">
        <div ref={fill} style={{ transform: "scaleX(0)" }} className="h-full origin-left bg-coal" />
      </div>
    </div>
  );
}
