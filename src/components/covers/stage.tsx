"use client";

import gsap from "gsap";
import { useId, type ReactNode } from "react";
import { useCoverTimeline } from "./cover-motion";
import { createLightField, type Palette } from "./light-field";
import { blend, type Outline } from "./shapes";

/**
 * A set for a cover made of moving light, fine grain and one white surface in the middle that changes shape without
 * ever cutting. The cover brings its palettes, its shapes and what is written on the surface.
 * Coordinates are measured from the centre of a 1200 x 900 frame; 4:3 and 3:2 boxes both show y from -400 to 400.
 */
type Query = (selector: string) => Element[];

export function createStage(q: Query, root: SVGSVGElement, palettes: [Palette, Palette], shapes: Outline[]) {
  const canvas = root.parentElement?.querySelector("canvas");
  const paint = canvas ? createLightField(canvas, ...palettes) : null;
  const paths = q(".surface");
  const body = q(".body");
  const state = { from: 0, to: 0, k: 0, light: 0, x: 0, y: 0 };
  const extras: ((seconds: number) => void)[] = [];
  let last = "";
  const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power3.out" } });

  const render = () => {
    const key = `${state.from}|${state.to}|${state.k}`;
    if (key !== last) {
      last = key;
      const d = blend(shapes[state.from], shapes[state.to], state.k);
      paths.forEach((p) => p.setAttribute("d", d));
    }
    body.forEach((b) => b.setAttribute("transform", `translate(${state.x.toFixed(1)} ${state.y.toFixed(1)})`));
    extras.forEach((draw) => draw(tl.totalTime()));
    paint?.(tl.totalTime() + 4, state.light);
  };
  tl.eventCallback("onUpdate", render);

  return {
    tl,
    state,
    render,
    /** Extra drawing on every frame. `seconds` keeps counting across loops. */
    onDraw: (draw: (seconds: number) => void) => void extras.push(draw),
    morph: (from: number, to: number, at: number, duration = 0.9, ease = "expo.inOut") =>
      tl.set(state, { from, to, k: 0 }, at).fromTo(state, { k: 0 }, { k: 1, duration, ease, immediateRender: false }, at),
    light: (to: 0 | 1, at: number, duration = 1.6) => tl.to(state, { light: to, duration, ease: "power2.inOut" }, at),
    /** Grows from the centre and fades. The plain attribute always scales around 0,0; GSAP's own scale loses its origin when the timeline repeats. */
    ping: (selector: string, at: number, scale: number, duration = 1.9, stagger = 0.35) =>
      tl.fromTo(q(selector), { opacity: 0.55, attr: { transform: "scale(1)" } }, { opacity: 0, attr: { transform: `scale(${scale})` }, duration, stagger, ease: "power2.out", immediateRender: false }, at),
    press: (selector: string, at: number) =>
      tl.to(q(selector), { scale: 0.92, transformOrigin: "50% 50%", duration: 0.12, ease: "power2.out" }, at).to(q(selector), { scale: 1, duration: 0.35, ease: "back.out(3)" }, at + 0.12),
  };
}

// Fine film grain, so the light never bands.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="220" height="220" filter="url(#n)"/></svg>')}")`;

type StageProps = {
  build: Parameters<typeof useCoverTimeline<SVGSVGElement>>[0];
  /** The outline of the finished frame, shown without JavaScript and with reduced motion. */
  still: Outline;
  palette: Palette;
  label?: string;
  className?: string;
  /** Drawn behind the surface. */
  behind?: ReactNode;
  children?: ReactNode;
};

export function Stage({ build, still, palette, label, className = "", behind, children }: StageProps) {
  const ref = useCoverTimeline<SVGSVGElement>(build);
  const id = useId().replace(/:/g, "");
  const d = blend(still, still, 0);
  const [shadow, body, glow, high] = palette;
  return (
    <span className={`absolute inset-0 block overflow-hidden ${className}`}>
      <canvas
        aria-hidden
        width={288}
        height={216}
        className="absolute inset-0 size-full"
        style={{ background: `radial-gradient(60% 70% at 78% 18%, ${high}aa 0%, transparent 100%), radial-gradient(80% 90% at 70% 30%, ${glow} 0%, transparent 100%), linear-gradient(200deg, ${body} 20%, ${shadow} 90%)` }}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.28] mix-blend-soft-light" style={{ backgroundImage: GRAIN }} />
      <svg
        ref={ref}
        data-cover
        viewBox="0 0 1200 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 block size-full"
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      >
        <defs>
          <filter id={`${id}shadow`} x="-40%" y="-40%" width="180%" height="200%">
            <feGaussianBlur stdDeviation="28" />
          </filter>
          <linearGradient id={`${id}face`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#f1f3f5" />
          </linearGradient>
        </defs>
        <g transform="translate(600 450)" fontFamily="var(--font-sans)" fontWeight="600">
          {behind}
          <g className="body">
            <g transform="translate(0 32)" opacity="0.38" filter={`url(#${id}shadow)`}>
              <path className="surface" d={d} fill="#000814" />
            </g>
            <path className="surface" d={d} fill={`url(#${id}face)`} />
            {children}
          </g>
        </g>
      </svg>
    </span>
  );
}

export type CoverProps = { className?: string; label?: string };
