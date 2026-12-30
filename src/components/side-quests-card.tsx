"use client";

import Link from "next/link";
import { useCoversPaused } from "./covers/cover-motion";
import { MARK_PATH } from "./logo-mark";
import { Character } from "./moustache-club";
import { useTransitionLink } from "./page-transition";

/**
 * Three of the footer characters, filling the bottom of the card: who, where, how big and which way they face. Their
 * feet are below the edge; every hat and face is inside it.
 */
const PEEKING = [
  { id: "butler", x: 248, y: 504, size: 1.15, face: 1 },
  { id: "baker", x: 105, y: 495, size: 1.1, face: -1 },
  { id: "gentleman", x: 390, y: 450, size: 1.25, face: 1 },
] as const;

/** The moustaches behind them, in loose rows. The one at WIGGLER moves now and then. */
const MARKS = [
  [60, 50], [250, 50], [440, 50],
  [155, 135], [345, 135],
  [60, 220], [250, 220], [440, 220],
  [155, 305], [345, 305],
];
const WIGGLER = 4;

/** A thin stone edge, so their black hats and coats stay visible on the dark background. */
const EDGE = ["2px 0", "-2px 0", "0 2px", "0 -2px"].map((at) => `drop-shadow(${at} 0 var(--color-stone))`).join(" ");

/** The way into /side-quests, shaped like a project card. The whole card is one link. */
export function SideQuestsCard({ className = "" }: { className?: string }) {
  const link = useTransitionLink("/side-quests");
  const paused = useCoversPaused();
  return (
    <article data-card className={className}>
      <Link href="/side-quests" className="block" {...link}>
        <span className="relative block aspect-[25/21] overflow-hidden bg-night">
          <svg aria-hidden viewBox="0 0 500 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
            {MARKS.map(([x, y], i) => (
              // The outer group places it; the path is left free for the wiggle's own transform.
              <g key={i} transform={`translate(${x} ${y}) scale(2.4)`}>
                <g className={i === WIGGLER ? "mark-wiggle" : undefined} style={{ animationPlayState: paused ? "paused" : undefined }}>
                  <path d={MARK_PATH} fill="var(--color-lime)" transform="translate(-50 -50.75)" />
                </g>
              </g>
            ))}
            {PEEKING.map(({ id, x, y, size, face }) => (
              <g key={id} style={{ filter: EDGE }} transform={`translate(${x} ${y}) scale(${face * size} ${size})`}>
                <Character id={id} />
              </g>
            ))}
          </svg>
        </span>
        <h3 className="mt-5 text-lg leading-snug">
          <span className="card-title font-semibold tracking-tight text-ink">Side quests</span>
        </h3>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">Some cool projects</p>
      </Link>
    </article>
  );
}
