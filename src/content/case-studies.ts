/**
 * Everything only you can write for the three case studies, keyed by project
 * slug. Empty fields render nothing in production; in `next dev` each empty
 * section shows a "[Draft: write this yourself]" block.
 *
 * Text already here is your existing copy, moved from the old pages unchanged
 * (except em dashes). Rewrite or delete it as you like.
 */
export type CaseDecision = { chosen: string; rejected: string; why: string };

export type CaseStudyContent = {
  /** Status pill under the title: live, waitlist, concept, or your own wording. Empty shows a dev-only placeholder. */
  status: string;
  /** Up to three short lines of context under the overview question. */
  context: string[];
  problem: string[];
  /** Carbon only: which reviews, how many, when pulled. Backs the homepage claim. */
  evidence: string[];
  constraints: string[];
  /** Two or three. A decision shows in production only when all three fields are filled. */
  decisions: CaseDecision[];
  /** Optional: rejection and error states. Hidden everywhere when empty. */
  rejectionStates: string[];
  /** Your reasoning for each final screen, by screen id. Separate paragraphs with a blank line. */
  captions: Record<string, string>;
  /** Honest outcome. No invented KPIs. */
  outcome: string[];
  /** Optional titled lists shown with the outcome. */
  outcomeLists: { title: string; items: string[] }[];
  differently: string[];
};

