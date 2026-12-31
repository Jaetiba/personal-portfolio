/**
 * All copy for the Bachs credit billing case study. Edit the words here; the page picks them up.
 * Links inside paragraphs are written as [words](https://address).
 */
import type { CaseTableData, LoopDecision } from "./loop";

export const PROTOTYPE_URL = "https://bachs-credit-billing.vercel.app";

export const bachsSummary = "A concept for selling, spending and tracking credits inside Bachs, from the founder’s setup to the customer’s last credit.";

export const bachsTitle = "What happens when a customer runs out of credits halfway through?";

export const bachsStatus = "This is my own concept. I don’t work with Bachs yet, and they haven’t reviewed it.";

export const bachsMeta = [
  { label: "Type", value: ["Unsolicited concept"] },
  { label: "Sector", value: ["Fintech"] },
  { label: "Date", value: ["December 2026"] },
  { label: "Built", value: ["Working prototype"] },
];

export const bachsChoice = {
  title: "Why I chose Bachs",
  body: [
    "I picked Bachs because I love how much they care about their product and their customers. They answer people’s threads on X, they run webinars about the product, and they’re always adding something new, useful and cool to it. They also have a really cool team.",
    "I wanted to design something for people who care about their craft that much.",
  ],
};

export const bachsOverview = {
  title: "What Bachs does",
  body: [
    "[Bachs](https://www.bachs.io) helps internet businesses get paid. Say you build an app in Lagos. Your customers can pay by card, bank transfer, mobile money or crypto, and you get your money in naira or dollars. You create a product, share the link and people pay.",
  ],
  creditsTitle: "So where do credits come in?",
  credits: [
    "A lot of AI apps can’t sell unlimited use, because every image or video costs them money to make. So they sell credits. You pay $10, you get 1,000 credits, and each image takes 5 of them.",
    "Bachs can take that $10. But someone still has to keep track of what each customer bought, what they used and what they have left. Right now, that someone is the founder.",
    "Credit billing is already on [Bachs’ roadmap](https://bachs.userjot.com/feedback/p/credit-based-billing). So I designed how it could fit into the product they have today.",
  ],
};

export const bachsWhy = {
  title: "Why this matters to Bachs",
  body: [
    "A lot of AI tools charge with credits. That’s a big part of the market, and Bachs could be missing out on it, because a founder can take the money through Bachs but has nowhere to keep count of the credits.",
    "That’s why this is so important. This is how I’d design it.",
  ],
  evidenceTitle: "Is it a real problem?",
  evidence: [
    "On the roadmap, Kelvin Omereshone of Hagfish [wrote](https://bachs.userjot.com/feedback/p/credit-based-billing) that this would mean ditching Hagfish’s own internal credit system. So at least one founder is already doing this work.",
    "It’s hard for big teams too. When [Replit](https://frontier.replit.com/rebuilding-replit-billing/) rebuilt their billing and moved to prepaid, they reported these changes.",
  ],
  stats: [
    { numeral: "45%", label: "fewer monthly billing support tickets" },
    { numeral: "70%", label: "fewer reports from customers who paid but still couldn’t get back to work" },
  ],
  close: ["That gave me two rules. A customer should be able to trust the number they see. And paying for more credits should actually let them carry on."],
};

export const bachsFounder = {
  title: "I used Bachs as a founder first",
  body: ["Before designing anything, I created products in the sandbox, bought them as a test customer and looked at what both of us would see. The payments worked. But the credits had nowhere to live."],
  table: {
    headers: ["Where I looked", "What I found"],
    rows: [
      ["Create product", "No way to say how many credits the customer gets."],
      ["Customer page", "What the customer paid, but not what they have left."],
      ["Customer portal", "After buying a one-time pack, no balance and no record of the credits."],
      ["Webhook events", "No credit event in the list."],
    ],
  } satisfies CaseTableData,
  images: [
    { id: "sandbox-customer", caption: "The founder’s view after a $10 pack. The payment is there, the credits aren’t." },
    { id: "sandbox-portal", caption: "The customer’s view after buying the same pack." },
  ],
  after: ["Some of what I needed was already there, though. Bachs’ own balance page shows a balance after every transaction. I built on that, because founders already know how to read it."],
};

