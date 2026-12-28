"use client";

import gsap from "gsap";
import { useId } from "react";
import { useCoverTimeline } from "./cover-motion";

/**
 * Carbon: the limit as a poster. The 1 in 4,100 loses its footing and drops out of the frame, the whole sheet flips
 * colour, and two tapes run across it with the reason and the way back.
 */
const VIOLET = "#4b2bd6";
const LILAC = "#cdbfff";
const CORAL = "#ff5b3a";
const INK = "#1b0a3f";
const PLACES = [160, 334, 502, 766, 1036];
const BASE = 452; // baseline before the numerals are stretched
const TAPES = [
  { text: "REPAID 4 DAYS LATE", fill: INK, ink: "#ffffff", y: 330, turn: -7, className: "tape-1" },
  { text: "PAY ON TIME TO RECOVER IT", fill: "#ffffff", ink: INK, y: 590, turn: 5, className: "tape-2" },
];

function build(q: (s: string) => Element[]) {
  const tl = gsap.timeline({ repeat: -1 });
  const wipe = q(".wipe");
  gsap.set(wipe, { attr: { r: 0 } });
  gsap.set(q(".zero"), { y: -560 });
  gsap.set(q(".one"), { y: 0, rotation: 0, x: 0 });
  gsap.set(q(".tape-1"), { xPercent: 0, x: 1500 });
  gsap.set(q(".tape-2"), { x: -1500 });
  gsap.set(q(".run-1, .run-2"), { x: 0 });

  // Steady: a ripple runs along the figures.
  tl.to(q(".digit"), { scaleY: 0.86, transformOrigin: "50% 100%", duration: 0.24, ease: "power2.out", stagger: { each: 0.07, from: "start" } }, 0.35)
    .to(q(".digit"), { scaleY: 1, duration: 0.7, ease: "elastic.out(1.2, 0.45)", stagger: 0.07 }, 0.59)
    // The 1 wobbles, tips and falls.
    .to(q(".one"), { rotation: 5, transformOrigin: "88% 100%", duration: 0.1, repeat: 3, yoyo: true, ease: "sine.inOut" }, 1.75)
    .to(q(".one"), { rotation: 34, duration: 0.42, ease: "power2.in" }, 2.15)
    .to(q(".one"), { y: 700, x: 40, rotation: 92, duration: 0.55, ease: "power2.in" }, 2.5)
    // A zero slams into its place and the sheet turns.
    .to(q(".zero"), { y: 0, duration: 0.3, ease: "power3.in" }, 2.78)
    .to(q(".zero"), { scaleY: 0.72, transformOrigin: "50% 100%", duration: 0.07, ease: "power1.out" }, 3.08)
    .to(q(".zero"), { scaleY: 1, duration: 0.8, ease: "elastic.out(1.2, 0.4)" }, 3.15)
    .to(q(".digit"), { y: -26, duration: 0.13, ease: "power2.out", stagger: 0.03 }, 3.08)
    .to(q(".digit"), { y: 0, duration: 0.45, ease: "bounce.out", stagger: 0.03 }, 3.21)
    .set(wipe, { attr: { cx: PLACES[2], cy: 780 } }, 3.0)
    .to(wipe, { attr: { r: 1300 }, duration: 0.85, ease: "power2.inOut" }, 3.05)
    // The reason, then the way back.
    .to(q(".tape-1"), { x: 0, duration: 0.6, ease: "expo.out" }, 4.05)
    .fromTo(q(".run-1"), { x: 0 }, { x: -520, duration: 4.4, ease: "none", immediateRender: false }, 4.05)
    .to(q(".tape-2"), { x: 0, duration: 0.6, ease: "expo.out" }, 4.75)
    .fromTo(q(".run-2"), { x: -520 }, { x: 0, duration: 3.7, ease: "none", immediateRender: false }, 4.75)
    // Recovered.
    .to(q(".tape-1"), { x: -1500, duration: 0.5, ease: "expo.in" }, 7.75)
    .to(q(".tape-2"), { x: 1500, duration: 0.5, ease: "expo.in" }, 7.85)
    .set(q(".one"), { y: 700, x: 0, rotation: 0 }, 8)
    .to(q(".zero"), { y: -560, duration: 0.42, ease: "back.in(1.4)" }, 8.25)
    .to(q(".one"), { y: 0, duration: 0.7, ease: "back.out(1.5)" }, 8.5)
    .set(wipe, { attr: { cx: PLACES[2], cy: 80 } }, 8.4)
    .to(wipe, { attr: { r: 0 }, duration: 0.85, ease: "power2.inOut" }, 8.4)
    .to({}, { duration: 0.4 }, 9.4);
  return tl;
}

/** The figures, once per colourway, so the wipe can turn both the sheet and the type. */
function Sheet({ ground, ink }: { ground: string; ink: string }) {
  const glyph = { fontSize: 428, fontWeight: 800, textAnchor: "middle" as const, y: BASE };
  return (
    <g>
      <rect width="1200" height="900" fill={ground} />
      <g fill={ink} transform="scale(1 1.72)">
        <g className="digit"><text {...glyph} x={PLACES[0]}>4</text></g>
        <g className="digit"><text {...glyph} x={PLACES[1]}>,</text></g>
        <g className="one"><g className="digit"><text {...glyph} x={PLACES[2]}>1</text></g></g>
        <g className="zero" transform="translate(0 -560)"><text {...glyph} x={PLACES[2]}>0</text></g>
        <g className="digit"><text {...glyph} x={PLACES[3]}>0</text></g>
        <g className="digit"><text {...glyph} x={PLACES[4]}>0</text></g>
      </g>
    </g>
  );
}

export function CarbonCover({ className = "", label }: { className?: string; label?: string }) {
  const ref = useCoverTimeline<SVGSVGElement>(build);
  const id = useId().replace(/:/g, "");
  return (
    <svg
      ref={ref}
      data-cover
      viewBox="0 0 1200 900"
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 block size-full font-sans ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <clipPath id={`${id}wipe`}><circle className="wipe" cx={PLACES[2]} cy="780" r="0" /></clipPath>
      <Sheet ground={VIOLET} ink={LILAC} />
      <g clipPath={`url(#${id}wipe)`}><Sheet ground={CORAL} ink={INK} /></g>
      {TAPES.map(({ text, fill, ink, y, turn, className: name }, i) => (
        <g key={name} transform={`rotate(${turn} 600 ${y})`}>
          <g className={name} transform={`translate(${i ? -1500 : 1500} 0)`}>
            <clipPath id={`${id}${name}`}><rect x="-160" y={y - 66} width="1520" height="132" /></clipPath>
            <rect x="-160" y={y - 66} width="1520" height="132" fill={fill} />
            <g clipPath={`url(#${id}${name})`}><g className={`run-${i + 1}`}>
              <text x="-140" y={y + 27} fontSize="76" fontWeight="800" letterSpacing="-1.5" fill={ink} style={{ whiteSpace: "pre" }}>
                {Array.from({ length: 5 }, () => text).join("   ●   ")}
              </text>
            </g></g>
          </g>
        </g>
      ))}
    </svg>
  );
}
