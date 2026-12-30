import Link from "next/link";
import { aboutHref, links, newTab } from "@/content/site";
import { CopyEmail } from "./copy-email";
import { CoverToggle } from "./covers/project-cover";
import { MoustacheClub } from "./moustache-club";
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

/** The links down the left, one line about working together, and the moustache club in the space beside them. */
export function SiteFooter() {
  return (
    <footer data-track-location="footer" data-cursor="on-light" className="relative overflow-hidden border-t border-line clean:border-0 bg-stone text-ink">
      <Container className="relative flex flex-col pt-16 pb-28 md:min-h-[44rem] md:pt-20">
        <nav aria-label="Footer" className="relative z-10 self-start">
          <ul className="space-y-1.5 text-xl font-semibold tracking-tight pointer-coarse:space-y-0">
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

        <div className="relative -mx-5 mt-6 h-[21rem] sm:-mx-8 md:absolute md:top-10 md:right-0 md:bottom-28 md:left-[17rem] md:mx-0 md:mt-0 md:h-auto lg:right-8 lg:left-[19rem]">
          <MoustacheClub className="size-full" />
          <CoverToggle className="right-5 bottom-0 md:right-4" />
        </div>

        <div className="relative z-10 mt-10 max-w-xs text-sm leading-relaxed text-muted md:mt-auto md:max-w-60">
          <p>&copy; 2026 Nifemi Adetiba</p>
          <p className="mt-3">
            Let&rsquo;s build something worth showing off.{" "}
            <a href={links.bookCall} {...newTab} className="font-semibold text-ink underline decoration-lime decoration-[3px] underline-offset-4 hover:decoration-coal">
              Book a call
              <NewTabHint target="_blank" />
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