export const bachsDesign = {
  title: "The design, in four moments",
  film: ["Here’s the whole idea in under a minute. The film uses a music app I made up, called Orin, where every note costs a credit."],
  intro: [
    "The prototype uses an AI image app I made up, called Pixel AI. Aisha is a customer. She pays $10 a month for 1,000 image credits, and making one image costs 5 of them.",
  ],
};

/** `images` are keys of the screenshots in bachs-case-study-page.tsx. */
export type BachsMoment = {
  title: string;
  before: string[];
  images: { id: string; caption: string }[];
  after?: string[];
  more?: { id: string; caption: string }[];
};

export const bachsMoments: BachsMoment[] = [
  {
    title: "Set up credits",
    before: [
      "Founders already create products in Bachs, so I didn’t see a reason to make them start somewhere else. I added one switch to that form, called Include credits.",
      "First they create a credit type. They give it a name, then list what uses it and what each one costs. An image is 5, an upscale is 2 and a video is 20. Bachs makes a code name for each action, and that’s what the app sends when it happens.",
      "Then they choose how many credits the plan gives, and what happens to unused ones when it renews.",
    ],
    images: [
      { id: "create-credit-type", caption: "A new credit type. Every action gets a cost and a code name." },
      { id: "include-credits", caption: "The switch opens everything a plan with credits needs. The example shows what rolls over before the founder commits to it." },
    ],
    after: [
      "I kept the credit type separate from the product for a simple reason. If I create another plan or a pack, I shouldn’t have to tell Bachs what an image costs all over again.",
      "And not every credit has to buy the same thing. If the founder wants to price video on its own, they can make a second type and put both on one plan. Running out of image credits doesn’t touch the video ones.",
    ],
    more: [
      { id: "two-credit-types", caption: "Two credit types on one plan. Each has its own amount and its own balance." },
      { id: "test-before-publish", caption: "Before a plan goes on sale, the founder sends a test image and watches 5 credits come off. Publish stays off until that works." },
    ],
  },
  {
    title: "Sell them",
    before: ["I kept the payment link. The founder still shares a Bachs link and Aisha still sees a Bachs checkout. The difference is that it now tells her what she’s buying in credits, not just how much she’s paying."],
    images: [{ id: "checkout", caption: "Two new lines on a checkout people already know." }],
  },
  {
    title: "Run out",
    before: [
      "This is the part I spent the most time on. Running out shouldn’t leave someone wondering why the app stopped working.",
      "And you don’t need to hit zero to run out. An image costs 5 credits and Aisha has 3, so she still can’t make it. Pixel AI tells her exactly how many she’s missing, and keeps what she typed.",
    ],
    images: [{ id: "two-credits-short", caption: "Three credits left. This image needs five." }],
    after: [
      "Nobody charges her without asking. The app offers a $5 pack of 500 credits, and she pays right there. For this I used [Bachs Elements](https://docs.bachs.io/guides/checkout/elements), which puts the checkout inside the founder’s own app.",
      "As soon as the credits arrive, the image she asked for gets made. She doesn’t have to ask twice.",
    ],
    more: [
      { id: "buy-inside-app", caption: "Bachs handles the payment. The colours and font are Pixel AI’s own, so it still feels like one app." },
      { id: "image-made", caption: "Back where she stopped, with her image and 498 credits." },
    ],
  },
  {
    title: "Track them",
    before: ["So of course, at some point Aisha asks where her credits went. She can open her Bachs customer portal and see what she has left, when it expires and what each credit was spent on."],
    images: [{ id: "customer-credits", caption: "What Aisha sees." }],
    after: ["The founder sees the same history on her customer page. It’s the same number on both screens, so there’s nothing to argue about."],
    more: [{ id: "founder-history", caption: "What the founder sees. Opening a line shows which credits were taken and the event behind it." }],
  },
];

