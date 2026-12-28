import Link from "next/link";
import { freelanceCta, offers } from "@/content/freelance";
import { FreelanceCta } from "./freelance-cta";
import { OfferPrice } from "./offer-price";
import { RevealSection } from "./reveal-section";
import { Container } from "./ui";

/** What I can be hired for, with prices, beside one way to start. The details live on the Services page. */
export function Freelance() {
  return (
    <RevealSection id="freelance" data-cursor="on-light" className="border-t border-line bg-paper">
      <Container className="grid gap-14 py-20 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h2 data-reveal className="max-w-md text-balance font-serif text-4xl font-light leading-[1.06] tracking-[-0.02em] text-coal md:text-5xl">
            Need a website or product designed?
          </h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted">I design it and build it myself, for startups and growing businesses.</p>
          <div className="mt-9">
            <FreelanceCta />
          </div>
        </div>

        <div>
          <ul className="border-b border-(--hairline)">
            {offers.map(({ id, name, price, time, summary }) => (
              <li key={id} className="border-t border-(--hairline)">
                <Link href={`/services#${id}`} className="group block py-7">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <span className="offer-name text-2xl font-semibold tracking-tight text-ink md:text-[1.75rem]">{name}</span>
                    <span className="text-lg font-medium text-ink">
                      <OfferPrice id={id} price={price} />
                    </span>
                  </span>
                  <span className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-muted">
                    <span className="max-w-md leading-relaxed">{summary}</span>
                    <span>{time}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/services" className="underline decoration-lime decoration-[3px] underline-offset-[6px] hover:decoration-coal mt-7 inline-flex items-center font-medium text-ink pointer-coarse:min-h-11">
            {freelanceCta.servicesLink}
          </Link>
        </div>
      </Container>
    </RevealSection>
  );
}
