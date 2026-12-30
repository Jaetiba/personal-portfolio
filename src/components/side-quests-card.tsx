"use client";

import Link from "next/link";
import { MARK_PATH } from "./logo-mark";
import { Character } from "./moustache-club";
import { useTransitionLink } from "./page-transition";

/** Three of the footer characters, peeking up from the bottom edge: who, where, how big and which way they face. */
const PEEKING = [
  { id: "butler", x: 262, y: 668, face: 1 },
  { id: "baker", x: 112, y: 664, face: -1 },
  { id: "gentleman", x: 398, y: 650, face: 1 },
] as const;

/** A thin stone edge, so their black hats and coats stay visible on the dark background. */
const EDGE = ["2px 0", "-2px 0", "0 2px", "0 -2px"].map((at) => `drop-shadow(${at} 0 var(--color-stone))`).join(" ");

/** The way into /side-quests, shaped like a tall project card. The whole card is one link. */
export function SideQuestsCard({ className = "" }: { className?: string }) {
  const link = useTransitionLink("/side-quests");
  return (
    <article data-card className={className}>
      <Link href="/side-quests" className="block" {...link}>
        <span className="relative block aspect-[5/6] overflow-hidden bg-night">
          <svg aria-hidden viewBox="0 0 500 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
            <defs>
              <pattern id="side-quests-marks" width="100" height="96" patternUnits="userSpaceOnUse">
                {["translate(25 24)", "translate(75 72)"].map((at) => (
                  <path key={at} d={MARK_PATH} fill="var(--color-lime)" transform={`${at} scale(1.2) translate(-50 -50.75)`} />
                ))}
              </pattern>
            </defs>
            <rect width="500" height="600" fill="url(#side-quests-marks)" />
            {PEEKING.map(({ id, x, y, face }) => (
              <g key={id} style={{ filter: EDGE }} transform={`translate(${x} ${y}) scale(${face} 1)`}>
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
