import Link from "next/link";
import { links, newTab } from "@/content/site";
import { DohertyButton } from "./ask-doherty/doherty-button";
import { ReadingProgress } from "./case-study/reading-progress";
import { EmailLink } from "./email-link";
import { LogoMark } from "./logo-mark";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

const dockLink = "items-center whitespace-nowrap text-sm text-muted transition-colors hover:text-ink pointer-coarse:min-h-11";

/**
 * The dock: the site's only navigation, floating at the bottom of every page. The mark, the sections, Doherty and
 * Contact; on phones the sections move into a menu that opens upwards. It comes first in the markup, so it is also
 * first for the keyboard. `progress` adds a reading-progress line along its bottom edge (case study pages).
 */
export function SiteHeader({ progress = false }: { progress?: boolean }) {
  return (
    <header
      data-track-location="header"
      className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 md:bottom-6 md:px-6"
    >
      <div
        data-cursor="on-light"
        className="pointer-events-auto relative flex h-14 items-center rounded-2xl bg-paper pr-2 pl-1 shadow-[0_12px_36px_rgb(20_20_19/0.18)]"
      >
        <Link href="/#top" aria-label="Nifemi Adetiba, home" className="flex h-11 items-center rounded-xl px-4 text-coal max-[389px]:px-1.5">
          <LogoMark className="h-auto w-9" />
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="relative isolate flex items-center gap-4 pr-4 pl-2 lg:gap-7 lg:pr-7 lg:pl-3 text-sm">
            <NavLinks variant="desktop" />
          </ul>
        </nav>
        <a href={links.resume} {...newTab} className={`${dockLink} mr-4 hidden lg:mr-7 md:inline-flex`}>
          Resume
          <span className="sr-only"> (opens in a new tab)</span>
        </a>

        <DohertyButton />

        <MobileMenu>
          <nav aria-label="Mobile">
            <ul className="flex flex-col text-base">
              <NavLinks variant="mobile" />
            </ul>
          </nav>
          <a href={links.resume} {...newTab} className="flex items-center py-2 text-base text-ink pointer-coarse:min-h-11">
            Resume
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </MobileMenu>

        <EmailLink
          align="end"
          side="top"
          className="ml-1 inline-flex h-10 items-center rounded-[10px] bg-lime px-4 text-sm font-medium text-coal max-[389px]:px-2.5 transition-colors hover:bg-coal hover:text-lime md:ml-0 pointer-coarse:h-11"
        >
          Contact
        </EmailLink>

        {progress && <ReadingProgress />}
      </div>
    </header>
  );
}
