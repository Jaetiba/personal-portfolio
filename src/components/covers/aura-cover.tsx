"use client";

import gsap from "gsap";
import { CanvasCover, context, FRAME } from "./canvas-cover";

/**
 * AURA TradeBot: a market you can switch on and off. Press the button and it wakes in a wave; press again and it
 * goes flat, outwards from your finger.
 */
const NIGHT = "#070b1c";
const [HALF_W, HALF_H] = [38, 21];
const REACH = 23;
const ORIGIN = { x: 600, y: 468 };
const BUTTON = 2; // tiles each side of the middle one

type Rgb = [number, number, number];
// Low to high, asleep and awake.
const ASLEEP: Rgb[] = [[20, 27, 54], [38, 49, 88], [70, 84, 132]];
const AWAKE: Rgb[] = [[18, 38, 150], [38, 98, 255], [116, 226, 255], [240, 255, 255]];
const ramp = (stops: Rgb[], at: number): Rgb => {
  const p = Math.min(0.999, Math.max(0, at)) * (stops.length - 1);
  const [i, f] = [Math.floor(p), p % 1];
  return [0, 1, 2].map((c) => stops[i][c] + (stops[i + 1][c] - stops[i][c]) * f) as Rgb;
};
// Shaded sides lean blue, so even the white peaks stay in the same night.
const LIGHT: Record<"top" | "right" | "left", Rgb> = { top: [1, 1, 1], right: [0.5, 0.62, 0.86], left: [0.26, 0.36, 0.62] };
const css = (c: Rgb, side: keyof typeof LIGHT) => `rgb(${c.map((v, i) => Math.round(v * LIGHT[side][i])).join(" ")})`;

const TILES = (() => {
  const tiles: { i: number; j: number; x: number; y: number; d: number }[] = [];
  for (let i = -REACH; i <= REACH; i++) {
    for (let j = -REACH; j <= REACH; j++) {
      const [x, y] = [ORIGIN.x + (i - j) * HALF_W, ORIGIN.y + (i + j) * HALF_H];
      if (x < -HALF_W || x > FRAME.width + HALF_W || y < -HALF_H || y > FRAME.height + 260) continue;
      if (Math.abs(i) <= BUTTON && Math.abs(j) <= BUTTON) continue;
      tiles.push({ i, j, x, y, d: Math.hypot(i, j) });
    }
  }
  return tiles.sort((a, b) => a.i + a.j - (b.i + b.j));
})();

