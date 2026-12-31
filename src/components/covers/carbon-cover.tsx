"use client";

import gsap from "gsap";
import { useId, type ReactNode } from "react";
import { useCoverTimeline } from "./cover-motion";

/**
 * Carbon: the redesigned loan screen, working. The limit rolls down by $100 and the app says why straight away. The
 * next loan is repaid on time and the limit rolls back.
 */
const VIOLET = "#4420c8";
const INK = "#0d0b14";
const SOFT = "#77738a";
const TINT = "#f1eeff";
const [LEFT, RIGHT] = [352, 848];
const SIZE = 80;
const STEP = 96; // from one figure to the next on a rolling column
// Each figure of $4,100.00: where it sits, and whether it rolls.
const FIGURES: { x: number; text?: string; digit?: number }[] = [
  { x: 374, text: "$" }, { x: 421, digit: 4 }, { x: 454, text: "," }, { x: 487, digit: 1 }, { x: 534, digit: 0 }, { x: 581, digit: 0 }, { x: 613, text: "." }, { x: 645, digit: 0 }, { x: 692, digit: 0 },
];
const STRIP = [...Array(10).keys(), 0, 1];

function build(q: (s: string) => Element[]) {
  const tl = gsap.timeline({ repeat: -1 });
  const columns = q(".column");
  const y = (row: number) => -row * STEP;
  // Column order: 4 | 1 0 0 | 0 0. The first never moves; the others roll, right to left.
  const [hundreds, ...rest] = columns.slice(1);
  gsap.set(hundreds, { y: y(11) });
  gsap.set(rest, { y: y(10) });
  gsap.set(q(".below"), { y: 0 });
  gsap.set(q(".reason"), { autoAlpha: 0, y: -18, scale: 0.97, transformOrigin: "50% 0%" });
  gsap.set(q(".less, .more"), { autoAlpha: 0, scale: 0.6, transformOrigin: "0% 50%" });
  gsap.set(q(".paid"), { autoAlpha: 0, scale: 0.8, transformOrigin: "100% 50%" });
  gsap.set(q(".due"), { autoAlpha: 1 });
  gsap.set(q(".camera"), { scale: 1.1, svgOrigin: "600 120" });
  gsap.set(q(".tap"), { autoAlpha: 0, scale: 1.6, transformOrigin: "50% 50%" });
  const smooth = "expo.inOut";

  // The limit drops.
  tl.to(q(".camera"), { scale: 1.32, duration: 1.7, ease: "power3.inOut" }, 0.7)
    .to(hundreds, { y: y(10), duration: 1.1, ease: smooth }, 1.45)
    .to(rest, { y: y(0), duration: 1.3, ease: smooth, stagger: { each: 0.07, from: "end" } }, 1.2)
    .to(q(".less"), { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.7)" }, 2.55)
    // And says why.
    .to(q(".below"), { y: 128, duration: 0.8, ease: "power3.inOut" }, 3.0)
    .to(q(".reason"), { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out" }, 3.3)
    // The next loan is paid on time.
    .to(q(".camera"), { scale: 1.1, duration: 1.5, ease: "power3.inOut" }, 5.6)
    .to(q(".tap"), { autoAlpha: 0.9, scale: 1, duration: 0.35, ease: "power2.out" }, 6.75)
    .to(q(".tap"), { autoAlpha: 0, scale: 1.5, duration: 0.45, ease: "power2.out" }, 7.15)
    .to(q(".due"), { autoAlpha: 0, duration: 0.15 }, 7.12)
    .to(q(".paid"), { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" }, 7.14)
    // And the limit comes back.
    .to(q(".less"), { autoAlpha: 0, scale: 0.6, duration: 0.25, ease: "power2.in" }, 7.8)
    .set(hundreds, { y: y(0) }, 7.9)
    .to(hundreds, { y: y(1), duration: 1, ease: smooth }, 8.2)
    .to(rest, { y: y(10), duration: 1.3, ease: smooth, stagger: { each: 0.07, from: "end" } }, 7.95)
    .to(q(".more"), { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.7)" }, 9.1)
    .to(q(".reason"), { autoAlpha: 0, y: -18, scale: 0.97, duration: 0.35, ease: "power2.in" }, 8.3)
    .to(q(".below"), { y: 0, duration: 0.8, ease: "power3.inOut" }, 8.45)
    .to(q(".more"), { autoAlpha: 0, duration: 0.3 }, 11)
    .to(q(".paid"), { autoAlpha: 0, duration: 0.3 }, 10.9)
    .to(q(".due"), { autoAlpha: 1, duration: 0.3 }, 11)
    .to({}, { duration: 0.1 }, 11.4);
  return tl;
}

const middle = { textAnchor: "middle" as const };

function Badge({ text, fill, ink, width, className }: { text: string; fill: string; ink: string; width: number; className?: string }) {
  return (
    <g className={className} opacity={className === "due" ? 0 : undefined}>
      <rect x={RIGHT - width} y="-21" width={width} height="42" rx="21" fill={fill} />
      <text x={RIGHT - width / 2} y="7" fontSize="20" fontWeight="600" fill={ink} {...middle}>{text}</text>
    </g>
  );
}

function Row({ y, amount, date, children }: { y: number; amount: string; date: string; children: ReactNode }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <text x={LEFT} y="-4" fontSize="27" fontWeight="600" letterSpacing="-0.4" fill={INK}>{amount}</text>
      <text x={LEFT} y="26" fontSize="19" fill={SOFT}>{date}</text>
      {children}
      <rect x={LEFT} y="52" width={RIGHT - LEFT} height="1.5" fill="#eceaf2" />
    </g>
  );
}

/** `tall` is the same phone for a 3:4.4 box, showing more of its screen: all four repayments from the redesign. */
export function CarbonCover({ className = "", label, tall }: { className?: string; label?: string; tall?: boolean }) {
  const ref = useCoverTimeline<SVGSVGElement>(build);
  const id = useId().replace(/:/g, "");
  return (
    <svg
      ref={ref}
      data-cover
      viewBox={tall ? "170 10 860 1261.33" : "0 0 1200 900"}
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 block size-full font-sans ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <radialGradient id={`${id}ground`} cx="50%" cy="42%" r="75%">
          <stop offset="0" stopColor="#5a35e6" />
          <stop offset="1" stopColor={VIOLET} />
        </radialGradient>
        <linearGradient id={`${id}edge`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8f8b99" />
          <stop offset="0.5" stopColor="#3a3742" />
          <stop offset="1" stopColor="#8f8b99" />
        </linearGradient>
        <filter id={`${id}shadow`} x="-30%" y="-10%" width="160%" height="130%">
          <feGaussianBlur stdDeviation="38" />
        </filter>
        <linearGradient id={`${id}fade`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000000" />
          <stop offset="0.2" stopColor="#ffffff" />
          <stop offset="0.8" stopColor="#ffffff" />
          <stop offset="1" stopColor="#000000" />
        </linearGradient>
        <mask id={`${id}figures`} maskUnits="userSpaceOnUse" x={LEFT - 10} y="274" width="380" height="110">
          <rect x={LEFT - 10} y="274" width="380" height="110" fill={`url(#${id}fade)`} />
        </mask>
      </defs>
      <rect width="1200" height={tall ? 1280 : 900} fill={`url(#${id}ground)`} />
      <g className="camera" transform="translate(-60 -12) scale(1.1)">
        <rect x="316" y="170" width="568" height="1000" rx="90" fill="#1c0a66" opacity="0.55" filter={`url(#${id}shadow)`} />
        <rect x="296" y="112" width="608" height="1200" rx="92" fill={`url(#${id}edge)`} />
        <rect x="300" y="116" width="600" height="1200" rx="88" fill="#0a0910" />
        <rect x="314" y="130" width="572" height="1200" rx="75" fill="#ffffff" />
        <rect x="530" y="150" width="140" height="38" rx="19" fill="#0a0910" />
        <text x="404" y="177" fontSize="22" fontWeight="600" fill={INK} {...middle}>9:41</text>
        <g transform="translate(772 160)" fill={INK}>
          <rect x="0" y="0" width="38" height="19" rx="6" fill="none" stroke={INK} strokeWidth="2" opacity="0.45" />
          <rect x="4" y="4" width="26" height="11" rx="3" />
          <rect x="40.5" y="6" width="3" height="7" rx="1.5" opacity="0.45" />
        </g>

        <text x={LEFT} y="266" fontSize="24" fontWeight="500" fill={SOFT}>Loan limit</text>
        <g mask={`url(#${id}figures)`} fontSize={SIZE} fontWeight="700" fill={INK} {...middle}>
          {FIGURES.map(({ x, text, digit }) =>
            text ? (
              <text key={x} x={x} y="356">{text}</text>
            ) : (
              <g key={x} className="column" transform={`translate(0 ${-digit! * STEP})`}>
                {STRIP.map((n, row) => <text key={row} x={x} y={356 + row * STEP}>{n}</text>)}
              </g>
            ),
          )}
        </g>
        {(["less", "more"] as const).map((name) => (
          <g key={name} className={name} opacity="0">
            <rect x="738" y="310" width="98" height="40" rx="20" fill={name === "less" ? INK : VIOLET} />
            <text x="787" y="337" fontSize="21" fontWeight="600" fill="#ffffff" {...middle}>{name === "less" ? "−$100" : "+$100"}</text>
          </g>
        ))}

        <g className="reason" opacity="0">
          <rect x={LEFT} y="396" width={RIGHT - LEFT} height="104" rx="22" fill={TINT} />
          <circle cx={LEFT + 48} cy="448" r="22" fill={VIOLET} />
          <path d={`M${LEFT + 48} 446v10`} stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx={LEFT + 48} cy="438.5" r="2.7" fill="#ffffff" />
          <text x={LEFT + 90} y="440" fontSize="25" fontWeight="600" letterSpacing="-0.3" fill={INK}>Repaid 4 days late</text>
          <text x={LEFT + 90} y="472" fontSize="22" fill={SOFT}>Pay on time to recover it.</text>
        </g>

        <g className="below">
          <rect x={LEFT} y="400" width={RIGHT - LEFT} height="78" rx="18" fill={INK} />
          <text x="600" y="448" fontSize="25" fontWeight="600" fill="#ffffff" {...middle}>Get a loan now</text>
          <text x={LEFT} y="546" fontSize="29" fontWeight="600" letterSpacing="-0.5" fill={INK}>Repayment history</text>
          {tall && (
            <Row y={606} amount="$2,000.00" date="Due 15/09/26">
              <Badge text="Active" fill="#eceaf2" ink={INK} width={94} />
            </Row>
          )}
          <Row y={tall ? 706 : 606} amount="$1,070.00" date="Due 01/10/26">
            <Badge className="due" text="Due" fill="#eceaf2" ink={INK} width={74} />
            <Badge className="paid" text="Paid on time" fill={VIOLET} ink="#ffffff" width={146} />
            <circle className="tap" cx={RIGHT - 38} r="34" fill={VIOLET} fillOpacity="0.28" opacity="0" />
          </Row>
          <Row y={tall ? 806 : 706} amount="$600.00" date="Due 15/08/26, settled 19/08/26">
            <Badge text="Late" fill="#eceaf2" ink={INK} width={78} />
          </Row>
          {tall && (
            <Row y={906} amount="$745.00" date="Due 01/08/26">
              <Badge text="Overdue" fill={INK} ink="#ffffff" width={112} />
            </Row>
          )}
        </g>
      </g>
    </svg>
  );
}
