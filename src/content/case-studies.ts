/**
 * Everything only you can write for the three case studies, keyed by project
 * slug. Empty fields and sections are left out
 * of the page; nothing is shown in their place.
 *
 * Text already here is your existing copy, moved from the old pages unchanged
 * (except em dashes). Rewrite or delete it as you like.
 */
/** `title` is taken from the start of "What I chose". Leave a part empty to hide it. */
export type CaseDecision = { title: string; chosen: string; rejected: string; why: string };

/** A review quoted on the page. `text` must match the screenshot word for word. */
export type CaseQuote = { name: string; store: string; date: string; text: string };

export type CaseStudyContent = {
  /** One plain sentence under the title saying where the project stands. */
  status: string;
  /** Up to three short lines of context under the overview question. */
  context: string[];
  problem: string[];
  /** Carbon only: which reviews, how many, when pulled. Backs the homepage claim. */
  evidence: string[];
  constraints: string[];
  /** Optional: reviews quoted under the evidence. Only quotes with a matching screenshot belong here. */
  quotes?: CaseQuote[];
  /** Optional: a short label above the quotes saying what they support. */
  quotesLabel?: string;
  /** Optional: a numbered "What I changed" list shown at the top of Decisions. */
  changes?: string[];
  /** Two or three. A part that is empty is left out. */
  decisions: CaseDecision[];
  /** Optional: rejection and error states. Hidden everywhere when empty. */
  rejectionStates: string[];
  /** Your reasoning for each final screen, by screen id. Separate paragraphs with a blank line. */
  captions: Record<string, string>;
  /** Optional: stat blocks shown after the overview, in the same style as Loop's Impact section. */
  impact?: { numeral: string; label: string; count?: number }[];
  /** Optional: a short research section after Constraints, with stat blocks in the Impact style. */
  research?: {
    heading: string;
    intro: string;
    stats: { numeral: string; label: string }[];
    closing: string;
  };
  /** Honest outcome. No invented KPIs. */
  outcome: string[];
  /** Optional titled lists shown with the outcome. */
  outcomeLists: { title: string; items: string[] }[];
  differently: string[];
};

