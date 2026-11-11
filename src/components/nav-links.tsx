"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/content/site";

// A section counts as "in view" when it crosses this line (fraction of viewport height).
const ACTIVE_LINE = 0.35;

const sectionId = (href: string) => href.split("#")[1] ?? "";
const sectionIds = navItems.map((item) => sectionId(item.href)).filter(Boolean);

/** Id of the home section under the active line, or null (e.g. over the hero). */
function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * ACTIVE_LINE;
      const current = ids.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= line && rect.bottom > line;
      });
      setActive(current ?? null);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ids, enabled]);

  return enabled ? active : null;
}

/**
 * One burgundy marker under the desktop nav that glides between items (transform
 * only: translateX and scaleX, 260ms ease-out). It rests under the current item,
 * follows hover and keyboard focus, and returns on leave. With no current item
 * (over the hero, say) it fades out instead. Reduced motion: no sliding, a 120ms fade.
 */
function useNavMarker(deps: unknown[]) {
  const marker = useRef<HTMLLIElement>(null);
  const placed = useRef(false);

  const currentLink = () => marker.current?.parentElement?.querySelector<HTMLElement>("a[aria-current]") ?? null;

  const moveTo = (link: HTMLElement | null) => {
    const el = marker.current;
    const list = el?.parentElement;
    if (!el || !list) return;
    if (!link) {
      el.style.opacity = "0";
      return;
    }
    const a = link.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    // The first placement (or a re-appearance) jumps; later ones slide.
    const jump = !placed.current || el.style.opacity !== "1";
    el.style.transition = jump ? "opacity 120ms" : "";
    el.style.transform = `translateX(${a.left - l.left}px) scaleX(${a.width / 100})`;
    el.style.opacity = "1";
    placed.current = true;
  };

  useLayoutEffect(() => {
    moveTo(currentLink());
    const list = marker.current?.parentElement;
    if (!list || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => moveTo(currentLink()));
    ro.observe(list);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    marker,
    onEnter: (e: { currentTarget: HTMLElement }) => moveTo(e.currentTarget.querySelector("a")),
    onLeave: () => moveTo(currentLink()),
  };
}

/**
 * Nav items. On the homepage an item is highlighted only while its section is
 * in view; on a case study (/work/…) "Work" is highlighted as the current page.
 */
export function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeSection = useActiveSection(sectionIds, isHome);
  const { marker, onEnter, onLeave } = useNavMarker([pathname, activeSection, variant]);

  const items = navItems.map((item) => {
    const id = sectionId(item.href);
    const isPage = !item.href.includes("#");
    const current = isPage
      ? pathname === item.href && "page"
      : isHome
        ? activeSection === id && "location"
        : pathname.startsWith("/work") && id === "selected-works" && "page";

    return (
      <li key={item.href} onPointerEnter={onEnter} onFocus={onEnter} onPointerLeave={onLeave} onBlur={onLeave}>
        <Link
          href={item.href}
          aria-current={current || undefined}
          className={
            variant === "desktop"
              ? "inline-flex items-center text-muted pointer-coarse:min-h-11 transition-colors hover:text-ink aria-[current]:font-medium aria-[current]:text-burgundy"
              : "flex items-center py-2 text-ink pointer-coarse:min-h-11 aria-[current]:font-medium aria-[current]:text-burgundy"
          }
        >
          {item.label}
        </Link>
      </li>
    );
  });

  if (variant !== "desktop") return items;
  return (
    <>
      {items}
      <li
        ref={marker}
        aria-hidden
        className="pointer-events-none absolute top-full left-0 mt-0.5 h-0.5 w-[100px] origin-left bg-burgundy opacity-0 transition-[transform,opacity] duration-[260ms] ease-out motion-reduce:transition-opacity motion-reduce:duration-[120ms]"
      />
    </>
  );
}
