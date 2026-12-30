"use client";

import { useRef, type ReactNode } from "react";

/** Where the character stands in the 300 x 300 scene, for the button over them: left, top, width, height. */
export type HitBox = [number, number, number, number];

/**
 * One square quest: its own background, a scene drawn in a 300 x 300 space, and a button over the character that
 * makes them jump. The scene gets a ref for the part of the character that leaves the ground.
 */
export function QuestCard({
  background,
  label,
  hit,
  children,
  overlay,
}: {
  background: string;
  label: string;
  hit: HitBox;
  children: (jumper: React.Ref<SVGGElement>) => ReactNode;
  /** Drawn above the button: the thief. */
  overlay?: ReactNode;
}) {
  const jumper = useRef<SVGGElement>(null);
  const jump = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    jumper.current?.animate([{ translate: "0 0" }, { translate: "0 -30px", offset: 0.4 }, { translate: "0 0" }], { duration: 500, easing: "ease-out" });
  };
  const [x, y, width, height] = hit.map((n) => `${n / 3}%`);
  return (
    <div className="relative aspect-square overflow-hidden lg:aspect-[19/20]" style={{ background }}>
      <svg aria-hidden viewBox="0 0 300 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        {children(jumper)}
      </svg>
      <button type="button" aria-label={label} onClick={jump} className="absolute cursor-pointer outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-lime" style={{ left: x, top: y, width, height }} />
      {overlay}
    </div>
  );
}
