"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { Character } from "./moustache-club";

/**
 * A lime stage with the five footer characters on it. Drag and throw them: they fall, bounce softly off the floor and
 * walls, and come to rest. A tap, or Enter or Space when one has focus, makes him jump. With reduced motion they can
 * still be moved, but they are simply put down: no throw, fall, bounce or jump.
 *
 * Each character is a button placed by CSS (so all five are there without JavaScript); the script only moves it away
 * from that home spot. Only the buttons take over touch gestures, so a finger anywhere else scrolls the page.
 */

/**
 * `box` is the drawing's own left, top, width and height; `at` is how far along the stage he starts, 0 to 1; `lane` is
 * how high above the bottom edge he stands. Those at the `back` move up on narrow stages, so nobody hides them.
 */
const CAST = [
  { id: "strongman", label: "Make the strongman jump", box: [-192, -240, 384, 244], at: 0.02, lane: 34, back: true },
  { id: "gentleman", label: "Make the gentleman jump", box: [-104, -226, 174, 238], at: 0.66, lane: 18, back: true },
  { id: "butler", label: "Make the butler jump", box: [-82, -296, 264, 300], at: 0.38, lane: 26 },
  { id: "baker", label: "Make the baker jump", box: [-94, -292, 324, 296], at: 0.98, lane: 12 },
  { id: "tiny", label: "Make the little one jump", box: [-60, -108, 124, 112], at: 0.52, lane: 6 },
] as const;

/** Pixels and seconds. */
const GRAVITY = 2600;
const TOP_SPEED = 2000;
const JUMP_HEIGHT = 90;
const TAP = 6; // a press that moves less than this is a tap

/** A thin dark edge, so the lime and yellow ones stand out from the stage. */
const EDGE = ["1.5px 0", "-1.5px 0", "0 1.5px", "0 -1.5px"].map((at) => `drop-shadow(${at} 0 var(--color-coal))`).join(" ");

/** `x` and `y` are offsets from the home spot; y is 0 on the floor and negative in the air. */
type Body = { x: number; y: number; vx: number; vy: number; hold: null | { id: number; dx: number; dy: number; startX: number; startY: number; moved: boolean; trail: [number, number, number][] } };

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

