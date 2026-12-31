"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PANEL_ID } from "../ask-doherty/chat-panel";
import { useAskDoherty } from "../ask-doherty/ask-doherty";
import { useReducedMotion } from "../covers/cover-motion";
import { lookAt, runScene } from "./loop";
import { ez, lerp } from "./motion";
import { Rig } from "./rig";

/** How far up he is: 0 is out of sight. At PEEK his eyes clear the edge, at POP he is out to his feet. */
const [PEEK, POP] = [0.4, 0.96];
/** The space kept between the top of his head and any text or button above him. */
const CLEAR = 10;
/** What he fills of his box from side to side, waving included. */
const ARMS = [0.22, 0.97];

/**
 * Doherty, behind the top edge of the first project. He watches the pointer; on hover or keyboard focus he pops up,
 * waves and says hello, and a click opens his chat. On a touch screen the first tap says hello and the second opens it.
 * He only ever comes up as far as the hero above leaves room for. Place it in a positioned box whose top is that edge.
 */
export function HeroDoherty() {
  const { open, openPanel } = useAskDoherty();
  const reduced = useReducedMotion();
  const button = useRef<HTMLButtonElement>(null);
  const art = useRef<HTMLSpanElement>(null);
  const awake = useRef(false);
  const touch = useRef(false);
  const [talking, setTalking] = useState(false);

  const wake = (v: boolean) => {
    awake.current = v;
    setTalking(v);
  };

  useLayoutEffect(() => {
    const box = art.current!;
    const doherty = new Rig("doherty");
    box.innerHTML = `<svg viewBox="-150 -330 300 330" width="100%" height="100%">${doherty.html}</svg>`;
    doherty.mount(box);

    let [peek, pop] = [PEEK, POP];
    let [up, was, at] = [PEEK, false, 0];
    const draw = (t: number) => {
      const H = awake.current && !reduced;
      if (H !== was) [was, at] = [H, t];
      const nod = t % 11 > 8.6 && t % 11 < 10.4;
      up = Math.min(pop, up + ((H ? pop : peek + 0.03 * Math.sin(t * 1.4) + (nod ? 0.14 : 0)) - up) * 0.13);
      const w = H ? ez((t - at) / 0.3) : 0;
      doherty.set({
        x: 0,
        y: lerp(300, 16, up),
        t,
        look: reduced ? [0, 0] : lookAt(box, 0.5, 0.7),
        lean: w * Math.sin(t * 5.5) * 2.5,
        tw: w * Math.sin(t * 9) * 5,
        armR: [lerp(66, 100, w) + Math.sin(t * 11) * 20 * w, lerp(-84, -222, w), -14 - 6 * w],
        armL: [-64, -96, 16],
      });
    };

    // How much room there is between the edge he stands behind and the lowest words or button above him.
    const fit = () => {
      const r = box.getBoundingClientRect();
      const above = [...document.querySelectorAll("#hero h1, #hero p, #hero a")].map((el) => el.getBoundingClientRect()).filter((b) => b.right > r.left + r.width * ARMS[0] && b.left < r.left + r.width * ARMS[1]);
      const room = (r.bottom - Math.max(0, ...above.map((b) => b.bottom)) - CLEAR) / (r.width / 300);
      // His head is 292 tall above his feet, which are at 300 when he is down and 16 when he is up.
      pop = Math.max(0, Math.min(POP, (room + 8) / 284));
      peek = Math.min(PEEK, pop);
      up = Math.min(up, pop);
      // The button is only as tall as what shows of him, so it never reaches the buttons above.
      const shows = (v: number) => `${Math.max(0, (v * 284 - 8) * (r.width / 300))}px`;
      button.current?.style.setProperty("--peek", shows(peek));
      button.current?.style.setProperty("--pop", shows(pop));
    };
    fit();
    const scene = runScene(box, draw, 2, reduced);
    const resize = new ResizeObserver(() => {
      fit();
      if (reduced) draw(2);
    });
    resize.observe(document.getElementById("hero") ?? box);
    return () => {
      resize.disconnect();
      scene.stop();
      box.innerHTML = "";
    };
  }, [reduced]);

  // After a first tap, a tap anywhere else sends him back down.
  useEffect(() => {
    if (!talking) return;
    const away = (e: PointerEvent) => !button.current?.contains(e.target as Node) && wake(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [talking]);

  return (
    <div className="pointer-events-none absolute -right-3 bottom-full z-10 h-[8.25rem] w-[7.5rem] md:right-2 md:h-[10.3125rem] md:w-[9.375rem] xl:right-[16.5rem] xl:h-[15.125rem] xl:w-[13.75rem]">
      <span ref={art} aria-hidden className="absolute inset-0 block overflow-hidden" />
      <p
        id="doherty-hello"
        className={`absolute right-[78%] bottom-3 w-max max-w-[13rem] rounded-lg bg-coal px-3 py-2 text-xs leading-snug font-medium text-stone transition-opacity duration-150 motion-reduce:transition-none md:max-w-none md:text-sm ${talking ? "opacity-100" : "invisible opacity-0"}`}
      >
        Hi, I&rsquo;m Doherty. Ask me anything about Nifemi.
      </p>
      {/* As wide as he is, and as tall as what shows of him. */}
      <button
        ref={button}
        type="button"
        aria-label="Say hi to Doherty and open his chat"
        aria-describedby="doherty-hello"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        className={`pointer-events-auto absolute bottom-0 left-1/2 w-[44%] min-w-11 -translate-x-1/2 cursor-pointer rounded-t-full ${talking && !reduced ? "h-(--pop)" : "h-(--peek)"}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && wake(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && wake(false)}
        onPointerDown={(e) => (touch.current = e.pointerType !== "mouse")}
        onKeyDown={() => (touch.current = false)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && !touch.current && wake(true)}
        onBlur={() => wake(false)}
        onClick={() => {
          if (touch.current && !awake.current) {
            wake(true);
            return;
          }
          openPanel();
        }}
      />
    </div>
  );
}
