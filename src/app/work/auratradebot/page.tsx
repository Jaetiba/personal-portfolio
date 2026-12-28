import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import Image from "next/image";
import { CaseStudyPage } from "@/components/case-study/case-study-page";

import hero from "@/assets/work/aura-hero.webp";
import dashboard from "@/assets/work/aura-dashboard-quick-look.webp";
import control from "@/assets/work/aura-control.webp";

export const metadata: Metadata = pageMetadata({
  title: "AURA TradeBot case study | Nifemi Adetiba",
  description: "Designing trust into an automated trading bot.",
  path: "/work/auratradebot",
});

const META = [
  { label: "Role", value: ["UI/UX Designer"] },
  { label: "Skills", value: ["Trading UX", "Onboarding", "Design Systems"] },
  { label: "Team", value: ["1 Designer (me)", "1 Frontend Developer"] },
];

const frame = "h-auto w-full border border-coal";
const sizes = "(min-width: 1024px) 912px, 100vw";

const SCREENS = [
  {
    id: "landing-hero",
    title: "Landing Page Hero",
    media: (
      <Image
        src={hero}
        alt="AURA TradeBot landing page: “Trade automatically. Stay in control.” headline beside a candlestick chart with entry, stop, and take-profit markers."
        quality={90}
        unoptimized
        sizes={sizes}
        className={frame}
      />
    ),
  },
  {
    id: "monitoring-dashboard",
    title: "Monitoring Dashboard",
    media: (
      <Image
        src={dashboard}
        alt="AURA TradeBot monitoring dashboard showing why the bot entered a trade, current risk exposure, daily drawdown, an emergency stop control, and the full trade history."
        quality={90}
        unoptimized
        sizes={sizes}
        className={frame}
      />
    ),
  },
  {
    id: "versus-pitfalls",
    title: "AURA TradeBot vs. Common Pitfalls",
    media: (
      <Image
        src={control}
        alt="Comparison table: “With AURA TradeBot” lists explicit paper/live mode choice, opt-in live trading, restricted API scopes, user-defined limits, and drawdown-focused reporting, against “Typical Trading Bots” with opaque logic, default-live accounts, broad API scopes, fixed risk parameters, and hidden drawdowns."
        quality={90}
        unoptimized
        sizes={sizes}
        className={frame}
      />
    ),
  },
];

export default function AuraTradeBotCaseStudy() {
  return (
    <CaseStudyPage
      slug="auratradebot"
      cover="aura"
      eyebrow="Fintech UX"
      title="Designing trust into an automated trading bot."
      meta={META}
      hero={{
        src: hero,
        alt: "Animation: a play button in a field of 3D bars is pressed, the bars surge into a glowing blue market, and a second press flattens them outwards from the button.",
      }}
      question="How do you get someone to hand a bot control of their money without losing control of the decision?"
      screens={SCREENS}
    />
  );
}
