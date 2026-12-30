"use client";

import Link from "next/link";
import { useRef } from "react";
import { useTransitionLink } from "./page-transition";
import { BAKE_YELLOW, BakeScene } from "./quests/bake-quest";
import { TREASURE_NIGHT, TreasureScene } from "./quests/treasure-quest";
import { PAUSABLE, useQuestLoop } from "./quests/use-quest-loop";

/** Two of the quests from /side-quests, side by side. The viewBox matches half the card and sits on each scene's floor. */
const HALVES = [
  { background: TREASURE_NIGHT, Scene: TreasureScene },
  { background: BAKE_YELLOW, Scene: BakeScene },
];

/** The way into /side-quests, shaped like a project card. The whole card is one link. */
export function SideQuestsCard({ className = "" }: { className?: string }) {
  const link = useTransitionLink("/side-quests");
  const cover = useRef<HTMLSpanElement>(null);
  const loop = useQuestLoop(cover);
  return (
    <article data-card className={className}>
      <Link href="/side-quests" className="block" {...link}>
        <span ref={cover} {...loop} className={`grid aspect-[25/21] grid-cols-2 overflow-hidden ${PAUSABLE}`}>
          {HALVES.map(({ background, Scene }) => (
            <span key={background} className="relative block overflow-hidden" style={{ background }}>
              <svg aria-hidden viewBox="14 -157 272 457" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
                <Scene />
              </svg>
            </span>
          ))}
        </span>
        <h3 className="mt-5 text-lg leading-snug">
          <span className="card-title font-semibold tracking-tight text-ink">Side quests</span>
        </h3>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">Some cool projects</p>
      </Link>
    </article>
  );
}
