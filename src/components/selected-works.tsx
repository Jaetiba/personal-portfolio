"use client";

import Image from "next/image";
import Link from "next/link";
import { hasEvidence } from "@/content/case-studies";
import { worksSubtitle } from "@/content/home";
import { orderedCaseStudies, type Project } from "@/content/site";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { CoverToggle, ProjectCover } from "./covers/project-cover";
import { ArrowLink, Container, Eyebrow } from "./ui";
import { useTransitionLink } from "./page-transition";
import { RevealSection } from "./reveal-section";

const arrowTurn =
  "duration-(--motion-arrow) ease-(--motion-ease) group-hover/card:rotate-45 group-has-[:focus-visible]/card:rotate-45 group-data-[leaving]/card:rotate-45";

/** The card's picture, or a labelled block until a real image is added. */
function Tile({ project, sizes, priority }: { project: Project; sizes: string; priority: boolean }) {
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
    <span className={`absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] ${project.toneText}`}>
      [{project.name} image]
    </span>
  );
}

/** A factual teaser stays hidden until its case study carries the evidence for it. */
function Teaser({ project, className }: { project: Project; className: string }) {
  if (!project.claimNeedsEvidence || hasEvidence(project.slug)) return <p className={className}>{project.teaser}</p>;
  return (
    SHOW_DRAFTS && (
      <p className="mt-2 max-w-sm font-mono text-xs text-coal">
        [Warning: teaser hidden until the Evidence field for {project.name} is filled in src/content/case-studies.ts]
      </p>
    )
  );
}

/** The case study to start with: larger, with a "Start here" label and its reading time. */
function FeaturedCard({ project, minutes }: { project: Project; minutes?: number }) {
  const link = useTransitionLink(project.href);
  return (
    <article data-card className="group/card grid gap-6 md:grid-cols-[3fr_2fr] md:items-end md:gap-10">
      <div className="relative">
        <Link href={project.href} aria-hidden tabIndex={-1} className={`relative block aspect-[4/3] overflow-hidden md:aspect-[3/2] ${project.tone}`} {...link}>
          <Tile project={project} sizes="(min-width: 1280px) 720px, (min-width: 768px) 55vw, 100vw" priority />
        </Link>
        {project.cover && <CoverToggle />}
      </div>
      <div>
        <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em]">
          <span className="text-coal">Start here</span>
          {minutes ? <span className="text-muted"> · {minutes} min read</span> : null}
        </p>
        <Eyebrow className="mt-4 text-muted">{project.tag}</Eyebrow>
        <h3 className="mt-3 font-serif text-3xl font-light leading-tight tracking-[-0.01em] text-ink md:text-4xl">{project.name}</h3>
        <Teaser project={project} className="mt-3 max-w-md text-base text-muted" />
        <ArrowLink
          id="featured-case-study"
          href={project.href}
          // The focus ring is the global :focus-visible one: keyboard focus only, never after a mouse click.
          className="mt-5 whitespace-nowrap text-coal"
          iconClassName={arrowTurn}
          {...link}
        >
          View project<span className="sr-only">: {project.name}</span>
        </ArrowLink>
      </div>
    </article>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const link = useTransitionLink(project.href);
  return (
    <article data-card className="group/card">
      {/* The image link duplicates "View project" below, so it's left out of the tab
          order and the accessibility tree; mouse users can still click the tile. */}
      <div className="relative">
        <Link href={project.href} aria-hidden tabIndex={-1} className={`relative block aspect-[4/3] overflow-hidden ${project.tone}`} {...link}>
          <Tile project={project} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw" priority={false} />
        </Link>
        {project.cover && <CoverToggle />}
      </div>

      <Eyebrow className="mt-4 text-muted">{project.tag}</Eyebrow>
      {/* One row on every card: the title takes the remaining space and is the only thing that wraps; the link keeps
          its text and arrow together on one line at the right edge, at least 20px from the title. */}
      <div className="mt-2 flex items-baseline gap-x-5">
        <h3 className="min-w-0 flex-[1_1_0] text-xl font-semibold tracking-tight text-ink">{project.name}</h3>
        <ArrowLink href={project.href} className="shrink-0 whitespace-nowrap text-coal" iconClassName={arrowTurn} {...link}>
          View project<span className="sr-only">: {project.name}</span>
        </ArrowLink>
      </div>
      <Teaser project={project} className="mt-2 max-w-sm text-sm text-muted" />
    </article>
  );
}

export function SelectedWorks({ readingMinutes = {} }: { readingMinutes?: Record<string, number> }) {
  // Only projects with a case study page are shown; unfinished ones (href "#")
  // stay in content/site.ts and appear automatically once they get a page.
  const [featured, ...others] = orderedCaseStudies();

  return (
    <RevealSection id="selected-works" data-cursor="on-light" className="scroll-mt-16 bg-stone">
      <Container className="pt-14 pb-20 md:pb-28">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] text-coal md:text-5xl">
          Selected Works
        </h2>
        {worksSubtitle && <p className="mt-4 text-muted">{worksSubtitle}</p>}

        {featured && (
          <div className="mt-10">
            <FeaturedCard project={featured} minutes={readingMinutes[featured.slug]} />
          </div>
        )}

        {others.length > 0 && (
          <div
            className={`mt-16 grid gap-x-8 gap-y-14 border-t border-line pt-12 md:grid-cols-2 xl:gap-x-10 ${
              others.length % 4 === 0 ? "xl:grid-cols-4" : "xl:grid-cols-3"
            }`}
          >
            {others.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        )}
      </Container>
    </RevealSection>
  );
}
