"use client";

import type { ComponentProps, MouseEvent } from "react";
import { links } from "@/content/site";
import { useCopyEmail } from "@/lib/copy-email";

/**
 * The email address as a real mailto link whose plain click copies it. The label changes to "Copied" for 2 seconds
 * (a 160ms fade with a 4px rise), then back. "Copied" never takes up room, so nothing beside the link moves, and each
 * word carries its own lime marker, so the marker is always as wide as the word. If copying fails, the visitor's email app opens. Right-click,
 * middle-click and modified clicks keep the browser's normal link behaviour. Reduced motion swaps the words instantly.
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
  const { copied, copy, announcement } = useCopyEmail();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    void copy();
  };

  // Buttons centre their label; everywhere else the word is flush left, like its sibling links.
  const centered = className.includes("justify-center");
  const word = "whitespace-nowrap transition-[opacity,translate] duration-[160ms] ease-out motion-reduce:translate-y-0 motion-reduce:transition-none";
  const marker = centered ? "" : "link-draw inline-block";
  return (
    <a
      href={links.email}
      onClick={handleClick}
      className={`${textLink ? "group inline-flex items-center gap-1 text-sm font-medium pointer-coarse:min-h-11" : ""} ${className}`}
      {...props}
    >
      <span className="relative inline-block">
        <span aria-hidden={copied} className={`${word} inline-block ${copied ? "pointer-events-none -translate-y-1 opacity-0" : ""}`}>
          <span className={marker}>{children}</span>
        </span>
        <span aria-hidden className={`${word} absolute top-0 ${centered ? "inset-x-0 text-center" : "left-0"} ${copied ? "" : "pointer-events-none translate-y-1 opacity-0"}`}>
          <span className={marker}>Copied</span>
        </span>
      </span>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </a>
  );
}
