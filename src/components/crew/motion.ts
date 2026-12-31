/** The small maths the crew moves with. */
export const { max, min } = Math;
export const clamp = (v: number, a = 0, b = 1) => max(a, min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ez = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const io = (t: number) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const back = (t: number) => ((t = clamp(t)), 1 + 2.9 * Math.pow(t - 1, 3) + 1.9 * Math.pow(t - 1, 2));
/** Places a part: position, turn and size. */
export const T = (n: Element, x: number, y: number, r = 0, k = 1, ky = k) => n.setAttribute("transform", `translate(${x} ${y}) rotate(${r}) scale(${k} ${ky})`);
export const vis = (n: Element, v: unknown) => void ((n as SVGElement).style.display = v ? "" : "none");
