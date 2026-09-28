import { links, newTab } from "@/content/site";
import { EmailLink } from "./email-link";
import { ArrowLink, ButtonLink, Container } from "./ui";
import { RevealSection } from "./reveal-section";

const audiences = [
  {
    title: "For founders",
    body: "Talk through product direction, workflow friction, and how to move the next decision forward.",
    primary: { label: "Book a call", href: links.bookCall, newTab: true },
    secondary: { label: "Send an email", href: links.email, newTab: false },
  },
  {
    title: "For recruiters",
    body: "Review the portfolio, resume, and LinkedIn profile for a concise hiring snapshot.",
    primary: { label: "View resume", href: links.resume, newTab: true },
    secondary: { label: "Connect on LinkedIn", href: links.linkedin, newTab: true },
  },
];

export function ContactCta() {
  return (
    <RevealSection id="cta" aria-labelledby="cta-heading" className="scroll-mt-16 bg-burgundy text-cream">
      <Container className="py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="cta-heading" data-reveal className="font-serif text-3xl font-light leading-tight tracking-[-0.015em] md:text-[2.75rem]">
            Have a complex product, workflow, or portfolio <em>problem?</em>
          </h2>
          <p data-reveal className="mx-auto mt-5 max-w-lg text-cream/80">
            Book a call to talk through the problem, or email me if you&rsquo;re
            still exploring the right next step.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:gap-6">
          {audiences.map((a) => (
            <div key={a.title} className="flex flex-col bg-cream p-6 text-ink md:p-8">
              <h3 className="font-semibold">{a.title}</h3>
              <p className="mt-2 text-sm text-muted">{a.body}</p>
              <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
                <ButtonLink href={a.primary.href} {...(a.primary.newTab && newTab)}>
                  {a.primary.label}
                </ButtonLink>
                {a.secondary.href === links.email ? (
                  <EmailLink arrow className="text-ink">
                    {a.secondary.label}
                  </EmailLink>
                ) : (
                  <ArrowLink href={a.secondary.href} {...(a.secondary.newTab && newTab)} className="text-ink">
                    {a.secondary.label}
                  </ArrowLink>
                )}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </RevealSection>
  );
}
