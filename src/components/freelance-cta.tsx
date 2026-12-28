import { freelanceCta } from "@/content/freelance";
import { links, newTab } from "@/content/site";
import { BriefButton } from "./brief-modal";
import { ButtonLink, NewTabHint } from "./ui";

/** The one freelance call to action: book a call, or send a brief, then how fast I reply and a Telegram link. */
export function FreelanceCta() {
  const c = freelanceCta;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink href={links.bookCall} {...newTab}>
          {c.primary}
        </ButtonLink>
        <BriefButton />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        {c.expectation}
        <br />
        {c.telegram.lead}{" "}
        <a href={links.telegram} {...newTab} className="link-draw font-medium text-ink">
          {c.telegram.handle}
          <NewTabHint target="_blank" />
        </a>
      </p>
    </div>
  );
}
