import { DRAW, INK, JOINT, REST, STONE, type Kind, type Side } from "./drawings";
import { back, clamp, ez, vis } from "./motion";

const { sin, hypot, PI } = Math;

export type Pose = {
  x: number;
  y: number;
  /** Seconds, for blinking, shaking and running. */
  t?: number;
  /** Size, and which way they face. */
  s?: number;
  flip?: boolean;
  lean?: number;
  hop?: number;
  squash?: number;
  run?: unknown;
  /** Steps a second for a walk. Left out, they run. */
  gait?: number;
  /** Where the pupils point, each from -1 to 1. */
  look?: number[];
  /** Surprise, 0 to 1. */
  shock?: number;
  /** Moustache turn. */
  tw?: number;
  hatUp?: number;
  hatR?: number;
  noHat?: boolean;
  medal?: number;
  bar?: number;
  barR?: number;
  /** Hands: x, y and how far the elbow bends. */
  armL?: number[];
  armR?: number[];
};

const PARTS = ["eye", "pup", "oh", "tache", "hat", "mono", "bang", "lines", "ribbon", "medal", "bar", "sack"] as const;
type Part = (typeof PARTS)[number];

let count = 0;

/** One character: `html` goes into an SVG, `mount` finds its parts there, and `set` poses it. Ids are never shared. */
export class Rig {
  readonly id = ++count;
  readonly html: string;
  g!: SVGGElement;
  p = {} as Record<Part, SVGElement>;
  legs: SVGElement[] = [];
  arm: Partial<Record<Side, SVGElement>> = {};
  /** Pale copies of the arms, behind everything, so an arm shows against a doorway of the same colour. */
  private under: SVGElement[] = [];

  constructor(
    readonly kind: Kind,
    line = INK,
    /** Adds the pale edge around the arms. The footer's styles draw the one around the body. */
    edged = false,
  ) {
    const under = edged ? `<g data-under fill="none" stroke="${STONE}" stroke-linecap="round"><path/><path/></g>` : "";
    this.html = `<g data-rig="${this.id}">${under}${DRAW[kind](line, `crew-${this.id}`)}</g>`;
  }

  mount(root: Element) {
    this.g = root.querySelector<SVGGElement>(`[data-rig="${this.id}"]`)!;
    const q = (s: string) => this.g.querySelector<SVGElement>(s) ?? undefined;
    this.legs = [...this.g.querySelectorAll<SVGElement>("[data-leg]")];
    PARTS.forEach((n) => (this.p[n] = q(`[data-${n}]`)!));
    this.under = [...(q("[data-under]")?.children ?? [])] as SVGElement[];
    this.arm = { L: q("[data-arm=L]"), R: q("[data-arm=R]") };
    this.set({ x: 0, y: 0 });
    return this;
  }

  set(o: Pose) {
    const p = this.p as Partial<Record<Part, SVGElement>> & Pick<Record<Part, SVGElement>, "eye" | "pup" | "tache" | "bang" | "lines">;
    const [s, t, S, q, f] = [clamp(o.shock || 0), o.t || 0, o.s || 1, o.squash || 0, o.flip ? -1 : 1];
    this.g.setAttribute("transform", `translate(${o.x} ${o.y - (o.hop || 0)}) rotate(${o.lean || 0}) scale(${S * f * (1 - q * 0.12)} ${S * (1 + q * 0.14)})`);
    this.legs.forEach((l, i) => l.setAttribute("transform", o.run ? `rotate(${sin(t * (o.gait || 22) + i * PI) * (o.gait ? 24 : 34)})` : ""));

    const bl = s < 0.05 && (t + this.id * 1.37) % 4.3 < 0.13 ? 0.1 : 1;
    const e = 1 + s * 0.42;
    const [lx, ly] = o.look || [0, 0];
    p.eye.setAttribute("transform", `scale(${e} ${e * bl})`);
    p.pup.setAttribute("transform", `translate(${lx * 4} ${ly * 4}) scale(${e} ${e * bl})`);
    const r = Number(p.pup.dataset.r) * (1 - s * 0.5);
    for (const c of p.pup.children) {
      c.setAttribute("rx", String(r));
      c.setAttribute("ry", String(r));
    }

    p.oh?.setAttribute("transform", `scale(${s})`);
    p.tache.setAttribute("transform", `translate(0 ${-s * 7}) rotate(${(o.tw || 0) + s * sin(t * 34) * 4})`);
    if (p.hat) {
      p.hat.setAttribute("transform", `translate(0 ${-(o.hatUp || 0)}) rotate(${o.hatR || 0})`);
      vis(p.hat, !o.noHat);
    }
    p.mono?.setAttribute("transform", `translate(${s * 12} ${s * 38}) rotate(${s * 14} 26 -108)`);
    vis(p.bang, s > 0.02);
    vis(p.lines, s > 0.02);
    const b = back(s);
    p.bang.setAttribute("transform", `rotate(${sin(t * 18) * 7}) scale(${b * f} ${b})`);
    p.lines.setAttribute("transform", `scale(${b * (1 + 0.1 * sin(t * 26))})`);
    if (p.medal && p.ribbon) {
      vis(p.medal, o.medal);
      vis(p.ribbon, o.medal);
      if (o.medal) p.medal.setAttribute("transform", `translate(0 ${-(1 - ez(o.medal)) * 70}) scale(${0.4 + 0.6 * back(o.medal)})`);
    }
    p.bar?.setAttribute("transform", `translate(0 ${o.bar ?? -42}) rotate(${o.barR || 0})`);

    for (const k of ["L", "R"] as const) {
      const A = this.arm[k];
      const j = JOINT[this.kind][k];
      const h = (k === "L" ? o.armL : o.armR) || REST[this.kind][k];
      if (!A || !j || !h) continue;
      const [dx, dy] = [h[0] - j[0], h[1] - j[1]];
      const d = hypot(dx, dy) || 1;
      const n = (h[2] || 0) * 2;
      const line = A.firstElementChild!;
      const path = `M${j[0]} ${j[1]}Q${(j[0] + h[0]) / 2 - (dy / d) * n} ${(j[1] + h[1]) / 2 + (dx / d) * n} ${h[0]} ${h[1]}`;
      line.setAttribute("d", path);
      const u = this.under[k === "L" ? 0 : 1];
      u?.setAttribute("d", path);
      u?.setAttribute("stroke-width", String(Number(line.getAttribute("stroke-width")) + 11));
      const c = A.querySelector("circle");
      c?.setAttribute("cx", String(h[0]));
      c?.setAttribute("cy", String(h[1]));
    }
  }
}
