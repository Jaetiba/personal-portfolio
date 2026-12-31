import { BLUE, HAT, INK, LIME, ORANGE, PINK, STONE, YELLOW, type Kind } from "./drawings";
import { pointer } from "./loop";
import { clamp, ez, io, lerp, max, min, seg, T, vis } from "./motion";
import { croissant, P } from "./props";
import { Rig } from "./rig";

/**
 * The footer: the whole crew in five coloured doorways. Every 16 seconds Pip steals Monty's hat, Tank's landing shakes
 * it loose, and Doherty catches it and sends it home. Drawings, words and timings are copied from the approved design.
 */
const { abs, hypot, sin, PI } = Math;

const TALK: Record<Kind, string[]> = {
  doherty: ["Hi, I'm Doherty. How can I help?", "I know where everything is.", "Croissant while you wait?"],
  monty: ["Good day to you.", "Mind the hat.", "I'm not lost, I'm exploring."],
  chef: ["Try one. They're warm.", "Nifemi bakes too, you know.", "Butter fixes most things."],
  tank: ["Watch this.", "That was my light one.", "Did you see that?"],
  pip: ["What? This is mine.", "I was only looking.", "You can't catch me."],
};
export const NAMES: Record<Kind, string> = { doherty: "Doherty", monty: "Monty", chef: "the chef", tank: "Tank", pip: "Pip" };
const KINDS: Kind[] = ["monty", "chef", "tank", "doherty", "pip"];
/** How high each bubble sits above the floor. */
const BUBBLE: Record<Kind, number> = { doherty: 350, monty: 240, chef: 290, tank: 310, pip: 130 };
/** How long someone who was pressed keeps talking, in seconds. */
export const TALKS_FOR = 2.2;

/** Hat stolen, Tank slams the bar, hat caught, hat thrown, hat home. */
const [ST, SL, CA, TH, HO] = [4.6, 8.2, 9.5, 11.2, 12.1];

/** Two drawings: a wide one, and a closer one for narrow windows. */
const LAYOUTS = {
  wide: {
    W: 1440,
    K: 1,
    F: 392,
    at: { monty: 170, chef: 430, doherty: 720, tank: 1060, pip: 1350 },
    doors: [[0, 310, YELLOW, 300], [310, 570, BLUE, 340], [570, 884, PINK, 400], [884, 1236, LIME, 350], [1236, 1440, ORANGE, 230]],
  },
  small: {
    W: 760,
    K: 0.62,
    F: 300,
    at: { monty: 84, chef: 226, doherty: 384, tank: 560, pip: 706 },
    doors: [[0, 166, YELLOW, 250], [166, 298, BLUE, 310], [298, 452, PINK, 400], [452, 668, LIME, 330], [668, 760, ORANGE, 200]],
  },
} as const;

