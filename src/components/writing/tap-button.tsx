"use client";

import { useState } from "react";

/** A button that changes its own word when pressed, with a reply that drops in under it. Press again to undo. */
export function TapButton({ label, pressed, reply, className }: { label: string; pressed: string; reply: string; className: string }) {
  const [on, setOn] = useState(false);
  return (
    <>
      <button
        type="button"
        data-on={on || undefined}
        data-cursor={on ? "on-light" : "on-dark"}
        onClick={() => setOn(!on)}
        className={`cursor-pointer transition-[scale,background-color,color] duration-[200ms,300ms,300ms] ease-grow hover:scale-[1.03] active:scale-[0.97] data-on:bg-lime data-on:text-coal ${className}`}
      >
        {on ? pressed : label}
      </button>
      <p
        aria-hidden
        className={`pointer-events-none absolute top-[calc(100%+14px)] w-max max-w-[86vw] rounded-[4px] bg-paper px-4.5 py-2.5 text-center text-lg leading-[1.4] transition-[opacity,translate] duration-450 ease-settle ${on ? "" : "-translate-y-2.5 opacity-0"}`}
      >
        {reply}
      </p>
      <span role="status" className="sr-only">
        {on ? reply : ""}
      </span>
    </>
  );
}
