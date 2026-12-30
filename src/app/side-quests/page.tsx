import type { Metadata } from "next";
import { CharacterStage } from "@/components/character-stage";
import { RevealSection } from "@/components/reveal-section";
import { ProjectCard } from "@/components/selected-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Container } from "@/components/ui";
import { sideQuests } from "@/content/side-quests";
import { projects } from "@/content/site";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Side quests | Nifemi Adetiba",
  description: "Things I made because I wanted to.",
  path: "/side-quests",
});

export default function SideQuestsPage() {
  const cards = sideQuests.flatMap(({ slug, shape }) => projects.filter((p) => p.slug === slug).map((project) => ({ project, shape })));
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="bg-stone focus:outline-none">
        <RevealSection as="header">
          <Container className="pt-16 pb-10 md:pt-24 md:pb-12">
            <h1 data-reveal className="font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl xl:text-[3.75rem]">
              Side quests
            </h1>
            <p className="mt-4 leading-relaxed text-muted">Things I made because I wanted to.</p>
          </Container>
        </RevealSection>

        <Container className="pb-20 md:pb-28">
          <CharacterStage />
          <h2 className="sr-only">Projects</h2>
          <div className="mt-14 grid items-start gap-x-8 gap-y-14 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ project, shape }) => (
              <ProjectCard key={project.slug} project={project} shape={shape} priority={false} />
            ))}
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
