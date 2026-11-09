/** All copy for the Loop case study. Fields left empty or out are not rendered. */

export const loopSummary =
  "Tracking and proof of delivery for Nigerian sellers who use riders they already trust. I led product and design direction.";

export const loopMeta = [
  { label: "Role", value: ["Product manager and design lead"] },
  { label: "Program", value: ["theBuild, SynClab, Team 1B, LogiTech"] },
  { label: "Context", value: ["14-week PM program, 8-week build, one-week sprints"] },
  { label: "Pilot market", value: ["Kaduna, Nigeria"] },
  { label: "Outcome", value: ["Reached week-4 demo day"] },
];

export type CaseTableData = { headers: string[]; rows: string[][] };

export type LoopDecision = {
  title: string;
  /** Labelled lines in order; a decision without a rejected alternative simply leaves it out. */
  fields: { label: string; text: string }[];
};

export const loopHook = {
  question: "How do you add proof without changing who delivers?",
  body: [
    "Sellers in Nigeria deliver on trust alone. A rider says it arrived, the customer says it did not, and nobody can prove anything.",
  ],
};

export const loopRole = {
  body: [
    "I was product manager and, in practice, design lead: I wrote the PRD, directed two designers, audited every design pass and wrote the information architecture handoff.",
  ],
  constraintsLabel: "Constraints",
  constraints: [
    "An 8-week build",
    "A student team",
    "Low-end Android phones on patchy 2G and 3G",
    "No reliable street addresses in Kaduna",
  ],
};

export const loopInsight = [
  "The seller’s existing relationship with her rider is the asset, not the problem. GIG, Kwik, Sendbox and Fez all ask her to switch riders. Loop adds tracking and proof around the rider she already trusts.",
  "This idea drove most decisions, including rejecting a rider marketplace.",
];

/** One stat block each. `count` makes the numeral count up from 0; Week 4 is a label, so it stays still. */
export const loopImpact: { numeral: string; label: string; count?: number }[] = [
  { numeral: "32", label: "story points delivered in sprints 1 and 2, with no spillover", count: 32 },
  { numeral: "15", label: "UX decisions documented, each with the alternative I rejected", count: 15 },
  { numeral: "Week 4", label: "reached demo day with blockchain proof-of-delivery implemented" },
];

export const loopDecisionsIntro = "Three decisions carry the story.";

export const loopDecisions: LoopDecision[] = [
  {
    title: "Riders never create accounts",
    fields: [
      { label: "Decision", text: "The seller adds a rider by name and phone, and Loop sends a one-time link." },
      {
        label: "Why",
        text: "A rider works for five or six sellers, so signing up for each would be the friction Loop exists to remove.",
      },
      { label: "Risk it created", text: "A mistyped digit sends a live link to a stranger." },
      {
        label: "Answer",
        text: "An “Is this you?” screen showing his name and the seller’s shop name, a visible Declined status, and deactivation that truly kills the link.",
      },
    ],
  },
  {
    title: "A 30-second Undo with a permanent audit trail",
    fields: [
      { label: "Decision", text: "A rider can undo a mistaken tap for 30 seconds." },
      {
        label: "Why",
        text: "Silently erasing history would make the record less trustworthy, which is the product’s whole promise, but punishing honest slips would be wrong.",
      },
      {
        label: "In the record",
        text: "The mistake and the undo both stay in the seller’s history, and the customer only sees the corrected status.",
      },
    ],
  },
  {
    title: "Photo plus a 6-digit code to mark Delivered",
    fields: [
      { label: "Decision", text: "I specified that Delivered requires both a photo and a code the customer reads out." },
      {
        label: "Why",
        text: "A photo proves a delivery happened somewhere, the code proves it happened to the right person.",
      },
      {
        label: "Rejected alternative",
        text: "A photo-only override when the code is missing, because it would turn two-factor proof into optional proof in exactly the disputed cases.",
      },
      { label: "Instead", text: "The code is sent to the customer by SMS when the rider arrives." },
    ],
  },
];

export const loopIa = {
  intro:
    "I wrote an eight-page handoff for two designers, “Rebuilding the Dashboard’s Bones”, assuming no IA background. These are the four problems I found in the original dashboard.",
  problemsLabel: "Four problems",
  problems: [
    { lead: "Two kinds of cards pretending to be one", text: "Three passive number cards sat beside a navigation shortcut with the same weight." },
    { lead: "A label that lied", text: "A status pill said “Assigned”, but sellers never assign anyone. It teaches the wrong model of the product." },
    { lead: "Duplicated information", text: "Rider names appeared in two places with no stated relationship." },
    { lead: "Urgent and routine at the same weight", text: "“Needs a look” looked like “Delivered”." },
  ],
  fixLabel: "The fix",
  fix: {
    headers: ["Layer", "Purpose"],
    rows: [
      ["1. Needs Action", "Complaints, unclaimed deliveries, pending riders. Top of the screen."],
      ["2. At a Glance", "Pure number cards, nothing clickable."],
      ["3. Today’s Detail", "Active deliveries."],
      ["4. Shortcuts", "Riders snapshot with a “See all” link."],
    ],
  } satisfies CaseTableData,
  after: [
    "The rule: never put a shortcut at the same weight as a passive number. New Delivery moved into the persistent top bar so it is reachable from every page.",
  ],
};

export const loopChanged: CaseTableData = {
  headers: ["Decision", "What changed"],
  rows: [
    ["SMS alert on every new-device login", "Removed as over-engineered for the risk"],
    ["Drop-off hidden until pickup", "Shown before claiming, since hiding it only moved the problem to a worse moment"],
    ["Combined accept-and-start tap", "Split into Claim and Picked Up"],
    ["Optional handover code", "Required, paired with a photo"],
    ["Wizard-of-Oz pilot", "Cut"],
  ],
};

export const loopLeadership = [
  "I audited the designers’ work in ranked passes and tied each finding to a named principle (Fitts’s Law, Jakob’s Law, Nielsen’s heuristics), so the designer learned the reason, not only the fix.",
  "Recurring issues: wrong terminology, screens that contradicted the product model, invented statuses, and rules that regressed across passes. AI-generated first drafts were fast but needed a review against the PRD every time.",
];

export const loopOutcome = [
  "Loop stopped at week-4 demo day. The demo showed the seller, rider and customer views end to end with seeded data, and blockchain proof-of-delivery was implemented. A wallet and per-order tracking fee were being considered. The cohort ended and the team did not continue.",
  "I ran one seller interview that confirmed two pain points: riders making side stops, and nobody able to prove who is right in a dispute. No pilot ran, so I make no claims about adoption.",
];

export const loopDifferently = [
  "Interview more than one seller before specifying 29 sub-flows.",
  "Run a card sort on the dashboard grouping before the designers rebuilt it.",
  "Put the Undo window in front of real riders instead of reasoning about it.",
  "Put a working tracking-link prototype in front of three sellers before building any backend.",
];