export function CharacterStage() {
  const stage = useRef<HTMLDivElement>(null);
  const bodies = useRef(new Map<HTMLElement, Body>());
  const frame = useRef(0);

  const bodyOf = (el: HTMLElement) => {
    let body = bodies.current.get(el);
    if (!body) bodies.current.set(el, (body = { x: 0, y: 0, vx: 0, vy: 0, hold: null }));
    return body;
  };

  /** How far this one can move from home without leaving the stage. */
  const limits = (el: HTMLElement) => ({
    left: -el.offsetLeft,
    right: stage.current!.clientWidth - el.offsetLeft - el.offsetWidth,
    top: -el.offsetTop,
  });

  const draw = (el: HTMLElement, body: Body) => (el.style.transform = `translate(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px)`);

  /** Runs only while something is moving. */
  const run = () => {
    if (frame.current) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = clamp((now - last) / 1000, 0, 0.032);
      last = now;
      let moving = false;
      bodies.current.forEach((b, el) => {
        if (b.hold || (b.y === 0 && b.vy === 0 && b.vx === 0)) return;
        const { left, right, top } = limits(el);
        b.vy += GRAVITY * dt;
        b.vx *= Math.exp(-0.6 * dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < left || b.x > right) {
          b.x = clamp(b.x, left, right);
          b.vx *= -0.55;
        }
        if (b.y < top) {
          b.y = top;
          b.vy *= -0.4;
        }
        if (b.y >= 0) {
          b.y = 0;
          // A soft landing stops; a hard one bounces back with less than half its speed.
          if (b.vy > 160) {
            b.vy *= -0.42;
            b.vx *= 0.8;
          } else {
            b.vy = 0;
            b.vx *= Math.exp(-6 * dt);
            if (Math.abs(b.vx) < 8) b.vx = 0;
          }
        }
        draw(el, b);
        moving = true;
      });
      frame.current = moving ? requestAnimationFrame(step) : 0;
    };
    frame.current = requestAnimationFrame(step);
  };

  const jump = (el: HTMLElement) => {
    const b = bodyOf(el);
    if (reducedMotion() || b.y !== 0 || b.vy !== 0) return;
    b.vy = -Math.sqrt(2 * GRAVITY * Math.min(JUMP_HEIGHT, -limits(el).top));
    run();
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const b = bodyOf(el);
    el.setPointerCapture(e.pointerId);
    b.vx = b.vy = 0;
    b.hold = { id: e.pointerId, dx: e.clientX - b.x, dy: e.clientY - b.y, startX: e.clientX, startY: e.clientY, moved: false, trail: [[e.clientX, e.clientY, e.timeStamp]] };
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const b = bodyOf(el);
    const hold = b.hold;
    if (!hold || hold.id !== e.pointerId) return;
    hold.moved ||= Math.hypot(e.clientX - hold.startX, e.clientY - hold.startY) > TAP;
    if (!hold.moved) return;
    // The throw is judged by the last tenth of a second.
    hold.trail = [...hold.trail.filter(([, , t]) => e.timeStamp - t < 100), [e.clientX, e.clientY, e.timeStamp]];
    const { left, right, top } = limits(el);
    b.x = clamp(e.clientX - hold.dx, left, right);
    b.y = clamp(e.clientY - hold.dy, top, 0);
    draw(el, b);
  };

  const release = (e: PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const b = bodyOf(el);
    const hold = b.hold;
    if (!hold || hold.id !== e.pointerId) return;
    b.hold = null;
    const cancelled = e.type === "pointercancel";
    if (!hold.moved && !cancelled) return jump(el);
    if (reducedMotion()) {
      b.y = 0;
      return void draw(el, b);
    }
    const [x, y, t] = hold.trail[0];
    const seconds = (e.timeStamp - t) / 1000;
    // Held still before letting go: no throw, he just drops.
    if (!cancelled && seconds > 0.008 && seconds < 0.2) {
      b.vx = clamp((e.clientX - x) / seconds, -TOP_SPEED, TOP_SPEED);
      b.vy = clamp((e.clientY - y) / seconds, -TOP_SPEED, TOP_SPEED);
    }
    // Even a gentle lift has to fall back.
    if (b.y < 0 && b.vy === 0) b.vy = 1;
    run();
  };

  // Enter and Space arrive as a click with no pointer behind it.
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) jump(e.currentTarget);
  };

  // A narrower window must not leave anyone outside the stage.
  useEffect(() => {
    const box = stage.current!;
    const all = bodies.current;
    const fit = new ResizeObserver(() =>
      all.forEach((b, el) => {
        const { left, right, top } = limits(el);
        b.x = clamp(b.x, left, right);
        b.y = clamp(b.y, top, 0);
        draw(el, b);
      }),
    );
    fit.observe(box);
    return () => {
      fit.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  return (
    <div ref={stage} data-cursor="on-light" className="@container relative h-[22rem] overflow-hidden bg-lime sm:h-[28rem] lg:h-[34rem]">
      {CAST.map(({ id, label, box: [bx, by, bw, bh], at, lane, ...place }) => {
        // Pixels per drawing unit, from the stage's width.
        const s = "clamp(0.4px, 0.063cqw, 0.75px)";
        return (
          <button
            key={id}
            type="button"
            aria-label={label}
            data-cursor-drag
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={release}
            onPointerCancel={release}
            onClick={onClick}
            className="absolute block cursor-grab touch-none select-none [-webkit-touch-callout:none] active:cursor-grabbing"
            style={{ width: `calc(${s} * ${bw})`, height: `calc(${s} * ${bh})`, left: `calc((100cqw - ${s} * ${bw}) * ${at})`, bottom: "back" in place ? `max(${lane}px, min(130px, (700px - 100cqw) * 0.4))` : lane }}
          >
            <svg aria-hidden viewBox={`${bx} ${by} ${bw} ${bh}`} className="block size-full overflow-visible" style={{ filter: EDGE }}>
              <Character id={id} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
