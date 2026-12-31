import { BLUE, CREAM, DARKWOOD, GREY, HAT, INK, LIME, ORANGE, PINK, STONE, WOOD, YELLOW, type Kind } from "./drawings";
import { pointer } from "./loop";
import { back, clamp, ez, io, lerp, max, min, seg, T, vis } from "./motion";
import { croissant, onTray, P } from "./props";
import { Rig, type Pose } from "./rig";

/**
 * The footer: the crew wander past five coloured doorways, each with their own business. Every 46 seconds Pip steals
 * Monty's hat, Doherty stops him, and Pip hands it over. The hat is always on a head or in a hand. Drawings, routes,
 * words and timings are copied from the approved design.
 */
const { abs, hypot, sin, PI } = Math;

const TALK: Record<Kind, string[]> = {
  doherty: ["Hi, I'm Doherty. How can I help?", "I know where everything is.", "Croissant while you wait?"],
  monty: ["Good day to you.", "Mind the hat.", "I'm not lost, I'm exploring."],
  chef: ["Try one. They're warm.", "Nifemi bakes too, you know.", "Butter fixes most things."],
  tank: ["Watch this.", "That was my light one.", "Did you see that?"],
  pip: ["What? I live here.", "I was only looking.", "You can't catch me."],
};
export const NAMES: Record<Kind, string> = { doherty: "Doherty", monty: "Monty", chef: "the chef", tank: "Tank", pip: "Pip" };
/** Back to front. */
const KINDS: Kind[] = ["chef", "tank", "monty", "doherty", "pip"];
/** How high each bubble sits above their feet. */
const BUBBLE: Record<Kind, number> = { doherty: 352, monty: 240, chef: 290, tank: 310, pip: 120 };
/** How long someone who was pressed keeps talking, in seconds. */
export const TALKS_FOR = 2.2;

/** Tank's barbell seen from the side: one bar and two plates at each end, with the crew's pale edge around it. */
const BARBELL = (() => {
  const end = (d: 1 | -1) =>
    [[112, 20, 88], [136, 15, 58]].map(([x, w, h]) => `<rect x="${d > 0 ? x : -x - w}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2.5}"/>`).join("");
  const shape = `<rect x="-162" y="-4.5" width="324" height="9" rx="4.5"/>${end(-1)}${end(1)}`;
  return `<g fill="${STONE}" stroke="${STONE}" stroke-width="9" stroke-linejoin="round">${shape}</g><g fill="${INK}">${shape}</g>`;
})();

/** Pip's idea: a bulb that switches on. Its foot sits at 0. */
const BULB = (() => {
  const shape = "M-13 -20C-13 -30 -27 -36 -27 -54A27 27 0 0 1 27 -54C27 -36 13 -30 13 -20Z";
  return `<path d="${shape}M-12 -20H12V-2H-12Z" fill="${STONE}" stroke="${STONE}" stroke-width="16" stroke-linejoin="round"/><path data-rays d="M0 -94V-106M-31 -84L-40 -93M31 -84L40 -93M-43 -54H-56M43 -54H56" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path data-glass d="${shape}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-9 -54L-3 -46L3 -54L9 -46" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="-14" y="-20" width="28" height="10" rx="4" fill="${GREY}" stroke="${INK}" stroke-width="5"/><rect x="-9" y="-9" width="18" height="8" rx="4" fill="${INK}"/>`;
})();

/** Chef's worktable, on wheels, with its top at BENCH. */
const BENCH = -44;
const TABLE = (() => {
  const shape = (top: string, legs: string, wheels: string) =>
    `<path d="M-74 ${BENCH + 8}V-12M74 ${BENCH + 8}V-12" stroke="${legs}" stroke-width="12"/><circle cx="-74" cy="-8" r="9" fill="${wheels}"/><circle cx="74" cy="-8" r="9" fill="${wheels}"/><rect x="-94" y="${BENCH}" width="188" height="14" rx="7" fill="${top}"/>`;
  return `<g stroke="${STONE}" stroke-width="9">${shape(STONE, STONE, STONE).replaceAll('stroke-width="12"', 'stroke-width="21"')}</g>${shape(WOOD, DARKWOOD, INK)}`;
})();

