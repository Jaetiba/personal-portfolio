import type { Metadata } from "next";
import { QuestScenes } from "@/components/crew/quest-scenes";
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
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="bg-stone focus:outline-none">
        <RevealSection as="header">
          <Container className="pt-16 pb-10 md:pt-20">
            <h1 data-reveal className="font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl xl:text-[3.75rem]">
              Side quests
            </h1>
            <p className="mt-4 leading-relaxed text-muted">Things I made because I wanted to.</p>
          </Container>
        </RevealSection>

        <Container className="pb-20 md:pb-28">
          <QuestScenes />
          <h2 className="sr-only">Projects</h2>
          {/* Three columns that start at different heights. Narrow screens drop the columns and put the cards in order. */}
          <div className="quest-grid mt-12 grid items-start gap-x-9 gap-y-16 min-[900px]:grid-cols-3">
            {sideQuests.map(({ start, cards }, i) => (
              <div key={i} className={`contents min-[900px]:grid min-[900px]:gap-y-16 ${start}`}>
                {cards.map((card) => {
                  const className = `${card.order} min-[900px]:order-none`;
                  const project = projects.find((p) => p.slug === card.slug);
                  return project && <ProjectCard key={card.slug} project={project} shape={card.shape} tall={card.tall} toggle={card.toggle} priority={false} className={className} />;
                })}
              </div>
            ))}
          </div>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