export const caseStudies: Record<string, CaseStudyContent> = {
  zenvyra: {
    status: "I delivered the design, and the client’s team owns the build.",
    impact: [
      { numeral: "8", label: "weeks, solo designer, from vague brief to full flow", count: 8 },
      { numeral: "5", label: "steps that make verification visible", count: 5 },
      { numeral: "3", label: "regulatory credentials checked (license type, LASRERA permit, ESVARBON registration)", count: 3 },
    ],
    research: {
      heading: "Eight answers, enough to point the design at trust",
      intro:
        "With no user access and no budget, I ran a short survey in early June 2026. Eight people answered, across Lagos, Abuja, Kaduna and Port Harcourt. It is directional, not proof, but the pattern was clear.",
      stats: [
        { numeral: "4 of 8", label: "had lost money to a real estate scam, or knew someone close who had" },
        { numeral: "6 of 8", label: "named hidden fees as a top frustration with listings" },
        { numeral: "5 of 8", label: "ranked verified agents or pre-verified documents as the most important feature" },
      ],
      closing: "That pointed me toward verification as the foundation under every other feature.",
    },
    context: ["Sole product designer on a 3-person team, 8 weeks, mid-build engagement."],
    problem: [
      "Unverified agents make every listing a gamble. Buyers hesitate, deals slow, and the marketplace loses its one real advantage: confidence. Verification had to sit underneath every other feature: search, listings, agent profiles, so buyers could trust the platform before they trusted any individual agent.",
      "Zenvyra’s entire value proposition rests on verification. Without it, listings compete on price. With it, they compete on trust.",
    ],
    evidence: [],
    constraints: [
      "Time: school and classes took most of my week.",
      "No budget.",
      "No user access, so research was a quick survey, not interviews.",
      "The client's brief was vague, so I had to define the problem myself.",
    ],
    decisions: [
      {
        title: "Verification built on real regulatory credentials",
        chosen: "Verification built on real regulatory credentials: license type, LASRERA permit and ESVARBON registration.",
        rejected: "",
        why: "In Lagos, agents are licensed and regulated. These credentials separate a real agent from a listing name.",
      },
      {
        title: "A Verified Only toggle inside the primary search bar",
        chosen: "A Verified Only toggle inside the primary search bar, next to the price and location filters.",
        rejected: "",
        why: "Most platforms verify agents after a buyer has already fallen for a listing, when trust is no longer optional but urgent. This lets a buyer filter out unverified listings before they see a single photo.",
      },
      {
        title: "The verification process shown as five visible steps",
        chosen: "The verification process shown as five visible steps, from submission, with a target of approval within 24 hours, and a short FAQ underneath.",
        rejected: "",
        why: "A badge earns trust only if people understand what it took to get there.",
      },
    ],
    rejectionStates: [],
    captions: {
      "verification-lagos":
        "Designed for Lagos, where agents are licensed and regulated: license type, LASRERA permit, and ESVARBON registration separate a real agent from a listing name. The same flow adapts to any market that licenses its agents.",
      "entry-point":
        "Most platforms verify agents after a buyer has already fallen for a listing, when trust is no longer optional but urgent. Zenvyra moves it earlier.\n\nThe Verified Only toggle sits inside the primary search bar itself, next to the price, beds and type filters, so a buyer can filter out unverified listings before they see a single photo. Trust becomes something buyers can act on at the very start of their search.",
      "find-a-verified-agent":
        "A verification badge on one profile is a promise. A directory of verified agents, searchable by location, specialty, and rating, is proof the promise holds at scale. Each card shows active listings and a verified rating up front, so a buyer can judge an agent’s track record before ever opening a conversation.",
      "built-for-agents":
        "A marketplace only works if both sides trust it. The agent-facing listing flow walks through media, property details, and location in the same clear, unhurried steps as the buyer experience, with a live preview panel so agents see exactly what a buyer will see before they publish. Nothing goes live without the agent knowing what it looks like first.",
      "trust-process":
        "A badge earns trust only if people understand what it took to get there. The How Listing Works page breaks the verification process into five visible steps, from submission, with a target of approval within 24 hours, and a short FAQ underneath for the questions that come right after: how long does this take, is it free, can I edit a listing later. The process becomes the proof.",
    },
    outcome: [],
    outcomeLists: [
      {
        title: "Fully designed and delivered",
        items: [
          "Complete verification flow",
          "Status states and review hierarchy",
          "Verified profile pattern",
          "Reusable trust components",
        ],
      },
      {
        title: "Not part of my scope",
        items: ["Development handoff and production validation", "The client did not request a handoff after delivery."],
      },
    ],
    differently: [
      "I would follow the survey with a handful of interviews, since eight answers showed what worried people but not why. I would also draw a user flow before any screens, to avoid the confusion the client's vague brief caused me.",
    ],
  },

  "gdg-website": {
    status: "I designed and built it in two days, and it’s live now.",
    context: [
      "As Lead of the UI/UX Track at GDG on Campus Covenant University, I took on the website the chapter was missing. I set three goals: get students to sign up this semester, show that our tracks are worth joining, and give companies a reason to partner with us.",
      "The site is now live, with a sign-up path from the first screen and a partner page built for sponsors.",
    ],
    problem: [
      "By November 2026, the chapter had more than 120 student sign-ups, active learning tracks and events like TechFest. What it didn’t have was a website. Everything lived in Telegram chats and flyers, so when a student wanted to join, or a company wanted to support the chapter, there was nowhere to send them.",
    ],
    evidence: [],
    constraints: [
      "Covenant University doesn’t allow phones on campus, so students browse on laptops and iPads.",
      "I had one week from research to handoff, with two days to design and build once the research was in.",
    ],
    research: {
      heading: "Starting with the students who’d use it",
      intro:
        "Before I drew anything, I turned the site into a live project for my UI/UX Track members. They interviewed students who would actually use the site, compared it with student programmes from AWS, GitHub and Microsoft, and mapped what they learned into user flow diagrams and a sitemap.",
      stats: [
        { numeral: "16", label: "students interviewed by my track members" },
        { numeral: "7 of 16", label: "had never heard of GDG" },
        { numeral: "3", label: "student programmes compared: AWS, GitHub and Microsoft" },
      ],
      closing: [
        "GDG felt like a place for coders only. One student called developer communities “an intimidating place”. After discovering the tracks, the same student asked, “Why wasn’t this advertised?” So the site leads with a welcome for beginners, “Come Curious. Leave Capable.”, and puts the tracks one click away.",
        "Students have little time and less patience. Time was the most common reason not to join, and one student put it plainly: “I don’t want to click on 2 million buttons to find 1 thing; I’ll just give up.” So joining is visible from the first screen, and the path to it stays short.",
        "They distrust hype. Several students were tired of clubs that “over-exaggerate” or make “failed promises”, and one criticised AI-made flyers. So the site shows real photos from our events instead of polished claims.",
      ].join("\n\n"),
    },
    decisions: [
      {
        title: "Design for laptop and tablet widths first",
        chosen: "Design for laptop and tablet widths first, and mobile second.",
        rejected: "Starting from a phone screen and stretching it.",
        why: "The first thing that shaped the design wasn’t a brand guide. It was a campus rule: no phones. That let the home page use wide layouts, large event photos and generous type.",
      },
      {
        title: "Go from paper wireframes straight into code",
        chosen: "Go from paper wireframes straight into code, with Next.js, TypeScript and Tailwind.",
        rejected: "Spending days on polished Figma mockups.",
        why: "It kept a two-day deadline honest, because every decision was tested in the browser right away. I got the home page layout right before adding any animation.",
      },
      {
        title: "A quiet, monochrome interface",
        chosen: "A quiet, monochrome interface, with the Google colours saved for the moments that matter.",
        rejected: "Brand colours across every screen.",
        why: "Restraint lets the chapter’s real people do the talking. Holding colour back also made it land harder where I did use it, like the footer collage.",
      },
      {
        title: "Nest the tracks under Community",
        chosen: "Nest the tracks under Community.",
        rejected: "Treating tracks as a separate journey.",
        why: "Joining a track is how students join the community.",
      },
    ],
    rejectionStates: [],
    captions: {
      home: "The hero pairs “Come Curious. Leave Capable.” with a carousel of photos from our events, so the first thing a visitor sees is a full room, not stock imagery. Joining is one click away.",
      tracks: "I wanted the site to feel crafted, not templated, so each learning track gets its own animated scene. Every button shares one design, with an 8px radius and a box that fills on hover.",
      partner: "GDG CU needs sponsors, so companies can download our partnership deck, read it on the page, and leave their details and how they’d like to help. On our strategy lead’s advice, the deck lists no prices, since every partnership is shaped around the company.",
      footer: "The one place the brand gets loud: the GDG shapes come together in a collage of yellow, green and pink on blue.",
    },
    outcome: [
      "The site has only just launched, so there isn’t enough analytics data yet to judge results.",
      "My part was the design, the UI and the UX analytics. I set up PostHog to track sign-up conversion, wrote a handoff document for the chapter’s engineers, and the repository is moving to the GDG organisation so the next team can keep building.",
    ],
    outcomeLists: [
      {
        title: "What I learned",
        items: [
          "A single real constraint, like no phones on campus, gave me clearer direction than any style guide.",
          "Going from paper straight to code kept a two-day deadline honest.",
          "Turning a playful, flexible brand into a minimal site taught me restraint.",
        ],
      },
    ],
    differently: [],
  },
  "carbon-teardown": {
    status: "I did this one on my own. Carbon didn’t ask for it.",
    context: [
      "A teardown of Carbon’s loan limit reduction experience.",
      "Solo teardown, prompted by recurring app store complaints about unexplained limit cuts.",
      "The fix: A pill on the limit shows how much was removed, plus one line on why it dropped and how to raise it again.",
    ],
    problem: [
      "Loan limit drops come with no explanation, so users can’t tell why it happened or what to do.",
      "What I noticed: Found in user reviews.",
      "Why it matters (hypothesis, untested): Users feel confused when their limit drops. The question in their head is “why did my limit just drop?”",
    ],
    evidence: [
      "App index listing of Carbon on Google Play showing a 4.4 review score, checked 29 Oct 2026: https://index.interceptd.com/detail/app/com.lenddo.mobile.paylater",
      "Nairametrics, Aug 2022, “Review: Carbon is a great loan app but has issues with recent update”, which quotes three users reporting reduced loan limits or denied top-ups: https://nairametrics.com/2022/08/23/review-carbon-is-a-great-loan-app-but-has-issues-with-recent-update/",
    ],
    constraints: ["Solo, unsolicited teardown, done in under a day."],
    changes: [
      "Added a pill showing how much the limit was reduced.",
      "Added one line on why it dropped.",
      "Added a line on how to raise it back.",
    ],
    decisions: [
      {
        title: "A reason banner, inline with the limit",
        chosen:
          "A reason banner, inline with the limit. When a limit changes, the dashboard now states why in plain language: “Repaid 4 days late. Pay on time to recover it.”",
        rejected: "",
        why: "No digging through a notifications tab, no contacting support to ask what happened. The explanation sits right where the number changed.",
      },
      {
        title: "A limit deduction badge on the number itself",
        chosen:
          "A limit deduction badge on the number itself. The dashboard shows the exact amount removed (-$100) directly next to the loan limit.",
        rejected: "A warning icon next to the limit. It cluttered the UI.",
        why: "The change is visible at a glance, not just explained in a sentence someone might skim past.",
      },
    ],
    rejectionStates: [],
    captions: {
      "before-after":
        "After the redesign, a pill shows how much the limit was reduced. One line says why it dropped. One line says how to raise it back.",
    },
    outcome: ["Untested and unsolicited. I have no data from Carbon, so nothing here is measured."],
    outcomeLists: [
      {
        title: "What I’m unsure about",
        items: [
          "I would need interviews to understand exactly how users feel, and a walkthrough of exactly how the app handles limit reductions, not just reviews.",
        ],
      },
      {
        title: "How I would test it",
        items: [
          "Release it to a small group of users first.",
          "A 50% drop in loan-limit complaints reaching support would tell me it worked.",
        ],
      },
    ],
    differently: [
      "I would start with interviews and a walkthrough of how the app handles limit reductions, then design. This version started from reviews alone, and I built it in under a day.",
    ],
  },

  "shuttlers-teardown": {
    status: "I did this one on my own. Shuttlers didn’t ask for it.",
    context: [
      "Shuttlers is a Lagos app that lets commuters book a seat on a shared shuttle bus and track it to their stop. Most riders are office workers on fixed schedules, so a late or missed bus has a real cost.",
    ],
    problem: [
      "1. The arrival time was often wrong, and it wasn’t clear when the rider’s signal was too weak to track the bus.",
      "2. A single fixed number was misleading, because the bus usually came earlier or later.",
      "3. There was no fallback if the rider missed the bus.",
      "Why it matters (hypothesis): Missing a bus with no way to recover is extremely frustrating for an office worker whose chance of being late just went up. The redesign aims to make missing the bus less likely, and to give the rider a next step when it happens anyway.",
    ],
    evidence: [
      "What I noticed: I found the problems in App Store and Google Play reviews, then checked them against the tracking screen riders see while waiting. I used AI to help sort reviews; the evidence is the reviews themselves.",
      "Shuttlers is well rated (4.6 on Google Play). These reviews point to where the experience breaks: tracking and what happens after a missed bus.",
    ],
    constraints: [
      "Network data in Nigeria is too unreliable to trust an exact arrival time.",
      "This was unsolicited, so I had no trip data and no usage data.",
    ],
    quotesLabel: "From the reviews: tracking breaks",
    quotes: [
      {
        name: "Obi Comfort",
        store: "Google Play",
        date: "April 13, 2026",
        text: "there are times where I am trying to track my bus and I have to start uninstalling and reinstalling",
      },
    ],
    changes: [
      "A time range instead of one number (for example 7 to 9 min). A range is right more often, so riders can plan around it.",
      "A “signal lost” state: a dashed route line and a tag, with the position estimated from the bus’s average speed before the signal dropped and the distance left.",
      "A recovery path after a missed bus: book the next bus or get help.",
    ],
    decisions: [
      {
        title: "Show a range, not a single number",
        chosen: "Show a range, not a single number.",
        rejected: "Predicting the exact arrival time.",
        why: "Network data in Nigeria is too unreliable to make an exact time trustworthy. A range is right more often, so riders can plan around it.",
      },
    ],
    rejectionStates: [],
    captions: {
      "before-after": "Before and after: the single “8 min” becomes a 7 to 9 min range, with a rebook option if the bus is late or missed.",
      "no-signal": "Active tracking beside the signal lost state: a dashed route, a last seen marker and an estimate of about 10 min.",
    },
    outcome: ["Not tested. This was unsolicited, so there is no usage data yet."],
    outcomeLists: [
      {
        title: "What I’m unsure about",
        items: [
          "The range might be too narrow. The real gap between predicted and actual arrival could be much wider, and I’d need trip data to set it.",
          "The speed-based estimate, because traffic, police stops and other delays can make it wrong.",
        ],
      },
      {
        title: "How I would test it",
        items: [
          "Test with a few office workers across good signal, weak signal, bus on time and bus late.",
          "Measure how often the bus arrives inside the range, and whether riders understand the “signal lost” state without help.",
          "If the bus arrives outside the range more than 20% of the time, I’d widen it.",
          "If the signal-lost estimate is off by more than a minute on about 30% of trips or more, I’d rethink that approach, because riders get left behind over a single minute.",
        ],
      },
    ],
    differently: [
      "With access to Shuttlers' trip data, I would first compare predicted and actual arrival times across a few hundred trips, including trips where the signal dropped. That shows how wide the range should be and whether the signal-lost estimate is good enough to ship. I would ship the recovery option (book another bus or call support) either way, because the reviews already show riders need a way out after a missed bus. If the estimate keeps missing, I would remove it completely and show \"Vehicle last seen [time] ago\" with the distance left when it was last checked. That is less helpful than a guess, but it is always true, and a wrong guess can cost a rider the bus.",
    ],
  },

  auratradebot: {
    status: "It launched, and the team has since discontinued it.",
    context: [
      "A team of 2, designing trust into every step of the AURA TradeBot experience from first simulation to live execution.",
    ],
    problem: [
      "People don’t avoid trading bots because they don’t work. They avoid them because the category has trained them to be skeptical. Brokerless setups that feel like scams. Dashboards that show outcomes but never reasoning. Bots that execute trades with no way for the user to pause, adjust, or understand what just happened. The pattern is always the same: hand over your money, hope for the best, and find out later whether the bot made good decisions or terrible ones.",
      "Trust isn’t a feature you bolt on after launch. It’s the thing that determines whether someone even gets past the landing page. For AURA TradeBot, the design challenge wasn’t making the bot smarter; it was making it legible enough that a skeptical user would give it a chance in the first place.",
    ],
    evidence: [],
    constraints: ["A team of two: me as the designer and one frontend developer."],
    decisions: [
      {
        title: "Choose your mode and set your parameters",
        chosen:
          "Choose your mode and set your parameters. Users start in paper trading mode: simulated trades with real market data but no real money at risk. They set their own risk tolerance, choose which assets to track, and define stop-loss thresholds before a single trade executes. The bot doesn’t decide for them; it operates within the boundaries they draw. When they’re ready, switching to live mode is a deliberate, reversible choice, not a default they got opted into.",
        rejected: "",
        why: "",
      },
      {
        title: "Monitor with clarity",
        chosen:
          "Monitor with clarity: see what the bot is doing, and why. The monitoring dashboard doesn’t just show profit and loss. It surfaces the bot’s reasoning: why it entered a position, what signal triggered a sell, where the user’s parameters constrained a decision it would have otherwise made.",
        rejected: "",
        why: "Every action links back to a rule the user set, so nothing feels like a black box.",
      },
    ],
    rejectionStates: [],
    captions: {
      "monitoring-dashboard":
        "The monitoring dashboard doesn’t just show profit and loss. It surfaces the bot’s reasoning: why it entered a position, what signal triggered a sell, where the user’s parameters constrained a decision it would have otherwise made.",
    },
    outcome: [],
    outcomeLists: [],
    differently: [],
  },
};

const filled = (lines: string[]) => lines.some((line) => line.trim());

/** True when the Carbon-style evidence behind a headline claim has been written. */
export const hasEvidence = (slug: string) => filled(caseStudies[slug]?.evidence ?? []);
