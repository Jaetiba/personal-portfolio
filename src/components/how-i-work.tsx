import { PenTool, Rocket, SquareDashedMousePointer, Target, type LucideIcon } from "lucide-react";
import { Container } from "./ui";
import { RevealSection } from "./reveal-section";

const steps: { title: string; body: string; icon: LucideIcon }[] = [
  {
    title: "Frame",
    body: "Clarify the users, business goals, constraints, and product boundaries.",
    icon: SquareDashedMousePointer,
  },
  {
    title: "Focus",
    body: "Find the highest impact problem and decide what matters most.",
    icon: Target,
  },
  {
    title: "Design",
    body: "Explore, prototype, and test the clearest direction.",
    icon: PenTool,
  },
  {
    title: "Ship & Learn",
    body: "Collaborate through handoff, read the signals, and improve the next decision.",
    icon: Rocket,
  },
];

export function HowIWork() {
  return (
    <RevealSection data-cursor="on-dark" className="bg-burgundy text-cream">
      <Container className="py-20 md:py-24">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] md:text-5xl">
          How I Work
        </h2>

        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {steps.map(({ title, body, icon: Icon }) => (
            <li key={title}>
              <Icon aria-hidden className="size-8" strokeWidth={1} />
              <h3 className="mt-6 font-semibold">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-cream/75">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </RevealSection>
  );
}
