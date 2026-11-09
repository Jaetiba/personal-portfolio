"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const STAGGER = 0.06;

/**
 * "Working with me": a mono label on the left and one or two plain sentences on the right,
 * between hairlines like the Impact section (no boxes or fills; stacked below 768px). Each
 * row fades up 6px as the list scrolls into view, 60ms apart, with transform and opacity
 * only. Reduced motion shows the rows at once.
 */
export function WorkingWithMe({ rows }: { rows: { label: string; text: string }[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(el.children);
    gsap.set(items, { opacity: 0, y: 6 });
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        gsap.to(items, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: STAGGER });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      gsap.killTweensOf(items);
      gsap.set(items, { clearProps: "opacity,transform" });
    };
  }, []);

  return (
    <ul ref={list} className="divide-y divide-(--hairline) border-y border-(--hairline)">
      {rows.map(({ label, text }) => (
        <li key={label} className="grid gap-2 py-6 md:grid-cols-[200px_1fr] md:gap-8 md:py-7">
          <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted md:pt-1">{label}</p>
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink">{text}</p>
        </li>
      ))}
    </ul>
  );
}
