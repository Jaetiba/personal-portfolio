"use client";

import gsap from "gsap";
import { useId } from "react";
import { useCoverTimeline } from "./cover-motion";

/**
 * Shuttlers: a bus and one sentence about it. It is 8 minutes away, then the signal drops and all that is left is an
 * outline, then it comes back with an honest range, and in the end it reaches the stop.
 */
const GREEN = "#22e884";
const INK = "#0b1510";
const ROAD = 742;
// The bus, drawn from its back wheel line; it faces right.
const BODY = "M34 0H540C574 0 592 18 600 50L622 142C626 158 628 172 628 188V214C628 228 618 238 604 238H26C12 238 0 228 0 212V34C0 14 14 0 34 0Z";
const WINDOWS = [30, 142, 254];
const LINES = ["8 min away", "off the map", "7 to 9 min away", "here"];

function Wheel({ x, ghost }: { x: number; ghost?: boolean }) {
  return ghost ? (
    <circle cx={x} cy="238" r="42" fill={GREEN} stroke={INK} strokeWidth="6" strokeDasharray="14 12" />
  ) : (
    <g>
      <circle cx={x} cy="238" r="52" fill="#ffffff" />
      <circle cx={x} cy="238" r="42" fill={INK} />
      <g className="wheel">
        <circle cx={x} cy="238" r="21" fill="none" stroke="#ffffff" strokeWidth="6" strokeDasharray="19 7.39" />
        <circle cx={x} cy="238" r="7" fill="#ffffff" />
      </g>
    </g>
  );
}

