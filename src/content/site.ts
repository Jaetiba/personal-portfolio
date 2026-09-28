// TODO: switch to the custom-domain address once it's set up.
export const emailAddress = "nadetiba@gmail.com";

export const links = {
  bookCall: "https://calendly.com/nadetiba/30min",
  email: `mailto:${emailAddress}`,
  linkedin: "https://linkedin.com/in/nifemi-adetiba-b17476321",
  github: "https://github.com/Jaetiba",
  resume: "/Nifemi_Adetiba_Resume.pdf",
};

/** For links that open in a new tab: Calendly, LinkedIn, and the resume PDF (viewed in-browser, not downloaded). */
export const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

export const navItems = [
  { label: "Work", href: "/#selected-works" },
  { label: "Services & Process", href: "/#services-process" },
  { label: "About", href: "/#about" },
];

export type Project = {
  slug: string;
  name: string;
  tag: string;
  teaser: string;
  href: string;
  /** Placeholder background until real screenshots are added. */
  tone: string;
  /** Text colour for the placeholder label; must contrast with `tone`. */
  toneText: string;
  /** Tailwind aspect-ratio class; varies to create the staggered grid. */
  aspect: string;
  image?: string;
};

export const projects: Project[] = [
  {
    slug: "zenvyra",
    name: "Zenvyra",
    tag: "Proptech · Trust & Verification",
    teaser: "How do you get strangers to trust an agent they've never met?",
    href: "/work/zenvyra",
    tone: "bg-[#ece8df]",
    toneText: "text-ink",
    aspect: "aspect-[7/5]",
  },
  {
    slug: "carbon-teardown",
    name: "Carbon Teardown",
    tag: "Fintech · UX Teardown",
    teaser: "A 4.4-star rating was hiding a 2.5-star problem.",
    href: "/work/carbon-teardown",
    tone: "bg-[#4b2bd6]",
    toneText: "text-white",
    aspect: "aspect-[9/5]",
  },
  {
    slug: "hsl-hub",
    name: "HSL Hub",
    tag: "Startup Community · Dashboard",
    teaser: "Rebuilding a community's home base from the ground up.",
    href: "#",
    tone: "bg-[#2a2a2a]",
    toneText: "text-white",
    aspect: "aspect-[9/5]",
  },
  {
    slug: "retour",
    name: "Retour",
    tag: "Fintech · Founder-led",
    teaser: "What if a flight refund didn't take months to land?",
    href: "#",
    tone: "bg-[#1f5f46]",
    toneText: "text-white",
    aspect: "aspect-[7/5]",
  },
];
