import Link from "next/link";
import { links, newTab } from "@/content/site";
import { ReadingProgress } from "./case-study/reading-progress";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { EmailLink } from "./email-link";
import { buttonClass, Container } from "./ui";

const textLink = "link-draw inline-flex items-center whitespace-nowrap text-sm text-muted pointer-coarse:min-h-11 transition-colors hover:text-ink";

/** `progress` adds the reading-progress line on the header's bottom edge (case study pages). */
export function SiteHeader({ progress = false }: { progress?: boolean }) {
  return (
    <header data-track-location="header" data-cursor="on-light" className="sticky top-0 z-40 border-b border-line bg-stone/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/#top" className="inline-flex items-center whitespace-nowrap font-serif text-lg pointer-coarse:min-h-11 tracking-tight text-ink">
          Nifemi Adetiba
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="relative isolate flex items-center gap-8 text-sm">
            <NavLinks variant="desktop" />
          </ul>
        </nav>

        <div className="flex items-center gap-5">
          <div className="hidden items-center gap-5 sm:flex">
            <a href={links.resume} {...newTab} className={textLink}>
              View resume
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <EmailLink align="end" className={buttonClass("lime")}>
              Contact
            </EmailLink>
          </div>

          <MobileMenu>
            <nav aria-label="Mobile">
              <ul className="flex flex-col text-sm">
                <NavLinks variant="mobile" />
              </ul>
            </nav>
            <a href={links.resume} {...newTab} className="mt-2 flex items-center py-2 text-sm text-ink pointer-coarse:min-h-11">
              View resume
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <div className="mt-4">
              <EmailLink align="end" className={buttonClass("lime", "w-full")}>
                Contact
              </EmailLink>
            </div>
          </MobileMenu>
        </div>
      </Container>
      {progress && <ReadingProgress />}
    </header>
  );
}
