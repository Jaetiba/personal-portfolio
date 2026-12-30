"use client";

import { ProjectCover } from "../covers/project-cover";
import { useEffect, useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/site";
import { Container } from "../ui";
import { HOME_WORK, useTransition, useTransitionLink } from "../page-transition";
import { RevealSection } from "../reveal-section";

/**
 * "Up next": a full-width dark coal block that is one link to the next case study, built on the page grid.
 * Left (about 60 percent): the label, title, summary and a "Read next case study" link whose arrow turns to
 * point right on hover (and stays right after a click, like the home cards). Right (about 40 percent): the cover
 * at 4:3, cropped from the top left, 12px corners and a stone hairline, no shadow. On hover the cover grows to
 * 1.02 and the title underlines. The route is prefetched when the block nears the viewport, and the click uses the
 * same left-to-right swipe as the home cards. "Back to all work" is the only link to the home page.
 */
export function NextCaseStudyBlock({ project, minutes }: { project: Project; minutes?: number }) {
  const router = useRouter();
  const link = useTransitionLink(project.href);
  const { navigate } = useTransition();
  const block = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = block.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        router.prefetch(project.href);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [router, project.href]);

  const toHome = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(HOME_WORK, null, "back");
  };

  return (
    <div ref={block}>
      <RevealSection aria-label="Up next" data-cursor="on-dark" className="bg-coal text-stone">
        <Container className="py-20 md:py-28">
          <div className="border-t border-(--hairline) pt-12 clean:border-0 clean:pt-0">
            {/* data-next: where the transition marks the arrow as "leaving", so it stays pointing right. */}
            <div data-next className="group/card">
              <Link
                href={project.href}
                {...link}
                className="grid items-center gap-10 md:grid-cols-[3fr_2fr] md:gap-16"
              >
                <span className="flex flex-col items-start gap-5">
                  <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-stone/70 clean:hidden">
                    Up next{minutes ? ` · ${minutes} min read` : ""}
                  </span>
                  <span
                    data-reveal
                    className="font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] underline-offset-[0.12em] decoration-1 group-hover/card:text-lime sm:text-5xl lg:text-[4rem]"
                  >
                    {project.name}
                  </span>
                  <span className="max-w-xl text-base text-stone/80 md:text-lg">{project.teaser}</span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium">
                    Read next case study
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 transition-transform duration-(--motion-arrow) ease-(--motion-ease) group-hover/card:rotate-45 group-has-[:focus-visible]/card:rotate-45 group-data-[leaving]/card:rotate-45 motion-reduce:transition-none"
                      strokeWidth={1.75}
                    />
                    <span className="sr-only">: {project.name}</span>
                  </span>
                </span>
                {/* The cover: cropped, not shrunk. Logos that sit centred on a colour keep that. */}
                <span
                  className={`relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-(--hairline) clean:border-0 ${project.tone}`}
                >
                  {project.cover ? (
                    <ProjectCover name={project.cover} className="absolute inset-0" />
                  ) : project.image && (
                    <Image
                      src={project.image}
                      alt={project.imageAlt ?? ""}
                      fill
                      sizes="(min-width: 768px) 40vw, 100vw"
                      className={`transition-transform duration-(--motion-forward) ease-(--motion-ease) group-hover/card:scale-[1.02] motion-reduce:transition-none ${
                        project.fit === "contain" ? "object-contain" : "object-cover object-left-top"
                      }`}
                    />
                  )}
                </span>
              </Link>
            </div>
            <a
              href={HOME_WORK}
              data-vt-own
              onClick={toHome}
              className="link-draw mt-10 inline-flex items-center text-sm text-stone/70 transition-colors hover:text-stone pointer-coarse:min-h-11"
            >
              Back to all work
            </a>
          </div>
        </Container>
      </RevealSection>
    </div>
  );
}
