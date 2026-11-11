"use client";

import type { MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { HOME_WORK, useTransition } from "../page-transition";

/**
 * "Back" in the kicker row. The label is static text, identical on the server and the client: only the click
 * decides where it goes. If this tab came from another page on this site it goes back there (the browser's own
 * back, with the scroll position restored and the back swipe); otherwise, for a direct load, a new tab or an
 * external link, it goes to the work section of the home page. It stays a real link to that fallback.
 */
export function BackLink() {
  const { goBack } = useTransition();
  return (
    <a
      href={HOME_WORK}
      aria-label="Go back"
      data-vt-own
      className="group inline-flex items-center gap-2 justify-self-start"
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        goBack();
      }}
    >
      <ArrowLeft
        aria-hidden
        className="size-3.5 transition-transform duration-(--motion-kicker) ease-out group-hover:-translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        strokeWidth={1.5}
      />
      Back
    </a>
  );
}
