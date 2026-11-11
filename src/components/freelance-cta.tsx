import { freelanceCta, briefHref } from "@/content/freelance";
import { links, newTab } from "@/content/site";
import { ArrowLink, ButtonLink, NewTabHint } from "./ui";

const mono = "font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em]";

/**
 * The one freelance call to action, used everywhere: a primary button (book a call), a
 * secondary outlined button (send a brief), the expectation line and a small Telegram link.
 * The Freelance section also shows the three-step strip and the services link above the buttons.
 * `dark` is for dark surfaces (the footer): the primary fills cream and the secondary is outlined cream.
 */
export function FreelanceCta({
  dark = false,
  showSteps = false,
  showServicesLink = false,
}: {
  dark?: boolean;
  showSteps?: boolean;
  showServicesLink?: boolean;
}) {
  const c = freelanceCta;
  return (
    <div>
      {showSteps && (
        <ol className="grid divide-y divide-(--hairline) border-y border-(--hairline) md:grid-cols-3 md:divide-x md:divide-y-0">
          {c.steps.map((label, i) => (
            <li key={label} className="flex items-baseline gap-4 py-5 md:px-6 md:first:pl-0 md:last:pr-0">
              <span className={`${mono} text-burgundy tabular-nums`}>{i + 1}</span>
              <span className="text-[1.0625rem] leading-snug text-ink">{label}</span>
            </li>
          ))}
        </ol>
      )}

      {showServicesLink && (
        <ArrowLink href="/services" className="mt-6 text-ink">
          {c.servicesLink}
        </ArrowLink>
      )}

      <div className={`flex flex-wrap items-center gap-3 ${showSteps || showServicesLink ? "mt-6" : ""}`}>
        <ButtonLink href={links.bookCall} variant={dark ? "cream" : "burgundy"} {...newTab}>
          {c.primary}
        </ButtonLink>
        <ButtonLink href={briefHref} variant={dark ? "outline-cream" : "outline"}>
          {c.secondary}
        </ButtonLink>
      </div>

      <p className={`mt-4 text-sm ${dark ? "text-cream/70" : "text-muted"}`}>{c.expectation}</p>
      <p className={`mt-1 text-sm ${dark ? "text-cream/70" : "text-muted"}`}>
        {c.telegram.lead}{" "}
        <a
          href={links.telegram}
          {...newTab}
          className={`link-draw font-medium ${dark ? "text-cream" : "text-ink"}`}
        >
          {c.telegram.handle}
          <NewTabHint target="_blank" />
        </a>
      </p>
    </div>
  );
}
