"use client";

import gsap from "gsap";
import { useId } from "react";
import { useCoverTimeline } from "./cover-motion";

/**
 * Zenvyra: three listings that look the same. A lens passes over them, two turn out to be ghosts and drift away,
 * and the real one comes to life and earns its shield. Navy pen lines, loops and sparkles from Zenvyra's own home
 * page, on the pale greens and blue of its map.
 */
const C = { navy: "#022658", teal: "#1d9e75", bg: "#f9f9f9", white: "#ffffff", land: "#d8f0e2", land2: "#c5e7d4", water: "#8fd8ee", roof: "#465166", roof2: "#38425a", wall: "#eadcc4", shingle: "#7a5640", brick: "#b8694a", glow: "#ffd366", chair: "#f0b90b" };
const LENS = 128;

/** The centre house: the same drawing twice, once as a plain line drawing and once in colour. */
function House({ colour }: { colour?: boolean }) {
  const f = (c: string) => (colour ? c : C.white);
  return (
    <g strokeLinejoin="round" strokeLinecap="round" stroke={C.navy} strokeWidth="5">
      <path d="M738 392V262H786V440Z" fill={f(C.brick)} />
      <path d="M728 262H796V242H728Z" fill={f("#9c5439")} />
      {colour && <path d="M738 292H786M738 322H786M738 352H786M762 262V292M750 292V322M774 292V322M762 322V352" fill="none" strokeWidth="2" strokeOpacity="0.45" />}
      <path d="M392 470H808V724H392Z" fill={f(C.wall)} />
      {colour && <path d="M392 502H808M392 534H808M392 566H808M392 598H808M392 630H808M392 662H808M392 694H808" fill="none" strokeWidth="2" strokeOpacity="0.18" />}
      <path d="M346 474L424 338H776L854 474Z" fill={f(C.roof)} />
      {colour && <path d="M404 372H796M385 406H815M366 440H834" fill="none" stroke={C.roof2} strokeWidth="4" />}
      <path d="M600 262L724 474H476Z" fill={f(C.shingle)} />
      {colour && <path d="M560 340H640M538 378H662M516 416H684" fill="none" strokeWidth="2.5" strokeOpacity="0.5" />}
      <path d="M448 486L600 226L752 486H716L600 288L484 486Z" fill={C.white} />
      <circle cx="600" cy="400" r="30" fill={colour ? C.glow : C.white} className={colour ? "lit" : ""} />
      <path d="M600 370V430M570 400H630" fill="none" strokeWidth="4" />
      {[[424, 532], [704, 532]].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="72" height="96" fill={colour ? C.glow : C.white} className={colour ? "lit" : ""} />
          <path d={`M${x + 36} ${y}V${y + 96}M${x} ${y + 44}H${x + 72}`} fill="none" strokeWidth="4" />
          <rect x={x - 8} y={y + 96} width="88" height="14" fill={f(C.white)} />
          {colour && <path d={`M${x - 2} ${y + 96}Q${x + 8} ${y + 76} ${x + 18} ${y + 96}Q${x + 28} ${y + 72} ${x + 38} ${y + 96}Q${x + 48} ${y + 76} ${x + 58} ${y + 96}Q${x + 66} ${y + 80} ${x + 74} ${y + 96}Z`} fill={C.teal} strokeWidth="3" />}
        </g>
      ))}
      <path d="M534 520H666V724H534Z" fill={f(C.white)} />
      <path d="M554 540H646V724H554Z" fill={f(C.navy)} />
      <path d="M568 556H632V616H568Z" fill={colour ? C.glow : C.white} className={colour ? "lit" : ""} strokeWidth="4" />
      <circle cx="630" cy="644" r="6" fill={f(C.chair)} strokeWidth="3" />
      <path d="M520 724H680V742H520ZM504 742H696V760H504Z" fill={f("#f3eee4")} />
    </g>
  );
}

