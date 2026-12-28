"use client";

import gsap from "gsap";
import { circle, panel, shield } from "./shapes";
import { createStage, Stage, type CoverProps } from "./stage";
import type { Palette } from "./light-field";

/**
 * Zenvyra: a permit number is typed, the field closes into a scan, the scan becomes a shield as the light turns
 * from navy to teal, and the shield opens into a verified agent card.
 */
const NAVY = "#022658";
const TEAL = "#1d9e75";
const PERMIT = "LAS-2026-0481";
const ROWS = ["License type", "LASRERA permit", "ESVARBON registration"];
const BEFORE: Palette = ["#010a1e", "#02235a", "#0d4fa8", "#5b9bee"];
const AFTER: Palette = ["#01231d", "#075244", "#17a277", "#6fe3b6"];
const [FIELD, DOT, SHIELD, CARD] = [0, 1, 2, 3];
const SHAPES = [panel(700, 148, 50), circle(92), shield(372), panel(640, 452, 56)];

function build(q: (s: string) => Element[], root: SVGSVGElement) {
  const { tl, morph, light, onDraw, render, press, ping } = createStage(q, root, [BEFORE, AFTER], SHAPES);
  const typed = q(".typed")[0] as SVGTextElement;
  const text = { chars: 0 };
  onDraw(() => {
    const now = PERMIT.slice(0, Math.round(text.chars));
    if (typed.textContent === now) return;
    typed.textContent = now;
    q(".caret")[0].setAttribute("x", String(-290 + (now ? typed.getComputedTextLength() + 6 : 0)));
  });

  gsap.set(q(".field, .placeholder"), { opacity: 1 });
  gsap.set(q(".scan, .echo, .badge, .part, .ring"), { opacity: 0 });
  // Set once, outside the timeline: an origin set inside it is lost when the timeline repeats.
  gsap.set(q(".badge, .tick"), { transformOrigin: "50% 50%" });
  gsap.set(q(".scan"), { svgOrigin: "0 0" });
  gsap.set(q(".check"), { strokeDasharray: 1, strokeDashoffset: 1.02, x: 0, y: 0, scale: 1, stroke: TEAL, svgOrigin: "0 0" });

  tl.to(q(".caret"), { opacity: 0, duration: 0.01, repeat: 3, repeatDelay: 0.3, yoyo: true }, 0.1)
    .set(q(".caret"), { opacity: 1 }, 1.4)
    .set(q(".placeholder"), { opacity: 0 }, 1.42)
    .to(text, { chars: PERMIT.length, duration: 1.15, ease: "none" }, 1.4);
  press(".submit", 2.85);
  tl.to(q(".field"), { opacity: 0, duration: 0.2, ease: "power1.out" }, 3.1);
  morph(FIELD, DOT, 3.12, 0.8);
  tl.fromTo(q(".scan"), { opacity: 0, rotation: -90 }, { opacity: 1, rotation: 90, duration: 0.6, ease: "power2.in", immediateRender: false }, 3.6)
    .to(q(".scan"), { rotation: 630, duration: 1.35, ease: "none" }, 4.2)
    .to(q(".scan"), { opacity: 0, duration: 0.2 }, 5.4);
  ping(".ring", 3.8, 4.6, 2.1, 0.42);
  morph(DOT, SHIELD, 5.42, 1.05, "elastic.out(1, 0.75)");
  light(1, 5.4, 1.7);
  tl.to(q(".check"), { strokeDashoffset: 0, duration: 0.55, ease: "power3.inOut" }, 5.72);
  ping(".echo", 5.65, 1.75, 1.6, 0.2);
  morph(SHIELD, CARD, 7.6, 0.95);
  tl.to(q(".check"), { x: 100, y: -140, scale: 0.17, duration: 0.95, ease: "expo.inOut" }, 7.6)
    .to(q(".check"), { stroke: "#ffffff", duration: 0.2 }, 8.15)
    .fromTo(q(".badge"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.7)", immediateRender: false }, 8.1)
    .fromTo(q(".part"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.09, immediateRender: false }, 8.2)
    .fromTo(q(".tick"), { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(2.4)", stagger: 0.16, immediateRender: false }, 8.8)
    .to(q(".part, .badge, .check"), { opacity: 0, duration: 0.25, ease: "power1.out" }, 11.6)
    .set(text, { chars: 0 }, 11.7)
    .set(q(".placeholder"), { opacity: 1 }, 11.7);
  light(0, 11.55, 1.5);
  morph(CARD, FIELD, 11.75, 0.95);
  tl.to(q(".field"), { opacity: 1, duration: 0.4 }, 12.45).to({}, { duration: 0.2 }, 13);
  render();
  return tl;
}

export function ZenvyraCover(props: CoverProps) {
  return (
    <Stage
      {...props}
      build={build}
      still={SHAPES[SHIELD]}
      palette={AFTER}
      behind={
        <g fill="none" stroke="#ffffff" strokeWidth="2">
          {[0, 1, 2].map((i) => <circle key={i} className="ring" r="92" opacity="0" vectorEffect="non-scaling-stroke" />)}
          {[0, 1].map((i) => <path key={i} className="echo" d="M0 -186C40 -156 82 -143 123 -141C145 -140 156 -126 156 -104V-15C156 78 100 141 26 179C9 187 -9 187 -26 179C-100 141 -156 78 -156 -15V-104C-156 -126 -145 -140 -123 -141C-82 -143 -40 -156 0 -186Z" opacity="0" vectorEffect="non-scaling-stroke" />)}
        </g>
      }
    >
      <g className="field" opacity="0" fontSize="46" fontWeight="500" letterSpacing="-0.5">
        <text className="placeholder" x="-278" y="16" fill="#8b98ab">Permit number</text>
        <text className="typed" x="-290" y="16" fill={NAVY} />
        <rect className="caret" x="-290" y="-29" width="4" height="58" rx="2" fill={TEAL} />
        <g transform="translate(276 0)">
          <g className="submit">
            <rect x="-46" y="-46" width="92" height="92" rx="30" fill={NAVY} />
            <path d="M0 -23C7 -17 14 -15 20 -15V0C20 12 11 20 0 24C-11 20 -20 12 -20 0V-15C-14 -15 -7 -17 0 -23Z" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinejoin="round" />
          </g>
        </g>
      </g>
      <g className="scan" opacity="0">
        <circle r="54" fill="none" stroke="#dfe7ee" strokeWidth="9" />
        <circle r="54" fill="none" stroke={TEAL} strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray="0.28 1" />
      </g>
      <g className="badge" opacity="0">
        <rect x="66" y="-170" width="200" height="60" rx="30" fill={TEAL} />
        <text x="122" y="-130" fontSize="29" letterSpacing="-0.2" fill="#ffffff">Verified</text>
      </g>
      <g className="part" opacity="0">
        <circle cx="-218" cy="-140" r="46" fill={NAVY} />
        <circle cx="-218" cy="-152" r="15" fill="#a5e3cb" />
        <path d="M-246 -114A28 24 0 0 1 -190 -114Z" fill="#a5e3cb" />
        <rect x="-148" y="-166" width="176" height="20" rx="10" fill={NAVY} />
        <rect x="-148" y="-132" width="112" height="16" rx="8" fill="#c9d3df" />
      </g>
      {ROWS.map((row, i) => (
        <g key={row} className="part" opacity="0">
          <path d={`M-264 ${-60 + i * 82}H264`} stroke="#dfe6ee" strokeWidth="2" />
          <text x="-264" y={-8 + i * 82} fontSize="33" fontWeight="500" letterSpacing="-0.3" fill={NAVY}>{row}</text>
          <g transform={`translate(246 ${-19 + i * 82})`}>
            <g className="tick">
              <circle r="19" fill={TEAL} fillOpacity="0.14" />
              <path d="M-8 0.5L-2.5 6L8.5 -5.5" fill="none" stroke={TEAL} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      ))}
      {/* Drawn on the shield, then carried to the badge */}
      <path className="check" d="M-62 6L-18 50L66 -42" pathLength={1} fill="none" stroke={TEAL} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
    </Stage>
  );
}
