"use client";

import { useRef, useState } from "react";
import { Mustache } from "../icons/mustache";
import { AskDohertyTrigger } from "./ask-doherty";
import { useDohertyMotion } from "./doherty-button-motion";

/**
 * Floating button, bottom right of every page. Icon only by default; on hover
 * or keyboard focus it widens leftwards into an "Ask Doherty" pill. Touch
 * devices never match `hover:` and tapping doesn't focus-visible, so there it
 * stays icon only and a tap opens the chat directly.
 *
 * The button element is a transparent 44px hit area; the visible pill is its
 * child, so the scroll shrink and the idle tilt (see doherty-button-motion.ts)
 * never move it or shrink the click target. On case study pages a one-time
 * tooltip appears beside it.
 */
export function DohertyButton({ open }: { open: boolean }) {
  const shell = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const tip = useDohertyMotion(open, shell, button);
  // The tooltip takes the pill colours of the surface the button is over.
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  return (
    // Hidden while the panel is open (it would sit under it); visible again before focus returns to it.
    <div
      className={`fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-3 sm:right-6 sm:bottom-6 ${
        open ? "invisible" : ""
      }`}
    >
      {tip !== "off" && (
        <span
          aria-hidden
          ref={(el) => {
            // Fade in (with a 4px rise unless motion is reduced); the colours come from the surface under the button.
            if (!el || mounted) return;
            setMounted(true);
            const under = button.current && document.elementFromPoint(
              button.current.getBoundingClientRect().left - 8,
              button.current.getBoundingClientRect().top + 22,
            );
            setDark(under?.closest("[data-cursor]")?.getAttribute("data-cursor") === "on-dark");
          }}
          data-cursor={dark ? "on-light" : "on-dark"}
          className={`${tip === "fading" ? "doherty-tip-out" : "doherty-tip"} pointer-events-none inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap shadow-[0_2px_10px_rgb(28_20_23/0.2)] ${
            dark ? "bg-stone text-coal" : "bg-coal text-stone"
          }`}
        >
          <Mustache aria-hidden className="size-4" strokeWidth={1.5} />
          Ask about this project
        </span>
      )}
      <AskDohertyTrigger
        ref={button}
        aria-label="Ask Doherty, AI assistant"
        data-cursor="on-dark"
        className="group relative flex h-11 min-w-11 cursor-pointer items-center"
      >
        <span
          ref={shell}
          className="flex h-11 min-w-11 origin-bottom-right items-center rounded-full bg-coal text-stone ring-[1.5px] ring-stone shadow-[0_2px_12px_rgb(0_0_0/0.35)] transition-colors group-hover:bg-lime group-hover:text-coal group-focus-visible:bg-lime group-focus-visible:text-coal"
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
        </span>
      </AskDohertyTrigger>
    </div>
  );
}
