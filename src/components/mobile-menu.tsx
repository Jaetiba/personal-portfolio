"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

const MENU_ID = "mobile-menu";

/**
 * Disclosure menu for small screens, opening upwards from the dock. Escape or a click outside closes it (Escape
 * returns focus to the toggle), and choosing anything inside closes it too.
 */
export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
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

  return (
    <div ref={root} data-mobile-menu className="relative md:hidden">
      <button
        ref={toggle}
        type="button"
        data-mobile-menu-toggle
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={MENU_ID}
        className="flex size-9 cursor-pointer pointer-coarse:size-11 items-center justify-center text-ink"
      >
        {open ? (
          <X aria-hidden className="size-5" strokeWidth={1.5} />
        ) : (
          <Menu aria-hidden className="size-5" strokeWidth={1.5} />
        )}
        <span className="sr-only">Menu</span>
      </button>
      <div
        id={MENU_ID}
        hidden={!open}
        onClick={(event) => {
          const hit = (event.target as HTMLElement).closest("a, button");
          if (hit && !hit.hasAttribute("data-menu-keep")) setOpen(false);
        }}
        className="absolute right-0 bottom-full mb-4 w-52 rounded-xl border border-line bg-paper px-5 py-3 shadow-[0_6px_20px_rgb(28_20_23/0.15)]"
      >
        {children}
      </div>
    </div>
  );
}
