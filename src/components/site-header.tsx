import { Menu, X } from "lucide-react";
import { links, navItems } from "@/content/site";
import { AskDohertyTrigger } from "./ask-doherty/ask-doherty";
import { Mustache } from "./icons/mustache";
import { ButtonLink, Container } from "./ui";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <a href="#top" className="font-serif text-lg tracking-tight text-ink">
          Nifemi Adetiba
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm">
            {navItems.map((item, i) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={i === 0 ? "page" : undefined}
                  className="text-muted transition-colors hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-burgundy"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-5">
          <AskDohertyTrigger className="hidden cursor-pointer items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink sm:inline-flex">
            <Mustache aria-hidden className="size-[1.125rem] text-burgundy" strokeWidth={1.5} />
            Ask Doherty
          </AskDohertyTrigger>
          <div className="hidden sm:block">
            <ButtonLink href={links.bookCall}>Book a call</ButtonLink>
          </div>

          {/* Mobile menu — uses <details> so it works without client JS. */}
          <details className="group relative md:hidden">
            <summary className="flex size-9 cursor-pointer list-none items-center justify-center text-ink [&::-webkit-details-marker]:hidden">
              <Menu aria-hidden className="size-5 group-open:hidden" strokeWidth={1.5} />
              <X aria-hidden className="hidden size-5 group-open:block" strokeWidth={1.5} />
              <span className="sr-only">Menu</span>
            </summary>
            <div className="absolute right-0 top-12 w-60 border border-line bg-paper p-5">
              <ul className="flex flex-col gap-4 text-sm">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="text-ink">
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <AskDohertyTrigger className="inline-flex cursor-pointer items-center gap-1.5 text-ink">
                    <Mustache aria-hidden className="size-[1.125rem] text-burgundy" strokeWidth={1.5} />
                    Ask Doherty
                  </AskDohertyTrigger>
                </li>
              </ul>
              <ButtonLink href={links.bookCall} className="mt-5 w-full">
                Book a call
              </ButtonLink>
            </div>
          </details>
        </div>
      </Container>
    </header>
  );
}