/** A small listing, drawn at 0,0 on its plot. Solid as a house; hollow, with eyes, as a ghost. */
const FakeHouse = () => (
  <g strokeLinejoin="round" strokeLinecap="round" stroke={C.navy} strokeWidth="5" fill={C.white}>
    <path d="M44 -172V-216H72V-146Z" />
    <path d="M-92 0V-116H92V0Z" />
    <path d="M-116 -110L0 -226L116 -110Z" />
    <path d="M-22 0V-70H22V0Z" />
    <path d="M-72 -84H-38V-46H-72ZM38 -84H72V-46H38Z" />
    <circle cy="-150" r="17" />
  </g>
);
const Ghost = () => (
  <g strokeLinejoin="round" strokeLinecap="round" stroke={C.navy} strokeWidth="5">
    <path d="M-92 -4V-110H-116L0 -226L116 -110H92V-4Q72 -34 54 -4Q36 26 18 -4Q0 -34 -18 -4Q-36 26 -54 -4Q-72 -34 -92 -4Z" fill="#e4ebf6" />
    <g className="eyes" fill={C.navy} stroke="none">
      <ellipse cx="-32" cy="-104" rx="12" ry="18" />
      <ellipse cx="32" cy="-104" rx="12" ry="18" />
      <circle cx="-28" cy="-110" r="4.5" fill={C.white} />
      <circle cx="36" cy="-110" r="4.5" fill={C.white} />
    </g>
    <ellipse className="mouth" cy="-66" rx="10" ry="12" fill={C.navy} stroke="none" />
  </g>
);

