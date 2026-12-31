import { BLUE, DARKWOOD, GOLD, INK, LIME, ORANGE, PINK, YELLOW, type Kind } from "./drawings";
import { back, clamp, ez, lerp, max, min, seg, T, vis } from "./motion";
import { croissant, onTray, P, tier } from "./props";
import { Rig, type Pose } from "./rig";

/**
 * The four quests on /side-quests and the thief who robs them, on one shared clock. The drawings and every movement are
 * copied from the approved design; only the jump, the trip and the cheer after it are the site's own.
 */
const { abs, cos, sin, PI } = Math;

/** The floor, the length of one loop, how far apart two cards are for the thief, his speed, and when he sets off. */
const [F, LEN, GAP, SPD, GO] = [372, 13.5, 422, 400, 5.2];
/** A moment when all four quests are finished and nobody has been robbed yet. */
export const FINISHED = 4.9;
/** Seconds the thief stays down, and the owners cheer, before the loop starts again. */
const CHEER = 2.6;

const box = (c: string) => `<rect width="400" height="440" fill="${c}"/>`;
const ground = (c: string) => `<path d="M0 ${F}H400V440H0Z" fill="${c}"/>`;
/** Rounded, so the server and the browser write the same numbers. */
const ray = (r: number, turn: number) => (r + 500 * (r === 200 ? cos(turn) : sin(turn))).toFixed(2);
const rays = [...Array(16)]
  .map((_, i) => [(i / 8) * PI, (i / 8) * PI + 0.196])
  .map(([a, b]) => `M200 210L${ray(200, a)} ${ray(210, a)}L${ray(200, b)} ${ray(210, b)}Z`)
  .join("");

export type Quest = {
  kind: Kind;
  label: string;
  /** The button over the character: its name, and its box in the 400 x 440 scene (left, top, width, height). */
  jump: string;
  hit: number[];
  /** Where the prize is, across the scene. */
  px: number;
  bg: string;
  mid: (id: string) => string;
  front: string;
};

export const QUESTS: Quest[] = [
  {
    kind: "monty",
    label: "Monty digs up treasure",
    jump: "Make Monty jump",
    hit: [68, 132, 112, 240],
    px: 298,
    bg: box(LIME)+`<circle cx="124" cy="186" r="112" fill="#fff"/>`+ground(YELLOW)+`<g fill="${GOLD}"><circle cx="34" cy="414" r="5"/><circle cx="166" cy="424" r="4"/><circle cx="376" cy="412" r="5"/></g><ellipse cx="298" cy="${F+4}" rx="92" ry="13" fill="#C9952B"/>`,
    mid: (id) => `<clipPath id="${id}"><rect x="180" width="240" height="${F+6}"/></clipPath><g clip-path="url(#${id})"><g data-chest><g data-lid>${P.lidOpen}</g><g data-prize>${P.coins}</g><g data-lid2>${P.lidShut}</g>${P.chest}</g></g>`,
    front: `<g data-shovel>${P.shovel}</g><g data-map>${P.map}</g><g data-sand fill="${GOLD}"><circle r="8"/><circle r="6"/><circle r="5"/></g><g data-loot>${P.coins}</g>`,
  },
  {
    kind: "chef",
    label: "The chef builds a cake",
    jump: "Make the chef jump",
    hit: [72, 120, 112, 252],
    px: 302,
    bg: box(PINK)+[...Array(8)].map((_,i)=>`<path d="M${i*50} 0h50V44a25 25 0 0 1-50 0Z" fill="${i%2?'#fff':ORANGE}"/>`).join('')+ground('#fff')+`<g fill="${BLUE}">${[...Array(12)].map((_,i)=>`<rect x="${i%6*68+(i>5?34:0)}" y="${F+(i>5?34:0)}" width="34" height="34"/>`).join('')}</g>`,
    mid: () => `<g transform="translate(302 ${F-34})">${P.stand}<g data-t1>${tier(144,50,DARKWOOD,'#fff')}</g><g data-t2>${tier(108,46,YELLOW,ORANGE)}</g><g data-t3>${tier(72,42,BLUE,'#fff')}</g></g><g data-prize>${P.cherry}</g>`,
    front: `<g data-whisk>${P.whisk}</g>`,
  },
  {
    kind: "tank",
    label: "Tank lifts his personal best",
    jump: "Make Tank jump",
    hit: [118, 150, 164, 222],
    px: 200,
    bg: box(YELLOW)+`<path d="${rays}" fill="#FBDD78"/>`+ground(ORANGE)+`<rect x="92" y="${F}" width="216" height="26" rx="6" fill="${INK}"/>`,
    mid: () => '',
    front: `<g data-prize><circle r="25" fill="${GOLD}"/><circle r="19" fill="${YELLOW}"/></g>`,
  },
  {
    kind: "doherty",
    label: "Doherty serves a croissant",
    jump: "Make Doherty jump",
    hit: [34, 140, 108, 232],
    px: 276,
    bg: box(BLUE)+`<circle cx="280" cy="210" r="116" fill="${PINK}"/>`+ground(YELLOW),
    mid: () => '',
    front: `<g data-prize>${croissant}</g><g data-tray>${P.tray}</g><g data-steam fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M-30 0C-40 -14 -20 -22 -30 -38M0 -8C-10 -22 10 -30 0 -46M30 0C20 -14 40 -22 30 -38"/></g><g data-cloche>${P.cloche}</g><g data-hand><path fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><circle r="12" fill="#fff"/></g>`,
  },
];

