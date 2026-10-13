import Link from "next/link";
import { links, newTab } from "@/content/site";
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
          <div className="hidden sm:block">
            <ButtonLink href={links.resume} {...newTab}>
              View resume
            </ButtonLink>
          </div>

          <MobileMenu>
            <nav aria-label="Mobile">
              <ul className="flex flex-col text-sm">
                <NavLinks variant="mobile" />
              </ul>
            </nav>
            <ButtonLink href={links.resume} {...newTab} className="mt-4 w-full">
              View resume
            </ButtonLink>
          </MobileMenu>
        </div>
      </Container>
    </header>
  );
}