const Tree = ({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="tree" stroke={C.navy} strokeWidth={5 / s} strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 0V-96M0 -44L26 -70M0 -62L-22 -84" fill="none" />
      <path d="M-58 -96C-86 -120 -70 -168 -40 -166C-34 -206 34 -206 40 -166C72 -168 86 -120 58 -96C40 -78 -40 -78 -58 -96Z" fill={fill} />
      <path d="M0 -84V-140M0 -108L18 -126" fill="none" />
    </g>
  </g>
);

const Sparkle = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(10)`}>
    <path className="sparkle" d="M0 -44Q6 -8 32 0Q6 8 0 44Q-6 8 -32 0Q-6 -8 0 -44Z" fill={C.navy} />
  </g>
);

const PLOTS = [214, 986];
const GROUND = 752;

function build(q: (s: string) => Element[]) {
  const lens = { x: -260, y: 980, s: 1 };
  const lensEl = q(".lens")[0];
  const lensClip = q(".lens-clip")[0];
  const colourClip = q(".colour-clip")[0];
  const colour = { r: 0 };
  const draw = () => {
    lensEl.setAttribute("transform", `translate(${lens.x} ${lens.y}) scale(${lens.s})`);
    lensClip.setAttribute("cx", String(lens.x));
    lensClip.setAttribute("cy", String(lens.y));
    lensClip.setAttribute("r", String(LENS * lens.s));
  };
  const drawColour = () => colourClip.setAttribute("r", String(Math.max(0, colour.r)));

  const squiggles = q(".squiggle") as SVGPathElement[];
  gsap.set(squiggles, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(q(".tree"), { scale: 0, transformOrigin: "50% 100%" });
  gsap.set(q(".sparkle"), { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(q(".shield"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
  gsap.set(q(".tick"), { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set(q(".burst"), { opacity: 0 });
  gsap.set(q(".smoke"), { opacity: 0 });
  gsap.set(q(".fake, .hint"), { opacity: 1 });
  gsap.set(q(".escape"), { opacity: 0 });
  gsap.set(q(".lens"), { opacity: 1 });
  draw();
  drawColour();

  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
  const glide = (vars: gsap.TweenVars, at: number) => tl.to(lens, { ease: "power3.inOut", onUpdate: draw, ...vars }, at);

  // The fakes give themselves away a little before the lens arrives.
  tl.to(q(".fake"), { y: -5, duration: 0.5, repeat: 3, yoyo: true, ease: "sine.inOut", stagger: 0.25 }, 0);

  PLOTS.forEach((x, i) => {
    const t = i === 0 ? 0.3 : 3.1;
    const n = i + 1;
    glide({ x, y: GROUND - 116, duration: i === 0 ? 1.15 : 1.25 }, t);
    if (i === 1) tl.to(lens, { y: "-=90", duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
    // Caught: it blinks, jumps out of the lens and drifts off.
    tl.to(q(`.hint-${n} .eyes`), { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.09, repeat: 3, yoyo: true }, t + 1.35)
      .set(q(`.fake-${n}, .hint-${n}`), { opacity: 0 }, t + 1.85)
      .set(q(`.escape-${n}`), { opacity: 1, y: 0, x: 0, rotation: 0, scale: 1, transformOrigin: "50% 60%" }, t + 1.85)
      .to(q(`.escape-${n}`), { scaleX: 1.2, scaleY: 0.82, duration: 0.14, ease: "power2.out" }, t + 1.85)
      .to(q(`.escape-${n}`), { scaleX: 0.88, scaleY: 1.16, y: -70, duration: 0.24, ease: "power2.out" }, t + 1.99)
      .to(q(`.escape-${n}`), { scaleX: 1, scaleY: 1, y: -640, duration: 1.7, ease: "power1.in" }, t + 2.23)
      .to(q(`.escape-${n}`), { x: i === 0 ? -46 : 46, rotation: i === 0 ? -9 : 9, duration: 0.42, repeat: 3, yoyo: true, ease: "sine.inOut" }, t + 2.23)
      .to(q(`.escape-${n}`), { opacity: 0, duration: 0.5 }, t + 3.35);
  });

  // The real one: colour floods out from the lens.
  glide({ x: 600, y: 520, s: 1.25, duration: 1.25 }, 5.95);
  tl.set(colourClip, { attr: { cx: 600, cy: 520 } }, 5.9)
    .to(colour, { r: LENS * 1.2, duration: 0.5, ease: "power2.out", onUpdate: drawColour }, 7.1)
    .to(q(".lens-ring"), { stroke: C.teal, duration: 0.3 }, 7.2)
    .to(colour, { r: 620, duration: 1.1, ease: "power2.inOut", onUpdate: drawColour }, 7.85);
  glide({ s: 3.4, duration: 1.0, ease: "power2.in" }, 7.85);
  tl.to(q(".lens"), { opacity: 0, duration: 0.45 }, 8.25)
    .to(q(".real"), { scaleY: 1.045, scaleX: 0.985, svgOrigin: "600 752", duration: 0.2, ease: "power2.out" }, 8.45)
    .to(q(".real"), { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1.1, 0.4)" }, 8.65)
    .to(q(".tree"), { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.55)", stagger: 0.09 }, 8.5)
    // The shield lands.
    .set(q(".shield"), { scale: 2.6, rotation: -24 }, 9.0)
    .to(q(".shield"), { opacity: 1, duration: 0.1 }, 9.0)
    .to(q(".shield"), { scale: 1, rotation: 0, duration: 0.42, ease: "power4.in" }, 9.0)
    .to(q(".scene"), { y: 7, duration: 0.06, yoyo: true, repeat: 1, ease: "none" }, 9.42)
    .set(q(".burst"), { opacity: 1 }, 9.42)
    .fromTo(q(".burst"), { strokeDasharray: "0 1", strokeDashoffset: 0 }, { strokeDasharray: "0.6 1", duration: 0.2, ease: "power2.out" }, 9.42)
    .to(q(".burst"), { strokeDashoffset: -1, duration: 0.35, ease: "power2.in" }, 9.62)
    .to(q(".tick"), { strokeDashoffset: 0, duration: 0.35, ease: "power2.out" }, 9.5)
    .to(squiggles, { strokeDashoffset: 0, duration: 1.7, ease: "power2.inOut", stagger: 0.12 }, 9.3)
    .to(q(".sparkle"), { scale: 1, duration: 0.6, ease: "back.out(2.8)", stagger: 0.1 }, 9.75)
    .to(q(".sparkle"), { scale: 0.72, duration: 0.5, repeat: 5, yoyo: true, ease: "sine.inOut", stagger: 0.12 }, 10.5);
  q(".smoke").forEach((s, i) => {
    tl.fromTo(s, { x: 0, y: 0, scale: 0.3, opacity: 0, transformOrigin: "50% 50%" }, { x: 34 + i * 8, y: -96, scale: 1.15, opacity: 0.9, duration: 1.1, ease: "power1.out" }, 9.6 + i * 0.75)
      .to(s, { y: -132, opacity: 0, duration: 0.6, ease: "none" }, 10.7 + i * 0.75);
  });

  // Reset: new listings appear, and the check starts again.
  const end = 14.1;
  tl.to(squiggles, { strokeDashoffset: -1, duration: 0.8, ease: "power2.in" }, end)
    .to(q(".sparkle"), { scale: 0, duration: 0.3, overwrite: "auto" }, end)
    .to(q(".shield"), { scale: 0, duration: 0.35, ease: "back.in(2)" }, end + 0.15)
    .to(q(".tree"), { scale: 0, duration: 0.4, ease: "back.in(1.6)", stagger: 0.04 }, end + 0.2)
    .to(colour, { r: 0, duration: 0.7, ease: "power2.inOut", onUpdate: drawColour }, end + 0.3)
    .set(q(".hint"), { opacity: 1 }, end + 0.7)
    .fromTo(q(".fake"), { opacity: 0, scale: 0.6, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)", stagger: 0.12, immediateRender: false }, end + 0.7);
  return tl;
}

export function ZenvyraCover({ className = "", label }: { className?: string; label?: string }) {
  const ref = useCoverTimeline(build);
  const id = useId().replace(/:/g, "");
  return (
    <svg
      ref={ref}
      viewBox="0 0 1200 900"
      preserveAspectRatio="xMidYMid slice"
      className={`block size-full ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <clipPath id={`${id}lens`}><circle className="lens-clip" cx="-400" cy="0" r={LENS} /></clipPath>
        <clipPath id={`${id}colour`}><circle className="colour-clip" cx="600" cy="520" r="620" /></clipPath>
      </defs>
      <rect width="1200" height="900" fill={C.bg} />

      <g className="scene">
        {/* The map underfoot */}
        <path d="M-20 716C180 676 380 690 600 684C840 678 1020 672 1220 712V920H-20Z" fill={C.land} />
        <path d="M-20 790C160 752 330 780 470 812C640 850 760 800 900 790C1040 780 1140 800 1220 786V920H-20Z" fill={C.land2} />
        <path d="M640 920C700 850 830 836 940 846C1050 856 1140 834 1220 840V920Z" fill={C.water} />
        <g fill="none" strokeLinecap="round">
          <path d="M600 756C604 800 540 820 470 850C420 872 400 900 396 930M-20 838C140 800 300 800 480 846M600 780C720 776 900 772 1220 748" stroke="#a9bfd0" strokeWidth="26" />
          <path d="M600 756C604 800 540 820 470 850C420 872 400 900 396 930M-20 838C140 800 300 800 480 846M600 780C720 776 900 772 1220 748" stroke={C.white} strokeWidth="20" />
        </g>

        {/* Zenvyra's own pen loops */}
        <g fill="none" stroke={C.navy} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path className="squiggle" pathLength={1} d="M1030 -10C980 40 984 128 1046 150C1110 172 1150 108 1104 82C1056 56 1022 128 1072 168C1112 200 1170 190 1214 166" />
          <path className="squiggle" pathLength={1} d="M-14 196C40 176 84 210 74 250C64 288 14 276 30 238C48 196 128 196 158 240C178 268 168 300 150 318" />
        </g>
        <Sparkle x={356} y={210} s={1.15} />
        <Sparkle x={302} y={270} s={0.6} />
        <Sparkle x={1000} y={356} s={0.7} />

        <Tree x={318} y={748} s={0.72} fill="#7cc9a4" />
        <Tree x={196} y={756} s={1.18} fill={C.teal} />
        <Tree x={92} y={752} s={0.8} fill="#7cc9a4" />
        <Tree x={918} y={748} s={0.8} fill="#7cc9a4" />
        <Tree x={1034} y={756} s={1.24} fill={C.teal} />

        <g fill={C.white} stroke={C.navy} strokeWidth="4">
          {[0, 1, 2].map((i) => <circle key={i} className="smoke" cx="764" cy="222" r={19 - i * 2} opacity="0" />)}
        </g>
        <g className="real">
          <House />
          <g clipPath={`url(#${id}colour)`}><House colour /></g>
        </g>

        {PLOTS.map((x, i) => (
          <g key={x} transform={`translate(${x} ${GROUND})`}>
            <g className={`fake fake-${i + 1}`} opacity="0"><FakeHouse /></g>
          </g>
        ))}
        {/* What the lens sees */}
        <g clipPath={`url(#${id}lens)`}>
          {PLOTS.map((x, i) => (
            <g key={x} className={`hint hint-${i + 1}`} opacity="0">
              <rect x={x - 180} y={GROUND - 330} width="360" height="420" fill="#c9d6ec" />
              <g transform={`translate(${x} ${GROUND})`}><Ghost /></g>
            </g>
          ))}
        </g>
        {PLOTS.map((x, i) => (
          <g key={x} transform={`translate(${x} ${GROUND})`}>
            <g className={`escape escape-${i + 1}`} opacity="0"><Ghost /></g>
          </g>
        ))}

        {/* The shield */}
        <g transform="translate(872 404)">
          <g stroke={C.teal} strokeWidth="9" strokeLinecap="round" fill="none">
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI) / 6;
              return <path key={i} className="burst" pathLength={1} opacity="0" d={`M${(Math.cos(a) * 112).toFixed(1)} ${(Math.sin(a) * 118).toFixed(1)}L${(Math.cos(a) * 172).toFixed(1)} ${(Math.sin(a) * 178).toFixed(1)}`} />;
            })}
          </g>
          <g className="shield" strokeLinejoin="round" strokeLinecap="round">
            <path d="M0 -98C30 -74 58 -66 84 -66V-4C84 48 46 82 0 102C-46 82 -84 48 -84 -4V-66C-58 -66 -30 -74 0 -98Z" fill={C.white} stroke={C.navy} strokeWidth="6" />
            <path d="M0 -76C24 -58 46 -51 66 -50V-4C66 36 38 64 0 81C-38 64 -66 36 -66 -4V-50C-46 -51 -24 -58 0 -76Z" fill={C.teal} />
            <path className="tick" pathLength={1} d="M-32 2L-8 27L36 -22" fill="none" stroke={C.white} strokeWidth="15" />
          </g>
        </g>
      </g>

      {/* The lens */}
      <g className="lens" opacity="0" transform="translate(-400 0)">
        <path d="M94 94L190 190" stroke={C.navy} strokeWidth="34" strokeLinecap="round" />
        <path d="M150 150L190 190" stroke={C.chair} strokeWidth="18" strokeLinecap="round" />
        <circle className="lens-ring" r={LENS} fill="none" stroke={C.navy} strokeWidth="15" />
        <path d="M-88 -44A98 98 0 0 1 -34 -92" fill="none" stroke={C.white} strokeWidth="11" strokeLinecap="round" />
      </g>
    </svg>
  );
}