function build(q: (s: string) => Element[]) {
  const tl = gsap.timeline({ repeat: -1 });
  const lines = q(".line");
  const say = (from: number, to: number, at: number) => {
    if (from >= 0) tl.to(lines[from], { y: -46, autoAlpha: 0, duration: 0.28, ease: "power2.in" }, at);
    tl.fromTo(lines[to], { y: 52, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" }, at + 0.24);
  };
  gsap.set(lines, { autoAlpha: 0 });
  gsap.set(q(".stop"), { x: 760 });
  gsap.set(q(".solid"), { attr: { x: -20 } });
  gsap.set(q(".outline"), { attr: { x: 660 } });
  const move = { road: 0 };
  const drive = () => {
    gsap.set(q(".dashes"), { x: -(move.road % 120) });
    gsap.set(q(".wheel"), { rotation: move.road / 0.733, transformOrigin: "50% 50%" });
  };

  tl.fromTo(q(".bus"), { x: -760 }, { x: 0, duration: 1.5, ease: "power3.out" }, 0)
    .fromTo(q(".shake"), { y: 0 }, { y: -4, duration: 0.22, repeat: 37, yoyo: true, ease: "sine.inOut" }, 0)
    .to(move, { road: 4600, duration: 8.4, ease: "none", onUpdate: drive }, 0)
    .to(move, { road: 5000, duration: 1.5, ease: "power2.out", onUpdate: drive }, 8.4);
  say(-1, 0, 0.35);
  // The signal goes: the bus is wiped away to its outline, front to back, and later filled in again.
  tl.to(q(".solid"), { attr: { x: -720 }, duration: 0.8, ease: "power2.inOut" }, 3)
    .to(q(".outline"), { attr: { x: -40 }, duration: 0.8, ease: "power2.inOut" }, 3);
  say(0, 1, 3);
  tl.to(q(".solid"), { attr: { x: -20 }, duration: 0.8, ease: "power2.inOut" }, 5.6)
    .to(q(".outline"), { attr: { x: 660 }, duration: 0.8, ease: "power2.inOut" }, 5.6);
  say(1, 2, 5.6);
  tl.to(q(".stop"), { x: 0, duration: 1.6, ease: "power2.out" }, 8.3);
  say(2, 3, 9);
  tl.to(q(".bus"), { x: 1300, duration: 1.2, ease: "power3.in" }, 11.3)
    .to(q(".stop"), { x: -1300, duration: 1.2, ease: "power3.in" }, 11.5)
    .to(move, { road: 6200, duration: 1.2, ease: "power2.in", onUpdate: drive }, 11.3)
    .to(lines[3], { y: -46, autoAlpha: 0, duration: 0.28, ease: "power2.in" }, 12.2)
    .to({}, { duration: 0.1 }, 12.7);
  return tl;
}

/** `tall` is the same scene for a 4:5 box: bigger words above, the stop nearer the bus, and a deeper road. */
export function ShuttlersCover({ className = "", label, tall }: { className?: string; label?: string; tall?: boolean }) {
  const ref = useCoverTimeline<SVGSVGElement>(build);
  const id = useId().replace(/:/g, "");
  return (
    <svg
      ref={ref}
      data-cover
      viewBox={tall ? "0 -250 1000 1250" : "0 0 1200 900"}
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 block size-full font-sans ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <clipPath id={`${id}solid`}><rect className="solid" x="-20" y="-20" width="700" height="340" /></clipPath>
        <clipPath id={`${id}outline`}><rect className="outline" x="660" y="-20" width="720" height="340" /></clipPath>
      </defs>
      <rect y="-250" width="1200" height="1250" fill={GREEN} />

      <g fontSize="112" fontWeight="600" letterSpacing="-4" fill={INK} transform={tall ? "translate(-6 -290) scale(1.07)" : undefined}>
        <text x="84" y="212">Your bus is</text>
        {LINES.map((line, i) => (
          <text key={line} className="line" x="84" y="326" opacity={i === 2 ? 1 : 0}>{line}</text>
        ))}
      </g>

      <rect y={ROAD} width="1200" height={tall ? 260 : 160} fill={INK} />
      <g className="dashes" fill={GREEN}>
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 120 + 20} y={ROAD + 56} width="64" height="8" rx="4" />)}
      </g>

      {/* Someone waiting at the stop. */}
      <g transform={tall ? "translate(-150 0)" : undefined}>
      <g className="stop" fill={INK}>
        <rect x="1000" y="452" width="10" height={ROAD - 452} />
        <circle cx="1005" cy="440" r="46" />
        <path d="M987 428a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v24a5 5 0 0 1-5 5v4h-7v-4h-12v4h-7v-4a5 5 0 0 1-5-5zM993 428v12h24v-12z" fill={GREEN} fillRule="evenodd" />
        <circle cx="1088" cy="572" r="27" />
        <path d={`M1050 ${ROAD}V648a38 38 0 0 1 76 0V${ROAD}Z`} />
      </g>
      </g>

      <g transform={`translate(84 ${ROAD - 280})`}>
        <g className="bus">
          <g className="shake">
            <g clipPath={`url(#${id}outline)`} fill="none" stroke={INK} strokeWidth="6" strokeDasharray="16 13" strokeLinecap="round">
              <path d={BODY} />
              {WINDOWS.map((x) => <rect key={x} x={x} y="36" width="96" height="80" rx="12" />)}
              <path d="M478 36H532C548 36 558 44 562 58L576 116H478Z" />
            </g>
            <g clipPath={`url(#${id}outline)`}>
              <Wheel x={130} ghost />
              <Wheel x={530} ghost />
            </g>
            <g clipPath={`url(#${id}solid)`}>
              <path d={BODY} fill="#ffffff" />
              {WINDOWS.map((x) => <rect key={x} x={x} y="36" width="96" height="80" rx="12" fill={INK} />)}
              <rect x="370" y="36" width="88" height="186" rx="12" fill={INK} />
              <path d="M414 36V222" stroke="#ffffff" strokeWidth="6" />
              <path d="M490 36H532C548 36 558 44 562 58L576 116H490a12 12 0 0 1-12-12V48a12 12 0 0 1 12-12Z" fill={INK} />
              <rect x="0" y="150" width="358" height="16" fill={GREEN} />
              <rect x="596" y="172" width="32" height="26" rx="8" fill={GREEN} />
              <Wheel x={130} />
              <Wheel x={530} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
