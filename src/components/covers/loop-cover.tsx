"use client";

import gsap from "gsap";
import { useCoverTimeline } from "./cover-motion";

/**
 * Loop, in its own logo colours: a white route that spells LOOP and never changes, and the orange dot from the logo
 * riding along it like a parcel. It enters at the top, goes once around each letter and leaves at the bottom.
 */
const GREEN = "#2e6e50";
const ORANGE = "#f5a524";
const TRACK = 68;
const [WIDE, TALL, ROUND] = [246, 214, 100]; // one round letter, measured on the middle of the line
const BASE = 566;
const LETTERS = [172, 500, 828]; // left side of O, O and P

/** Once around a letter, anticlockwise, from where the route meets its foot. */
const bowl = (x: number, close: boolean) => {
  const [r, top, flat, side] = [ROUND, BASE - TALL, WIDE - ROUND * 2, TALL - ROUND * 2];
  const turn = (dx: number, dy: number) => `a${r} ${r} 0 0 0 ${dx} ${dy}`;
  return `H${x + r + flat}${turn(r, -r)}v${-side}${turn(-r, -r)}H${x + r}${turn(-r, r)}v${side}${close ? turn(r, r) : `V1000`}${close ? `L${x + r} ${top + TALL}` : ""}`;
};
const ROUTE = `M92 -60V${BASE - 70}a70 70 0 0 0 70 70${bowl(LETTERS[0], true)}${bowl(LETTERS[1], true)}${bowl(LETTERS[2], false)}`;
const TAIL = 26;
const STEPS = ["Picked up", "On the way", "Delivered"];

function build(q: (s: string) => Element[]) {
  const route = q(".route")[0] as SVGPathElement;
  const [dot] = q(".dot");
  const [tick] = q(".tick");
  const tail = q(".tail") as SVGPathElement[];
  const length = route.getTotalLength();
  // Measured along the line: the first bend, and the left side of the P.
  const at = (test: (p: DOMPoint) => boolean) => {
    let last = 0;
    for (let l = 0; l < length; l += 4) if (test(route.getPointAtLength(l))) last = l;
    return last;
  };
  const pickup = 60 + 230;
  const drop = at((p) => Math.abs(p.x - LETTERS[2]) < 1 && p.y > BASE - TALL / 2 - 5 && p.y < BASE - TALL / 2 + 5);

  const s = { at: 0, tail: 0 };
  const place = () => {
    const p = route.getPointAtLength(s.at);
    dot.setAttribute("transform", `translate(${p.x} ${p.y})`);
    tail.forEach((piece, i) => {
      const size = s.tail / TAIL;
      // Each piece reaches further back than the one before, so together they fade out without a seam.
      const reach = Math.min(size * (i + 1), s.at);
      piece.style.strokeDasharray = `${reach} ${length * 2}`;
      piece.style.strokeDashoffset = `${-(s.at - reach)}`;
    });
  };
  const tl = gsap.timeline({ repeat: -1, onUpdate: place });
  const steps = q(".step");
  const say = (i: number, time: number) => {
    if (i) tl.to(steps[i - 1], { yPercent: -70, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, time);
    tl.fromTo(steps[i], { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" }, time + 0.25);
  };
  gsap.set(steps, { autoAlpha: 0 });
  gsap.set(tick, { strokeDasharray: 40, strokeDashoffset: 40 });

  tl.to(s, { at: pickup, duration: 0.9, ease: "power3.out" }, 0.1);
  say(0, 0.2);
  say(1, 1.7);
  tl.to(s, { at: drop, duration: 5.2, ease: "power2.inOut" }, 1.8)
    .to(s, { tail: 430, duration: 1.7, ease: "power2.in" }, 1.8)
    .to(s, { tail: 0, duration: 1.7, ease: "power2.out" }, 5.35);
  say(2, 6.6);
  tl.to(dot.firstElementChild, { scale: 1.16, transformOrigin: "50% 50%", duration: 0.18, ease: "power2.out" }, 6.95)
    .to(dot.firstElementChild, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }, 7.13)
    .to(tick, { strokeDashoffset: 0, duration: 0.35, ease: "power2.out" }, 7)
    .to(s, { at: length - 20, duration: 0.8, ease: "power2.in" }, 8.7)
    .to(steps[2], { yPercent: -70, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 8.9)
    .to({}, { duration: 0.1 }, 9.4);
  place();
  return tl;
}

export function LoopCover({ className = "", label }: { className?: string; label?: string }) {
  const ref = useCoverTimeline<SVGSVGElement>(build);
  const line = { d: ROUTE, fill: "none", strokeLinejoin: "round" as const };
  return (
    <svg
      ref={ref}
      data-cover
      viewBox="-17 0 1200 900"
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 block size-full font-sans ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <rect x="-20" width="1210" height="900" fill={GREEN} />
      <path className="route" {...line} stroke="#ffffff" strokeWidth={TRACK} />
      {Array.from({ length: TAIL }, (_, i) => (
        <path key={i} className="tail" {...line} stroke={ORANGE} strokeOpacity={0.055} strokeWidth={48} strokeDasharray="0 9999" />
      ))}
      <g className="dot" transform={`translate(${LETTERS[2]} ${BASE - TALL / 2})`}>
        <circle r="25" fill={ORANGE} />
        <path className="tick" d="M-9 0.5L-2.5 7L9.5 -6" fill="none" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g fontSize="58" fontWeight="600" letterSpacing="-1.2" fill="#ffffff">
        {STEPS.map((step, i) => (
          <text key={step} className="step" x="58" y="716" opacity={i === 2 ? 1 : 0}>
            {step}
          </text>
        ))}
      </g>
    </svg>
  );
}