export const bachsDecisions: LoopDecision[] = [
  {
    title: "Fixing a race condition",
    fields: [
      { label: "At first", text: "The app made three moves: check the balance, make the image, record the usage." },
      { label: "Where it broke", text: "Two requests arrive with 5 credits left. Both read 5, both pass, and one image is free." },
      {
        label: "Now",
        text: "One call checks and takes the credits together: POST /v1/customers/{id}/credits/use. An idempotency key stops a retry charging twice. Not enough credits returns a 402. If the image fails, a reverse call gives them back.",
      },
      { label: "The API", text: "This is my proposal. Bachs doesn’t have a credits API yet." },
    ],
  },
  {
    title: "The label makes the code name",
    fields: [
      { label: "At first", text: "Each action needed two names, one for customers and a code name for the code." },
      { label: "Where it broke", text: "I mixed them up on my own screen." },
      { label: "Now", text: "The founder types “Image made” and Bachs writes image_made. They can edit it before saving. Renaming the label later won’t break the app." },
    ],
  },
  {
    title: "Show the maths at the moment of pricing",
    fields: [
      { label: "At first", text: "I showed what credits buy while the founder was naming them." },
      { label: "Where it broke", text: "There’s no amount yet. “Am I giving away too much?” comes up when they type the number." },
      { label: "Now", text: "Under the plan’s amount, before they save: 1,000 credits is 200 images or 50 videos." },
    ],
  },
  {
    title: "A balance that stops at zero",
    fields: [
      { label: "Left out", text: "Automatic top-ups and overage billing." },
      {
        label: "Why",
        text: "Both mean charging someone who isn’t there. That needs consent, payment retries and a spending cap. Also, only USD cards can renew in Bachs today. Prepaid avoids all of it.",
      },
      { label: "How sure I am", text: "It’s my call. I haven’t tested it with founders." },
    ],
  },
];

export const bachsShipping = {
  title: "How Bachs could ship it",
  intro: ["Bachs’ request asks for more than prepaid credits, so I split it. I don’t know their engineering limits, so this is an order, not an estimate."],
  release: {
    headers: ["First release", "Why it’s in"],
    rows: [
      ["Credits on plans and packs", "This is the thing people buy."],
      ["Reusable credit types", "Set prices once and never mix balances."],
      ["Safe credit taking", "Nobody spends a credit twice or loses one for nothing."],
      ["Balance and history", "Customers know what they have and can buy more."],
      ["Expiry and rollover", "Monthly and bought credits follow different rules."],
      ["Warnings and testing", "No surprises for customers, and no broken setups."],
    ],
  } satisfies CaseTableData,
  after: [
    "Usage billing, promotional credits and automatic top-ups can come later. For going over the limit, I’d show the rate, get consent, let the customer set a cap and warn them before the first extra charge.",
    "Refunds need a rule from day one. The founder pays back only what the unused credits are worth, and those credits are removed. Bachs keeps its fee on the original purchase. So if Aisha has used 200 credits from her pack:",
  ],
  refund: {
    headers: ["Her pack", "Credits", "Value"],
    rows: [
      ["Bought", "500", "$5"],
      ["Used", "200", "$2"],
      ["Refunded", "300", "$3"],
    ],
  } satisfies CaseTableData,
  close: ["The credit endpoints in the prototype are my own proposals. Bachs hasn’t published any."],
};

export const bachsMeasure = {
  title: "How I’d know it worked",
  intro: ["This is a concept, so I have no live results. These are the things I’d measure."],
  table: {
    headers: ["Question", "What I’d measure"],
    rows: [
      ["Can founders set it up?", "How many publish a product with credits, and how long it takes."],
      ["Can developers connect it?", "A passed test, then a first real use within seven days."],
      ["Do customers understand it?", "Whether they can find their balance and explain a deduction."],
      ["Can customers carry on?", "Top-ups completed, then the action they wanted."],
      ["Is it reliable?", "Credits given or taken twice, and support requests about balances."],
      ["Is it worth it to Bachs?", "Founders using it, payment volume and how many stay."],
    ],
  } satisfies CaseTableData,
};

export const bachsUnknown = {
  title: "What I don’t know yet",
  body: [
    "I don’t know what Bachs has already designed, or how many founders would move off a credit system they built themselves. I have public comments and my own time in the product, but no founder interviews.",
    "I also warn customers when 25% of their credits are left. That’s a starting point, not a tested number.",
    "Those are the first things I’d want to find out before making this real.",
  ],
};
