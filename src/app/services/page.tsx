import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { CoverToggle, ProjectCover } from "@/components/covers/project-cover";
import { FreelanceCta } from "@/components/freelance-cta";
import { RevealSection } from "@/components/reveal-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Container, NewTabHint } from "@/components/ui";
import { offers, processSteps, questions, smallerJobs } from "@/content/freelance";
import { links, newTab } from "@/content/site";
import { localPrices } from "@/lib/region";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Services and prices | Nifemi Adetiba",
  description: "Websites, landing pages and product design by Nifemi Adetiba: what you get, what it costs and how a project runs.",
  path: "/services",
});

const heading = "font-serif text-4xl font-light leading-[1.06] tracking-[-0.02em] text-coal md:text-5xl";
const textLink = "inline-flex items-center font-medium text-ink underline decoration-lime decoration-[3px] underline-offset-[6px] hover:decoration-coal pointer-coarse:min-h-11";

/** Rendered per visit, so visitors in Nigeria get naira prices straight away with no flash of dollars. */
export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ region?: string }> }) {
  const local = localPrices(await headers(), (await searchParams).region);
  return (
    <div id="top">
      <SiteHeader />
      <main id="main-content" data-cursor="on-light" tabIndex={-1} className="bg-stone focus:outline-none">
        <RevealSection as="header">
          <Container className="grid gap-8 pt-16 pb-16 md:pt-24 md:pb-20 lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-16">
            <h1 data-reveal className="max-w-3xl text-balance font-serif text-[2.5rem] font-light leading-[1.05] tracking-[-0.02em] text-coal sm:text-5xl xl:text-[3.75rem]">
              Websites and products, designed and built by one person.
            </h1>
            <div>
              <p className="mb-6 leading-relaxed text-muted">Here is what I offer, what it costs and how a project runs.</p>
              <FreelanceCta />
            </div>
          </Container>
        </RevealSection>

        <section aria-label="What I offer">
          <Container>
            {offers.map(({ id, name, price, time, summary, includes, example }) => (
              <RevealSection as="div" key={id} id={id} className="grid scroll-mt-4 gap-x-12 gap-y-8 border-t border-coal/25 py-12 md:grid-cols-2 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_minmax(0,3fr)]">
                <div className="md:max-lg:col-span-2">
                  <h2 data-reveal className={heading}>
                    {name}
                  </h2>
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{summary}</p>
                </div>
                <ul className="space-y-3 leading-relaxed text-ink">
                  {includes.map((line) => (
                    <li key={line} className="relative pl-6 before:absolute before:top-[0.6em] before:left-0 before:size-2 before:bg-lime before:outline-1 before:outline-coal/20">
                      {line}
                    </li>
                  ))}
                </ul>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-ink">{local?.[id] ?? price}</p>
                  <p className="mt-1 text-muted">{time}</p>
                  <p className="mt-6 text-sm text-muted">See it in</p>
                  <Link href={example.href} className={textLink}>
                    {example.label}
                  </Link>
                </div>
              </RevealSection>
            ))}
          </Container>
        </section>

        <section className="border-t border-line bg-paper">
          <Container className="py-16 md:py-24">
            <RevealSection as="div">
              <h2 data-reveal className={heading}>
                Smaller jobs
              </h2>
            </RevealSection>
            <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
              {smallerJobs.map(({ id, name, price, time, summary }) => (
                <li key={name}>
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{name}</h3>
                  <p className="mt-1 text-ink">
                    {local?.[id] ?? price}
                    <span className="text-muted">, {time.toLowerCase()}</span>
                  </p>
                  <p className="mt-4 max-w-sm leading-relaxed text-muted">{summary}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section className="bg-coal text-stone" data-cursor="on-dark">
          <Container className="grid gap-12 py-20 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <RevealSection as="div">
              <h2 data-reveal className="max-w-sm text-balance font-serif text-4xl font-light leading-[1.06] tracking-[-0.02em] md:text-5xl">
                How a project runs
              </h2>
              <p className="mt-5 max-w-sm text-lg leading-relaxed text-stone/75">You always know what is happening and what comes next.</p>
            </RevealSection>
            <ol className="border-b border-stone/20">
              {processSteps.map(({ title, body }, i) => (
                <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-y-1 border-t border-stone/20 py-6 md:grid-cols-[3rem_13rem_1fr]">
                  <span className="font-serif text-2xl leading-7 text-lime tabular-nums">{i + 1}</span>
                  <h3 className="text-xl leading-7 font-semibold tracking-tight">{title}</h3>
                  <p className="col-start-2 leading-relaxed text-stone/75 md:col-start-3">{body}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section>
          <Container className="grid items-center gap-10 py-20 md:grid-cols-2 md:gap-14 md:py-28">
            <div className="relative aspect-[4/3] overflow-hidden">
              <ProjectCover name="gdg" className="absolute inset-0" />
              <CoverToggle />
            </div>
            <RevealSection as="div">
              <h2 data-reveal className={`${heading} text-balance`}>
                A community’s first website, in two days
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
                GDG on Campus CU had no website of its own. Once the research was in, I designed and built one in two days, and it’s live now. Client sites take longer because they include your feedback and two rounds of changes.
              </p>
              <Link href="/work/gdg-website" className={`${textLink} mt-6`}>
                Read the case study
              </Link>
            </RevealSection>
          </Container>
        </section>

        <section className="border-t border-line bg-paper">
          <Container className="grid gap-12 py-20 md:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <RevealSection as="div">
              <h2 data-reveal className={`${heading} max-w-sm text-balance`}>
                Before you book
              </h2>
            </RevealSection>
            <div>
              <dl className="border-b border-(--hairline)">
                {questions.map(({ q, a }) => (
                  <div key={q} className="border-t border-(--hairline) py-6">
                    <dt className="text-xl font-semibold tracking-tight text-ink">{q}</dt>
                    <dd className="mt-2 max-w-xl leading-relaxed text-muted">{a}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-12">
                <FreelanceCta />
              </div>
              <p className="mt-10 text-sm text-muted">
                Hiring for a role instead?{" "}
                <a href={links.resume} {...newTab} className="link-draw font-medium text-ink">
                  See my resume
                  <NewTabHint target="_blank" />
                </a>
              </p>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
