/**
 * The one place for motion timing. Durations are in milliseconds. Nothing else may hardcode them:
 * components read these constants, or the CSS variables made from them (motionCssVars, set on <html>
 * in the root layout, so stylesheets and Tailwind classes use the same numbers).
 *
 * Feel: it starts at once, moves smoothly and lands softly (a quick start with a soft landing).
 */
/**
 * Which way a forward swipe travels. "ltr": the new page enters from the left edge and moves right, the page
 * underneath drifts the same way (parallax). Back is the exact reverse: the page leaves the way it came and the
 * page underneath drifts back. Everything derives from this one value; flip it to "rtl" to mirror both directions.
 */
export const DIRECTION: "ltr" | "rtl" = "ltr";
const SIDE = DIRECTION === "ltr" ? -1 : 1; // the side a page enters from

export const MOTION = {
  /** Card or "Up next" block to a case study: the new page swipes in from the left. */
  forward: 320,
  /** The back button: the case study page is pushed off to the right (a touch quicker, the visitor is leaving). */
  back: 280,
  /** A block revealing as it scrolls into view below the fold (rises {@link revealRise}px and fades in). */
  reveal: 360,
  revealRise: 10,
  /** Within a group of blocks that enter together, each starts at most this much after the last. */
  revealStagger: 80,
  /** The card arrow turning to point right. */
  arrow: 200,
  /** Hover feedback (button fills). */
  hover: 200,
  /** Pressed state: under 100ms from the input. */
  press: 80,
  /**
   * The above-the-fold sequence after a swipe lands: kicker, title, subtitle and meta, then the cover or main block.
   * It starts on the swipe's last frame (no delay), each item rises {@link sequenceRise}px and fades in (opacity is
   * done at 70% of the move, so it settles into place).
   */
  sequenceStagger: 70,
  sequenceDuration: { kicker: 380, meta: 380, cover: 420, block: 420 },
  sequenceRise: 12,
  /** The whole sequence stays under this. */
  sequenceMax: 1100,
  /**
   * Headings and display text roll in letter by letter (see PageReveal). On a swipe: each letter rolls up over
   * {@link roll.duration}ms, {@link roll.stagger}ms apart, and the whole stagger never exceeds {@link roll.staggerMax}ms.
   * Scrolled into view below the fold: a shorter, quicker roll.
   */
  roll: { duration: 520, stagger: 22, staggerMax: 420, scrollDuration: 420, scrollStagger: 16, opacityDone: 0.4 },
  /** Opacity finishes at this share of the movement. */
  opacityDone: 0.7,
  /** If the page-ready signal has not fired this long after a page mounts, everything is shown at once. */
  failsafe: 1200,
  /** Hover shift of the Back arrow in the kicker row. */
  kicker: 150,
  /** The page underneath moves this share of the distance, in the same direction, during a swipe. */
  parallax: 0.15,
  ease: "cubic-bezier(0.32, 0.72, 0, 1)",
  /** Reveals: a gentle start with a long, soft landing. */
  easeReveal: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;

/** The constants as CSS variables, for <html style={...}>. */
export const motionCssVars = {
  "--motion-forward": `${MOTION.forward}ms`,
  "--motion-back": `${MOTION.back}ms`,
  "--motion-reveal": `${MOTION.reveal}ms`,
  "--motion-arrow": `${MOTION.arrow}ms`,
  "--motion-hover": `${MOTION.hover}ms`,
  "--motion-press": `${MOTION.press}ms`,
  "--motion-parallax": `${MOTION.parallax * 100}%`,
  /** Where the entering page starts, and where the leaving page ends (-100% for ltr). */
  "--motion-slide": `${SIDE * 100}%`,
  /** How far the page underneath drifts, in the direction of travel (+15% for ltr). */
  "--motion-shift": `${-SIDE * MOTION.parallax * 100}%`,
  "--motion-kicker": `${MOTION.kicker}ms`,
  "--motion-ease": MOTION.ease,
} as React.CSSProperties;
