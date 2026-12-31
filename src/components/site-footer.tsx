import Link from "next/link";
import { freelanceItem, links, navItems, newTab } from "@/content/site";
import { CopyEmail } from "./copy-email";
import { CoverToggle } from "./covers/project-cover";
import { FooterScene } from "./crew/footer-scene";
import { SocialIcons } from "./social-icons";
import { buttonClass, Container, NewTabHint } from "./ui";

type FooterLink = { label: string; href: string; newTab?: boolean };

const footerLinks: FooterLink[] = [
  ...navItems,
  freelanceItem,
  { label: "Resume", href: links.resume, newTab: true },
  { label: "Email", href: links.email },
];

const linkBox = "inline-flex items-center text-ink pointer-coarse:min-h-11 pointer-coarse:min-w-11";
const footerLink = `link-draw ${linkBox}`;

/** Page links on the left; my social links and a way to book a call on the right; then the whole crew across the page. */
export function SiteFooter() {
  return (
    <footer data-track-location="footer" data-cursor="on-light" className="relative overflow-hidden bg-stone text-ink">
      {/* On phones the right side dissolves into this column, so its parts can sit above and below the page links. */}
      <Container className="flex flex-col gap-10 pt-16 pb-16 md:flex-row md:items-start md:justify-between md:gap-12 md:pt-20 md:pb-24">
        {/* The first row of links shares a centre line with the icons, which are 44px tall. */}
        <nav aria-label="Footer" className="order-2 md:order-none md:pt-2 md:pointer-coarse:pt-0">
          <ul className="grid grid-cols-[auto_auto] justify-start gap-x-12 gap-y-1.5 text-xl font-semibold tracking-tight pointer-coarse:gap-y-0 xl:flex xl:gap-x-10">
            {footerLinks.map((item) => (
              <li key={item.label}>
                {item.href === links.email ? (
                  <CopyEmail className={linkBox}>{item.label}</CopyEmail>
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

        <div className="contents md:block md:shrink-0">
          <SocialIcons className="order-3 md:order-none" />
          {/* 22px here is 32px below the icons themselves, which sit 10px inside their links. */}
          <div className="order-1 md:order-none md:mt-5.5">
            <p className="font-serif text-[2rem] leading-[1.15] font-light tracking-[-0.01em] text-coal md:text-[2.5rem]">
              Let&rsquo;s build something
              <br />
              worth showing off.
            </p>
            <a href={links.bookCall} {...newTab} className={buttonClass("lime", "mt-6 px-6! py-3.5! text-base!")}>
              Book a call
              <NewTabHint target="_blank" />
            </a>
          </div>
        </div>
      </Container>

      <FooterScene />

      <Container className="relative pt-3 pb-28">
        <p className="text-sm leading-relaxed text-muted">&copy; 2026 Nifemi Adetiba</p>
        <CoverToggle className="top-2 right-5 sm:right-8 lg:right-16 pointer-coarse:top-0.5" />
      </Container>
    </footer>
  );
}
