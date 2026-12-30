"use client";

import Image from "next/image";
import Link from "next/link";
import { hasEvidence } from "@/content/case-studies";
import { flagshipName, flagshipProject, homeProjects } from "@/content/home-projects";
import { projects, type Project } from "@/content/site";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { BachsCover } from "./covers/bachs-cover";
import { HeroDoherty } from "./crew/hero-doherty";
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
      </h3>
      <Teaser project={project} />
    </article>
  );
}

/**
 * The flagship: one card across the whole grid with a wide cover, and its name and question set in the display font.
 * Phones get the ordinary 4:3 cover, where the wide one would be too small to read.
 */
function FlagshipCard({ project }: { project: Project }) {
  const link = useTransitionLink(project.href);
  return (
    <article data-card className="group/card">
      <div className="relative">
        <Link href={project.href} aria-hidden tabIndex={-1} className={`relative block aspect-[4/3] overflow-hidden md:aspect-[2/1] ${project.tone}`} {...link}>
          <BachsCover className="md:hidden" />
          <BachsCover wide className="max-md:hidden" />
        </Link>
        <CoverToggle />
      </div>
      <div className="mt-6 grid gap-x-8 gap-y-3 md:mt-8 md:grid-cols-[1fr_2fr] md:items-baseline">
        <div>
          <h3 className="text-xl leading-snug font-semibold tracking-tight text-balance lg:whitespace-nowrap">
            <Link href={project.href} className="card-title text-ink" {...link}>
              {flagshipName}
            </Link>
          </h3>
        </div>
        <p className="max-w-3xl text-balance font-serif text-[1.75rem] leading-[1.2] font-light tracking-[-0.01em] text-coal md:justify-self-end md:text-right md:text-[2.25rem] lg:text-[2.75rem]">
          {project.teaser}
        </p>
      </div>
    </article>
  );
}

/** The flagship across the top, then three equal smaller cards: two case studies and the way into Side quests. */
export function SelectedWorks() {
  const flagship = projects.find((p) => p.slug === flagshipProject);
  const shown = homeProjects.flatMap((slug) => projects.filter((p) => p.slug === slug));
  return (
    <RevealSection id="selected-works" data-cursor="on-light" className="scroll-mt-10 bg-stone">
      <Container className="pb-8 md:pb-12">
        <h2 className="sr-only">Selected work</h2>
        <div className="grid items-start gap-x-6 gap-y-14 md:grid-cols-3 md:gap-y-20 xl:gap-x-8">
          {flagship && (
            <div className="relative md:col-span-3">
              <HeroDoherty />
              <FlagshipCard project={flagship} />
            </div>
          )}
          {shown.map((p) => (
            <ProjectCard key={p.slug} project={p} priority={false} shape="aspect-[25/21]" />
          ))}
          <SideQuestsCard />
        </div>
      </Container>
    </RevealSection>
  );
}
