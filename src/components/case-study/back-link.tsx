"use client";

import type { MouseEvent } from "react";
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
      <div data-reveal-block="kicker" className="mt-4 flex h-10 items-center text-[0.9375rem]">
        <a
          href={HOME_WORK}
          aria-label="Go back"
          data-vt-own
          className="inline-flex items-center text-muted transition-colors hover:text-ink pointer-coarse:min-h-11"
          onClick={(e: MouseEvent<HTMLAnchorElement>) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            goBack();
          }}
        >
          Back
        </a>
      </div>
    </div>
  );
}
