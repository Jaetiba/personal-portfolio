import { ChartLine, PencilRuler, Sparkles, Split, type LucideIcon } from "lucide-react";
import { Container, Eyebrow } from "./ui";
import { RevealSection } from "./reveal-section";

const capabilities: { label: string; icon: LucideIcon }[] = [
  { label: "Product direction", icon: Split },
  { label: "Data-informed decisions", icon: ChartLine },
  { label: "UX/UI systems", icon: PencilRuler },
  { label: "AI-assisted prototyping", icon: Sparkles },
];

export function CapabilityFlow() {
  return (
    <RevealSection id="services" className="scroll-mt-16 bg-cream">
      <Container className="pb-20 pt-4 md:pb-28">
        <h2 data-reveal className="font-serif text-4xl font-light tracking-[-0.015em] text-burgundy md:text-5xl">
          More than one <em>lens</em> on the product.
        </h2>
        <p data-reveal className="mt-4 max-w-2xl text-muted">
          I bring product, data, design, and AI thinking to the moments where a
          product needs clearer direction.
        </p>
        <Eyebrow className="mt-6 text-burgundy">Capability flow</Eyebrow>

        <div className="relative mt-12 md:mt-16">
          {/* Connecting wave, centred on the icon row (desktop only). */}
          <svg
            aria-hidden
            viewBox="0 0 1000 40"
            preserveAspectRatio="none"
            className="absolute inset-x-[12.5%] top-1 hidden h-12 w-3/4 text-burgundy/40 md:block"
          >
            <path
              d="M0 20 C 83 0, 83 40, 167 20 S 250 0, 333 20 S 417 40, 500 20 S 583 0, 667 20 S 750 40, 833 20 S 917 0, 1000 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <ol className="relative grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {capabilities.map(({ label, icon: Icon }) => (
              <li key={label} className="flex flex-col items-center text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-burgundy text-cream">
                  <Icon aria-hidden className="size-5" strokeWidth={1.25} />
                </span>
                <Eyebrow className="mt-5 text-[10px] text-burgundy">{label}</Eyebrow>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </RevealSection>
  );
}