/** Builds the scene into `host`, which `bubble` is positioned in. */
export function stageFooter(host: HTMLElement, bubble: HTMLElement, size: keyof typeof LAYOUTS) {
  const { W, K, F, at, doors } = LAYOUTS[size];
  const R = Object.fromEntries(KINDS.map((k) => [k, new Rig(k, INK)])) as Record<Kind, Rig>;
  const doorways = (doors as readonly (readonly [number, number, string, number])[])
    .map(([a, b, c, h]) => {
      const r = (b - a) / 2;
      const y = F - max(h * K, r + 20);
      return `<path d="M${a} ${F + 2}V${y + r}A${r} ${r} 0 0 1 ${b + 0.5} ${y + r}V${F + 2}Z" fill="${c}"/>`;
    })
    .join("");
  host.innerHTML = `<svg viewBox="0 0 ${W} ${F + 64}" width="100%">${doorways}<path d="M0 ${F}H${W}V${F + 64}H0Z" fill="${STONE}"/>${KINDS.map((k) => `<g data-c="${k}">${R[k].html}</g>`).join("")}<g data-bread>${croissant}</g><g data-tray2>${P.tray}</g><g data-fly><g stroke="${STONE}" stroke-width="10" stroke-linejoin="round">${HAT}</g>${HAT}</g></svg>`;
  for (const k of KINDS) R[k].mount(host);
  const svg = host.querySelector("svg")!;
  const part = (name: string) => host.querySelector<SVGElement>(`[data-${name}]`)!;
  const [fly, bread, trayArt] = [part("fly"), part("bread"), part("tray2")];

  const said: Partial<Record<Kind, number>> = {};
  /** When each was last pressed: in the scene's time, which moves them, and in real time, which ends the bubble. */
  const pressed: Partial<Record<Kind, number>> = {};
  const talked: Partial<Record<Kind, number>> = {};
  let hovered: Kind | null = null;
  let slam = -9;
  let clock = 0;
  let pipX: number = at.pip;

  const say = (k: Kind) => {
    said[k] = ((said[k] ?? -1) + 1) % TALK[k].length;
    bubble.textContent = TALK[k][said[k]];
    bubble.dataset.on = "";
    place();
  };

  /** Puts the bubble over whoever is talking, or takes it away. */
  function place() {
    const real = performance.now() / 1e3;
    const recent = KINDS.filter((k) => real - (talked[k] ?? -99) < TALKS_FOR).sort((a, b) => talked[b]! - talked[a]!)[0];
    const k = hovered ?? recent;
    if (!k) {
      delete bubble.dataset.on;
      return;
    }
    const width = svg.getBoundingClientRect().width;
    const s = width / W;
    const w = bubble.offsetWidth;
    bubble.style.left = `${clamp((k === "pip" ? pipX : at[k]) * s - w / 2, 12, width - w - 12)}px`;
    bubble.style.top = `${(F - BUBBLE[k] * K) * s - bubble.offsetHeight - 12}px`;
  }

  function draw(now: number) {
    clock = now;
    const t = now % 16;
    const [mx, dx, tx]: number[] = [at.monty, at.doherty, at.tank];
    const since = (k: Kind) => now - (pressed[k] ?? -99);
    const bump = (u: number) => (u > 0 && u < 0.62 ? sin((u / 0.62) * PI) * 54 * K : 0);
    /** Tank's landing travels outwards and lifts everyone in turn. */
    const quake = (k: Kind) => {
      const w = (abs(at[k] - tx) / W) * 0.25;
      return max(bump(t - SL - w), bump(now - slam - w));
    };

    const goal = min(tx + 212 * K, W - 46);
    const near = mx + 100 * K;
    let px: number;
    let run = false;
    let flip = false;
    if (t < 3) px = at.pip;
    else if (t < ST) {
      px = lerp(at.pip, near, io((t - 3) / (ST - 3)));
      run = flip = true;
    } else if (t < SL) {
      px = lerp(near, goal, (t - ST) / (SL - ST));
      run = true;
    } else if (t < HO) px = goal;
    else {
      px = lerp(goal, at.pip, io((t - HO) / 1.6));
      run = t < HO + 1.6;
    }
    pipX = px;

    const thr = t > TH - 0.2 && t < TH + 0.3 ? sin(((t - TH + 0.2) / 0.5) * PI) : 0;
    const catchy = t > CA && t < CA + 0.25 ? 14 : 0;
    const tray = [dx + 130 * K, F - (128 + thr * 40 - catchy) * K - quake("doherty") * 0.5];
    const home = [mx, F - 148 * K];
    const head = [px, F + 22 - 108 * K];
    const arc = (a: number[], c: number[], u: number, h: number) => [lerp(a[0], c[0], u), lerp(a[1], c[1], u) - sin(u * PI) * h * K];
    let hat = home;
    let hr = 0;
    if (t >= ST && t < SL + 0.1) {
      const u = ez((t - ST) / 0.25);
      hat = [lerp(home[0], head[0], u), lerp(home[1], head[1], u)];
      hr = sin(now * 22) * 5;
    } else if (t >= ST && t < CA) {
      const u = (t - SL - 0.1) / (CA - SL - 0.1);
      hat = arc(head, [tray[0], tray[1] - 8 * K], u, 230);
      hr = u * 360;
    } else if (t >= ST && t < TH) hat = [tray[0], tray[1] - 8 * K];
    else if (t >= ST && t < HO) {
      const u = (t - TH) / (HO - TH);
      hat = arc([tray[0], tray[1] - 8 * K], home, u, 130);
      hr = -u * 360;
    }
    const gone = t >= ST && t < HO;
    vis(fly, gone);
    if (gone) T(fly, hat[0], hat[1], hr, K);

    const box = svg.getBoundingClientRect();
    const s = box.width / W;
    /** Everyone but Pip watches the hat while it is gone, and the pointer the rest of the time. */
    const look = (k: Kind) => {
      const [vx, vy] = gone && k !== "pip" ? [hat[0] - at[k], hat[1] - F + 200 * K] : [(pointer.x - box.left) / s - at[k], (pointer.y - box.top) / s - F + 170 * K];
      const d = hypot(vx, vy) || 1;
      return [vx / d, vy / d];
    };

    // Monty: polite. Tips his hat, and is lost without it.
    {
      const sh = t > ST ? ez((t - ST) / 0.15) * (1 - ez((t - ST - 2.4) / 0.4)) : 0;
      const a = since("monty");
      const tip = gone ? 0 : hovered === "monty" ? 1 : a < 1.2 ? sin((a / 1.2) * PI) : 0;
      const hop = quake("monty") + sin(seg(t, ST, ST + 0.5) * PI) * 36 * K + sin(seg(t, HO, HO + 0.5) * PI) * 26 * K;
      R.monty.set({
        x: mx,
        y: F,
        s: K,
        t: now,
        shock: sh,
        hop,
        look: look("monty"),
        noHat: gone,
        hatUp: tip * 34,
        hatR: tip * -12,
        armR: tip > 0.05 ? [76, -150 - tip * 34, 16] : t > ST + 2.6 && t < HO ? [96, -172, 14] : [70, -44, -8],
        armL: sh > 0.1 ? [-84, -146, 10] : [-72, -44, 8],
        tw: sin(now * 2) * 3,
        squash: sin(now * 2.6) * 0.08 + sh * 0.3,
      });
    }
    // Chef: warm and busy. Never stops tossing.
    {
      const u = (now * 0.42) % 1;
      const air = u < 0.5 ? sin((u / 0.5) * PI) : 0;
      const cx = at.chef;
      const k = quake("chef");
      R.chef.set({
        x: cx,
        y: F,
        s: K,
        t: now,
        hop: k,
        look: gone ? look("chef") : [0.75, 0.3 - 0.9 * air],
        armR: [112, -100 - air * 14, -12],
        armL: hovered === "chef" ? [-104, -190 + sin(now * 11) * 14, -12] : [-104, -58, 10],
        hatUp: k * 0.5,
        tw: sin(now * 2.3) * 4,
        squash: sin(now * 2.2) * 0.08,
      });
      T(bread, cx + 116 * K, F - (134 + air * 140) * K - k, air ? u * 720 : 0, K * 0.62);
    }
    // Tank: a show-off. When he lands, the whole footer jumps.
    {
      const a = since("tank");
      const story = t > SL - 1 && t < SL + 1.2;
      const c = (now * 0.23) % 1;
      const l = story
        ? ez(seg(t, SL - 1, SL - 0.45)) * (1 - ez(seg(t, SL - 0.12, SL)))
        : a < 1.4
          ? ez(a / 0.3) * (1 - ez((a - 0.33) / 0.12))
          : hovered === "tank"
            ? 1
            : ez(seg(c, 0.6, 0.68)) * (1 - ez(seg(c, 0.92, 0.97)));
      const bar = lerp(-42, -268, l);
      const bend = bar < -190 ? -30 : 18;
      R.tank.set({
        x: tx,
        y: F,
        s: K,
        t: now,
        look: look("tank"),
        bar,
        barR: l > 0.6 ? sin(now * 40) * 1.4 : 0,
        armL: [-88, bar, bend],
        armR: [88, bar, -bend],
        medal: 1,
        squash: l * 0.25 - (t > SL && t < SL + 0.3 ? 0.8 : 0),
        tw: l * sin(now * 12) * 5,
      });
    }
    // Pip: cannot be trusted.
    R.pip.set({
      x: px,
      y: F + 22,
      s: K,
      t: now,
      run,
      flip,
      shock: t > SL + 0.1 ? ez((t - SL - 0.1) / 0.15) * (1 - ez((t - SL - 1.5) / 0.3)) : 0,
      hop: run ? abs(sin(now * 22)) * 8 : quake("pip") + (hovered === "pip" ? abs(sin(now * 9)) * 20 : 0),
      lean: run ? (flip ? -9 : 9) : 0,
      look: run ? [1, 0] : look("pip"),
      armR: t >= ST && t < SL ? [58, -26 + sin(now * 22) * 8, 0] : [52, -16, 0],
      tw: sin(now * 3) * 5,
    });
    // Doherty: front and centre. Calm, kind, fixes everything.
    {
      const a = since("doherty");
      const waving = hovered === "doherty" || a < 1.6;
      const bow = a < 0.9 ? sin((a / 0.9) * PI) : 0;
      R.doherty.set({
        x: dx,
        y: F + 12,
        s: K * 1.12,
        t: now,
        look: look("doherty"),
        hop: quake("doherty") * 0.5,
        lean: bow * 13,
        armL: waving ? [-98 + sin(now * 11) * 16, -222, 10] : [-60, -92, 14],
        armR: [104, -104 - thr * 36 + catchy, -20],
        tw: sin(now * 1.8) * 3 + (waving ? sin(now * 9) * 4 : 0),
        squash: sin(now * 2) * 0.05,
      });
      T(trayArt, tray[0], tray[1], 0, K * 0.8);
    }
    place();
  }

  return {
    draw,
    place,
    /** Each one's group, to listen on. */
    crew: KINDS.map((kind) => ({ kind, el: host.querySelector<SVGGElement>(`[data-c="${kind}"]`)!, body: R[kind].g })),
    hover(k: Kind | null) {
      hovered = k;
      if (k) say(k);
      else place();
    },
    press(k: Kind) {
      pressed[k] = clock;
      talked[k] = performance.now() / 1e3;
      if (k === "tank") slam = clock + 0.45;
      say(k);
    },
  };
}
