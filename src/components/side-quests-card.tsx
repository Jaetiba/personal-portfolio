"use client";

import Link from "next/link";
import { FaceCover } from "./crew/face-cover";
import { useTransitionLink } from "./page-transition";

/** The way into /side-quests, shaped like a project card. The whole card is one link. */
export function SideQuestsCard({ className = "" }: { className?: string }) {
  const link = useTransitionLink("/side-quests");
  return (
    <article data-card className={className}>
      <Link href="/side-quests" className="block" {...link}>
        <FaceCover className="aspect-[25/21]" />
        <h3 className="mt-5 text-lg leading-snug">
          <span className="card-title font-semibold tracking-tight text-ink">Side quests</span>
        </h3>
        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">Some cool projects</p>
      </Link>
    </article>
  );
}
