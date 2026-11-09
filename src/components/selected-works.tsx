"use client";

import Image from "next/image";
import Link from "next/link";
import { hasEvidence } from "@/content/case-studies";
import { worksSubtitle } from "@/content/home";
import { projects, type Project } from "@/content/site";
import { SHOW_DRAFTS } from "./case-study/blocks";
import { ArrowLink, Container, Eyebrow } from "./ui";
import { useTransitionLink } from "./page-transition";
import { RevealSection } from "./reveal-section";

function ProjectCard({ project, wide, priority = false }: { project: Project; wide: boolean; priority?: boolean }) {
  const link = useTransitionLink(project.href);
  const tileClass = `relative block overflow-hidden aspect-[4/3] ${wide ? "md:aspect-[16/9] xl:aspect-[4/3]" : ""} ${project.tone}`;
  const tile = project.image ? (
    <Image
      src={project.image}
      alt={project.imageAlt ?? ""}
      fill
      sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
      className={project.fit === "contain" ? "object-contain" : "object-cover"}
      priority={priority}
    />
  ) : (
    <span className={`absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] ${project.toneText}`}>
      [{project.name} image]
    </span>
  );

  // A factual teaser stays hidden until its case study carries the evidence for it.
  const claimHidden = project.claimNeedsEvidence && !hasEvidence(project.slug);

  return (
    <article data-card className={`group/card ${wide ? "md:col-span-2 xl:col-span-1" : ""}`}>
      {/* The image link duplicates "View project" below, so it's left out of the tab
          order and the accessibility tree; mouse users can still click the tile. */}
      <Link href={project.href} aria-hidden tabIndex={-1} className={tileClass} {...link}>
        {tile}
      </Link>

      <Eyebrow className="mt-4 text-muted">{project.tag}</Eyebrow>
      <div className="mt-2 flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-tight text-ink">{project.name}</h3>
        <ArrowLink
          href={project.href}
          className="text-burgundy"
          iconClassName="duration-[220ms] ease-[cubic-bezier(0.34,1.4,0.64,1)] group-hover/card:-rotate-45 group-has-[:focus-visible]/card:-rotate-45 motion-reduce:ease-out"
          {...link}
        >
          View project<span className="sr-only">: {project.name}</span>
        </ArrowLink>
      </div>
      {!claimHidden ? (
        <p className="mt-2 max-w-sm text-sm text-muted">{project.teaser}</p>
      ) : (
        SHOW_DRAFTS && (
          <p className="mt-2 max-w-sm font-mono text-xs text-burgundy">
            [Warning: teaser hidden until the Evidence field for {project.name} is filled in src/content/case-studies.ts]
          </p>
        )
      )}
    </article>
  );
}

export function SelectedWorks() {
  // Only projects with a case study page are shown; unfinished ones (href "#")
  // stay in content/site.ts and appear automatically once they get a page.
  const published = projects.filter((p) => p.href.startsWith("/"));
  // With an odd count, the first card spans the row at tablet width so no card sits alone.
  const featureFirst = published.length % 2 === 1;

  return (
    <RevealSection id="selected-works" data-cursor="on-light" className="scroll-mt-16 bg-cream">
      <Container className="pt-14 pb-20 md:pb-28">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] text-burgundy md:text-5xl">
          Selected Works
        </h2>
        {worksSubtitle && <p className="mt-4 text-muted">{worksSubtitle}</p>}

        <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3 xl:gap-x-10">
          {published.map((p, i) => (
            <ProjectCard key={p.slug} project={p} wide={featureFirst && i === 0} priority={i === 0} />
          ))}
        </div>
      </Container>
    </RevealSection>
  );
}
