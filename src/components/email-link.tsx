"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { emailAddress } from "@/content/site";
import { NewTabHint } from "./ui";

const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress)}`;

const item =
  "flex min-h-10 w-full cursor-pointer items-center px-4 py-2 text-left text-sm text-ink transition-colors hover:bg-lime pointer-coarse:min-h-11";

/**
 * Email popover: one trigger (styled by the caller) that opens three choices,
 * since `mailto:` alone does nothing for visitors without a default mail app.
 * Escape closes it and returns focus to the trigger; so does moving focus
 * or clicking outside.
 */
export function EmailLink({
  children,
  className = "",
  arrow = false,
  align = "start",
  side = "bottom",
}: {
  children: ReactNode;
  className?: string;
  /** Show a trailing chevron. */
  arrow?: boolean;
  /** Which edge of the trigger the panel lines up with. */
  align?: "start" | "end";
  /** Whether the panel opens below the trigger or above it (the dock). */
  side?: "bottom" | "top";
  /** Kept for existing call sites; the panel is always a light surface. */
  tone?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const panelId = useId();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the address is still shown in the panel.
    }
  }

  return (
    <span
      ref={root}
      className="relative inline-flex"
      onBlur={(event) => {
        if (open && !root.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        data-menu-keep
        data-cursor="on-light"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={`cursor-pointer ${arrow ? "group inline-flex items-center gap-1 text-sm font-medium pointer-coarse:min-h-11" : ""} ${className}`}
      >
        {children}
        {arrow && <ChevronDown aria-hidden className="size-3.5" strokeWidth={1.75} />}
      </button>

      <div
        id={panelId}
        hidden={!open}
        role="group"
        aria-label="Email options"
        className={`absolute z-50 w-60 overflow-hidden border border-line bg-paper py-1 ${side === "top" ? "bottom-full mb-4 rounded-xl" : "top-full mt-2"} shadow-[0_6px_20px_rgb(28_20_23/0.15)] ${align === "end" ? "right-0" : "left-0"}`}
      >
        <p className="px-4 pt-2 pb-1 font-mono text-[0.6875rem] text-muted">{emailAddress}</p>
        <button type="button" onClick={copy} className={item}>
          {copied ? "Copied" : "Copy email"}
        </button>
        <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className={item} onClick={() => setOpen(false)}>
          Open in Gmail
          <NewTabHint target="_blank" />
        </a>
        <a href={`mailto:${emailAddress}`} className={item} onClick={() => setOpen(false)}>
          Open in mail app
        </a>
        <span role="status" className="sr-only">
          {copied ? `Email address copied: ${emailAddress}` : ""}
        </span>
      </div>
    </span>
  );
}
