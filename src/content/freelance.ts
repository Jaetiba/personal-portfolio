/** Everything about freelance work: the home Freelance section, the Services page and the brief form. Edit it here. */
export const freelanceCta = {
  primary: "Book a 30-minute call",
  secondary: "Send a project brief",
  /** The line under the buttons. */
  expectation: "I reply within two working days.",
  telegram: { lead: "Prefer Telegram?", handle: "@nifemi_adetiba" },
  servicesLink: "See everything I offer",
};

export type Offer = {
  id: string;
  name: string;
  /** The same prices as on contra.com/jaetiba_mmfieswk. Change them in both places. */
  price: string;
  time: string;
  summary: string;
  includes: string[];
  example: { label: string; href: string };
};

/** The three main offers, biggest first. */
export const offers: Offer[] = [
  {
    id: "website",
    name: "Website",
    price: "From $3,500",
    time: "3 weeks",
    summary: "A full marketing site of up to five pages, designed and built, that your team can update without me.",
    includes: ["Up to five pages for desktop, tablet and phone", "A light style guide for pages you add later", "A blog or updates page if you need one", "Two rounds of changes", "Two weeks of support after launch"],
    example: { label: "GDG on Campus CU", href: "/work/gdg-website" },
  },
  {
    id: "landing-page",
    name: "Landing page",
    price: "From $1,800",
    time: "2 weeks",
    summary: "One page for a launch or a campaign, designed and built to get people to act.",
    includes: ["The design in Figma and the live page", "Layouts for desktop, tablet and phone", "Hover and scroll animation", "Basic SEO and analytics", "Two rounds of changes and a handover video"],
    example: { label: "AURA TradeBot", href: "/work/auratradebot" },
  },
  {
    id: "product-design",
    name: "Product design",
    price: "From $2,000",
    time: "2 weeks",
    summary: "Two core flows of your web or mobile app, such as sign-up or sending a payment, ready for your developers.",
    includes: ["Both flows mapped from first tap to confirmation", "Six to eight screens with their empty, loading and error states", "A clickable prototype", "Specs your developers can build from", "Two rounds of changes"],
    example: { label: "Zenvyra", href: "/work/zenvyra" },
  },
];

export const smallerJobs = [
  { name: "Website review", price: "From $150", time: "3 days", summary: "A recorded walkthrough of your site or app showing what puts people off, with a list of fixes, quick wins first." },
  { name: "Interaction polish", price: "From $900", time: "1 week", summary: "Motion and small interactions added to a site that works but feels flat." },
  { name: "Figma to live site", price: "From $30 an hour", time: "For agencies", summary: "Your designs built in Framer or Next.js, under your name if you prefer." },
];

export const processSteps = [
  { title: "We talk", body: "A 30-minute call about what you need, who it’s for and when you need it." },
  { title: "You get a proposal", body: "The scope, the price and the dates in writing, before anything starts." },
  { title: "I design", body: "You see the design in Figma and tell me what to change, over two rounds." },
  { title: "I build", body: "I build it myself, in Framer or code, for desktop, tablet and phone." },
  { title: "You take over", body: "You get a handover video, and full websites come with two weeks of support." },
];

export const questions = [
  { q: "Who does the work?", a: "I do. One person takes it from the first sketch to the live site, so nothing gets lost between a designer and a developer." },
  { q: "What if I need more than five pages or two flows?", a: "Tell me on the call. I’ll price the extra work in the proposal, so you know the full cost before we start." },
  { q: "How do payments work?", a: "Half upfront and half when it’s done. Website reviews are paid upfront." },
  { q: "Is your business in Nigeria?", a: "I have separate rates in naira. Ask me for them on the call or in your brief." },
];
