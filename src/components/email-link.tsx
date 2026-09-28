"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { emailAddress } from "@/content/site";

/**
 * A mailto link that also copies the address on click. `mailto:` silently does
 * nothing when the visitor has no default mail app (common with webmail), so
 * the copy + confirmation guarantees they still get the address.
 */
export function EmailLink({
  children,
  className = "",
  arrow = false,
  tone = "light",
}: {
  children: ReactNode;
  className?: string;
  /** Match ArrowLink's trailing ↗ icon. */
  arrow?: boolean;
  /** Background the confirmation sits on. */
  tone?: "light" | "dark";
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function handleClick() {
    // No preventDefault: visitors with a mail app still get the compose window.
    navigator.clipboard
      ?.writeText(emailAddress)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => {});
  }

  return (
    <span className="relative inline-flex">
      <a
        href={`mailto:${emailAddress}`}
        onClick={handleClick}
        title={emailAddress}
        className={arrow ? `group inline-flex items-center gap-1 text-sm font-medium pointer-coarse:min-h-11 ${className}` : className}
      >
        {children}
        {arrow && (
          <ArrowUpRight
            aria-hidden
            className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
            strokeWidth={1.75}
          />
        )}
      </a>
      <span
        role="status"
        className={`pointer-events-none absolute bottom-full left-0 mb-2 rounded-md px-2.5 py-1.5 text-xs whitespace-nowrap transition-opacity duration-150 ${
          tone === "light" ? "bg-ink text-cream" : "bg-cream text-ink"
        } ${copied ? "opacity-100" : "opacity-0"}`}
      >
        {copied ? `Email copied: ${emailAddress}` : ""}
      </span>
    </span>
  );
}
