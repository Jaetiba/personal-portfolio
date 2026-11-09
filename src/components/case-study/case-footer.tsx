import { projects } from "@/content/site";
import { CopyEmail } from "../copy-email";
import { ArrowLink, buttonClass } from "../ui";

/** Quiet closing: one line, one primary action, and (on a case study) a link to the next one. */
export function CaseFooter({ slug }: { slug?: string }) {
  const published = projects.filter((p) => p.href.startsWith("/"));
  const next = slug ? published[(published.findIndex((p) => p.slug === slug) + 1) % published.length] : undefined;

  return (
    <section aria-labelledby="case-footer-heading" className="border-t border-line pt-12 pb-20">
      <p id="case-footer-heading" className="font-serif text-2xl font-light text-burgundy">
        {slug ? "Want to talk about this work?" : "Want to talk?"}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
        {/* A click copies the address; right-click or middle-click opens the mailto link. */}
        <CopyEmail data-cursor="on-dark" className={buttonClass()}>
          Email me
        </CopyEmail>
        {next && next.slug !== slug && (
          <ArrowLink href={next.href} className="text-ink">
            Next case study: {next.name}
          </ArrowLink>
        )}
      </div>
    </section>
  );
}