const MEDAL = QUESTS[2].front;
const LOOT = [P.coins, P.cherry, MEDAL, croissant];

/** `scene` and `thief` are empty SVG groups or drawings, 400 x 440, one of each per card. */
export type Slot = { card: Element; scene: Element; thief: Element };

let count = 0;

/** Fills the cards. `lookFrom` gives the direction from a card to the pointer. */
export function stageQuests(slots: Slot[], lookFrom: (card: Element) => number[]) {
  const S = QUESTS.map((quest, i) => {
    const { card, scene, thief } = slots[i];
    const rig = new Rig(quest.kind, quest.kind === "doherty" ? "#fff" : INK);
    const pip = new Rig("pip");
    scene.innerHTML = quest.mid(`crew-chest-${++count}`) + rig.html + quest.front;
    thief.innerHTML = LOOT.map((loot) => `<g data-dropped style="display:none">${loot}</g>`).join("") + pip.html;
    rig.mount(scene);
    pip.mount(thief);
    const parts = new Map<string, SVGElement>();
    const q = (name: string) => {
      if (!parts.has(name)) parts.set(name, scene.querySelector<SVGElement>(`[data-${name}]`)!);
      return parts.get(name)!;
    };
    return { kind: quest.kind, card, rig, pip, q, dropped: [...thief.querySelectorAll("[data-dropped]")], steal: GO + (i * GAP + quest.px + 110) / SPD, jumped: -9, sack: -1 };
  });

  let now = 0;
  /** When the current loop began. */
  let start = 0;
  let fall: { card: number; x: number; at: number; carried: number } | null = null;
  const thiefX = (t: number, card: number) => -160 + (t - GO) * SPD - card * GAP;

  function draw(time: number) {
    now = time;
    if (fall && now - fall.at > CHEER) {
      fall = null;
      start = now;
    }
    const t = fall ? FINISHED : (now - start) % LEN;
    const got = S.filter((s) => t > s.steal).length;
    const end = seg(t, LEN - 0.9, LEN - 0.2);
    const cheer = fall ? (now - fall.at - 0.25) / 0.42 : 0;

    S.forEach((s, i) => {
      const { q } = s;
      const dt = t - s.steal;
      const hit = dt > 0;
      const sh = hit ? ez(dt / 0.16) * (1 - ez((dt - 2) / 0.35)) : 0;
      const jump = max(sin(clamp((now - s.jumped) / 0.5) * PI) * 34, cheer > 0 && cheer < 4 ? abs(sin(cheer * PI)) * 45 : 0);
      const hop = max(hit ? sin(clamp(dt / 0.5) * PI) * 34 : 0, jump);
      const gx = thiefX(t, i);
      const g = ez(dt / 0.26);
      const pose: Pose = {
        x: 0,
        y: F,
        t: now,
        shock: sh,
        hop,
        squash: hit ? sh * 0.35 : sin(now * 3 + i) * 0.09,
        look: hit ? [min(1, dt * 2), dt > 2.2 ? 0.8 : 0.1] : s.card.matches(":hover") ? lookFrom(s.card) : [0.7, 0.35],
        tw: sin(now * 2.1 + i) * 2.5,
      };
      /** The prize, until it has flown into the thief's sack. */
      const grab = (n: Element, x: number, y: number, show: boolean) => {
        T(n, lerp(x, gx - 50, g), lerp(y, F - 70, g), 0, 1 - g * 0.7);
        vis(n, show && g < 1);
      };

      if (s.kind === "monty") {
        const x = (pose.x = 124);
        const dig = t < 2.6 ? max(0, sin(t * 6.9)) : 0;
        const a = 10 - dig * 24;
        const [sx, sy] = [214, F + 16 - dig * 22];
        const rd = (a * PI) / 180;
        T(q("shovel"), sx, sy, a);
        pose.armR = [sx + sin(rd) * 126 - x, sy - cos(rd) * 126 - F + hop, -8];
        pose.armL = [-70, -106 - sh * 46, 10];
        T(q("map"), x - 78, F - 130 - hop - sh * 46, -8 + sin(now * 2) * 3 + sh * sin(now * 30) * 8, 0.95);
        pose.hatUp = sh * 36;
        pose.hatR = -sh * 14;
        const cy = lerp(F + 130, F - 62, back(seg(t, 2.6, 3.4)) * (1 - end));
        const op = ez(seg(t, 3.5, 3.8)) * (1 - end);
        T(q("chest"), 298, cy);
        T(q("lid"), 0, -2, 0, 1, op);
        T(q("lid2"), 0, -2, 0, 1, 1 - op);
        T(q("prize"), 0, lerp(16, -10, op));
        vis(q("prize"), op > 0.05 && !hit);
        grab(q("loot"), 298, cy - 10, hit);
        [...q("sand").children].forEach((c, n) => {
          const u = ((t * 6.9) / (2 * PI) + 0.12 * n) % 1;
          vis(c, t < 2.6 && u < 0.7);
          c.setAttribute("cx", String(224 - u * (70 + n * 22)));
          c.setAttribute("cy", String(F - sin((u / 0.7) * PI) * (80 + n * 18)));
        });
      }

      if (s.kind === "chef") {
        const x = (pose.x = 128);
        pose.armL = [-102, -146 - sh * 24, -10];
        T(q("whisk"), x - 102, F - 146 - hop - sh * 24, -4 + sin(now * (t < 4 ? 16 : 3)) * 9);
        [
          [0.6, 0],
          [1.5, -50],
          [2.4, -96],
        ].forEach(([a, y], n) => {
          const u = seg(t, a, a + 0.5);
          const l = t - a - 0.5;
          const k = l > 0 && l < 0.4 ? sin((l / 0.4) * PI) * 0.16 : 0;
          const layer = q(`t${n + 1}`);
          T(layer, 0, lerp(-420, -20 + y, u * u), 0, (1 + k) * (1 - end), (1 - k) * (1 - end));
          vis(layer, t > a);
        });
        pose.armR = [96, lerp(-134, -190, sh) + sin(now * 3) * 4, -12];
        pose.hatUp = sh * 30;
        const u = seg(t, 3.3, 3.8);
        grab(q("prize"), 302, lerp(-60, F - 34 - 20 - 96 - 42 - 14, u * u) - (t > 3.8 && !hit ? sin(clamp((t - 3.8) / 0.35) * PI) * 9 : 0), t > 3.3);
      }

      if (s.kind === "tank") {
        pose.x = 200;
        const strain = t > 0.7 && t < 1.6;
        const l = back(seg(t, 2.2, 2.8));
        const sk = strain || (t > 2.8 && t < 3.4) ? sin(now * 50) * 2.5 : 0;
        const bar = lerp(lerp(-42 - sin(seg(t, 0.5, 1.7) * PI) * 44, -268, l), -42, max(hit ? ez((dt - 0.05) / 0.35) : 0, end));
        const bend = bar < -190 ? -30 : 18;
        pose.bar = bar;
        pose.barR = sk;
        if (strain) pose.squash = -0.5;
        pose.armL = [-88, bar, bend];
        pose.armR = [88, bar, -bend];
        pose.medal = hit ? 0 : seg(t, 3.4, 3.9) * (1 - end);
        grab(q("prize"), 200, F - 60, hit);
      }

      if (s.kind === "doherty") {
        const x = (pose.x = 88);
        const op = ez(seg(t, 2, 2.7)) * (1 - end);
        const ty = F - 122 + sin(now * 2) * 2 - hop;
        pose.armR = [210 - x, ty + 22 - F + hop, -20];
        T(q("tray"), 276, ty);
        const [cx, cy] = [lerp(276, 290, op), lerp(ty - 3, F - 226, op) - hop];
        const cr = op * 12 + sh * sin(now * 28) * 5;
        const r = (cr * PI) / 180;
        const [hx, hy] = [cx + sin(r) * 98, cy - cos(r) * 98];
        T(q("cloche"), cx, cy, cr);
        // His other arm, drawn over the tray, holds the cloche.
        const hand = q("hand");
        const y0 = F - hop - 158;
        hand.firstElementChild!.setAttribute("d", `M${x + 44} ${y0}Q${x + 66} ${lerp(y0 - 60, y0 - 150, op)} ${hx} ${hy}`);
        hand.lastElementChild!.setAttribute("cx", String(hx));
        hand.lastElementChild!.setAttribute("cy", String(hy));
        vis(s.rig.arm.L!, false);
        grab(q("prize"), 276, ty - onTray(), op > 0.02);
        T(q("steam"), 276, ty - 66 - sin(now * 3) * 4);
        q("steam").style.opacity = String(hit ? 0 : seg(t, 2.6, 3) * 0.9 * (1 - end));
      }

      s.rig.set(pose);
      drawThief(s, i, gx, t > GO && gx > -200 && gx < 640, got);
    });
  }

  function drawThief(s: (typeof S)[number], i: number, x: number, running: boolean, got: number) {
    const down = fall?.card === i ? now - fall.at : -1;
    s.dropped.forEach((item, n) => {
      const out = down >= 0 && n < fall!.carried;
      vis(item, out);
      if (!out) return;
      // Up out of the sack, then down in a row beside him.
      const u = clamp(down / 0.7);
      const to = (n - (fall!.carried - 1) / 2) * 62;
      T(item, fall!.x - 54 + (to - 26) * u, lerp(F - 2, F + 12, u) - sin(u * PI) * 110, 0, 0.6);
    });
    vis(s.pip.g, running || down >= 0);
    if (down >= 0) {
      // Flat on his face, clear of the bottom of the card.
      const u = clamp(down / 0.26) ** 2;
      s.pip.p.sack.innerHTML = "";
      s.sack = -1;
      s.pip.set({ x: fall!.x + 8 * u, y: F + 46 - 62 * u, t: now, lean: lerp(9, 88, u), look: [1, -0.1], armR: [58, -26, 0] });
    } else if (running) {
      if (s.sack !== got) s.pip.p.sack.innerHTML = P.sack(0.62 + (s.sack = got) * 0.2);
      s.pip.set({ x, y: F + 46, t: now, run: 1, hop: abs(sin(now * 22)) * 8, lean: 9, look: [1, -0.1], armR: [58, -26 + sin(now * 22) * 8, 0], tw: sin(now * 22) * 4 });
    }
  }

  return {
    draw,
    /** The character on a card jumps. */
    jump: (card: number) => void (S[card].jumped = now),
    /** The thief falls where he is and drops what he took, every quest is finished again, and the owners cheer. */
    trip: (card: number) => {
      const t = (now - start) % LEN;
      if (!fall) fall = { card, x: thiefX(t, card), at: now, carried: S.filter((s) => t > s.steal).length };
    },
    /** The thief on each card, to press. */
    thieves: S.map((s) => s.pip.g),
  };
}
