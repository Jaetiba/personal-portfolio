import { useId } from "react";
import { links, newTab } from "@/content/site";
import { EmailLink } from "./email-link";
import { ArrowLink, ButtonLink } from "./ui";

/**
 * The two-door splitter: one path for people hiring a designer, one for people
 * with a project. Used in the hero and again in the closing call to action.
 */
export function AudienceDoors({
  className = "",
  headingAs: Heading = "h2",
}: {
  className?: string;
  /** Heading level for the two door titles; one below the surrounding section heading. */
  headingAs?: "h2" | "h3";
}) {
  const uid = useId();
  const hiringId = `${uid}-hiring`;
  const projectId = `${uid}-project`;

  return (
    <div className={`grid gap-5 md:grid-cols-2 lg:gap-6 ${className}`}>
      <section aria-labelledby={hiringId} className="flex flex-col bg-cream p-6 text-ink md:p-8">
        <Heading id={hiringId} className="font-semibold">
          I&rsquo;m hiring
        </Heading>
        <p className="mt-2 text-sm text-muted">
          Case studies, resume, and availability for full-time and internship roles.
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
          <ButtonLink href="/#selected-works">View case studies</ButtonLink>
          <ArrowLink href={links.resume} {...newTab} className="text-ink">
            View resume
          </ArrowLink>
        </div>
      </section>

      <section aria-labelledby={projectId} className="flex flex-col bg-cream p-6 text-ink md:p-8">
        <Heading id={projectId} className="font-semibold">
          I have a project
        </Heading>
        <p className="mt-2 text-sm text-muted">
          Websites and product design for startups, with a clear process and fast turnaround.
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
          <ButtonLink href={links.bookCall} {...newTab}>
            Book a call
          </ButtonLink>
          <ArrowLink href="/services" className="text-ink">
            Services &amp; process
          </ArrowLink>
          <EmailLink arrow className="text-ink">
            Send an email
          </EmailLink>
        </div>
      </section>
    </div>
  );
}
