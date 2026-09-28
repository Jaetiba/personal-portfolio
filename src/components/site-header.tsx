import Link from "next/link";
import { links, newTab } from "@/content/site";
import { AskDohertyTrigger } from "./ask-doherty/ask-doherty";
import { Mustache } from "./icons/mustache";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { ButtonLink, Container } from "./ui";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/#top" className="inline-flex items-center font-serif text-lg pointer-coarse:min-h-11 tracking-tight text-ink">
          Nifemi Adetiba
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm">
            <NavLinks variant="desktop" />
          </ul>
        </nav>

        <div className="flex items-center gap-5">
          <AskDohertyTrigger className="hidden cursor-pointer items-center gap-1.5 text-sm text-muted pointer-coarse:min-h-11 transition-colors hover:text-ink sm:inline-flex">
            <Mustache aria-hidden className="size-[1.125rem] text-burgundy" strokeWidth={1.5} />
            Ask Doherty
          </AskDohertyTrigger>
          <div className="hidden sm:block">
            <ButtonLink href={links.bookCall} {...newTab}>
              Book a call
            </ButtonLink>
          </div>

          <MobileMenu>
            <nav aria-label="Mobile">
              <ul className="flex flex-col text-sm">
                <NavLinks variant="mobile" />
                <li>
                  <AskDohertyTrigger className="inline-flex cursor-pointer items-center gap-1.5 text-ink pointer-coarse:min-h-11">
                    <Mustache aria-hidden className="size-[1.125rem] text-burgundy" strokeWidth={1.5} />
                    Ask Doherty
                  </AskDohertyTrigger>
                </li>
              </ul>
            </nav>
            <ButtonLink href={links.bookCall} {...newTab} className="mt-4 w-full">
              Book a call
            </ButtonLink>
          </MobileMenu>
        </div>
      </Container>
    </header>
  );
}
