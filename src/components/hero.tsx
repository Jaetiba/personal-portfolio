"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { createWordReveal, REVEAL_START, whenMotionAllowed } from "@/lib/reveal";
import { Container } from "./ui";

const PHRASES = [
  "shapes product direction",
  "turns data into decisions",
  "ships products with AI",
];

// One phrase every 2s: hold, then 0.4s out, swap text, 0.4s in.
const SWAP_OUT = 0.4;
const SWAP_IN = 0.4;
const HOLD = 2 - SWAP_OUT - SWAP_IN;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  // Only offered once the rotation is actually running (motion allowed, JS on).
  const [canPause, setCanPause] = useState(false);
  const [paused, setPaused] = useState(false);
  const togglePause = useRef<(() => void) | null>(null);
  const pauseButton = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      whenMotionAllowed(() => {
        const el = root.current!;
        const headline = el.querySelector<HTMLElement>("[data-hero-headline]")!;
        const subhead = el.querySelector<HTMLElement>("[data-hero-subhead]")!;
        const rotatorMask = el.querySelector<HTMLElement>("[data-rotator-mask]")!;
        const rotator = el.querySelector<HTMLElement>("[data-rotator]")!;
        const text = el.querySelector<HTMLElement>("[data-phrase]")!;
        const underline = el.querySelector<HTMLElement>("[data-underline]")!;
        const title = el.querySelector<HTMLElement>("[data-hero-title]")!;
        const pause = pauseButton.current!;

        // Measure each phrase in the single text element, in em so the
        // widths hold across responsive font sizes.
        const fontSize = parseFloat(getComputedStyle(text).fontSize);
        const widths = PHRASES.map((phrase) => {
          text.textContent = phrase;
          return `${text.offsetWidth / fontSize}em`;
        });
        text.textContent = PHRASES[0];
        gsap.set(underline, { width: widths[0] });

        // The pause button rides at the end of the phrase, icon bottom on its baseline.
        // It lives outside the h1 and the aria-hidden mask, so it is positioned
        // by hand: x follows the phrase width, y is fixed.
        const HIT = 44; // button hit area
        const ICON = 14;
        const GAP = 10; // phrase to icon
        const BASELINE = 0.8; // baseline as a fraction of the phrase's font size
        const NUDGE = 8; // the pause glyph has padding inside its viewBox, so sit it lower
        const em = () => parseFloat(getComputedStyle(text).fontSize);
        const xFor = (i: number) =>
          Math.min(parseFloat(widths[i]) * em() + GAP, title.clientWidth - ICON) - (HIT - ICON) / 2;
        const yFor = () => rotator.offsetTop + BASELINE * em() + NUDGE - ICON - (HIT - ICON) / 2;
        let current = 0;
        gsap.set(pause, { x: xFor(0), y: yFor() });

        const rotation = gsap.timeline({ repeat: -1, paused: true });
        PHRASES.forEach((_, i) => {
          const next = (i + 1) % PHRASES.length;
          rotation
            .to(text, { y: -20, opacity: 0, duration: SWAP_OUT, ease: "power2.in" }, `+=${HOLD}`)
            .call(() => {
              text.textContent = PHRASES[next];
              current = next;
            })
            .fromTo(
              text,
              { y: 20, opacity: 0 },
              { y: 0, opacity: 1, duration: SWAP_IN, ease: "power2.out", immediateRender: false },
            )
            .to(underline, { width: widths[next], duration: SWAP_IN, ease: "power3.inOut" }, "<")
            .to(pause, { x: () => xFor(next), duration: SWAP_IN, ease: "power3.inOut" }, "<");
        });

        let revealed = false;
        let inView = true;
        let userPaused = false;
        const sync = () => (revealed && inView && !userPaused ? rotation.play() : rotation.pause());

        const { tl: reveal, split } = createWordReveal([headline, subhead], {
          appendToFirst: [rotator],
          onComplete: () => {
            // Unclip so the phrase swap's slide isn't masked.
            gsap.set(rotatorMask, { overflow: "visible" });
            revealed = true;
            setCanPause(true);
            sync();
          },
        });
        gsap.set(rotatorMask, { visibility: "visible" });

        ScrollTrigger.create({
          trigger: el,
          start: REVEAL_START,
          once: true,
          onEnter: () => reveal.play(),
        });

        // Pause the phrase loop while the hero is off screen.
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            inView = self.isActive;
            sync();
          },
        });

        // WCAG 2.2.2: auto-updating content needs a way to pause it.
        togglePause.current = () => {
          userPaused = !userPaused;
          setPaused(userPaused);
          sync();
        };

        const onResize = () => {
          rotation.invalidate();
          gsap.set(pause, { x: xFor(current), y: yFor() });
        };
        window.addEventListener("resize", onResize);

        return () => {
          window.removeEventListener("resize", onResize);
          gsap.set(pause, { clearProps: "transform" });
          togglePause.current = null;
          setCanPause(false);
          setPaused(false);
          split.revert();
          text.textContent = PHRASES[0];
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="bg-burgundy text-cream">
      <Container className="py-20 md:py-24 lg:py-28">
        <div data-hero-title className="relative">
          <h1 className="max-w-4xl font-serif text-[clamp(1.875rem,8vw,2.5rem)] font-light leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[4rem]">
            <span data-hero-headline data-reveal>
              I&rsquo;m Nifemi, a product designer who
            </span>{" "}
            <span className="sr-only">{PHRASES.join(", ")}</span>
            <span
              data-rotator-mask
              data-reveal
              aria-hidden
              className="-mb-[0.12em] block overflow-clip pb-[0.12em]"
            >
              {/* Fixed one-line height; only one phrase is ever rendered. */}
              <span data-rotator className="relative block h-[1.08em] w-fit">
                <em data-phrase className="inline-block whitespace-nowrap will-change-transform">
                  {PHRASES[0]}
                </em>
                <span
                  data-underline
                  className="absolute left-0 top-[1.04em] h-px w-full bg-current"
                />
              </span>
            </span>
          </h1>
          {/* Attached to the phrase it pauses; positioned by the effect above. */}
          <button
            ref={pauseButton}
            type="button"
            onClick={() => togglePause.current?.()}
            aria-label={paused ? "Play phrase animation" : "Pause phrase animation"}
            title={paused ? "Play animation" : "Pause animation"}
            className={`absolute top-0 left-0 flex size-11 cursor-pointer items-center justify-center text-cream/70 transition-colors hover:text-cream ${canPause ? "" : "invisible"}`}
          >
            {paused ? (
              <Play aria-hidden className="size-3.5" strokeWidth={1.5} />
            ) : (
              <Pause aria-hidden className="size-3.5" strokeWidth={1.5} />
            )}
          </button>
        </div>
        <p
          data-hero-subhead
          data-reveal
          className="mt-6 max-w-xl text-base text-cream/80 md:text-lg"
        >
          I design products that make complex decisions easier to understand and
          act on.
        </p>
      </Container>
    </section>
  );
}