export const caseStudies: Record<string, CaseStudyContent> = {
  zenvyra: {
    status: "Design complete · Engagement paused before launch",
    context: ["Sole product designer on a 3-person team, 8 weeks, mid-build engagement."],
    problem: [
      "Unverified agents make every listing a gamble. Buyers hesitate, deals slow, and the marketplace loses its one real advantage: confidence. Verification had to sit underneath every other feature: search, listings, agent profiles, so buyers could trust the platform before they trusted any individual agent.",
      "Zenvyra’s entire value proposition rests on verification. Without it, listings compete on price. With it, they compete on trust.",
    ],
    evidence: [],
    constraints: [],
    decisions: [],
    rejectionStates: [],
    captions: {
      "verification-lagos":
        "Designed for Lagos, where agents are licensed and regulated: license type, LASRERA permit, and ESVARBON registration separate a real agent from a listing name. The same flow adapts to any market that licenses its agents.",
      "entry-point":
        "Most platforms verify agents after a buyer has already fallen for a listing, when trust is no longer optional but urgent. Zenvyra moves it earlier.\n\nThe Verified Only toggle sits inside the primary search bar itself, next to price and location filters, so a buyer can filter out unverified listings before they see a single photo. Trust becomes something buyers can act on at the very start of their search.",
      "find-a-verified-agent":
        "A verification badge on one profile is a promise. A directory of verified agents, searchable by location, specialty, and rating, is proof the promise holds at scale. Each card shows active listings and a verified rating up front, so a buyer can judge an agent’s track record before ever opening a conversation.",
      "built-for-agents":
        "A marketplace only works if both sides trust it. The agent-facing listing flow walks through media, property details, and location in the same clear, unhurried steps as the buyer experience, with a live preview panel so agents see exactly what a buyer will see before they publish. Nothing goes live without the agent knowing what it looks like first.",
      "trust-process":
        "A badge earns trust only if people understand what it took to get there. The How Listing Works page breaks the verification process into five visible steps, from submission to approval within 24 hours, with a short FAQ underneath for the questions that come right after: how long does this take, is it free, can I edit a listing later. The process becomes the proof.",
    },
    outcome: [],
    outcomeLists: [
      {
        title: "Fully designed, ready to build",
        items: [
          "Complete verification flow",
          "Status states and review hierarchy",
          "Verified profile pattern",
          "Reusable trust components",
        ],
      },
      { title: "In progress when it paused", items: ["Implementation handoff", "Production validation"] },
    ],
    differently: [],
  },

  "carbon-teardown": {
    status: "*This is an unsolicited design.",
    context: ["Solo teardown, prompted by recurring app store complaints about unexplained limit cuts."],
    problem: [
      "Borrowers on Carbon were seeing their loan limit drop between visits with nothing on screen to say why. No banner, no note, no link to an explanation, just a smaller number where a bigger one used to be. Reviews on the app store confirmed it wasn’t a one-off complaint: users assumed the app was broken, or worse, that the platform was quietly working against them.",
      "A loan limit isn’t just a number. It’s a signal of trust between the platform and the borrower. Cutting it without saying why doesn’t just confuse someone, it makes them question whether the platform is being straight with them at all.",
    ],
    evidence: [
      "App index listing of Carbon on Google Play showing a 4.4 review score, checked 29 Oct 2026: https://index.interceptd.com/detail/app/com.lenddo.mobile.paylater",
      "Nairametrics, Aug 2022, “Review: Carbon is a great loan app but has issues with recent update”, which quotes three users reporting reduced loan limits or denied top-ups: https://nairametrics.com/2022/08/23/review-carbon-is-a-great-loan-app-but-has-issues-with-recent-update/",
    ],
    constraints: [],
    decisions: [
      {
        chosen:
          "A reason banner, inline with the limit. When a limit changes, the dashboard now states why in plain language: “Repaid 4 days late. Pay on time to recover it.” No digging through a notifications tab, no contacting support to ask what happened, the explanation sits right where the number changed.",
        rejected: "",
        why: "",
      },
      {
        chosen:
          "A limit deduction badge on the number itself. The dashboard shows the exact amount removed (-$100) directly next to the loan limit, so the change is visible at a glance, not just explained in a sentence someone might skim past.",
        rejected: "",
        why: "",
      },
    ],
    rejectionStates: [],
    captions: {},
    outcome: [],
    outcomeLists: [],
    differently: [],
  },

  auratradebot: {
    status: "Launched, since discontinued by the team",
    context: [
      "A team of 2, designing trust into every step of the AURA TradeBot experience from first simulation to live execution.",
    ],
    problem: [
      "People don’t avoid trading bots because they don’t work. They avoid them because the category has trained them to be skeptical. Brokerless setups that feel like scams. Dashboards that show outcomes but never reasoning. Bots that execute trades with no way for the user to pause, adjust, or understand what just happened. The pattern is always the same: hand over your money, hope for the best, and find out later whether the bot made good decisions or terrible ones.",
      "Trust isn’t a feature you bolt on after launch. It’s the thing that determines whether someone even gets past the landing page. For AURA TradeBot, the design challenge wasn’t making the bot smarter; it was making it legible enough that a skeptical user would give it a chance in the first place.",
    ],
    evidence: [],
    constraints: [],
    decisions: [
      {
        chosen:
          "Choose your mode and set your parameters. Users start in paper trading mode: simulated trades with real market data but no real money at risk. They set their own risk tolerance, choose which assets to track, and define stop-loss thresholds before a single trade executes. The bot doesn’t decide for them; it operates within the boundaries they draw. When they’re ready, switching to live mode is a deliberate, reversible choice, not a default they got opted into.",
        rejected: "",
        why: "",
      },
      {
        chosen:
          "Monitor with clarity: see what the bot is doing, and why. The monitoring dashboard doesn’t just show profit and loss. It surfaces the bot’s reasoning: why it entered a position, what signal triggered a sell, where the user’s parameters constrained a decision it would have otherwise made. Every action links back to a rule the user set, so nothing feels like a black box.",
        rejected: "",
        why: "",
      },
    ],
    rejectionStates: [],
    captions: {},
    outcome: [],
    outcomeLists: [],
    differently: [],
  },
};

const filled = (lines: string[]) => lines.some((line) => line.trim());

/** True when the Carbon-style evidence behind a headline claim has been written. */
export const hasEvidence = (slug: string) => filled(caseStudies[slug]?.evidence ?? []);
