"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Data = Record<string, string | number>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Data) => void };
  }
}

// The Umami script loads after the page is interactive, so events fired before
// that wait here and are sent as soon as it is ready (or dropped after ~10s).
const queue: [string, Data | undefined][] = [];
let flushTimer: number | undefined;

function track(event: string, data?: Data) {
  if (window.umami) {
    window.umami.track(event, data);
    return;
  }
  queue.push([event, data]);
  if (flushTimer !== undefined) return;
  let attempts = 0;
  flushTimer = window.setInterval(() => {
    attempts += 1;
    if (window.umami) {
      for (const [e, d] of queue.splice(0)) window.umami.track(e, d);
    } else if (attempts < 20) {
      return;
    }
    queue.length = 0;
    window.clearInterval(flushTimer);
    flushTimer = undefined;
  }, 500);
}

/** Turns a clicked link into a named conversion event, or null if it isn't one we track. */
function classify(href: string): { event: string; data?: Data } | null {
  if (href.startsWith("mailto:")) return { event: "email_click" };
  if (href.includes("Nifemi_Adetiba_CV.pdf")) return { event: "resume_click" };
  if (href.includes("calendly.com")) return { event: "book_call_click" };
  if (href.includes("linkedin.com")) return { event: "linkedin_click" };
  if (href.includes("github.com")) return { event: "github_click" };
  if (href === "/services") return { event: "services_click" };
  if (href === "/#selected-works" || href === "#selected-works") return { event: "case_studies_click" };
  const project = href.match(/^\/work\/([^/?#]+)/);
  if (project) return { event: "project_click", data: { project: project[1] } };
  return null;
}

/** Where on the page the click happened: header, footer, or the id of the section it sits in. */
function locationOf(el: Element) {
  const marked = el.closest<HTMLElement>("[data-track-location]")?.dataset.trackLocation;
  return marked ?? el.closest("section[id]")?.id ?? "page";
}

const DEPTHS = [25, 50, 75, 100];

/**
 * Sends conversion and drop-off events to Umami:
 *  - resume_click, book_call_click, email_click, linkedin_click, github_click,
 *    services_click, case_studies_click, project_click (with where it happened and which audience card)
 *  - section_view: the first time each section scrolls into view on a page
 *  - scroll_depth: 25, 50, 75 and 100 percent of each page
 * Renders nothing. Mounted only when a Umami website id is configured.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a");
      const href = link?.getAttribute("href");
      if (!link || !href) return;
      const hit = classify(href);
      if (!hit) return;
      track(hit.event, {
        ...hit.data,
        location: locationOf(link),
        audience: link.closest<HTMLElement>("[data-audience]")?.dataset.audience ?? "none",
        page: window.location.pathname,
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (!entry.isIntersecting || seen.has(id)) continue;
          seen.add(id);
          track("section_view", { section: id, page: pathname });
        }
      },
      // Counts a section once it reaches the upper 60% of the screen.
      { rootMargin: "0px 0px -40% 0px" },
    );
    document.querySelectorAll("main section[id]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const fired = new Set<number>();
    const check = () => {
      const doc = document.documentElement;
      const percent = ((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100;
      for (const depth of DEPTHS) {
        if (percent >= (depth === 100 ? 99 : depth) && !fired.has(depth)) {
          fired.add(depth);
          track("scroll_depth", { depth, page: pathname });
        }
      }
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [pathname]);

  return null;
}
