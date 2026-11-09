"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export type CaseStudySection = { id: string; label: string };

// Sections are contiguous blocks; the one crossing this line (a 1px band at
// ~1/3 of the viewport) is active. Because blocks touch, at most one
// intersects at a time, and observers report the new state even after a jump.
// Regions outside the listed sections (e.g. the hero) can stand in for one by
// carrying data-spy-for="<section id>", so every scroll position maps to a link.
const SPY_LINE = "-33% 0px -66.9% 0px";

/**
 * After a link click we hold the clicked item: first while the smooth scroll
 * runs (so the highlight doesn't flicker through every section it passes),
 * then until the visitor scrolls again (a short section may not reach the
 * spy line even when scrolled to the top).
 */
type Hold = { id: string; phase: "scrolling" | "holding" } | null;

export function CaseStudySidebar({ sections, backHref }: { sections: CaseStudySection[]; backHref: string }) {
  const [active, setActive] = useState(sections[0]?.id);
  const hold = useRef<Hold>(null);
  const onLine = useRef<string | null>(null); // section currently crossing the spy line
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const barPlaced = useRef(false);

  // A thin burgundy bar slides to the active item (translateY, 240ms ease-out). It is placed
  // without a transition the first time, so it never slides in from the top on load.
  useLayoutEffect(() => {
    const el = bar.current;
    const item = list.current?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (!el || !item) return;
    const y = item.offsetTop + item.offsetHeight / 2 - el.offsetHeight / 2;
    el.style.transition = barPlaced.current ? "" : "none";
    el.style.transform = `translateY(${y}px)`;
    el.style.opacity = "1";
    barPlaced.current = true;
  }, [active]);

  useEffect(() => {
    // One observer per section (watching the section plus any stand-in regions).
    const observers = sections.map(({ id }) => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          onLine.current = id;
          if (!hold.current) setActive(id);
        },
        { rootMargin: SPY_LINE, threshold: 0 },
      );
      const targets = [document.getElementById(id), ...document.querySelectorAll(`[data-spy-for="${id}"]`)];
      targets.forEach((el) => el && observer.observe(el));
      return observer;
    });

    const release = () => {
      if (!hold.current) return;
      hold.current = null;
      if (onLine.current) setActive(onLine.current);
    };
    const onScrollEnd = () => {
      if (hold.current?.phase === "scrolling") hold.current.phase = "holding";
    };
    const onScroll = () => {
      // Scrolling after the programmatic scroll finished is the visitor's own.
      if (hold.current?.phase === "holding") release();
    };

    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      observers.forEach((o) => o.disconnect());
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", release);
    };
  }, [sections]);

  function handleClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    hold.current = { id, phase: "scrolling" };
    setActive(id);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The section's scroll-margin-top provides the offset below the sticky header.
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    // Keyboard and screen-reader users continue from the section they chose.
    target.focus({ preventScroll: true });
    // Fallback for browsers without `scrollend`.
    window.setTimeout(() => {
      if (hold.current?.id === id && hold.current.phase === "scrolling") hold.current.phase = "holding";
    }, 1200);
  }

  return (
    <nav aria-label="Case study sections" className="text-[0.9375rem]">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2.5 pointer-coarse:min-h-11 font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
        Back<span className="sr-only"> to selected work</span>
      </Link>
      <ul ref={list} className="relative mt-12 flex flex-col gap-5 pointer-coarse:mt-8 pointer-coarse:gap-0">
        <span
          ref={bar}
          aria-hidden
          className="pointer-events-none absolute top-0 -left-3.5 h-5 w-0.5 bg-burgundy opacity-0 transition-transform duration-240 ease-out motion-reduce:transition-none"
        />
        {sections.map(({ id, label }) => (
          <li key={id} data-section={id}>
            <a
              href={`#${id}`}
              onClick={(e) => handleClick(e, id)}
              aria-current={active === id ? "location" : undefined}
              className="inline-block font-normal text-muted pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center transition-colors hover:text-ink aria-[current=location]:font-semibold aria-[current=location]:text-burgundy"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
