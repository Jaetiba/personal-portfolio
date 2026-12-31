"use client";

import { BackLink } from "./back-link";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";

export type CaseStudySection = { id: string; label: string };

// The section being read is the last one that starts above this line, a third of the way down the screen. Regions
// that have no link of their own (the introduction, the next case study, the footer) stand in for one with
// data-spy-for="<section id>", so every scroll position maps to a link.
const SPY_LINE = 0.33;

/**
 * After a link click we hold the clicked item: first while the smooth scroll
 * runs (so the highlight doesn't flicker through every section it passes),
 * then until the visitor scrolls again (a short section may not reach the
 * spy line even when scrolled to the top).
 */
type Hold = { id: string; phase: "scrolling" | "holding" } | null;

/** Back and the section links, pinned together beside the article. On phones only Back is shown. */
export function CaseStudySidebar({ sections }: { sections: CaseStudySection[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const hold = useRef<Hold>(null);
  const onLine = useRef<string | null>(null); // the section being read
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const barPlaced = useRef(false);

  // A lime bar slides to the active item (translateY, 240ms ease-out). It is placed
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
    // In page order: the film sits inside the header, and wins because it starts later.
    const ids = new Set(sections.map((s) => s.id));
    const regions = [...document.querySelectorAll<HTMLElement>("[id], [data-spy-for]")]
      .map((el) => ({ el, id: el.dataset.spyFor ?? el.id }))
      .filter((r) => ids.has(r.id));
    let frame = 0;
    const look = () => {
      frame = 0;
      const line = window.innerHeight * SPY_LINE;
      const id = regions.findLast((r) => r.el.getBoundingClientRect().top <= line)?.id ?? sections[0].id;
      onLine.current = id;
      if (!hold.current) setActive(id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(look);
    };
    schedule();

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
      schedule();
    };

    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchstart", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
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
    // The section's scroll-margin-top provides the offset from the top of the screen.
    target.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    // Keyboard and screen-reader users continue from the section they chose.
    target.focus({ preventScroll: true });
    // Fallback for browsers without `scrollend`.
    window.setTimeout(() => {
      if (hold.current?.id === id && hold.current.phase === "scrolling") hold.current.phase = "holding";
    }, 1200);
  }

  return (
    <aside className="lg:sticky lg:top-4 lg:mt-4 lg:self-start">
      <BackLink />
      {/* Short screens: tighter, so every link still fits. */}
      <nav
        aria-label="Case study sections"
        className="mt-7 hidden text-[0.9375rem] lg:block [@media(max-height:699px)]:mt-3 [@media(max-height:480px)]:mt-0"
      >
      <ul ref={list} className="relative flex flex-col gap-5 pointer-coarse:gap-0 [@media(max-height:699px)]:gap-3 [@media(max-height:480px)]:gap-1.5">
        <span
          ref={bar}
          aria-hidden
          className="pointer-events-none absolute top-0 -left-4 h-5 w-2 bg-lime opacity-0 transition-transform duration-240 ease-out motion-reduce:transition-none"
        />
        {sections.map(({ id, label }) => (
          <li key={id} data-section={id}>
            <a
              href={`#${id}`}
              onClick={(e) => handleClick(e, id)}
              aria-current={active === id ? "location" : undefined}
              className="inline-block font-normal text-muted pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center transition-colors hover:text-ink aria-[current=location]:font-semibold aria-[current=location]:text-coal"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
      </nav>
    </aside>
  );
}
