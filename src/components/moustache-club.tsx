"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useCoversPaused, useReducedMotion } from "./covers/cover-motion";
import { MARK_PATH } from "./logo-mark";

/**
 * The staff of the footer: five characters with five moustaches, wandering about and doing their jobs. Their eyes
 * follow the pointer, and a click makes one hop and twirl its moustache. Decorative, so hidden from screen readers.
 * They move only while on screen; the pause button stops them and reduced motion leaves them standing still.
 *
 * Each one is drawn standing on (0, 0) and facing right. Parts that move are marked with data-part.
 */
const [COAL, WHITE, LIME, ORANGE, PINK, BLUE, YELLOW] = ["#1e1e1e", "#ffffff", "#cff35b", "#f2602c", "#f39ac0", "#3f6ff2", "#f9cf45"];
const WORLD = { width: 1000, height: 640 };
const EDGE = 150;
/** Resting places along the floor. There are two more than there are characters, so there is always somewhere to go. */
const PLACES = 7;

type Part = Record<string, SVGGraphicsElement>;
type Member = {
  id: string;
  /** Where it stands: its own lane, so nearer ones always pass in front. */
  y: number;
  start: number;
  speed: number;
  /** How long its act lasts, and how each moment of it looks (0 to 1). */
  act: { seconds: number; pose: (part: Part, k: number, count: number) => void };
  body: ReactNode;
};

