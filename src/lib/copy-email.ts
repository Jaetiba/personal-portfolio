import { useCallback, useEffect, useRef, useState } from "react";
import { emailAddress, links } from "@/content/site";

const COPIED_MS = 2000;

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
 * Copies the email address. `copied` is true for 2 seconds after the last copy. If the browser won't copy, the
 * visitor's email app opens instead. `announcement` is for a status region: it changes with every copy, so a second
 * one is read out too.
 */
export function useCopyEmail() {
  const [copies, setCopies] = useState(0);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    if (!(await copyText(emailAddress))) {
      window.location.href = links.email;
      return;
    }
    setCopied(true);
    setCopies((n) => n + 1);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  }, []);

  // An invisible space on every other copy makes the text different, which is what gets it read again.
  return { copied, copy, announcement: copied ? `Email address copied${copies % 2 ? "" : "\u00a0"}` : "" };
}
