import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { links, newTab } from "@/content/site";
import { EmailLink } from "./email-link";
import { Container, Eyebrow, NewTabHint } from "./ui";
import { RevealSection } from "./reveal-section";

type FooterLink = { label: string; href: string; newTab?: boolean };

const explore: FooterLink[] = [
  { label: "Selected Work", href: "/#selected-works" },
  { label: "About", href: "/#about" },
  { label: "Services & Process", href: "/#services-process" },
];

const connect: FooterLink[] = [
  { label: "Email", href: links.email },
  { label: "LinkedIn", href: links.linkedin, newTab: true },
  { label: "GitHub", href: links.github },
  { label: "Resume (PDF)", href: links.resume, newTab: true },
];

const footerLink = "inline-flex items-center text-cream/85 pointer-coarse:min-h-11 pointer-coarse:min-w-11 transition-colors hover:text-cream";

function LinkColumn({ title, items }: { title: string; items: FooterLink[] }) {
  return (
    <nav aria-labelledby={`footer-${title}`}>
      <Eyebrow id={`footer-${title}`} className="text-cream/50">
        {title}
      </Eyebrow>
      <ul className="mt-4 space-y-2.5 text-sm pointer-coarse:mt-2 pointer-coarse:space-y-0">
        {items.map((item) => (
          <li key={item.label}>
            {item.href === links.email ? (
              <EmailLink tone="dark" className={footerLink}>
                {item.label}
              </EmailLink>
            ) : item.href.startsWith("/#") ? (
              <Link href={item.href} className={footerLink}>
                {item.label}
              </Link>
            ) : (
              <a href={item.href} {...(item.newTab && newTab)} className={footerLink}>
                {item.label}
                <NewTabHint target={item.newTab ? "_blank" : undefined} />
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-night text-cream">
      <Container className="pt-20 md:pt-24">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <p className="font-serif text-lg">Nifemi Adetiba</p>
            <p className="mt-3 max-w-60 text-sm text-cream/70">
              Product designer building for founders and teams.
            </p>
          </div>
          <LinkColumn title="Explore" items={explore} />
          <LinkColumn title="Connect" items={connect} />
        </div>

        {/* Revealed on its own: it sits well below the footer's top edge. */}
        <RevealSection as="div" className="mt-16 border-t border-cream/15 pt-12 md:mt-24 md:pt-16">
          <p data-reveal className="font-serif text-[2.75rem] font-light leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-[5.5rem]">
            Let&rsquo;s build something <em>worth showing off</em>
          </p>
        </RevealSection>

        {/* Extra bottom room keeps "Back to top" clear of the floating Ask Doherty button. */}
        <div className="mt-10 flex items-center justify-between pt-8 pb-24 font-mono text-[11px] uppercase tracking-[0.14em] text-cream/50">
          <p>&copy; 2026 Nifemi Adetiba.</p>
          <a href="#top" className="inline-flex items-center gap-1.5 transition-colors hover:text-cream pointer-coarse:min-h-11">
            Back to top
            <ArrowUp aria-hidden className="size-3" strokeWidth={1.5} />
          </a>
        </div>
      </Container>
    </footer>
  );
}
