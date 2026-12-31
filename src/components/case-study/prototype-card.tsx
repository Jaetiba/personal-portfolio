"use client";

import { useEffect, useRef } from "react";
import { newTab } from "@/content/site";
import { useReducedMotion } from "../covers/cover-motion";
import { buttonClass, NewTabHint } from "../ui";

const PEACH = "#f6bc86";
const RIM = "#e9a063";
/** With fewer credits than this left, "Buy more" appears. */
const LOW = 5;
/** The motion was drawn at 60 frames a second. Stepping it by time keeps the same speed on faster screens. */
const STEP = 1000 / 60;

type Coin = { x: number; y: number; wait: number; live: boolean; size: number; dx: number; dy: number; vx: number; vy: number; turn: number };
type Parts = { card: HTMLElement; field: HTMLElement; canvas: HTMLCanvasElement; counter: HTMLElement; number: HTMLElement; more: HTMLElement };

/**
 * Every coin is one credit. Brushing over it spends it. Coins, sizes and timings are copied from the approved design.
 * Nothing runs while the card is off screen, or while nothing on it is moving. `calm` drops the motion: a spent coin
 * goes at once. Returns a function that refills the card and one that stops everything.
 */
function runCoins({ card, field, canvas, counter, number, more }: Parts, calm: boolean) {
  const ctx = canvas.getContext("2d")!;
  let coins: Coin[] = [];
  let W = 0;
  let H = 0;
  let gap = 50;
  let left = 0;
  let shown = 0;
  let started = 0;
  let frame = 0;
  let last = 0;
  let seen = false;
  let at: { x: number; y: number } | null = null;

  const run = () => {
    if (frame || !seen) return;
    last = performance.now() - STEP;
    frame = requestAnimationFrame(tick);
  };

  const fill = () => {
    for (const c of coins) Object.assign(c, { live: true, size: calm ? 1 : 0, dx: 0, dy: 0, vx: 0, vy: 0, turn: 0 });
    left = coins.length;
    started = performance.now();
    delete card.dataset.out;
    run();
  };

  /** Lays the coins on a grid, leaving out the corner the counter takes with `digits` in it. */
  const lay = (digits: string) => {
    const now = number.textContent;
    number.textContent = digits;
    const box = field.getBoundingClientRect();
    const corner = counter.getBoundingClientRect();
    number.textContent = now;
    W = box.width;
    H = box.height;
    const across = Math.max(8, Math.round(W / 50));
    gap = W / across;
    coins = [];
    for (let j = 0; j < Math.ceil(H / gap); j++) {
      for (let i = 0; i < across; i++) {
        const x = (i + 0.5) * gap;
        const y = (j + 0.5) * gap;
        if ((x > corner.left - box.left - gap * 0.42 && y > corner.top - box.top - gap * 0.42) || y > H - gap * 0.4) continue;
        coins.push({ x, y, wait: (i + j) * 22, live: true, size: 0, dx: 0, dy: 0, vx: 0, vy: 0, turn: 0 });
      }
    }
  };
  const build = () => {
    lay("88");
    if (coins.length > 99) lay("188");
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * density;
    canvas.height = H * density;
    ctx.setTransform(density, 0, 0, density, 0, 0);
    fill();
  };

  const disc = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  const drawCoin = (c: Coin, size: number) => {
    const r = gap * 0.4 * size;
    if (r <= 0) return;
    ctx.save();
    ctx.translate(c.x + c.dx, c.y + c.dy);
    ctx.rotate(c.turn);
    disc(0, 0, r, PEACH);
    disc(0, 0, r * 0.62, RIM);
    disc(-r * 0.1, -r * 0.1, r * 0.52, PEACH);
    ctx.restore();
  };

  function tick(now: number) {
    frame = 0;
    const steps = Math.min(4, Math.floor((now - last) / STEP + 0.01));
    last += steps * STEP;
    if (now - last > STEP) last = now;
    let moving = false;
    ctx.clearRect(0, 0, W, H);
    for (const c of coins) {
      if (c.live) {
        const k = calm ? 1 : Math.max(0, Math.min(1, (now - started - c.wait) / 380));
        c.size = k < 1 ? 1 - (1 - k) ** 3 : 1;
        if (k < 1) moving = true;
        // Coins near the pointer shrink a little before they are touched.
        const near = at && !calm ? Math.max(0, 1 - Math.hypot(c.x - at.x, c.y - at.y) / (gap * 2.6)) : 0;
        drawCoin(c, c.size * (1 - near * 0.22));
      } else if (!calm && c.dy < H + 60) {
        for (let i = 0; i < steps; i++) {
          c.vy += 1.05;
          c.dy += c.vy;
          c.dx += c.vx;
          c.turn += c.vx * 0.05;
        }
        drawCoin(c, 1);
        moving = true;
      }
    }
    if (shown !== left) {
      if (calm) shown = left;
      for (let i = 0; i < steps && shown !== left; i++) {
        const gone = left - shown;
        shown += Math.sign(gone) * Math.max(1, Math.ceil(Math.abs(gone) * 0.18));
      }
      number.textContent = String(shown);
      moving = true;
    }
    if (moving && seen) frame = requestAnimationFrame(tick);
  }

  const spend = (x: number, y: number) => {
    for (const c of coins) {
      if (!c.live || c.size <= 0.7 || Math.hypot(c.x - x, c.y - y) >= gap * 0.62) continue;
      c.live = false;
      c.vy = -6 - Math.random() * 4;
      c.vx = (c.x - x) * 0.1 + (Math.random() - 0.5) * 3;
      left--;
    }
    if (left < LOW) card.dataset.out = "";
    run();
  };
  // A fast pointer skips over coins between two events, so the line between them is walked too.
  const onPointer = (e: PointerEvent) => {
    if (more.contains(e.target as Node)) return;
    const box = field.getBoundingClientRect();
    const to = { x: e.clientX - box.left, y: e.clientY - box.top };
    const from = at ?? to;
    const n = at ? Math.min(20, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (gap * 0.4))) : 1;
    for (let i = 1; i <= n; i++) spend(from.x + ((to.x - from.x) * i) / n, from.y + ((to.y - from.y) * i) / n);
    at = to;
  };
  const onLeave = () => {
    at = null;
    run();
  };
  field.addEventListener("pointermove", onPointer);
  field.addEventListener("pointerdown", onPointer);
  field.addEventListener("pointerleave", onLeave);

  let width = 0;
  const resize = new ResizeObserver(() => {
    if (Math.abs(field.clientWidth - width) <= 2) return;
    width = field.clientWidth;
    build();
  });
  resize.observe(field);
  let stopped = false;
  void document.fonts?.ready.then(() => !stopped && build());

  // The coins pop in when a good part of the card comes into view, and everything stops once it has left.
  const view = new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (entry.intersectionRatio >= 0.3 && left === coins.length) fill();
      else run();
    },
    { threshold: [0, 0.3] },
  );
  view.observe(card);

  return {
    refill: () => {
      at = null;
      fill();
    },
    stop: () => {
      stopped = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      field.removeEventListener("pointermove", onPointer);
      field.removeEventListener("pointerdown", onPointer);
      field.removeEventListener("pointerleave", onLeave);
    },
  };
}

