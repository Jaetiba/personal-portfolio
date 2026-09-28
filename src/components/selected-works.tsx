import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "@/content/site";
import { ArrowLink, Container, Eyebrow } from "./ui";
import { RevealSection } from "./reveal-section";

function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  // Projects without a page yet (href "#") render as plain text, not dead links.
  const live = project.href.startsWith("/");
  const tileClass = `relative block overflow-hidden ${project.aspect} ${project.tone}`;
  const tile = project.image ? (
    <Image
      src={project.image}
      alt=""
      fill
      sizes="(min-width: 768px) 50vw, 100vw"
      className="object-cover"
      priority={priority}
    />
  ) : (
    <span className={`absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] ${project.toneText}`}>
      [{project.name} image]
    </span>
  );

  return (
    <article>
      {/* The image link duplicates "View project" below, so it's left out of the tab
          order and the accessibility tree; mouse users can still click the tile. */}
      {live ? (
        <Link href={project.href} aria-hidden tabIndex={-1} className={tileClass}>
          {tile}
        </Link>
      ) : (
        <div aria-hidden className={tileClass}>
          {tile}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <Eyebrow className="shrink-0 text-muted">{project.tag}</Eyebrow>
        <p className="max-w-xs text-sm text-muted sm:text-right">
          {project.teaser}
        </p>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold tracking-tight text-ink">
          {project.name}
        </h3>
        {live ? (
          <ArrowLink href={project.href} className="text-burgundy">
            View project<span className="sr-only">: {project.name}</span>
          </ArrowLink>
        ) : (
          <span className="text-sm font-medium text-muted">Coming soon</span>
        )}
      </div>
    </article>
  );
}

export function SelectedWorks() {
  // Split into two columns so card heights stagger like the wireframe.
  const left = projects.filter((_, i) => i % 2 === 0);
  const right = projects.filter((_, i) => i % 2 === 1);

  return (
    <RevealSection id="selected-works" className="scroll-mt-16 bg-cream">
      <Container className="py-20 md:py-28">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] text-burgundy md:text-5xl">
          Selected Works
        </h2>
        <p data-reveal className="mt-4 text-muted">
          Work that&rsquo;s earned trust, driven conversions, and shipped.
        </p>

        {/* Mobile: single column in source order. */}
        <div className="mt-12 flex flex-col gap-14 md:hidden">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} priority={i === 0} />
          ))}
        </div>

        <div className="mt-14 hidden grid-cols-2 gap-x-8 md:grid lg:gap-x-12">
          {[left, right].map((column, i) => (
            <div key={i} className="flex flex-col gap-16">
              {column.map((p, j) => (
                <ProjectCard key={p.slug} project={p} priority={i === 0 && j === 0} />
              ))}
            </div>
          ))}
        </div>
      </Container>
    </RevealSection>
  );
}
