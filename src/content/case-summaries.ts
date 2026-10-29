/**
 * Three-line summary shown at the top of each case study, keyed by project
 * slug. Leave a field as "" to hide that line; if all three are empty the
 * whole block is hidden.
 */
export type CaseSummary = { problem: string; did: string; result: string };

export const caseSummaries: Record<string, CaseSummary> = {
  "carbon-teardown": { problem: "", did: "", result: "" },
  auratradebot: { problem: "", did: "", result: "" },
  zenvyra: { problem: "", did: "", result: "" },
};