/**
 * The invitation to the prototype: a card full of credits to run out of. The coins, the counter and "Buy more" are only
 * for show, so nothing is bought and nobody leaves the page. The left edge is the article's; from the menu's breakpoint
 * up, the right edge is the one the next project and the footer use.
 */
export function PrototypeCard({ href }: { href: string }) {
  const card = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const coins = useRef<ReturnType<typeof runCoins>>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    coins.current = runCoins(
      { card: card.current!, field: field.current!, canvas: canvas.current!, counter: counter.current!, number: number.current!, more: more.current! },
      reduced,
    );
    return () => coins.current?.stop();
  }, [reduced]);

  return (
    <div
      ref={card}
      data-dock-clear
      data-cursor="on-dark"
      className="group/coins relative mt-18 mb-3 grid overflow-hidden bg-coal text-paper md:mb-0 min-[900px]:min-h-120 min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:w-[max(100%,calc(min(50vw,656px)+min(50vw,720px)-352px))]"
    >
      <div className="relative z-2 flex flex-col items-start px-5.5 pt-8 min-[900px]:py-11 min-[900px]:pr-0 min-[900px]:pl-11">
        <h2 className="text-balance font-serif text-[clamp(38px,4.1vw,58px)] leading-[1.08] font-normal min-[900px]:max-w-[9ch]">Go on, run out of credits.</h2>
        <p className="mt-4.5 max-w-75 text-lg leading-normal">Make images until you can&rsquo;t, then top up and carry on where you stopped.</p>
        <a href={href} {...newTab} className={buttonClass("lime", "mt-6.5 mb-6 min-h-14 w-full px-7! text-lg! min-[900px]:mt-auto min-[900px]:mb-0 min-[900px]:w-auto")}>
          Try the prototype
          <NewTabHint target="_blank" />
        </a>
      </div>

      {/* pan-y: a finger still scrolls the page up and down, and spends coins when it taps or moves across. */}
      <div ref={field} className="relative flex min-h-85 touch-pan-y flex-col justify-end min-[900px]:p-11">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 block size-full" />
        <button
          ref={more}
          type="button"
          onClick={() => coins.current?.refill()}
          className="invisible absolute top-[32%] left-1/2 z-3 min-h-17 -translate-1/2 scale-80 cursor-pointer rounded-[60px] bg-paper px-7.5 text-[22px] font-semibold tracking-[-0.02em] whitespace-nowrap text-coal opacity-0 shadow-[0_14px_34px_#00000059] transition-all duration-450 ease-settle group-data-out/coins:visible group-data-out/coins:scale-100 group-data-out/coins:opacity-100 motion-reduce:transition-none"
        >
          Buy more <span className="ml-1.5 text-muted">$5</span>
        </button>
        <div
          ref={counter}
          aria-hidden
          className="pointer-events-none relative z-2 self-end bg-coal px-5.5 pt-4.5 pb-5.5 text-right text-peach min-[900px]:-mr-11 min-[900px]:-mb-11 min-[900px]:pt-5.5 min-[900px]:pr-11 min-[900px]:pb-10 min-[900px]:pl-7.5"
        >
          <b ref={number} className="block text-[clamp(76px,8.4vw,120px)] leading-[0.86] font-semibold tracking-[-0.05em] tabular-nums">
            0
          </b>
          <span className="mt-2.5 block text-[19px] font-[550]">credits left</span>
        </div>
      </div>
    </div>
  );
}
