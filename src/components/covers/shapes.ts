/**
 * Closed outlines that can turn into one another. Every outline is built from the same five stretches (top edge,
 * upper corner, side, lower corner, bottom edge) with the same number of points in each, so corners stay corners
 * all the way through a morph and nothing bulges.
 */
export type Outline = Float32Array;
type Pt = [number, number];
const COUNTS = [10, 48, 14, 64, 10];

function sample(at: (t: number) => Pt, count: number): Pt[] {
  return Array.from({ length: count }, (_, i) => at(i / count));
}
/** Mirrors the right half (top centre to bottom centre) into a closed outline. */
function close(stretches: ((t: number) => Pt)[], bottom: Pt): Outline {
  const right = stretches.flatMap((at, i) => sample(at, COUNTS[i]));
  const left = right.slice(1).reverse().map(([x, y]) => [-x, y] as Pt);
  return new Float32Array([...right, bottom, ...left].flat());
}
const line = (a: Pt, b: Pt) => (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A rounded rectangle. `soft` above 2 gives superellipse corners; exactly 2 with a full radius gives a circle. */
export function panel(width: number, height: number, radius: number, soft = 2.3): Outline {
  const [x, y, r] = [width / 2, height / 2, radius];
  const corner = (sy: 1 | -1) => (t: number): Pt => {
    const a = (sy < 0 ? 1 - t : t) * (Math.PI / 2); // 0 at the side, 90deg at the top or bottom edge
    const e = 2 / soft;
    return [x - r + Math.cos(a) ** e * r, sy * (y - r + Math.sin(a) ** e * r)];
  };
  return close([line([0, -y], [x - r, -y]), corner(-1), line([x, -y + r], [x, y - r]), corner(1), line([x - r, y], [0, y])], [0, y]);
}
export const circle = (radius: number) => panel(radius * 2, radius * 2, radius, 2);

/** A soft shield, `size` tall. */
export function shield(size: number): Outline {
  const s = size / 200;
  const cubic = (a: Pt, b: Pt, c: Pt, d: Pt) => (t: number): Pt => {
    const u = 1 - t;
    const at = (n: 0 | 1) => (u ** 3 * a[n] + 3 * u * u * t * b[n] + 3 * u * t * t * c[n] + t ** 3 * d[n]) * s;
    return [at(0), at(1)];
  };
  return close(
    [
      cubic([0, -100], [22, -84], [44, -77], [66, -76]),
      cubic([66, -76], [78, -75], [84, -68], [84, -56]),
      cubic([84, -56], [84, -40], [84, -24], [84, -8]),
      cubic([84, -8], [84, 42], [54, 76], [14, 96]),
      cubic([14, 96], [9, 98.6], [5, 100], [0, 100]),
    ],
    [0, size / 2],
  );
}

export function blend(a: Outline, b: Outline, k: number): string {
  let d = "M";
  for (let i = 0; i < a.length; i += 2) {
    d += `${i ? "L" : ""}${(a[i] + (b[i] - a[i]) * k).toFixed(1)} ${(a[i + 1] + (b[i + 1] - a[i + 1]) * k).toFixed(1)}`;
  }
  return `${d}Z`;
}
