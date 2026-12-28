"use client";

import { useCoverTimeline } from "./cover-motion";

/** Canvas covers draw in a 1200 x 900 space, whatever the real pixel size. */
export const FRAME = { width: 1200, height: 900, scale: 1.4 };

export function context(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  ctx.setTransform(FRAME.scale, 0, 0, FRAME.scale, 0, 0);
  return ctx;
}

export function CanvasCover({
  build,
  stillAt,
  background,
  label,
  className = "",
}: {
  build: Parameters<typeof useCoverTimeline<HTMLCanvasElement>>[0];
  /** The second to hold with reduced motion. */
  stillAt: number;
  background: string;
  label?: string;
  className?: string;
}) {
  const ref = useCoverTimeline<HTMLCanvasElement>(build, stillAt);
  return (
    <canvas
      ref={ref}
      data-cover
      width={FRAME.width * FRAME.scale}
      height={FRAME.height * FRAME.scale}
      className={`absolute inset-0 block size-full object-cover font-sans ${className}`}
      style={{ background }}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
