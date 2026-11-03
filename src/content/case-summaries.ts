/**
 * Three-line summary shown at the top of each case study, keyed by project
 * slug. Leave a field as "" to hide that line; if all three are empty the
 * whole block is hidden.
 */
export type CaseSummary = { problem: string; did: string; result: string };

export const caseSummaries: Record<string, CaseSummary> = {
  "carbon-teardown": { problem: "", did: "", result: "" },
  "shuttlers-teardown": {
    problem: "Riders can’t trust the arrival time, can’t tell when tracking has stopped working, and have no way to recover if they miss the bus.",
    did: "Replaced the single arrival time with a range, added a clear “signal lost” state with an estimated position, and added a recovery path after a missed bus.",
    result: "Not tested. This was unsolicited, so there is no usage data yet.",
  },
  auratradebot: { problem: "", did: "", result: "" },
  zenvyra: { problem: "", did: "", result: "" },
};
