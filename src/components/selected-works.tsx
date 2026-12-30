"use client";

import Image from "next/image";
import Link from "next/link";
import { hasEvidence } from "@/content/case-studies";
import { homeProjects } from "@/content/home-projects";
import { projects, type Project } from "@/content/site";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { CoverToggle, ProjectCover } from "./covers/project-cover";
import { useTransitionLink } from "./page-transition";
import { RevealSection } from "./reveal-section";
import { SideQuestsCard } from "./side-quests-card";
import { Container } from "./ui";

const sizes = "(min-width: 768px) 50vw, 100vw";

/** The card's animated cover, its picture, or a labelled block until a real image is added. */
function Tile({ project, priority }: { project: Project; priority: boolean }) {
  if (project.cover) return <ProjectCover name={project.cover} className="absolute inset-0" />;
  return project.image ? (
    <Image
      src={project.image}
      alt={project.imageAlt ?? ""}
      fill
      sizes={sizes}
      className={project.fit === "contain" ? "object-contain" : "object-cover"}
      priority={priority}
    />
  ) : (
    <span className={`absolute inset-0 flex items-center justify-center text-sm ${project.toneText}`}>[{project.name} image]</span>
  );
}

/** A factual teaser stays hidden until its case study carries the evidence for it. */
function Teaser({ project }: { project: Project }) {
  if (!project.claimNeedsEvidence || hasEvidence(project.slug)) return <p className="mt-1.5 max-w-lg text-[0.9375rem] leading-relaxed text-muted">{project.teaser}</p>;
  return (
    SHOW_DRAFTS && (
      <p className="mt-2 max-w-sm font-mono text-xs text-coal">
        [Warning: teaser hidden until the Evidence field for {project.name} is filled in src/content/case-studies.ts]
      </p>
    )
  );
}

export function ProjectCard({ project, priority, shape, className = "" }: { project: Project; priority: boolean; shape: string; className?: string }) {
  const link = useTransitionLink(project.href);
  return (
    <article data-card className={`group/card ${className}`}>
      {/* The cover link repeats the title link below, so it is left out of the tab order and the accessibility
          tree; mouse users can still click the cover. The pause button sits beside it, never inside it. */}
      <div className="relative">
        <Link href={project.href} aria-hidden tabIndex={-1} className={`relative block overflow-hidden ${shape} ${project.tone}`} {...link}>
          <Tile project={project} priority={priority} />
        </Link>
        {project.cover && <CoverToggle />}
      </div>
      <h3 className="mt-5 flex flex-wrap items-baseline gap-x-2.5 text-lg leading-snug">
        <Link href={project.href} className="card-title font-semibold tracking-tight text-ink" {...link}>
          {project.name}
        </Link>
        <span className="text-[0.9375rem] font-normal text-muted">{project.tag}</span>
      </h3>
      <Teaser project={project} />
    </article>
  );
}

/**
 * Two equal columns: on the left a taller cover then a short one, on the right a short one then the taller Side quests
 * card. The two tall boxes are the same shape, and so are the two short ones, so the columns end level whichever
 * projects are in them. Source order is the phone order. The middle row is the flexible one and the lower cards carry
 * their own top margin, so each column stacks on its own with no hole under the short card.
 */
const SLOTS = [
  { shape: "aspect-[25/21]", place: "md:col-start-1 md:row-start-1 md:row-span-2" },
  { shape: "aspect-[3/2]", place: "md:col-start-2 md:row-start-1" },
  { shape: "aspect-[3/2]", place: "md:col-start-1 md:row-start-3 md:mt-20" },
];

export function SelectedWorks() {
  const shown = homeProjects.flatMap((slug) => projects.filter((p) => p.slug === slug));
  return (
    <RevealSection id="selected-works" data-cursor="on-light" className="scroll-mt-10 bg-stone">
      <Container className="pb-8 md:pb-12">
        <h2 className="sr-only">Selected work</h2>
        <div className="grid items-start gap-x-8 gap-y-14 md:grid-cols-2 md:grid-rows-[auto_1fr_auto] md:gap-y-0 xl:gap-x-12">
          {shown.map((p, i) => (
            <ProjectCard key={p.slug} project={p} priority={i < 2} shape={SLOTS[i].shape} className={SLOTS[i].place} />
          ))}
          <SideQuestsCard className="md:col-start-2 md:row-start-2 md:row-span-2 md:mt-20" />
        </div>
      </Container>
    </RevealSection>
  );
}