function build(_: unknown, canvas: HTMLCanvasElement) {
  const ctx = context(canvas);
  const s = { wake: 0, sleep: 0, press: 0, icon: 0 };
  const tl = gsap.timeline({ repeat: -1 });

  /** A block standing on the grid: `w` and `h` are half the width and height of its top face. */
  const block = (x: number, y: number, w: number, h: number, height: number, colour: Rgb) => {
    const top = y - height;
    const face = (points: number[], side: keyof typeof LIGHT) => {
      ctx.fillStyle = css(colour, side);
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      for (let k = 2; k < points.length; k += 2) ctx.lineTo(points[k], points[k + 1]);
      ctx.fill();
    };
    face([x - w, top, x, top + h, x, y + h, x - w, y], "left");
    face([x + w, top, x, top + h, x, y + h, x + w, y], "right");
    face([x, top - h, x + w, top, x, top + h, x - w, top], "top");
  };
  /** Draws flat shapes lying on a top face, in grid units. */
  const onTop = (x: number, y: number, colour: string, shape: () => void) => {
    ctx.save();
    ctx.transform(HALF_W, HALF_H, -HALF_W, HALF_H, x, y);
    ctx.fillStyle = colour;
    ctx.beginPath();
    shape();
    ctx.fill();
    ctx.restore();
  };

  const draw = () => {
    const t = tl.totalTime();
    ctx.fillStyle = NIGHT;
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);
    let buttonDrawn = false;
    const drawButton = () => {
      buttonDrawn = true;
      const awake = Math.min(1, s.wake * 4) * (1 - Math.min(1, s.sleep * 4));
      const size = BUTTON + 0.5 - 0.12;
      const lift = 74 - s.press * 44;
      const { x, y } = ORIGIN;
      block(x, y, HALF_W * (size + 0.12) * 2, HALF_H * (size + 0.12) * 2, 6, [10, 15, 38]);
      block(x, y - 6, HALF_W * size * 2, HALF_H * size * 2, lift, [244, 247, 255]);
      const top = y - 6 - lift;
      const blue = `rgb(${Math.round(24 + 14 * awake)} ${Math.round(32 + 66 * awake)} ${Math.round(72 + 183 * awake)})`;
      if (s.icon > 0.5) {
        onTop(x, top, blue, () => {
          ctx.roundRect(-0.95, -0.95, 0.62, 1.9, 0.18);
          ctx.roundRect(0.33, -0.95, 0.62, 1.9, 0.18);
        });
      } else {
        onTop(x, top, blue, () => {
          ctx.moveTo(-0.72, -1);
          ctx.lineTo(1.05, 0);
          ctx.lineTo(-0.72, 1);
          ctx.closePath();
        });
      }
    };
    for (const { i, j, x, y, d } of TILES) {
      if (!buttonDrawn && i + j > 0) drawButton();
      // Each change is a ring that travels out from the button.
      const front = (amount: number) => Math.min(1, Math.max(0, amount * 34 - d) / 5);
      const awake = front(s.wake) * (1 - front(s.sleep));
      const market =
        0.5 + 0.24 * Math.sin(i * 0.42 + t * 1.5) + 0.2 * Math.sin(j * 0.5 - t * 1.15 + i * 0.14) + 0.14 * Math.sin((i + j) * 0.93 + t * 2.3) + 0.12 * Math.sin(i * 2.1 - j * 1.7 + t * 0.7);
      const m = Math.max(0.02, market);
      const crest = (amount: number) => (amount > 0 && amount < 1 ? Math.exp(-(((amount * 34 - d) / 2.1) ** 2)) : 0);
      const near = Math.min(1, Math.max(0.12, (d - 3) / 5));
      const height = 7 + awake * m * m * 235 * near + crest(s.wake) * 70 + crest(s.sleep) * 34 + (1 - awake) * 5 * Math.sin(i * 0.5 + j * 0.4 + t);
      const cold = ramp(ASLEEP, 0.25 + 0.4 * m);
      const hot = ramp(AWAKE, m * 0.92);
      const glow = awake + crest(s.wake) * 0.6;
      const colour = cold.map((c, k) => c + (hot[k] - c) * Math.min(1, glow)) as Rgb;
      block(x, y, HALF_W * 0.86, HALF_H * 0.86, height, colour);
    }
  };

  tl.to(s, { press: 1, duration: 0.14, ease: "power2.out" }, 1.0)
    .set(s, { icon: 1 }, 1.12)
    .to(s, { press: 0, duration: 0.55, ease: "elastic.out(1, 0.5)" }, 1.16)
    .to(s, { wake: 1, duration: 2.6, ease: "power1.out" }, 1.14)
    .to(s, { press: 1, duration: 0.14, ease: "power2.out" }, 6.6)
    .set(s, { icon: 0 }, 6.72)
    .to(s, { press: 0, duration: 0.55, ease: "elastic.out(1, 0.5)" }, 6.76)
    .to(s, { sleep: 1, duration: 2.0, ease: "power1.out" }, 6.74)
    .to({}, { duration: 0.2 }, 9);
  tl.eventCallback("onUpdate", draw);
  draw();
  return tl;
}

export function AuraCover(props: { className?: string; label?: string }) {
  return <CanvasCover {...props} build={build} stillAt={4.6} background={NIGHT} />;
}
