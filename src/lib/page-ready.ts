/**
 * The one "page ready" signal. It is ready from the start, and not ready while a page swipe runs (the page
 * transition calls beginTransition / endTransition). Everything that should wait for the swipe, such as reveals,
 * the count-up and the slider hint, goes through whenPageReady: it runs at once when there is no swipe (first
 * load, direct visit, refresh, reduced motion, no View Transitions) and after the swipe finishes otherwise.
 */
let ready = true;
const waiting = new Set<() => void>();

export function beginTransition() {
  ready = false;
}

export function endTransition() {
  ready = true;
  const callbacks = [...waiting];
  waiting.clear();
  callbacks.forEach((fn) => fn());
}

export const isPageReady = () => ready;

const swipeWaiting = new Set<(endTime: number) => void>();

/**
 * The swipe is running and will end at `endTime` (a document.timeline time in ms). Reveals use it to start on the
 * swipe's last frame exactly, instead of waiting for the "finished" promise, which resolves a frame or two later.
 */
export function notifySwipe(endTime: number) {
  const callbacks = [...swipeWaiting];
  swipeWaiting.clear();
  callbacks.forEach((fn) => fn(endTime));
}

export function onSwipeEnd(callback: (endTime: number) => void) {
  swipeWaiting.add(callback);
  return () => swipeWaiting.delete(callback);
}

/** Runs `callback` when the page is ready (now, if it already is). Returns a function that cancels it. */
export function whenPageReady(callback: () => void) {
  if (ready) {
    callback();
    return () => {};
  }
  waiting.add(callback);
  return () => waiting.delete(callback);
}

type Settleable = { progress: (value?: number) => unknown };
const running = new Set<Settleable>();

/** Registers a running GSAP animation (the count-up, the slider hint) so a swipe can finish it first. */
export function trackAnimation<T extends Settleable>(animation: T): T {
  running.add(animation);
  return animation;
}

/** Finishes every running reveal and tracked animation, so the page that moves in a swipe holds no mid-animation text. */
export function settleAnimations() {
  document.getAnimations().forEach((a) => {
    if (a.id === "page-reveal") a.finish();
  });
  running.forEach((a) => a.progress(1));
  running.clear();
}
