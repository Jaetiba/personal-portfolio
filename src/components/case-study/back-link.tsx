"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { HOME_WORK, useTransition } from "../page-transition";

/**
 * "Back", at the top left of every case study. The label is static text, identical on the server and the client: only
 * the click decides where it goes. If this tab came from another page on this site it goes back there (the browser's
 * own back, with the scroll position restored and the back swipe); otherwise, for a direct load, a new tab or an
 * external link, it goes to the work section of the home page. It stays a real link to that fallback.
 *
 * On wide screens it sits above the side menu and is pinned with it. Below that it is a bar at the top of the screen,
 * which slides away on the way down the page and comes back on the way up.
 */
export function BackLink() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bar.current!;
    let last = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      // Small wobbles of a finger don't count, and at the top of the page it is always there.
      if (y > el.offsetHeight && Math.abs(y - last) < 6) return;
      el.toggleAttribute("data-away", y > last && y > el.offsetHeight);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="h-15 lg:h-auto">
      <div
        ref={bar}
        className="bg-stone transition-transform duration-200 ease-out focus-within:transform-none! motion-reduce:transition-none max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:z-30 max-lg:px-5 max-lg:pt-4 max-lg:data-away:-translate-y-full sm:max-lg:px-8"
      >
      <div data-reveal-block="kicker" className="flex h-11 items-center text-[0.9375rem]">
        <BackAnchor />
      </div>
      </div>
    </div>
  );
}

/** The arrow and the word. With `to`, it always ends on that page (an article goes back to Writing). */
export function BackAnchor({ to }: { to?: string }) {
  const { goBack } = useTransition();
  return (
    <a
      href={to ?? HOME_WORK}
      aria-label="Go back"
      data-vt-own
      className="group inline-flex h-11 items-center gap-[5px] text-muted transition-colors hover:text-ink"
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        goBack(to);
      }}
    >
      {/* The icon has 3px of empty space on each side: pulled in, so the arrow itself lines up with the menu below
          and sits 8px from the word. */}
      <ArrowLeft aria-hidden className="-ml-[3px] size-[18px] transition-transform duration-200 ease-out group-hover:-translate-x-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" strokeWidth={1.5} />
      Back
    </a>
  );
}
