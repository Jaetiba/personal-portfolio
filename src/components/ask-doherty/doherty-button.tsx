"use client";

import { Mustache } from "../icons/mustache";
import { AskDohertyTrigger } from "./ask-doherty";

/**
 * Floating button, bottom right of every page. Icon only by default; on hover
 * or keyboard focus it widens leftwards into an "Ask Doherty" pill. Touch
 * devices never match `hover:` and tapping doesn't focus-visible, so there it
 * stays icon only and a tap opens the chat directly.
 */
export function DohertyButton({ open }: { open: boolean }) {
  return (
    <AskDohertyTrigger
      aria-label="Ask Doherty, AI assistant"
      // Hidden while the panel is open (it would sit under it); visible again before focus returns to it.
      className={`group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex h-11 min-w-11 cursor-pointer items-center rounded-full bg-burgundy text-cream ring-[1.5px] ring-cream shadow-[0_2px_12px_rgb(0_0_0/0.35)] transition-colors hover:bg-burgundy-deep focus-visible:bg-burgundy-deep sm:right-6 sm:bottom-6 ${
        open ? "invisible" : ""
      }`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center">
        <Mustache aria-hidden className="size-6" strokeWidth={1.5} />
      </span>
      <span
        aria-hidden
        className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium transition-[max-width,padding] duration-200 ease-out group-hover:max-w-32 group-hover:pr-4 group-focus-visible:max-w-32 group-focus-visible:pr-4 motion-reduce:transition-none"
      >
        Ask Doherty
      </span>
    </AskDohertyTrigger>
  );
}