/** Dough sitting on the table: half its width, and how high its left and right sides are. */
const dough = (w: number, l: number, r: number) =>
  `M${-w + 6} 0C${-w * 1.18} ${-l * 0.55} ${-w * 0.78} ${-l * 1.12} ${-w * 0.4} ${-l}C${-w * 0.15} ${-l * 0.94} ${w * 0.15} ${-r * 0.94} ${w * 0.4} ${-r}C${w * 0.78} ${-r * 1.12} ${w * 1.18} ${-r * 0.55} ${w - 6} 0Z`;

/** The whole story, in seconds. */
const LEN = 46;
/** Pip takes the hat, gives it up, Doherty has it, puts it back, and it is home. */
const [SNATCH, GIVE, GAVE, PUT, HOME] = [23.35, 26.9, 27.7, 30.2, 31];

/** Two drawings: a wide one, and a closer one for narrow windows. */
const LAYOUTS = {
  wide: {
    W: 1440,
    K: 1,
    F: 400,
    doors: [[0, 310, YELLOW, 300], [310, 570, BLUE, 340], [570, 884, PINK, 390], [884, 1236, LIME, 350], [1236, 1440, ORANGE, 230]],
  },
  small: {
    W: 760,
    K: 0.6,
    F: 290,
    doors: [[0, 166, YELLOW, 250], [166, 298, BLUE, 310], [298, 452, PINK, 390], [452, 668, LIME, 330], [668, 760, ORANGE, 200]],
  },
} as const;

/** Where everyone walks: [second, x]. Two equal places in a row mean they stop there. */
function routes(W: number, K: number): Record<Kind, number[][]> {
  const x = (v: number) => (v * W) / 1440;
  const doherty = x(790);
  const pip = doherty - 150 * K;
  const monty = pip - 150 * K;
  const robbed = x(300);
  const grab = robbed + 92 * K;
  /** As far left as Chef can stand with his whole body on the page. */
  const edge = max(x(104), 104 * K);
  return {
    monty: [[0, x(170)], [1.5, x(170)], [5, x(330)], [8.5, x(330)], [11, x(420)], [15, x(420)], [17, robbed], [24.9, robbed], [26.6, monty], [34, monty], [38, x(220)], [41, x(220)], [43, x(170)], [LEN, x(170)]],
    chef: [[0, x(430)], [2, x(430)], [5, x(560)], [8, x(560)], [14.5, edge], [36, edge], [40, x(430)], [LEN, x(430)]],
    tank: [[0, x(1060)], [7, x(1060)], [9.5, x(1180)], [16, x(1180)], [19, x(1060)], [LEN, x(1060)]],
    doherty: [[0, x(720)], [2.5, x(720)], [5.5, x(900)], [8.5, x(900)], [13, x(640)], [16, x(640)], [18.5, doherty], [28.6, doherty], [30, monty + 172 * K], [34, monty + 172 * K], [37, x(720)], [LEN, x(720)]],
    pip: [[0, x(1350)], [4, x(1350)], [5.5, x(1270)], [7, x(1270)], [8, x(1350)], [15.5, x(1350)], [18.6, x(960)], [19.8, x(960)], [22.6, grab], [23.7, grab], [25.2, pip], [28, pip], [34.5, x(1350)], [LEN, x(1350)]],
  };
}

function along(route: number[][], time: number) {
  const t = ((time % LEN) + LEN) % LEN;
  for (let i = 1; i < route.length; i++) {
    if (t > route[i][0]) continue;
    const u = seg(t, route[i - 1][0], route[i][0]);
    return lerp(route[i - 1][1], route[i][1], u < 0.5 ? u + -sin(u * 2 * PI) * 0.06 : u - sin(u * 2 * PI) * 0.06);
  }
  return route[route.length - 1][1];
}

