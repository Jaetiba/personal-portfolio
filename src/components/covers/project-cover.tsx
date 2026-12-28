"use client";

import { Pause, Play } from "lucide-react";
import { toggleCovers, useCoversPaused, useReducedMotion } from "./cover-motion";
import { AuraCover } from "./aura-cover";
import { CarbonCover } from "./carbon-cover";
import { GdgCover } from "./gdg-cover";
import { LoopCover } from "./loop-cover";
import { ShuttlersCover } from "./shuttlers-cover";
import { ZenvyraCover } from "./zenvyra-cover";

const COVERS = { gdg: GdgCover, zenvyra: ZenvyraCover, shuttlers: ShuttlersCover, loop: LoopCover, carbon: CarbonCover, aura: AuraCover };
export type CoverName = keyof typeof COVERS;

/** An animated cover that fills its box. Decorative unless it gets a `label`. */
export function ProjectCover({ name, label, className }: { name: CoverName; label?: string; className?: string }) {
  const Cover = COVERS[name];
  return <Cover label={label} className={className} />;
}

/** Pauses or plays every cover on the page. Place it in the cover's positioned box, never inside a link. */
export function CoverToggle() {
  const paused = useCoversPaused();
  const reduced = useReducedMotion();
  if (reduced) return null;
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      data-cover-toggle
      aria-label={paused ? "Play cover animations" : "Pause cover animations"}
      onClick={toggleCovers}
      className="absolute bottom-3 left-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-coal text-stone opacity-70 transition-[opacity,color,background-color] duration-150 hover:bg-lime hover:text-coal hover:opacity-100 focus-visible:opacity-100 pointer-coarse:size-11"
    >
      <Icon aria-hidden className="size-3.5" strokeWidth={2} />
    </button>
  );
}
