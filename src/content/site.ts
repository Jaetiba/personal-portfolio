// TODO: replace placeholder links with real destinations.
export const links = {
  bookCall: "#contact",
  email: "mailto:hello@example.com",
  linkedin: "https://www.linkedin.com/",
  github: "https://github.com/Jaetiba",
  resume: "/resume.pdf",
};

export const navItems = [
  { label: "Work", href: "#work" },
  { label: "Services & Process", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Notes", href: "#notes" },
];

export type Project = {
  slug: string;
  name: string;
  tag: string;
  teaser: string;
  href: string;
  /** Placeholder background until real screenshots are added. */
  tone: string;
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
    href: "#",
    tone: "bg-[#ece8df]",
    aspect: "aspect-[7/5]",
  },
  {
    slug: "carbon-teardown",
    name: "Carbon Teardown",
    tag: "Fintech · UX Teardown",
    teaser: "A 4.4-star rating was hiding a 2.5-star problem.",
    href: "#",
    tone: "bg-[#4b2bd6]",
    aspect: "aspect-[9/5]",
  },
  {
    slug: "hsl-hub",
    name: "HSL Hub",
    tag: "Startup Community · Dashboard",
    teaser: "Rebuilding a community's home base from the ground up.",
    href: "#",
    tone: "bg-[#2a2a2a]",
    aspect: "aspect-[9/5]",
  },
  {
    slug: "retour",
    name: "Retour",
    tag: "Fintech · Founder-led",
    teaser: "What if a flight refund didn't take months to land?",
    href: "#",
    tone: "bg-[#1f5f46]",
    aspect: "aspect-[7/5]",
  },
];
