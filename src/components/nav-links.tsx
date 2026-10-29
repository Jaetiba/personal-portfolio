"use client";

import { useEffect, useState } from "react";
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
 * Nav items. On the homepage an item is highlighted only while its section is
 * in view; on a case study (/work/…) "Work" is highlighted as the current page.
 */
export function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeSection = useActiveSection(sectionIds, isHome);

  return navItems.map((item) => {
    const id = sectionId(item.href);
    const isPage = !item.href.includes("#");
    const current = isPage
      ? pathname === item.href && "page"
      : isHome
        ? activeSection === id && "location"
        : pathname.startsWith("/work") && id === "selected-works" && "page";

    return (
      <li key={item.href}>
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
}
