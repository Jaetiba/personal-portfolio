/**
 * Lets the page transition hold the headings' word reveals until the new page
 * is uncovered, so they play after the wipe instead of behind the panel.
 */
let gate: Promise<void> | null = null;
let open: (() => void) | null = null;

export function holdReveals() {
  if (gate) return;
  gate = new Promise<void>((resolve) => {
    open = resolve;
  });
}

export function releaseReveals() {
  open?.();
  gate = null;
  open = null;
}

/** Resolves at once when nothing is held. */
export function whenRevealsReleased() {
  return gate ?? Promise.resolve();
}
