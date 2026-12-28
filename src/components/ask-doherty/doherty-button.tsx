"use client";

import { useRef } from "react";
import { MessageCircle } from "lucide-react";
import { AskDohertyTrigger, useAskDoherty } from "./ask-doherty";
import { useDohertyNudge } from "./doherty-nudge";

/** Doherty's place in the dock. On case study pages a one-time tooltip appears above it (see doherty-nudge.ts). */
export function DohertyButton() {
  const { open } = useAskDoherty();
  const button = useRef<HTMLButtonElement>(null);
  const tip = useDohertyNudge(open, button);

  return (
    <span className="relative inline-flex">
      {tip !== "off" && (
        <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 mb-5 -translate-x-1/2">
          <span className={`${tip === "fading" ? "doherty-tip-out" : "doherty-tip"} inline-flex h-8 items-center rounded-lg bg-coal px-3 text-xs font-medium whitespace-nowrap text-stone`}>
            Ask about this project
          </span>
        </span>
      )}
      <AskDohertyTrigger
        ref={button}
        aria-label="Ask Doherty, AI assistant"
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border-coal/10 px-3 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:bg-coal/6 md:mr-2 md:px-4 pointer-coarse:h-11"
      >
        <MessageCircle aria-hidden className="size-4" strokeWidth={1.75} />
        Ask Doherty
      </AskDohertyTrigger>
    </span>
  );
}
