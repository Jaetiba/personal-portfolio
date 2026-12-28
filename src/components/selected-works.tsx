"use client";

import Image from "next/image";
import Link from "next/link";
import { hasEvidence } from "@/content/case-studies";
import { orderedCaseStudies, type Project } from "@/content/site";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { CoverToggle, ProjectCover } from "./covers/project-cover";
import { useTransitionLink } from "./page-transition";
import { RevealSection } from "./reveal-section";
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

function ProjectCard({ project, priority }: { project: Project; priority: boolean }) {
  const link = useTransitionLink(project.href);
  return (
    <article data-card className="group/card">
      {/* The cover link repeats the title link below, so it is left out of the tab order and the accessibility
          tree; mouse users can still click the cover. The pause button sits beside it, never inside it. */}
      <div className="relative">
        <Link href={project.href} aria-hidden tabIndex={-1} className={`relative block aspect-[4/3] overflow-hidden ${project.tone}`} {...link}>
          <Tile project={project} priority={priority} />
        </Link>
        {project.cover && <CoverToggle />}
      </div>
      <h3 className="mt-4 flex flex-wrap items-baseline gap-x-2.5 text-lg leading-snug">
        <Link href={project.href} className="card-title font-semibold tracking-tight text-ink" {...link}>
          {project.name}
        </Link>
        <span className="text-[0.9375rem] font-normal text-muted">{project.tag}</span>
      </h3>
      <Teaser project={project} />
    </article>
  );
}

/** Every published case study, two across, right under the hero. Unfinished ones (href "#") appear once they get a page. */
export function SelectedWorks() {
  return (
    <RevealSection id="selected-works" data-cursor="on-light" className="scroll-mt-16 bg-stone">
      <Container className="pb-20 md:pb-28">
        <h2 className="sr-only">Selected work</h2>
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 md:gap-y-14 xl:gap-x-8">
          {orderedCaseStudies().map((p, i) => (
            <ProjectCard key={p.slug} project={p} priority={i < 2} />
          ))}
        </div>
      </Container>
    </RevealSection>
  );
}
