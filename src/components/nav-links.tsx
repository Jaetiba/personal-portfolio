"use client";

import { useEffect, useState } from "react";
import { navItems } from "@/content/site";

// A section counts as "in view" when it crosses this line (fraction of viewport height).
const ACTIVE_LINE = 0.35;

/** Id of the nav section under the active line, or null (e.g. over the hero). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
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
  }, [ids]);

  return active;
}

const sectionIds = navItems.map((item) => item.href.slice(1));

/** Nav items, highlighted only while their section is actually in view. */
export function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const active = useActiveSection(sectionIds);

  return navItems.map((item) => (
    <li key={item.href}>
      <a
        href={item.href}
        aria-current={active === item.href.slice(1) ? "location" : undefined}
        className={
          variant === "desktop"
            ? "text-muted transition-colors hover:text-ink aria-[current=location]:font-medium aria-[current=location]:text-burgundy"
            : "text-ink aria-[current=location]:font-medium aria-[current=location]:text-burgundy"
        }
      >
        {item.label}
      </a>
    </li>
  ));
}
