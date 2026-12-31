import Link from "next/link";
import { aboutHref, links, newTab } from "@/content/site";
import { CopyEmail } from "./copy-email";
import { CoverToggle } from "./covers/project-cover";
import { FooterScene } from "./crew/footer-scene";
import { Container, NewTabHint } from "./ui";

type FooterLink = { label: string; href: string; newTab?: boolean };

const footerLinks: FooterLink[] = [
  { label: "Work", href: "/#selected-works" },
  { label: "About", href: aboutHref },
  { label: "Email", href: links.email },
  { label: "LinkedIn", href: links.linkedin, newTab: true },
  { label: "GitHub", href: links.github },
  { label: "Resume", href: links.resume, newTab: true },
];

const footerLink = "link-draw inline-flex items-center text-ink pointer-coarse:min-h-11 pointer-coarse:min-w-11";

/** The links, one line about working together, then the whole crew across the page. */
export function SiteFooter() {
  return (
    <footer data-track-location="footer" data-cursor="on-light" className="relative overflow-hidden border-t border-line clean:border-0 bg-stone text-ink">
      <Container className="flex flex-col gap-8 pt-16 pb-10 md:pt-20 lg:flex-row lg:items-start lg:justify-between">
        <nav aria-label="Footer">
          <ul className="grid grid-cols-[auto_auto] justify-start gap-x-12 gap-y-1.5 text-xl font-semibold tracking-tight pointer-coarse:gap-y-0 md:flex md:flex-wrap md:gap-x-8">
            {footerLinks.map((item) => (
              <li key={item.label}>
                {item.href === links.email ? (
                  <CopyEmail className={footerLink}>{item.label}</CopyEmail>
                ) : item.href.startsWith("/") && !item.newTab ? (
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

        <p className="max-w-60 text-sm leading-relaxed text-muted">
          Let&rsquo;s build something worth showing off.{" "}
          <a href={links.bookCall} {...newTab} className="font-semibold text-ink underline decoration-lime decoration-[3px] underline-offset-4 hover:decoration-coal">
            Book a call
            <NewTabHint target="_blank" />
          </a>
        </p>
      </Container>

      <FooterScene />

      <Container className="relative pt-3 pb-28">
        <p className="text-sm leading-relaxed text-muted">&copy; 2026 Nifemi Adetiba</p>
        <CoverToggle className="top-2 right-5 sm:right-8 lg:right-16 pointer-coarse:top-0.5" />
      </Container>
    </footer>
  );
}
