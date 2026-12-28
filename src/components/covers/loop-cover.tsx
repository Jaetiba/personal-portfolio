"use client";

import gsap from "gsap";
import { CanvasCover, context, FRAME } from "./canvas-cover";

/**
 * Loop: a parcel pulls one striped ribbon through the frame and it spells LOOP without ever lifting. As one run
 * leaves, the next is already on its way in.
 */
const GROUND = "#1d5a40";
// Outside to inside: the gap that keeps crossings readable, then the stripes.
const STRIPES: [number, string][] = [[134, GROUND], [112, "#f6ecd2"], [88, "#f0a23b"], [62, "#d9582b"], [36, "#f6ecd2"], [14, "#7fc9a2"]];
const PERIOD = 7;
const STEP = 6;

type P = { x: number; y: number };
const PATH: P[] = (() => {
  const dense: P[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i < n; i++) dense.push({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n });
  };
  const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
    const n = Math.ceil((Math.abs(to - from) * Math.PI * r) / 180);
    for (let i = 0; i < n; i++) {
      const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
      dense.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };
  line(100, -170, 100, 572); // L
  arc(172, 572, 72, 180, 90);
  line(172, 644, 392, 644);
  arc(392, 458, 186, 90, -270); // O
  line(392, 644, 700, 644);
  arc(700, 458, 186, 90, -270); // O
  line(700, 644, 878, 644);
  arc(878, 572, 72, 90, 0); // P
  line(950, 572, 950, 344);
  arc(1022, 344, 72, 180, 270);
  arc(1022, 382, 110, -90, 90);
  arc(1022, 564, 72, -90, -180);
  line(950, 564, 950, 1090);
  return dense.filter((_, i) => i % STEP === 0);
})();

function build(_: unknown, canvas: HTMLCanvasElement) {
  const ctx = context(canvas);
  ctx.lineJoin = "round";
  const last = PATH.length - 1;
  const ease = gsap.parseEase("sine.inOut");
  const clamp = (n: number) => Math.min(1, Math.max(0, n));

  /** Draws from one point to another in short lengths, so later parts pass over earlier ones. */
  const ribbon = (from: number, to: number) => {
    if (to - from < 1) return;
    const chunk = 7;
    for (let i = Math.floor(from); i < to; i += chunk) {
      const end = Math.min(i + chunk + 0.6, to, last);
      for (const [layer, [width, colour]] of STRIPES.entries()) {
        ctx.beginPath();
        // Each stripe begins a little before the one under it, so no soft edge shows where two lengths meet.
        const start = Math.max(i - layer * 0.35, from);
        for (let j = start; j <= end; j = Math.min(Math.floor(j) + 1, end) + (j >= end ? 1 : 0)) {
          const k = Math.min(last - 1, Math.floor(j));
          const f = j - k;
          const [a, b] = [PATH[k], PATH[k + 1]];
          const [x, y] = [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f];
          if (j === start) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          if (j === end) break;
        }
        ctx.lineCap = "butt";
        ctx.lineWidth = width;
        ctx.strokeStyle = colour;
        ctx.stroke();
      }
    }
  };
  const parcel = (at: number, squash: number) => {
    const k = Math.min(last - 1, Math.floor(at));
    const [a, b] = [PATH[k], PATH[k + 1]];
    const f = at - k;
    ctx.save();
    ctx.translate(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
    ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    ctx.scale(1 + squash, 1 - squash * 0.6);
    ctx.fillStyle = "rgb(6 34 22 / 0.35)";
    ctx.beginPath();
    ctx.roundRect(-72, -66, 156, 152, 26);
    ctx.fill();
    ctx.fillStyle = "#f6ecd2";
    ctx.beginPath();
    ctx.roundRect(-76, -76, 152, 152, 26);
    ctx.fill();
    ctx.fillStyle = "#f0a23b";
    ctx.fillRect(-17, -76, 34, 152);
    ctx.fillStyle = "#1d5a40";
    ctx.beginPath();
    ctx.roundRect(34, 34, 26, 26, 6);
    ctx.fill();
    ctx.restore();
  };

  const clock = { t: 0 };
  const draw = () => {
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);
    // The older run first: it is leaving while the new one arrives.
    for (const age of [clock.t + PERIOD, clock.t]) {
      const head = ease(clamp(age / 5.6)) * last;
      const tail = ease(clamp((age - 6.3) / 5.4)) * last;
      if (tail >= last) continue;
      ribbon(tail, head);
      if (head < last) {
        const speed = Math.sin(clamp(age / 5.6) * Math.PI);
        parcel(head, speed * 0.1);
      }
    }
  };
  const tl = gsap.timeline({ repeat: -1, onUpdate: draw });
  tl.fromTo(clock, { t: 0 }, { t: PERIOD, duration: PERIOD, ease: "none" });
  draw();
  return tl;
}

export function LoopCover(props: { className?: string; label?: string }) {
  return <CanvasCover {...props} build={build} stillAt={6.4} background={GROUND} />;
}