/** Builds the scene into `host`, which `bubble` is positioned in. */
export function stageFooter(host: HTMLElement, bubble: HTMLElement, size: keyof typeof LAYOUTS) {
  const { W, K, F, doors } = LAYOUTS[size];
  const route = routes(W, K);
  /** How far down the pavement each one walks. */
  const Y: Record<Kind, number> = { chef: F + 4, tank: F + 2, monty: F + 12, doherty: F + 22, pip: F + 36 };
  const R = Object.fromEntries(KINDS.map((k) => [k, new Rig(k, INK, true)])) as Record<Kind, Rig>;
  const doorways = (doors as readonly (readonly [number, number, string, number])[])
    .map(([a, b, c, h]) => {
      const r = (b - a) / 2;
      const y = F - max(h * K, r + 20);
      return `<path d="M${a} ${F}V${y + r}A${r} ${r} 0 0 1 ${b + 0.5} ${y + r}V${F}Z" fill="${c}"/>`;
    })
    .join("");
  const person = (k: Kind) => `<g data-c="${k}">${R[k].html}</g>`;
  // What they carry never gets in the way of the pointer.
  const held = 'pointer-events="none"';
  host.innerHTML = `<svg viewBox="0 -20 ${W} ${F + 100}" width="100%">${doorways}<path d="M0 ${F}H${W}V${F + 80}H0Z" fill="${STONE}"/><g data-c="chef">${R.chef.html}<g data-bench>${TABLE}<g data-flour fill="#fff"><circle/><circle/><circle/><circle/></g><g data-dough><path fill="${CREAM}"/><path fill="none" stroke="#EBC98B" stroke-width="4" stroke-linecap="round"/></g></g><g data-hands fill="none" stroke="${ORANGE}" stroke-width="24" stroke-linecap="round"><path/><path/></g></g>${person("tank")}${person("monty")}${person("doherty")}<g data-tray2 ${held}>${P.tray}<g transform="translate(0 ${-onTray(0.86)}) scale(.86)">${croissant}</g></g><g data-fly ${held}>${HAT}</g>${person("pip")}<g data-idea ${held}>${BULB}</g></svg>`;
  for (const k of KINDS) R[k].mount(host);
  R.tank.p.bar.innerHTML = BARBELL;
  const svg = host.querySelector("svg")!;
  const part = (name: string) => host.querySelector<SVGElement>(`[data-${name}]`)!;
  const [fly, tray] = [part("fly"), part("tray2")];
  const [idea, rays, glass] = [part("idea"), part("rays"), part("glass")];
  const [bench, flour, ball, hands] = [part("bench"), part("flour"), part("dough"), part("hands")];
  // Chef's arms are drawn again in front of the table, so the hands rest on the dough.
  for (const arm of Object.values(R.chef.arm)) arm.style.display = "none";

  const said: Partial<Record<Kind, number>> = {};
  /** When each was last pressed: in the scene's time, which moves them, and in real time, which ends the bubble. */
  const pressed: Partial<Record<Kind, number>> = {};
  const talked: Partial<Record<Kind, number>> = {};
  let hovered: Kind | null = null;
  let slam = -9;
  let clock = 0;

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
    bubble.style.left = `${clamp(along(route[k], clock) * s - w / 2, 12, width - w - 12)}px`;
    bubble.style.top = `${(Y[k] - BUBBLE[k] * K + 20) * s - bubble.offsetHeight - 12}px`;
  }

  function draw(now: number) {
    clock = now;
    const t = now % LEN;
    const x = {} as Record<Kind, number>;
    const v = {} as Record<Kind, number>;
    for (const k of KINDS) {
      x[k] = along(route[k], t);
      v[k] = (along(route[k], t + 0.04) - along(route[k], t - 0.04)) / 0.08;
    }
    const since = (k: Kind) => now - (pressed[k] ?? -99);
    const bump = (u: number) => (u > 0 && u < 0.62 ? sin((u / 0.62) * PI) * 54 * K : 0);
    /** When Tank is pressed he drops his weights, and the landing lifts everyone in turn. */
    const quake = (k: Kind) => bump(now - slam - (abs(x[k] - x.tank) / W) * 0.25);

    const box = svg.getBoundingClientRect();
    const s = box.width / W;
    /** Which way to look to see a point, or the pointer. */
    const to = (k: Kind, px: number, py: number) => {
      const [a, c] = [px - x[k], py - Y[k] + 170 * K];
      const d = hypot(a, c) || 1;
      return [a / d, c / d];
    };
    const mouse = (k: Kind) => to(k, (pointer.x - box.left) / s, (pointer.y - box.top) / s - 20);

    /** Shared walking: legs, bob, lean and which way they face. */
    const walk = (k: Kind, rest = 1) => {
      const on = abs(v[k]) > 14 * K;
      const fast = abs(v[k]) > 230 * K;
      const flip = on ? v[k] < 0 : rest < 0;
      const face = flip ? -1 : 1;
      return {
        x: x[k],
        y: Y[k],
        s: K,
        t: now,
        run: on,
        gait: fast ? 22 : 12,
        flip,
        face,
        hop: (on ? abs(sin(now * (fast ? 22 : 12))) * (fast ? 8 : 4) * K : 0) + quake(k),
        lean: on ? face * (fast ? 9 : 3) : 0,
        look: on ? [1, 0.1] : (null as number[] | null),
        tw: sin(now * 2 + k.length) * 3,
        squash: on ? 0 : sin(now * 2.3 + k.length) * 0.07,
      };
    };
    type Walk = ReturnType<typeof walk>;
    /** Looks somewhere, unless they are watching where they walk. */
    const eye = (o: Walk, g: number[]) => {
      o.look ??= [g[0] * o.face, g[1]];
    };
    const pose = (k: Kind, o: Walk, more: Partial<Pose>) => R[k].set({ ...o, look: o.look ?? undefined, ...more });

    // The hat: Pip jumps for it, Doherty stops him, he hands it over, and Doherty puts it back.
    const jump = t > 23 && t < 23.7 ? sin(((t - 23) / 0.7) * PI) * 78 * K : 0;
    const stopped = t > 25.1 && t < 28;
    const montyHead = [x.monty, Y.monty - 148 * K];
    const pipHead = [x.pip, Y.pip - 108 * K - jump];
    const S = K * 1.1;
    let hat = montyHead;
    let hr = 0;
    let reach = [66, -84, -14];
    if (t > 25 && t < 32) {
      const rec = ez(seg(t, 25.2, 25.7));
      const up = ez(seg(t, 29.6, 30.3));
      const down = ez(seg(t, 31, 31.6));
      reach = t > 31 ? [lerp(142, 66, down), lerp(-206, -84, down), -10] : [lerp(lerp(66, 104, rec), 142, up), lerp(lerp(-84, -128, rec), -206, up), lerp(-14, -6, up)];
    }
    const palm = [x.doherty - reach[0] * S, Y.doherty + reach[1] * S];
    if (t >= SNATCH && t < GIVE) {
      const u = ez((t - SNATCH) / 0.12);
      hat = [lerp(montyHead[0], pipHead[0], u), lerp(montyHead[1], pipHead[1], u) - (abs(v.pip) > 40 ? abs(sin(now * 22)) * 7 * K : 0)];
      hr = abs(v.pip) > 200 * K ? sin(now * 22) * 4 - 6 : 0;
    } else if (t >= GIVE && t < GAVE) {
      const u = io((t - GIVE) / (GAVE - GIVE));
      hat = [lerp(pipHead[0], palm[0], u), lerp(pipHead[1], palm[1] - 10 * K, u)];
      hr = sin(u * PI) * 8;
    } else if (t >= GAVE && t < PUT) hat = [palm[0], palm[1] - 10 * K];
    else if (t >= PUT && t < HOME) {
      const u = io((t - PUT) / (HOME - PUT));
      hat = [lerp(palm[0], montyHead[0], u), lerp(palm[1] - 10 * K, montyHead[1], u) - sin(u * PI) * 16 * K];
      hr = -(1 - u) * 6;
    }
    const gone = t >= SNATCH && t < HOME;
    vis(fly, gone);
    if (gone) T(fly, hat[0], hat[1], hr, K);

    // Chef: pushes the worktable about, and kneads whenever it stops.
    {
      const o = walk("chef");
      const a = since("chef");
      const knead = 1 - ez(abs(v.chef) / (40 * K));
      // Three presses each side, then gather the dough, lift it and slap it down. A press of the button slaps it too.
      const c = (now / 4.4) % 1;
      const slapped = a < 1.2;
      const lift = slapped ? sin(clamp(a / 0.36) * PI) : sin(seg(c, 0.76, 0.86) * PI) * knead;
      const since0 = slapped ? a - 0.36 : (c - 0.86) * 4.4;
      const slap = since0 > 0 ? (1 - ez(since0 / 0.5)) * (slapped ? 1 : knead) : 0;
      const gather = slapped ? 1 - ez((a - 0.36) / 0.1) : ez(seg(c, 0.62, 0.74)) * (1 - ez(seg(c, 0.85, 0.87)));
      const rock = slapped ? 0 : sin(seg(c, 0, 0.62) * PI * 6) * knead;
      const [pl, pr] = [max(0, -rock), max(0, rock)];
      const ready = lerp(1, gather, knead);
      const width = lerp(58, 42, ready) + (pl + pr) * 7 + slap * 14;
      const tall = lerp(29, 42, ready) - slap * 13;
      const [hl, hr] = [tall - pl * 13 + pr * 5, tall - pr * 13 + pl * 5];
      const up = lift * 30;

      eye(o, gone && t < 28 ? to("chef", hat[0], hat[1]) : [rock * 0.35, 0.95]);
      // Hands press the top while kneading, hold the sides to lift, and hold the table to push it.
      const hand = (side: 1 | -1, h: number) => {
        const [px, py] = [lerp(27, width - 2, gather), lerp(BENCH - h - 4, BENCH - 20 - up, gather)];
        return [side * lerp(68, px, knead), lerp(BENCH - 6, py, knead), side * -lerp(12, 24, knead)];
      };
      const wave = hovered === "chef" && !slapped;
      const room = min(104, x.chef / K - 28);
      const jolt = quake("chef");
      pose("chef", o, {
        lean: o.lean + rock * 2.4,
        squash: o.squash * (1 - knead) - (pl + pr) * 0.16 - slap * 0.3 + lift * 0.15,
        // Turned round, their left hand is on our right.
        armL: wave ? [-room, -190 + sin(now * 11) * 14, -12] : hand(-1, o.flip ? hr : hl),
        armR: hand(1, o.flip ? hl : hr),
        hatUp: jolt * 0.5 + slap * 7,
        tw: rock * 4,
      });
      hands.setAttribute("transform", R.chef.g.getAttribute("transform")!);
      [R.chef.arm.L!, R.chef.arm.R!].forEach((arm, i) => hands.children[i].setAttribute("d", arm.firstElementChild!.getAttribute("d")!));
      T(bench, x.chef, Y.chef - jolt * 0.6, 0, K);
      T(ball, 0, BENCH + 1 - up - jolt * 0.5, 0, 1);
      ball.children[0].setAttribute("d", dough(width, hl, hr));
      ball.children[1].setAttribute("d", `M${-width * 0.3} ${-hl * 0.42}Q0 ${-(hl + hr) * 0.12} ${width * 0.34} ${-hr * 0.46}`);
      const puff = seg(since0, 0, 0.6);
      const dust = puff > 0 && puff < 1 && (slapped || knead > 0.5);
      vis(flour, dust);
      if (dust)
        [-1.25, -0.8, 0.8, 1.25].forEach((d, i) => {
          const cloud = flour.children[i];
          cloud.setAttribute("cx", String(d * (48 + ez(puff) * 22)));
          cloud.setAttribute("cy", String(BENCH - 6 - ez(puff) * (abs(d) > 1 ? 12 : 26)));
          cloud.setAttribute("r", String((abs(d) > 1 ? 10 : 14) * sin(puff * PI)));
        });
    }
    // Tank: trains, moves his weights, trains again.
    {
      const o = walk("tank");
      const a = since("tank");
      const c = (t % 5) / 5;
      const l = o.run ? 0 : a < 1.4 ? ez(a / 0.3) * (1 - ez((a - 0.33) / 0.12)) : hovered === "tank" ? 1 : ez(seg(c, 0.3, 0.38)) * (1 - ez(seg(c, 0.8, 0.86)));
      const bar = lerp(-42, -268, l);
      const bend = bar < -190 ? -30 : 18;
      eye(o, t > 24 && t < 28 ? to("tank", hat[0], hat[1]) : mouse("tank"));
      pose("tank", o, {
        flip: false,
        bar: bar - (o.run ? 6 * abs(sin(now * 12)) : 0),
        barR: l > 0.6 ? sin(now * 40) * 1.2 : 0,
        armL: [-88, bar, bend],
        armR: [88, bar, -bend],
        medal: 1,
        squash: l * 0.22 + o.squash,
        tw: l * sin(now * 12) * 5,
      });
    }
    // Monty: explores, gets robbed, chases, says thank you.
    {
      const o = walk("monty");
      const a = since("monty");
      const sh = t > SNATCH + 0.15 ? ez((t - SNATCH - 0.15) / 0.15) * (1 - ez((t - 24.8) / 0.2)) : 0;
      const thanks = seg(t, 31.5, 31.9) * (1 - seg(t, 33, 33.4));
      const tip = gone ? 0 : max(thanks, hovered === "monty" ? 1 : a < 1.2 ? sin((a / 1.2) * PI) : 0);
      const chase = t > 24.9 && t < 26.6;
      const plead = t > 26.6 && t < 30.4;
      const swing = o.run ? sin(now * 12) * 10 : 0;
      eye(o, gone ? to("monty", hat[0], hat[1]) : mouse("monty"));
      pose("monty", o, {
        shock: sh,
        hop: o.hop + sin(seg(t, SNATCH + 0.15, SNATCH + 0.6) * PI) * 34 * K + sin(seg(t, 31, 31.4) * PI) * 18 * K,
        noHat: gone,
        hatUp: tip * 34,
        hatR: tip * -12,
        armR: tip > 0.05 ? [76, -150 - tip * 34, 16] : chase ? [98, -116 + sin(now * 22) * 10, -10] : plead ? [92, -104 + sin(now * 7) * 6, -8] : [70, -44 + swing, -8],
        armL: sh > 0.1 ? [-84, -146, 10] : chase ? [-84, -128 - sin(now * 22) * 10, 12] : [-72, -44 - swing, 8],
        lean: o.lean + thanks * 8,
        squash: o.squash + sh * 0.3,
      });
    }
    // Pip: sneaks, freezes, steals, gets caught, sulks home.
    {
      const o = walk("pip", -1);
      const sneak = t > 15.5 && t < 22.6;
      const sad = t > 27.7 && t < 34.5;
      const froze = t > 18.6 && t < 19.8;
      const skid = t > 25 && t < 25.5 ? sin(((t - 25) / 0.5) * PI) : 0;
      if (stopped) {
        o.flip = false;
        o.face = 1;
      }
      if (sneak || sad) o.gait = sneak ? 9 : 8;
      eye(
        o,
        froze
          ? [1, -0.5]
          : t > 25.2 && t < 26.4
            ? to("pip", x.doherty, Y.doherty - 240 * K)
            : t >= 26.4 && t < 28
              ? [0.3, 0.9]
              : t > 22.6 && t < 23.7
                ? [-1, -0.9]
                : mouse("pip"),
      );
      if (sad) o.look = [0.3, 0.95];
      pose("pip", o, {
        hop: o.hop + jump + (hovered === "pip" && !o.run ? abs(sin(now * 9)) * 20 * K : 0),
        lean: sad ? 6 : skid ? -16 * skid : o.lean,
        shock: froze ? 0.35 : t > 25.1 ? ez((t - 25.1) / 0.12) * (1 - ez((t - 26.1) / 0.25)) : 0,
        squash: jump ? 0.25 : sneak ? -0.35 : stopped && t > 26.3 ? -0.3 : sad ? -0.35 : o.squash,
        armR: jump ? [44, -120, -8] : t > GIVE - 0.3 && t < GAVE ? [62, -104, -6] : t >= SNATCH && t < GIVE ? [56, -84, -10] : [52, -16, 0],
      });
      // They freeze because they have an idea, not a fright: a bulb pops up and switches on.
      if (froze) {
        vis(R.pip.p.bang, false);
        vis(R.pip.p.lines, false);
      }
      const thought = seg(t, 18.65, 19) * (1 - seg(t, 20.2, 20.4));
      vis(idea, thought > 0);
      if (thought > 0) {
        const lit = t > 19.05;
        glass.setAttribute("fill", lit ? YELLOW : "#fff");
        vis(rays, lit);
        T(idea, x.pip, Y.pip - 116 * K - o.hop, lit ? sin(now * 9) * 4 : 0, K * 1.1 * max(0.01, back(thought)));
      }
    }
    // Doherty: serves, and keeps the peace.
    {
      const o = walk("doherty");
      const a = since("doherty");
      const busy = t > 24.5 && t < 34;
      const waving = !busy && (hovered === "doherty" || a < 1.6);
      const bow = t > 32 && t < 33.2 ? sin(((t - 32) / 1.2) * PI) : a < 0.9 ? sin((a / 0.9) * PI) : 0;
      if (busy) {
        o.flip = true;
        o.face = -1;
      }
      eye(o, busy ? (t < 28 ? to("doherty", x.pip, Y.pip - 80 * K) : to("doherty", x.monty, Y.monty - 110 * K)) : mouse("doherty"));
      const [lx, ly] = [-104, -112];
      pose("doherty", o, {
        s: S,
        lean: o.lean * 0.6 + bow * 7 * o.face,
        squash: o.squash * 0.6,
        armR: busy ? reach : waving ? [100 + sin(now * 11) * 16, -222, -20] : [66, -84 + (o.run ? sin(now * 12) * 8 : 0), -14],
        armL: [lx, ly, 18],
        tw: sin(now * 1.8) * 3 + (waving ? sin(now * 9) * 4 : 0),
      });
      T(tray, x.doherty + o.face * (lx - 26) * S, Y.doherty + (ly - 14) * S - o.hop, o.run ? sin(now * 12) * 1.5 : 0, K * 0.8);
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
