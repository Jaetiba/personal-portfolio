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
      "Tell me about the Zenvyra verification flow",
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
};

export function suggestionsFor(pathname: string): DohertySuggestions {
  return BY_PATH[pathname] ?? DEFAULT;
}
