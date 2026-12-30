"use client";

import type { MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { HOME_WORK, useTransition } from "../page-transition";

/**
 * "Back", at the top left of every case study. The label is static text, identical on the server and the client: only
 * the click decides where it goes. If this tab came from another page on this site it goes back there (the browser's
 * own back, with the scroll position restored and the back swipe); otherwise, for a direct load, a new tab or an
 * external link, it goes to the work section of the home page. It stays a real link to that fallback.
 */
export function BackLink() {
  const { goBack } = useTransition();
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-9">
      <div data-reveal-block="kicker" className="mt-4 flex h-11 items-center text-[0.9375rem]">
        <a
          href={HOME_WORK}
          aria-label="Go back"
          data-vt-own
          className="group inline-flex h-11 items-center gap-[5px] text-muted transition-colors hover:text-ink"
          onClick={(e: MouseEvent<HTMLAnchorElement>) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            goBack();
          }}
        >
          {/* The icon has 3px of empty space on each side: pulled in, so the arrow itself lines up with the menu below
              and sits 8px from the word. */}
          <ArrowLeft aria-hidden className="-ml-[3px] size-[18px] transition-transform duration-200 ease-out group-hover:-translate-x-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" strokeWidth={1.5} />
          Back
        </a>
      </div>
    </div>
  );
}
