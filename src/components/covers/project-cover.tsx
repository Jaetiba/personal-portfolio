"use client";

import { Pause, Play } from "lucide-react";
import { toggleCovers, useCoversPaused, useReducedMotion } from "./cover-motion";
import { AuraCover } from "./aura-cover";
import { BachsCover } from "./bachs-cover";
import { CarbonCover } from "./carbon-cover";
import { GdgCover } from "./gdg-cover";
import { LoopCover } from "./loop-cover";
import { ShuttlersCover } from "./shuttlers-cover";
import { ZenvyraCover } from "./zenvyra-cover";

const COVERS = { gdg: GdgCover, zenvyra: ZenvyraCover, shuttlers: ShuttlersCover, loop: LoopCover, carbon: CarbonCover, aura: AuraCover, bachs: BachsCover };
export type CoverName = keyof typeof COVERS;

/** An animated cover that fills its box. Decorative unless it gets a `label`. */
export function ProjectCover({
  name,
  label,
  className,
  tall,
}: {
  name: CoverName;
  label?: string;
  className?: string;
  /** For a box taller than it is wide. Shuttlers and Carbon have a drawing for it; the others crop. */
  tall?: boolean;
}) {
  if (tall && name === "shuttlers") return <ShuttlersCover tall label={label} className={className} />;
  if (tall && name === "carbon") return <CarbonCover tall label={label} className={className} />;
  const Cover = COVERS[name];
  return <Cover label={label} className={className} />;
}

/** Pauses or plays every cover on the page. Place it in the cover's positioned box, never inside a link. */
export function CoverToggle({ className = "bottom-3 left-3 pointer-coarse:bottom-1.5 pointer-coarse:left-1.5" }: { className?: string }) {
  const paused = useCoversPaused();
  const reduced = useReducedMotion();
  if (reduced) return null;
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      data-cover-toggle
      aria-label={paused ? "Play animations" : "Pause animations"}
      onClick={toggleCovers}
      className={`group/toggle absolute z-10 flex size-8 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity duration-150 hover:opacity-100 focus-visible:opacity-100 pointer-coarse:size-11 ${className}`}
    >
      {/* On touch screens the button is 44px and the circle stays small, so it covers less of the picture. */}
      <span className="flex size-8 items-center justify-center rounded-full bg-coal text-stone transition-colors duration-150 group-hover/toggle:bg-lime group-hover/toggle:text-coal">
        <Icon aria-hidden className="size-3.5" strokeWidth={2} />
      </span>
    </button>
  );
}
