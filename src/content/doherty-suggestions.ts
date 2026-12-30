/** Hardcoded suggested questions for the Doherty panel, per page. */
export type DohertySuggestions = {
  placeholder: string;
  /** Shown in the empty state. */
  starters: string[];
  /** Pool for the chips shown after each answer (already-asked ones are skipped). */
  followUps: string[];
};

const DEFAULT: DohertySuggestions = {
  placeholder: "Ask about Nifemi's work...",
  starters: [
    "What kind of work does Nifemi do?",
    "How does he approach a new product?",
    "How do I book a call?",
  ],
  followUps: [
    "Tell me about the Zenvyra project",
    "What's his design process?",
    "What's his background?",
    "Why should I hire him?",
    "How do I book a call?",
  ],
};

const BY_PATH: Record<string, DohertySuggestions> = {
  "/work/zenvyra": {
    placeholder: "Ask about this project...",
    starters: [
      "Tell me about this project",
      "How did you approach the trust problem?",
      "What would you do differently?",
    ],
    followUps: [
      "What was your role on the team?",
      "Why was the engagement paused?",
      "What's in the design system?",
      "What made the verified profile trustworthy?",
      "Tell me about the Zenvyra verification flow",
      "How did you approach the trust problem?",
    ],
  },
  "/work/gdg-website": {
    placeholder: "Ask about this project...",
    starters: ["Tell me about this project", "Why design for laptops before phones?", "What did the student interviews show?"],
    followUps: ["Why skip Figma mockups?", "What was his role on this?", "How does the partner page work?"],
  },
  "/work/carbon-teardown": {
    placeholder: "Ask about this project...",
    starters: [
      "Tell me about this project",
      "What was broken before the redesign?",
      "What did you actually change?",
      "Why show how to raise the limit, not only why it dropped?",
    ],
    followUps: [
      "What was your role on this?",
      "Why was this an unsolicited teardown?",
      "What's the before and after?",
      "Tell me about this project",
    ],
  },
  "/work/bachs-credit-billing": {
    placeholder: "Ask about this project...",
    starters: ["Tell me about this project", "What happens when credits run out?", "Is this a real Bachs feature?"],
    followUps: ["Why start with prepaid credits?", "How would refunds work?", "How would you measure it?", "Tell me about this project"],
  },
  "/work/shuttlers-teardown": {
    placeholder: "Ask about this project...",
    starters: [
      "Why a time range instead of one number?",
    ],
    followUps: [
      "Tell me about this project",
      "How would you test this?",
    ],
  },
  "/work/auratradebot": {
    placeholder: "Ask about this project...",
    starters: [
      "Tell me about this project",
      "How does the paper-to-live trust funnel work?",
      "What does the monitoring dashboard show?",
    ],
    followUps: [
      "What was your role on the team?",
      "How is this different from typical trading bots?",
      "What did the final screens include?",
      "Tell me about this project",
    ],
  },
  "/work/loop": {
    placeholder: "Ask about this project...",
    starters: [
      "Why can't riders create accounts?",
      "Walk me through the Undo decision",
      "What did you change your mind on?",
    ],
    followUps: [
      "Tell me about this project",
      "Why does Delivered need a photo and a code?",
      "What was your role on this?",
      "Why did the project stop?",
      "What was wrong with the original dashboard?",
    ],
  },
};

export function suggestionsFor(pathname: string): DohertySuggestions {
  return BY_PATH[pathname] ?? DEFAULT;
}
