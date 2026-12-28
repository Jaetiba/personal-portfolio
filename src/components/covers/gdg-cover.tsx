"use client";

import gsap from "gsap";
import { useId } from "react";
import { useCoverTimeline } from "./cover-motion";

/**
 * GDG on Campus CU: the chapter with no front door. Brand shapes fall into place as a building, the missing door
 * arrives (404 becomes 200), it opens, and people walk in one colour short and come out in full colour.
 * Flat fills and thick black outlines, like the track scenes on the site itself.
 */
const C = { ink: "#1e1e1e", paper: "#f2f2f2", white: "#fdfdfd", blue: "#4286f5", yellow: "#f8d44c", green: "#85db82", pink: "#ed82ae", nude: "#f6dde0", orange: "#edae3c" };
const DOOR = { left: 474, right: 726, top: 356, bottom: 760 };

/** Door leaf, hinged on the left and swinging inwards. `p` is 0 shut, 1 open. */
function doorAt(p: number) {
  const width = (DOOR.right - DOOR.left) * (1 - 0.72 * p);
  const drop = 34 * p;
  const at = (u: number, v: number): [number, number] => {
    const top = DOOR.top + drop * u;
    const bottom = DOOR.bottom - drop * u;
    return [DOOR.left + width * u, top + (bottom - top) * v];
  };
  const quad = (u0: number, v0: number, u1: number, v1: number) =>
    [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map((pt) => pt.map((n) => n.toFixed(1)).join(",")).join(" ");
  return { leaf: quad(0, 0, 1, 1), pane: quad(0.16, 0.1, 0.84, 0.44), panel: quad(0.16, 0.54, 0.84, 0.9), knob: at(0.87, 0.49), squash: 1 - 0.6 * p };
}
const OPEN = doorAt(1);

function Person({ className, fill, x, y, scale = 1 }: { className: string; fill: string; x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={className} opacity={className === "walker" ? 0 : undefined}>
        <path d="M-46 0V-14A46 50 0 0 1 46 -14V0Z" fill={fill} />
        <circle cy={-94} r={29} fill={fill} />
      </g>
    </g>
  );
}

const Star = ({ x, y, r, className = "" }: { x: number; y: number; r: number; className?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className}>
      <path d={[0, 45, 90, 135].map((a) => {
        const [c, s] = [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r];
        return `M${(-c).toFixed(1)} ${(-s).toFixed(1)}L${c.toFixed(1)} ${s.toFixed(1)}`;
      }).join("")} fill="none" />
    </g>
  </g>
);

function build(q: (s: string) => Element[]) {
  const blocks = q(".block");
  const door = { p: 0 };
  const [leaf, pane, panel, knob] = [".leaf", ".pane", ".panel", ".knob"].map((s) => q(s)[0]);
  const drawDoor = () => {
    const d = doorAt(door.p);
    leaf.setAttribute("points", d.leaf);
    pane.setAttribute("points", d.pane);
    panel.setAttribute("points", d.panel);
    knob.setAttribute("cx", String(d.knob[0]));
    knob.setAttribute("cy", String(d.knob[1]));
    knob.setAttribute("rx", String(11 * d.squash));
  };
  // Where each piece waits before it falls into place: x, y, rotation.
  const scatter = [[-330, -190, -38], [-150, -330, 60], [70, -360, -24], [330, -250, 32], [390, -60, -30], [-380, 40, 26], [390, 60, -22], [-340, 180, -30], [360, 190, 34]];

  gsap.set(q(".walker"), { opacity: 0 });
  gsap.set(q(".resident"), { y: 190 });
  gsap.set(q(".roof-person"), { y: 170 });
  gsap.set(q(".spark"), { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(q(".spill"), { opacity: 0 });
  gsap.set(q(".ok"), { opacity: 0 });
  gsap.set(q(".missing, .not-found"), { opacity: 1 });
  gsap.set(q(".door"), { y: -40, opacity: 0 });
  gsap.set(q(".doorway-light"), { opacity: 0 });
  gsap.set(q(".bush"), { scaleY: 0, transformOrigin: "50% 100%" });
  door.p = 0;
  drawDoor();

  const intro = gsap.timeline();
  intro
    .from(q(".ground"), { scaleX: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "power3.inOut" }, 0)
    .from(blocks, {
      x: (i) => scatter[i % scatter.length][0],
      y: (i) => scatter[i % scatter.length][1],
      rotation: (i) => scatter[i % scatter.length][2],
      transformOrigin: "50% 50%",
      duration: 1.05,
      ease: "back.out(1.25)",
      stagger: 0.085,
    }, 0.25)
    .from(q(".frame"), { opacity: 0, duration: 0.3 }, 1.1)
    .to(q(".bush"), { scaleY: 1, duration: 0.6, ease: "back.out(2)", stagger: 0.12 }, 1.3)
    // 404: there is no door.
    .from(q(".chip"), { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(2.2)" }, 1.45)
    .to(q(".chip"), { x: 7, duration: 0.06, repeat: 7, yoyo: true, ease: "none" }, 2.05)
    .set(q(".chip"), { x: 0 })
    // The door arrives.
    .to(q(".door"), { opacity: 1, duration: 0.15 }, 2.75)
    .to(q(".door"), { y: 0, duration: 0.55, ease: "bounce.out" }, 2.75)
    .set(q(".missing"), { opacity: 0 }, 2.8)
    .to(q(".chip"), { scaleY: 0, duration: 0.12, ease: "power2.in" }, 3.2)
    .set(q(".not-found"), { opacity: 0 })
    .set(q(".ok"), { opacity: 1 })
    .to(q(".chip"), { scaleY: 1, duration: 0.35, ease: "back.out(3)" });

  const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
  loop
    .set(q(".doorway-light"), { opacity: 1 }, 0)
    .to(door, { p: 1, duration: 0.95, ease: "power3.inOut", onUpdate: drawDoor }, 0.1)
    .to(q(".spill"), { opacity: 1, duration: 0.6 }, 0.45);

  const walkers = q(".walker");
  const homes = [q(".resident-1"), q(".resident-2"), q(".roof-person")];
  const from = [-520, 520, -520];
  walkers.forEach((w, i) => {
    const t = 0.35 + i * 0.85;
    loop
      .set(w, { x: from[i], y: 0, scale: 1, opacity: 1, transformOrigin: "50% 100%" }, t)
      .to(w, { x: 0, duration: 1.35, ease: "power1.inOut" }, t)
      .fromTo(w, { rotation: -4 }, { rotation: 4, duration: 0.17, repeat: 7, yoyo: true, ease: "sine.inOut" }, t)
      .to(w, { y: -9, duration: 0.17, repeat: 7, yoyo: true, ease: "sine.out" }, t)
      .to(w, { rotation: 0, scale: 0.72, y: -26, duration: 0.42, ease: "power2.in" }, t + 1.37)
      .to(w, { opacity: 0, duration: 0.14 }, t + 1.66)
      .to(homes[i], { y: 0, duration: 0.7, ease: "back.out(1.9)" }, t + 2.0);
  });

  loop
    // Everyone is home: the whole building hops.
    .to(blocks, { y: -20, duration: 0.2, ease: "power2.out", stagger: 0.045 }, 4.75)
    .to(blocks, { y: 0, duration: 0.5, ease: "bounce.out", stagger: 0.045 }, 4.95)
    .to(q(".spark"), { scale: 1, duration: 0.55, ease: "back.out(2.6)", stagger: 0.07 }, 4.75)
    .to(q(".spark"), { rotation: 90, duration: 3, ease: "none" }, 4.75)
    .to(q(".resident, .roof-person"), { rotation: 5, transformOrigin: "50% 100%", duration: 0.22, repeat: 5, yoyo: true, ease: "sine.inOut", stagger: 0.08 }, 5.0)
    // Reset, so the next group can arrive.
    .to(q(".spark"), { scale: 0, duration: 0.3, ease: "power2.in", stagger: 0.03 }, 8.1)
    .to(q(".resident"), { y: 190, rotation: 0, duration: 0.45, ease: "back.in(1.4)", stagger: 0.08 }, 8.3)
    .to(q(".roof-person"), { y: 170, rotation: 0, duration: 0.45, ease: "back.in(1.4)" }, 8.4)
    .to(q(".spill"), { opacity: 0, duration: 0.45 }, 8.65)
    .to(door, { p: 0, duration: 0.7, ease: "power3.inOut", onUpdate: drawDoor }, 8.6);
  loop.set(q(".spark"), { rotation: 0 });

  // The globe turns for as long as the cover plays.
  const all = gsap.timeline();
  all.add(intro, 0).add(loop, 3.75);
  all.fromTo(q(".meridian"), { attr: { rx: 62 } }, { attr: { rx: 4 }, duration: 1.5, repeat: 400, yoyo: true, ease: "sine.inOut" }, 0);
  return all;
}

export function GdgCover({ className = "", label }: { className?: string; label?: string }) {
  const ref = useCoverTimeline<SVGSVGElement>(build);
  const id = useId().replace(/:/g, "");
  return (
    <svg
      ref={ref}
      data-cover
      viewBox="0 0 1200 900"
      preserveAspectRatio="xMidYMid slice"
      className={`block size-full ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <pattern id={`${id}grid`} width="48" height="48" patternUnits="userSpaceOnUse" x="24" y="12">
          <path d="M48 0H0V48" fill="none" stroke="#dfdfdf" strokeWidth="2" />
        </pattern>
        <clipPath id={`${id}w1`}><rect x="232" y="332" width="196" height="196" rx="28" /></clipPath>
        <clipPath id={`${id}w2`}><rect x="772" y="332" width="196" height="196" rx="28" /></clipPath>
        <clipPath id={`${id}roof`}><path d="M430 -80H770V185H430Z" /></clipPath>
      </defs>
      <rect width="1200" height="900" fill={C.paper} />
      <rect width="1200" height="900" fill={`url(#${id}grid)`} />

      <g transform="translate(0 20)" stroke={C.ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        {/* Light spilling out of the open door */}
        <path className="spill" d="M474 760H726L890 900H310Z" fill={C.yellow} stroke="none" fillOpacity="0.75" />

        {/* The third arrival, up on the roof */}
        <g clipPath={`url(#${id}roof)`}>
          <Person className="roof-person" fill={C.blue} x={600} y={160} scale={0.84} />
        </g>

        <g className="block">
          <path d="M250 130H410Q430 130 430 150V200Q430 220 410 220H372Q352 220 352 240V290Q352 310 332 310H250Q230 310 230 290V150Q230 130 250 130Z" fill={C.green} />
        </g>
        <g className="block">
          <path d="M505 130A55 55 0 0 1 552.5 157.3A55 55 0 0 1 647.5 157.3A55 55 0 0 1 695 130A55 55 0 0 1 695 240A55 55 0 0 1 647.5 212.7A55 55 0 0 1 552.5 212.7A55 55 0 0 1 505 240A55 55 0 0 1 505 130Z" fill={C.yellow} />
        </g>
        <g className="block"><circle cx="392" cy="272" r="37" fill={C.pink} /></g>
        <g className="block"><rect x="770" y="130" width="200" height="86" rx="43" fill={C.orange} /></g>
        <g className="block">
          <path d="M806 236H862L826 310H770Z M914 236H970L934 310H878Z" fill={C.green} />
        </g>
        <g className="block">
          <rect x="230" y="330" width="200" height="200" rx="30" fill={C.nude} />
          <g clipPath={`url(#${id}w1)`}><Person className="resident resident-1" fill={C.green} x={330} y={530} scale={1.12} /></g>
          <rect x="230" y="330" width="200" height="200" rx="30" fill="none" />
        </g>
        <g className="block">
          <rect x="770" y="330" width="200" height="200" rx="30" fill={C.yellow} />
          <g clipPath={`url(#${id}w2)`}><Person className="resident resident-2" fill={C.pink} x={870} y={530} scale={1.12} /></g>
          <rect x="770" y="330" width="200" height="200" rx="30" fill="none" />
        </g>
        <g className="block">
          <rect x="230" y="550" width="200" height="210" rx="30" fill={C.blue} />
          <g fill="none" stroke={C.white}>
            <circle cx="330" cy="655" r="62" />
            <ellipse className="meridian" cx="330" cy="655" rx="28" ry="62" />
            <path d="M275 627H385M275 683H385" />
          </g>
        </g>
        <g className="block">
          <rect x="770" y="550" width="200" height="210" rx="30" fill={C.pink} />
          <path d="M838 598Q814 598 814 622V638Q814 655 797 655Q814 655 814 672V688Q814 712 838 712M902 598Q926 598 926 622V638Q926 655 943 655Q926 655 926 672V688Q926 712 902 712" fill="none" />
          <Star x={870} y={655} r={22} />
        </g>

        {/* Doorway */}
        <g className="frame">
          <rect x="450" y="330" width="300" height="430" rx="26" fill={C.white} />
          <rect x="474" y="356" width="252" height="404" fill={C.paper} />
          <rect className="missing" x="486" y="368" width="228" height="386" rx="10" fill="none" strokeDasharray="4 18" opacity="0" />
          {/* The hall inside: a lit back wall, a floor that leads in, and bunting. */}
          <g className="doorway-light">
            <rect x="474" y="356" width="252" height="404" fill={C.yellow} />
            <path d="M560 420H680V690H560Z" fill="#fdeaa4" strokeWidth="4" />
            <path d="M474 356L560 420M726 356L680 420M474 760L560 690H680L726 760" fill="none" strokeWidth="4" />
            <path d="M560 690H680L726 760H474Z" fill={C.orange} strokeWidth="4" />
            <path d="M560 438Q620 490 680 438" fill="none" strokeWidth="4" />
            <path d="M578 452L586 486L606 465Z" fill={C.pink} strokeWidth="4" />
            <path d="M609 466L620 498L633 465Z" fill={C.blue} strokeWidth="4" />
            <path d="M637 463L656 482L662 451Z" fill={C.green} strokeWidth="4" />
          </g>
        </g>
        <g className="door">
          <polygon className="leaf" points={OPEN.leaf} fill={C.blue} />
          <polygon className="pane" points={OPEN.pane} fill={C.white} />
          <polygon className="panel" points={OPEN.panel} fill="#2f6fd9" />
          <ellipse className="knob" cx={OPEN.knob[0]} cy={OPEN.knob[1]} rx={11 * OPEN.squash} ry="11" fill={C.yellow} />
        </g>
        {/* Walkers start off to the side; without the timeline they stay hidden. */}
        {[0, 1, 2].map((i) => (
          <Person key={i} className="walker" fill={C.white} x={640} y={760} />
        ))}

        {/* Status over the door */}
        <g className="chip">
          <rect x="516" y="262" width="168" height="54" rx="27" fill={C.ink} />
          <g fontFamily="var(--font-mono)" fontSize="28" fontWeight="600" textAnchor="middle" stroke="none">
            <text className="not-found" x="600" y="299" fill={C.pink} opacity="0">404</text>
            <text className="ok" x="600" y="299" fill={C.green}>200 OK</text>
          </g>
        </g>

        <path className="ground" d="M70 760H1130" fill="none" />
        <path className="bush" d="M84 760V738A32 32 0 0 1 148 738A32 32 0 0 1 212 738V760Z" fill={C.green} />
        <path className="bush" d="M988 760V738A32 32 0 0 1 1052 738A32 32 0 0 1 1116 738V760Z" fill={C.orange} />

        <Star className="spark" x={142} y={210} r={38} />
        <Star className="spark" x={1064} y={176} r={46} />
        <Star className="spark" x={1090} y={450} r={24} />
        <Star className="spark" x={112} y={470} r={26} />
      </g>
    </svg>
  );
}
