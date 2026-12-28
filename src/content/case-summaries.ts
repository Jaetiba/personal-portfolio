/**
 * Three-line summary shown at the top of each case study, keyed by project
 * slug. Leave a field as "" to hide that line; if all three are empty the
 * whole block is hidden.
 */
export type CaseSummary = { problem: string; did: string; result: string };

export const caseSummaries: Record<string, CaseSummary> = {
  "carbon-teardown": {
    problem: "Loan limit drops come with no explanation, so users can’t tell why it happened or what to do.",
    did: "I added a pill showing how much the limit was reduced, with a short line on why and how to raise it back.",
    result: "Untested and unsolicited, so no real result was measured.",
  },
  "shuttlers-teardown": {
    problem: "Riders can’t trust the arrival time, can’t tell when tracking has stopped working, and have no way to recover if they miss the bus.",
    did: "Replaced the single arrival time with a range, added a clear “signal lost” state with an estimated position, and added a recovery path after a missed bus.",
    result: "Not tested. This was unsolicited, so there is no usage data yet.",
  },
  "gdg-website": {
    problem: "A chapter with more than 120 sign-ups had no website, so there was nowhere to send students or sponsors.",
    did: "I led the research with my track members, then designed and built the site in two days.",
    result: "Live, with PostHog tracking sign-ups. It is too early to judge results.",
  },
  auratradebot: { problem: "", did: "", result: "" },
  zenvyra: { problem: "", did: "", result: "" },
};
