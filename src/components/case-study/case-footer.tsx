import { CopyEmail } from "../copy-email";
import { buttonClass } from "../ui";

/** The quiet closing on the About page: one line and one action. Case studies end with NextCaseStudy instead. */
export function CaseFooter() {
  return (
    <section aria-labelledby="case-footer-heading" className="border-t border-line pt-12 pb-20">
      <p id="case-footer-heading" className="font-serif text-2xl font-light text-burgundy">
        Want to talk?
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
        {/* A click copies the address; right-click or middle-click opens the mailto link. */}
        <CopyEmail data-cursor="on-dark" className={buttonClass()}>
          Email me
        </CopyEmail>
      </div>
    </section>
  );
}
