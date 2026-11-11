"use client";

import { useEffect, useRef, useState, type ComponentProps, type MouseEvent } from "react";
import { Check } from "lucide-react";
import { emailAddress, links } from "@/content/site";

/** Fired on window after a successful copy, so the cursor can say "Copied" too. */
export const EMAIL_COPIED_EVENT = "email-copied";
const COPIED_MS = 1600;

/** Clipboard API first, then a hidden textarea and execCommand for browsers that block it. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/**
 * The email address as a real mailto link whose plain click copies it. The label
 * morphs to a check and "Copied" for 1.6s (a 160ms fade with a 4px rise), then back.
 * If copying fails, the click falls through to the mailto link. Right-click, middle-click
 * and modified clicks keep the browser's normal link behaviour. Reduced motion swaps the
 * labels instantly.
 */
export function CopyEmail({
  children,
  className = "",
  textLink = false,
  onClick,
  ...props
}: Omit<ComponentProps<"a">, "href"> & {
  /** Styles it as a small inline text link (the "Email me" style) instead of taking its look from `className`. */
  textLink?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = async (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (await copyText(emailAddress)) {
      setCopied(true);
      window.dispatchEvent(new Event(EMAIL_COPIED_EVENT));
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } else {
      window.location.href = links.email;
    }
  };

  // Buttons centre their label; every other use (footer links, text links) puts the text flush left,
  // exactly like its sibling links, with nothing reserved to its left.
  const centered = className.includes("justify-center");
  const swap =
    "col-start-1 row-start-1 inline-flex items-center whitespace-nowrap transition-[opacity,translate] duration-[160ms] ease-out motion-reduce:translate-y-0 motion-reduce:transition-none";
  return (
    <a
      href={links.email}
      data-cursor-copy
      onClick={handleClick}
      className={`${textLink ? "group link-draw inline-flex items-center gap-1 text-sm font-medium pointer-coarse:min-h-11" : ""} ${className}`}
      {...props}
    >
      {/* Both labels share one grid cell, so the link keeps its width. */}
      <span className="relative inline-grid">
        <span className={`${swap} ${centered ? "justify-self-center" : "justify-self-start"} ${copied ? "-translate-y-1 opacity-0" : ""}`} aria-hidden={copied}>
          {children}
        </span>
        {/* "Copied" with the check AFTER the word, positioned absolutely so it can never push the text.
            Left-aligned links take it out of flow, so the underline stays the width of the original label. */}
        <span
          aria-hidden
          className={`${swap} ${centered ? "relative justify-self-center" : "absolute top-0 left-0"} ${copied ? "" : "translate-y-1 opacity-0"}`}
        >
          Copied
          <Check
            aria-hidden
            className="absolute top-1/2 size-3.5 -translate-y-1/2"
            style={{ left: "calc(100% + 6px)" }}
            strokeWidth={2}
          />
        </span>
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email copied" : ""}
      </span>
    </a>
  );
}