const wave = (k: number) => Math.sin(k * Math.PI);
const ease = (k: number) => k * k * (3 - 2 * k);
/** 0 to 1 over the first part of the act, held, then back to 0 over the last. */
const hold = (k: number, edge = 0.2) => ease(Math.min(1, k / edge, (1 - k) / edge));
const move = (el: SVGGraphicsElement | undefined, x: number, y: number, turn = 0) => el?.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)})`);

function Legs({ x, hip, foot = 13 }: { x: number; hip: number; foot?: number }) {
  return [-x, x].map((at, i) => (
    <g key={at} transform={`translate(${at} ${-hip})`}>
      <g data-part={`leg${i}`}>
        <path d={`M0 0V${hip - 8}`} stroke={COAL} strokeWidth="11" strokeLinecap="round" />
        <path d={`M-7 ${hip}V${hip - 7}a7 7 0 0 1 7 -7h${foot - 5}a12 12 0 0 1 12 12v2Z`} fill={COAL} />
      </g>
    </g>
  ));
}

function Eyes({ y, gap, size = 13 }: { y: number; gap: number; size?: number }) {
  return (
    <g transform={`translate(8 ${y})`}>
      <g data-part="eyes">
        {[-gap, gap].map((x) => <ellipse key={x} cx={x} rx={size} ry={size * 1.15} fill={WHITE} />)}
        <g data-part="pupils">
          {[-gap, gap].map((x) => <circle key={x} cx={x} r={size * 0.56} fill={COAL} />)}
        </g>
      </g>
    </g>
  );
}

function Moustache({ y, children }: { y: number; children: ReactNode }) {
  return (
    <g transform={`translate(8 ${y})`}>
      <g data-part="moustache">{children}</g>
    </g>
  );
}
const Handlebar = ({ scale }: { scale: number }) => <path d={MARK_PATH} transform={`scale(${scale}) translate(-50 -50.75)`} fill={COAL} />;
const Mirror = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="scale(-1 1)">{children}</g>
  </>
);

const STRONGMAN =
  "M0 -236C62 -236 100 -206 100 -160C100 -112 62 -84 54 -44C52 -32 44 -28 34 -28H-34C-44 -28 -52 -32 -54 -44C-62 -84 -100 -112 -100 -160C-100 -206 -62 -236 0 -236Z";

const MEMBERS: Member[] = [
  {
    id: "strongman",
    y: 392,
    start: 1,
    speed: 46,
    act: {
      seconds: 5,
      // Two slow lifts, trembling at the top.
      pose: (part, k) => {
        const up = hold((k * 2) % 1, 0.3);
        const strain = Math.max(0, (up - 0.9) / 0.1);
        lift(part, up);
        move(part.body, Math.sin(k * 170) * 0.7 * strain, 0);
      },
    },
    body: (
      <>
        <Legs x={26} hip={44} />
        <g data-part="body">
          <clipPath id="strongman-body">
            <path d={STRONGMAN} />
          </clipPath>
          <path d={STRONGMAN} fill={PINK} />
          <g clipPath="url(#strongman-body)">
            <path d="M-110 -122C-60 -122 -52 -88 0 -88C52 -88 60 -122 110 -122V-20H-110Z" fill={WHITE} />
            <path d="M-110 -72H110M-110 -47H110" stroke={COAL} strokeWidth="11" />
          </g>
          <Eyes y={-186} gap={19} />
          <Moustache y={-150}>
            <Mirror>
              <path d="M0 0C10 12 32 14 46 2C57 -8 50 -23 39 -20C31 -17 33 -7 40 -8" fill="none" stroke={COAL} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            </Mirror>
          </Moustache>
          <g fill="none" stroke={PINK} strokeWidth="27" strokeLinecap="round" strokeLinejoin="round">
            <path data-part="armL" d="M-86 -168L-122 -132L-104 -104" />
            <path data-part="armR" d="M86 -168L122 -132L104 -104" />
          </g>
          <g data-part="bar" transform="translate(0 -104)">
            <path d="M-168 0H168" stroke={COAL} strokeWidth="9" strokeLinecap="round" />
            {[-150, 150].map((x) => <circle key={x} cx={x} r="38" fill={COAL} />)}
            {[-150, 150].map((x) => <circle key={x} cx={x} r="9" fill={PINK} />)}
          </g>
        </g>
      </>
    ),
  },
  {
    id: "butler",
    y: 456,
    start: 2 / 6,
    speed: 58,
    act: {
      seconds: 4.4,
      // Lifts the cloche on one of my projects, or on something I baked.
      pose: (part, k, count) => {
        const up = hold(k, 0.16);
        move(part.cloche, -16 * up, -74 * up, -14 * up);
        [0, 1, 2, 3].forEach((i) => part[`dish${i}`]?.setAttribute("opacity", i === count % 4 ? "1" : "0"));
        move(part.dishes, 0, k > 0.2 && k < 0.8 ? -Math.abs(Math.sin(k * 22)) * 5 : 0);
      },
    },
    body: (
      <>
        <Legs x={18} hip={40} />
        <g data-part="body">
          <rect x="-54" y="-292" width="108" height="266" rx="54" fill={LIME} />
          <path d="M-55 -168C-40 -176 -20 -176 0 -166C20 -176 40 -176 55 -168V-80A55 55 0 0 1 -55 -80Z" fill={COAL} />
          <path d="M-20 -173L8 -96L34 -174C22 -175 12 -172 0 -166C-6 -170 -12 -172 -20 -173Z" fill={WHITE} />
          <path d="M8 -160L-14 -173V-147ZM8 -160L30 -173V-147Z" fill={ORANGE} stroke={ORANGE} strokeWidth="5" strokeLinejoin="round" />
          <Eyes y={-240} gap={17} size={12} />
          <Moustache y={-204}><Handlebar scale={2.5} /></Moustache>
          {/* The free arm, folded behind him. */}
          <path d="M-46 -142C-66 -128 -68 -104 -52 -92" fill="none" stroke={COAL} strokeWidth="20" strokeLinecap="round" />
          <g transform="translate(116 -152)">
            <rect x="-62" y="-4" width="124" height="9" rx="4.5" fill={COAL} />
            <g data-part="dishes">
              <g data-part="dish0">
                <path d="M-34 -36H20C28 -36 32 -31 33 -25L36 -10V-8H-38V-32A4 4 0 0 1 -34 -36Z" fill="#22e884" />
                <path d="M-30 -30H-18V-20H-30ZM-12 -30H0V-20H-12ZM6 -30H18V-20H6Z" fill={COAL} />
                <circle cx="-22" cy="-9" r="6" fill={COAL} /><circle cx="20" cy="-9" r="6" fill={COAL} />
              </g>
              <g data-part="dish1" opacity="0">
                <rect x="-22" y="-45" width="44" height="41" rx="6" fill={ORANGE} />
                <path d="M-5 -45H5V-4H-5Z" fill={WHITE} />
              </g>
              <g data-part="dish3" opacity="0">
                <path d="M-17 -26H17L12 -4H-12Z" fill={BLUE} />
                <path d="M-22 -25C-26 -37 -14 -42 -11 -42C-9 -54 9 -54 11 -42C14 -42 26 -37 22 -25Z" fill={PINK} />
                <circle cy="-52" r="5" fill={ORANGE} />
              </g>
              <g data-part="dish2" opacity="0">
                <rect x="-15" y="-52" width="30" height="48" rx="7" fill="#4420c8" />
                <rect x="-10" y="-46" width="20" height="28" rx="2" fill={WHITE} />
              </g>
            </g>
            <g data-part="cloche">
              <path d="M-50 -5A50 46 0 0 1 50 -5Z" fill="#c9c7c0" />
              <path d="M-33 -14A34 31 0 0 1 -12 -39" fill="none" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
              <circle cy="-55" r="7" fill={COAL} />
            </g>
          </g>
          <path d="M44 -142L70 -120L112 -140" fill="none" stroke={COAL} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="114" cy="-140" r="12" fill={WHITE} />
        </g>
      </>
    ),
  },
  {
    id: "gentleman",
    y: 510,
    start: 4 / 6,
    speed: 74,
    act: {
      seconds: 2.6,
      // Tips his hat.
      pose: (part, k) => {
        const up = hold(k, 0.25);
        move(part.hat, 20 * up, -34 * up, 24 * up);
        move(part.body, 0, 0, 7 * up);
      },
    },
    body: (
      <>
        <Legs x={18} hip={34} foot={11} />
        <g data-part="body">
          <rect x="-56" y="-162" width="112" height="140" rx="54" fill={BLUE} />
          <Eyes y={-108} gap={18} size={12} />
          <circle cx="26" cy="-108" r="20" fill="none" stroke={COAL} strokeWidth="5" />
          <path d="M46 -100C55 -88 54 -64 47 -50" fill="none" stroke={COAL} strokeWidth="3" strokeLinecap="round" />
          {/* Waxed to a point at each end, and clear of the monocle above it. */}
          <Moustache y={-66}>
            <Mirror><path d="M0 -5C5 -12 15 -11 22 -5C28 0 34 -4 38 -14C41 1 31 11 18 10C10 9 4 6 0 2Z" fill={COAL} stroke={COAL} strokeWidth="1.5" strokeLinejoin="round" /></Mirror>
          </Moustache>
          <path d="M-48 -70L-74 -58" stroke={BLUE} strokeWidth="18" strokeLinecap="round" />
          <path data-part="cane" d="M-76 6V-58A11 11 0 0 1 -98 -58" fill="none" stroke={COAL} strokeWidth="7" strokeLinecap="round" />
          <g transform="translate(0 -148)">
            <g data-part="hat">
              <path d="M-38 0L-42 -72H42L38 0Z" fill={COAL} />
              <path d="M-39 -20H39L38 -2H-38Z" fill={LIME} />
              <rect x="-62" y="-6" width="124" height="13" rx="6.5" fill={COAL} />
            </g>
          </g>
        </g>
      </>
    ),
  },
  {
    id: "baker",
    y: 548,
    start: 0,
    speed: 40,
    act: {
      seconds: 4.2,
      // Tosses a loaf off his peel, three times.
      pose: (part, k) => {
        const flip = (k * 3) % 1;
        const air = flip < 0.75 ? flip / 0.75 : 1;
        move(part.loaf, 0, -125 * wave(air), 360 * ease(air));
        move(part.peel, 0, 0, flip < 0.12 ? -16 * wave(flip / 0.12) : flip > 0.72 ? 9 * wave((flip - 0.72) / 0.28) : 0);
      },
    },
    body: (
      <>
        <Legs x={30} hip={38} foot={15} />
        <g data-part="body">
          <rect x="-88" y="-206" width="176" height="182" rx="84" fill={ORANGE} />
          <path d="M-50 -84H66V-46C66 -34 54 -25 40 -24H-24C-38 -25 -50 -34 -50 -46Z" fill={WHITE} />
          <path d="M-50 -82L-84 -98M66 -82L86 -96" stroke={WHITE} strokeWidth="7" strokeLinecap="round" />
          <path d="M-46 -196C-84 -206 -84 -258 -44 -256C-38 -284 28 -288 38 -258C80 -262 82 -206 46 -196Z" fill={WHITE} />
          <rect x="-48" y="-207" width="96" height="24" rx="6" fill="#dedbd3" />
          <Eyes y={-148} gap={20} />
          <Moustache y={-112}>
            <path d="M0 -9C-12 -20 -44 -18 -52 16C-34 9 -14 11 0 7C14 11 34 9 52 16C44 -18 12 -20 0 -9Z" fill={COAL} />
          </Moustache>
          <g transform="translate(92 -78)">
            <g data-part="peel">
              <path d="M-12 0H50" stroke="#b97a3c" strokeWidth="10" strokeLinecap="round" />
              <path d="M44 -5H134a6 6 0 0 1 0 11H58C50 6 46 4 44 -5Z" fill="#b97a3c" />
            </g>
            <g transform="translate(92 -22)">
              <g data-part="loaf">
                <path d="M-37 8C-42 -10 -24 -20 0 -20C24 -20 42 -10 37 8C35 15 28 16 22 16H-22C-28 16 -35 15 -37 8Z" fill="#dc8f3f" />
                <path d="M-20 -12L-12 1M-3 -14L5 -1M14 -12L22 1" stroke="#f8dfb0" strokeWidth="5" strokeLinecap="round" />
              </g>
            </g>
          </g>
          <path d="M80 -86L96 -78" stroke={ORANGE} strokeWidth="24" strokeLinecap="round" />
        </g>
      </>
    ),
  },
  {
    id: "tiny",
    y: 604,
    start: 3 / 6,
    speed: 96,
    act: {
      seconds: 3,
      // His moustache is too big for him: it slides off his face and he jumps to get it back.
      pose: (part, k) => {
        const slide = k < 0.6 ? ease(k / 0.6) : Math.max(0, 1 - (k - 0.6) / 0.1);
        const jump = k > 0.6 && k < 0.85 ? wave((k - 0.6) / 0.25) : 0;
        move(part.moustache, 0, 30 * slide, 16 * slide);
        move(part.body, 0, -26 * jump);
      },
    },
    body: (
      <>
        <Legs x={14} hip={26} foot={9} />
        <g data-part="body">
          <rect x="-44" y="-104" width="88" height="88" rx="42" fill={YELLOW} />
          <Eyes y={-76} gap={14} size={10} />
          <Moustache y={-48}><Handlebar scale={3.3} /></Moustache>
        </g>
      </>
    ),
  },
];

/** One character standing still, for use outside the footer: drawn standing on (0, 0) and facing right. */
export function Character({ id }: { id: "strongman" | "butler" | "gentleman" | "baker" | "tiny" }) {
  return MEMBERS.find((m) => m.id === id)?.body;
}

/** The strongman's arms bend to follow the bar. */
function lift(part: Part, up: number) {
  const y = -104 - 178 * up;
  move(part.bar, 0, y);
  const elbow = { x: 122 - 6 * up, y: -132 - 78 * up };
  part.armL?.setAttribute("d", `M-86 -168L${-elbow.x} ${elbow.y}L-104 ${y}`);
  part.armR?.setAttribute("d", `M86 -168L${elbow.x} ${elbow.y}L104 ${y}`);
}

type Actor = Member & {
  root: SVGGraphicsElement;
  part: Part;
  x: number;
  place: number;
  face: number;
  step: number;
  mode: "walk" | "act" | "rest";
  time: number;
  count: number;
  hop: number;
  blink: number;
};

function run(svg: SVGSVGElement) {
  let width = WORLD.width;
  let size = 1;
  const spot = (place: number) => EDGE + (place / (PLACES - 1)) * (width - EDGE * 2);
  const pointer = { x: width / 2, y: 200, seen: false };
  const between = (a: number, b: number) => a + Math.random() * (b - a);
  const actors: Actor[] = MEMBERS.map((member, i) => {
    const root = svg.querySelector<SVGGraphicsElement>(`[data-member="${member.id}"]`)!;
    const part: Part = {};
    root.querySelectorAll<SVGGraphicsElement>("[data-part]").forEach((el) => (part[el.dataset.part!] = el));
    return { ...member, root, part, x: 0, place: i, face: 1, step: 0, mode: "rest", time: -0.5 - i * 0.7, count: 0, hop: 1, blink: between(1, 4) };
  });

  // The world is as wide as the box needs, so nobody is stretched or cut off on any screen.
  const fit = () => {
    const box = svg.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const next = Math.max(560, (box.width / box.height) * WORLD.height);
    const before = width;
    width = next;
    // Smaller on narrow screens, so all five still fit.
    size = Math.min(0.92, Math.max(0.74, width / 1150));
    actors.forEach((a) => {
      if (!a.x) a.place = Math.round(a.start * (PLACES - 1));
      a.x = a.x ? EDGE + ((a.x - EDGE) / (before - EDGE * 2)) * (width - EDGE * 2) : spot(a.place);
    });
    svg.setAttribute("viewBox", `0 0 ${width.toFixed(1)} ${WORLD.height}`);
  };

  const frame = (dt: number) => {
    actors.forEach((a) => {
      const { part } = a;
      a.time += dt;
      if (a.mode === "rest" && a.time > 0) {
        // Somewhere new, far enough to be worth the walk.
        const taken = new Set(actors.map((b) => b.place));
        const free = Array.from({ length: PLACES }, (_, i) => i).filter((i) => !taken.has(i));
        a.place = free[Math.floor(Math.random() * free.length)];
        a.mode = "walk";
      } else if (a.mode === "walk") {
        const to = spot(a.place);
        const way = Math.sign(to - a.x) || 1;
        a.x += way * a.speed * dt;
        a.step += a.speed * dt * 0.085;
        a.face += (way - a.face) * Math.min(1, dt * 9);
        if ((to - a.x) * way <= 0) {
          a.mode = "act";
          a.time = 0;
        }
      } else if (a.mode === "act") {
        const k = Math.min(1, a.time / a.act.seconds);
        a.act.pose(part, k, a.count);
        if (k === 1) {
          a.count += 1;
          a.mode = "rest";
          a.time = -between(0.4, 1.6);
        }
      }
      const walking = a.mode === "walk";
      const swing = walking ? Math.sin(a.step) : 0;
      move(part.leg0, 0, 0, swing * 24);
      move(part.leg1, 0, 0, -swing * 24);
      if (walking) move(part.body, 0, -Math.abs(Math.cos(a.step)) * 5, Math.sin(a.step) * 2.2);

      a.hop = Math.min(1, a.hop + dt / 0.6);
      if (a.hop < 1) part.moustache?.setAttribute("transform", `rotate(${(360 * ease(a.hop)).toFixed(1)})`);
      else if (walking) move(part.moustache, 0, 0, Math.sin(a.step * 2) * 3);

      a.blink -= dt;
      if (a.blink < 0) a.blink = between(2, 5);
      part.eyes?.setAttribute("transform", `scale(1 ${a.blink < 0.12 ? 0.12 : 1})`);
      const flip = Math.abs(a.face) < 0.12 ? 0.12 * (a.face < 0 ? -1 : 1) : a.face;
      const dx = pointer.seen ? pointer.x - a.x : 60 * Math.sign(flip);
      const dy = pointer.seen ? pointer.y - (a.y - 170) : 0;
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(5, far / 14);
      move(part.pupils, (dx / far) * reach * Math.sign(flip), (dy / far) * reach);
      a.root.setAttribute("transform", `translate(${a.x.toFixed(2)} ${(a.y - 46 * wave(a.hop)).toFixed(2)}) scale(${(flip * size).toFixed(3)} ${size.toFixed(3)})`);
      const shade = part.shade ?? svg.querySelector<SVGGraphicsElement>(`[data-shade="${a.id}"]`);
      shade?.setAttribute("transform", `translate(${a.x.toFixed(2)} ${a.y + 4}) scale(${(size * (1 - 0.35 * wave(a.hop))).toFixed(3)})`);
    });
  };

  const onPointer = (e: PointerEvent) => {
    const box = svg.getBoundingClientRect();
    if (!box.height) return;
    pointer.x = ((e.clientX - box.left) / box.width) * width;
    pointer.y = ((e.clientY - box.top) / box.height) * WORLD.height;
    pointer.seen = true;
  };
  const onClick = (e: MouseEvent) => {
    const id = (e.target as Element).closest<SVGElement>("[data-member]")?.dataset.member;
    const actor = actors.find((a) => a.id === id);
    if (actor && actor.hop === 1) actor.hop = 0;
  };
  fit();
  frame(0);
  const resize = new ResizeObserver(fit);
  resize.observe(svg);
  window.addEventListener("pointermove", onPointer, { passive: true });
  svg.addEventListener("click", onClick);
  return {
    frame,
    stop: () => {
      resize.disconnect();
      window.removeEventListener("pointermove", onPointer);
      svg.removeEventListener("click", onClick);
    },
  };
}

export function MoustacheClub({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const paused = useCoversPaused();
  const reduced = useReducedMotion();
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const club = run(svg);
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) club.frame(dt);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    });
    io.observe(svg);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      club.stop();
    };
  }, [reduced]);

  return (
    <svg ref={ref} aria-hidden viewBox={`0 0 ${WORLD.width} ${WORLD.height}`} preserveAspectRatio="xMidYMax meet" className={`block overflow-visible select-none ${className}`}>
      {MEMBERS.map(({ id, y, start }) => (
        <ellipse key={id} data-shade={id} rx={id === "tiny" ? 46 : 84} ry={id === "tiny" ? 8 : 12} fill={COAL} opacity="0.08" transform={`translate(${EDGE + start * (WORLD.width - EDGE * 2)} ${y + 4})`} />
      ))}
      {MEMBERS.map(({ id, y, start, body }) => (
        <g key={id} data-member={id} className="cursor-pointer" transform={`translate(${EDGE + start * (WORLD.width - EDGE * 2)} ${y})`}>
          {body}
        </g>
      ))}
    </svg>
  );
}
