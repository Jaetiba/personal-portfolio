/**
 * One animation loop and one pointer for every crew scene on the page. A scene runs only while it is on screen, the tab
 * is visible and it isn't paused; when none of them can run, the loop itself stops.
 */
type Scene = { draw: (t: number) => void; t: number; seen: boolean; paused: boolean };

const scenes = new Set<Scene>();
const pointer = { x: 0, y: 0 };
let frame = 0;
let last = 0;

const onPointer = (e: PointerEvent) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
};
const running = (s: Scene) => s.seen && !s.paused;

function tick(now: number) {
  frame = 0;
  // Each scene keeps its own time, so it carries on from where it stopped.
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  for (const s of scenes) {
    if (!running(s)) continue;
    s.t += dt;
    s.draw(s.t);
  }
  wake();
}
function wake() {
  if (frame || document.hidden || ![...scenes].some(running)) return;
  frame = requestAnimationFrame(tick);
}
/** Starts the loop again after it has been idle, without counting the time in between. */
function sync() {
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  if (frame) return;
  last = performance.now();
  wake();
}

export type SceneHandle = { now: () => number; pause: (paused: boolean) => void; stop: () => void };

/**
 * Runs `draw` with the scene's own time in seconds. With reduced motion it draws the still at `rest` once and never
 * starts. Call `stop` when the component unmounts.
 */
export function runScene(el: Element, draw: (t: number) => void, rest: number, reduced: boolean): SceneHandle {
  draw(reduced ? rest : 0);
  if (reduced) return { now: () => rest, pause: () => {}, stop: () => {} };

  const scene: Scene = { draw, t: 0, seen: false, paused: false };
  if (!scenes.size) {
    pointer.x = innerWidth / 2;
    pointer.y = innerHeight / 2;
    addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", sync);
  }
  scenes.add(scene);
  const io = new IntersectionObserver(([entry]) => {
    scene.seen = entry.isIntersecting;
    sync();
  });
  io.observe(el);

  return {
    now: () => scene.t,
    pause: (paused) => {
      scene.paused = paused;
      sync();
    },
    stop: () => {
      io.disconnect();
      scenes.delete(scene);
      if (scenes.size) return;
      cancelAnimationFrame(frame);
      frame = 0;
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}

export { pointer };

/** From a point inside an element (as fractions of its box) towards the pointer, each way from -1 to 1. */
export function lookAt(el: Element, fx = 0.5, fy = 0.4) {
  const r = el.getBoundingClientRect();
  const dx = pointer.x - r.left - r.width * fx;
  const dy = pointer.y - r.top - r.height * fy;
  const d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, d / 160);
  return [(dx / d) * k, (dy / d) * k];
}
