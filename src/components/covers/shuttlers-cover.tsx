"use client";

import gsap from "gsap";
import { CanvasCover, context, FRAME } from "./canvas-cover";

/**
 * Shuttlers: the destination sign on the front of a bus. "8 min" turns out to be a guess and becomes "7–9". The
 * signal drops and the sign breaks into static, then it comes back with a way out: the 7:50.
 */
const [COLS, ROWS] = [96, 72];
const PITCH = FRAME.width / COLS;
const OFF = "#0a100d";
const SIGNS = [
  [["8", 46], ["min", 19]],
  [["7–9", 42], ["min", 19]],
  [["7:50", 38], ["rebook", 17]],
] as const;

/** A smooth pseudo-random number per lamp. */
const seed = Float32Array.from({ length: COLS * ROWS }, (_, i) => {
  const n = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return n - Math.floor(n);
});

function build(_: unknown, canvas: HTMLCanvasElement) {
  const ctx = context(canvas);
  const small = document.createElement("canvas");
  [small.width, small.height] = [COLS, ROWS];
  const pen = small.getContext("2d", { willReadFrequently: true })!;
  const family = getComputedStyle(canvas).fontFamily;

  const readLamps = () => {
    const data = pen.getImageData(0, 0, COLS, ROWS).data;
    return Float32Array.from({ length: COLS * ROWS }, (_, i) => data[i * 4 + 3] / 255);
  };
  const write = (lines: (typeof SIGNS)[number]) => {
    pen.clearRect(0, 0, COLS, ROWS);
    pen.textAlign = "center";
    pen.fillStyle = "#fff";
    const [[big, size], [word, second]] = lines;
    pen.font = `800 ${size}px ${family}`;
    pen.fillText(big, COLS / 2, 25 + size * 0.36);
    pen.font = `700 ${second}px ${family}`;
    pen.fillText(word, COLS / 2, 55);
    return readLamps();
  };
  let signs = SIGNS.map(write);
  document.fonts.ready.then(() => {
    signs = SIGNS.map(write);
    draw();
  });

  const drawBus = (x: number) => {
    pen.clearRect(0, 0, COLS, ROWS);
    pen.fillStyle = "#fff";
    pen.beginPath();
    pen.roundRect(x, 58, 15, 6, 1.2);
    pen.fill();
    pen.clearRect(x + 1.6, 59.2, 3, 2);
    pen.clearRect(x + 5.6, 59.2, 3, 2);
    pen.clearRect(x + 9.6, 59.2, 4, 2);
    pen.beginPath();
    pen.arc(x + 3.6, 64.4, 1.3, 0, 7);
    pen.arc(x + 11.4, 64.4, 1.3, 0, 7);
    pen.fill();
    return readLamps();
  };

  // One lit lamp with its glow, drawn once per colour and stamped.
  const lamp = (colour: string) => {
    const c = document.createElement("canvas");
    const size = PITCH * FRAME.scale * 3;
    [c.width, c.height] = [size, size];
    const g = c.getContext("2d")!;
    const glow = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    glow.addColorStop(0, `${colour}88`);
    glow.addColorStop(0.45, `${colour}22`);
    glow.addColorStop(1, `${colour}00`);
    g.fillStyle = glow;
    g.fillRect(0, 0, size, size);
    g.fillStyle = colour;
    g.beginPath();
    g.arc(size / 2, size / 2, PITCH * FRAME.scale * 0.41, 0, 7);
    g.fill();
    return c;
  };
  const [green, white] = [lamp("#2bf08d"), lamp("#e9fff3")];
  const board = document.createElement("canvas");
  [board.width, board.height] = [canvas.width, canvas.height];
  const b = context(board);
  b.fillStyle = OFF;
  b.fillRect(0, 0, FRAME.width, FRAME.height);
  b.fillStyle = "#18231d";
  for (let i = 0; i < COLS * ROWS; i++) {
    b.beginPath();
    b.arc(((i % COLS) + 0.5) * PITCH, (Math.floor(i / COLS) + 0.5) * PITCH, PITCH * 0.38, 0, 7);
    b.fill();
  }

  const s = { from: 0, to: 0, k: 0, lost: 0, bus: -18, busOn: 1, white: 0 };
  const tl = gsap.timeline({ repeat: -1 });
  const draw = () => {
    const time = tl.time();
    const tick = Math.floor(time * 14);
    const bus = drawBus(s.bus);
    ctx.drawImage(board, 0, 0, FRAME.width, FRAME.height);
    const stamp = PITCH * 3;
    for (let i = 0; i < COLS * ROWS; i++) {
      const [x, y] = [i % COLS, Math.floor(i / COLS)];
      // The change sweeps across the sign with a ragged edge.
      const local = Math.min(1, Math.max(0, (s.k * 1.7 - (x / COLS) * 0.7 - seed[i] * 0.55) * 4));
      let on = signs[s.from][i] * (1 - local) + signs[s.to][i] * local;
      on = Math.max(on, bus[i] * s.busOn);
      if (y === 66) on = Math.max(on, (x + Math.floor(time * 9)) % 6 < 3 ? 0.4 * (1 - s.lost) : 0);
      if (s.lost > 0) {
        const noise = seed[(i * 7 + tick * 613) % seed.length];
        const band = 0.5 + 0.5 * Math.sin(y * 0.24 - time * 7);
        // Rows slip sideways as the signal goes.
        const slip = Math.round(Math.sin(y * 0.9 + tick) * 9 * s.lost);
        const slipped = signs[s.to][y * COLS + ((x + slip + COLS) % COLS)] * (1 - s.lost * 0.92);
        on = on * (1 - s.lost) + s.lost * Math.max(slipped, noise ** 5 * (0.35 + band));
      }
      if (on < 0.06) continue;
      ctx.globalAlpha = Math.min(1, on);
      ctx.drawImage(s.lost > 0.5 || (s.white > 0.5 && y > 40 && y < 57) ? white : green, (x + 0.5) * PITCH - stamp / 2, (y + 0.5) * PITCH - stamp / 2, stamp, stamp);
    }
    ctx.globalAlpha = 1;
  };
  const show = (from: number, to: number, at: number, duration = 0.9) => tl.set(s, { from, to, k: 0 }, at).fromTo(s, { k: 0 }, { k: 1, duration, ease: "none", immediateRender: false }, at);

  tl.fromTo(s, { bus: -18 }, { bus: 34, duration: 5, ease: "sine.inOut" }, 0);
  show(0, 1, 2.0);
  tl.to(s, { lost: 0.35, duration: 0.07, repeat: 3, yoyo: true, ease: "none" }, 4.6)
    .to(s, { lost: 1, duration: 0.5, ease: "power2.in" }, 5.1)
    .to(s, { busOn: 0, duration: 0.3 }, 5.1)
    .set(s, { from: 2, to: 2, k: 0, white: 1 }, 6.4)
    .to(s, { lost: 0, duration: 0.6, ease: "power2.out" }, 7.1)
    .to(s, { busOn: 1, duration: 0.3 }, 7.5)
    .to(s, { bus: 102, duration: 3.2, ease: "power2.in" }, 7.8);
  tl.set(s, { white: 0 }, 11);
  show(2, 0, 11, 0.9);
  tl.to({}, { duration: 0.1 }, 12);
  tl.eventCallback("onUpdate", draw);
  draw();
  return tl;
}

export function ShuttlersCover(props: { className?: string; label?: string }) {
  return <CanvasCover {...props} build={build} stillAt={4} background={OFF} />;
}
