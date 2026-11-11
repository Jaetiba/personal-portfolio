/** Copy for every freelance call to action (home Freelance section, Services page, footer). Edit here. */
import { emailAddress } from "./site";

export const freelanceCta = {
  primary: "Book a 30-minute call",
  secondary: "Send a project brief",
  /** The line under the buttons. */
  expectation: "I reply within one working day.",
  telegram: { lead: "Prefer Telegram?", handle: "@nifemi_adetiba" },
  servicesLink: "Services & process",
  steps: ["Book a call", "I send a scoped proposal", "We start"],
  brief: {
    subject: "Project enquiry",
    body: "What are you building?\n\nWho is it for?\n\nTimeline:\n\nBudget range:",
  },
};

/** The mailto link for "Send a project brief": the subject and the template, nothing else prefilled. */
export const briefHref = `mailto:${emailAddress}?subject=${encodeURIComponent(freelanceCta.brief.subject)}&body=${encodeURIComponent(freelanceCta.brief.body)}`;
