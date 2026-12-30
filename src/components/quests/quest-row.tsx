"use client";

import { useEffect, useRef, useState } from "react";
import { CoverToggle } from "../covers/project-cover";
import { BAKE_YELLOW, BakeScene } from "./bake-quest";
import { LIFT_BLUE, LiftScene } from "./lift-quest";
import { QuestCard, type HitBox } from "./quest-card";
import { SERVE_PINK, ServeScene } from "./serve-quest";
import { LOOT_AT, Thief } from "./thief";
import { TREASURE_NIGHT, TreasureScene } from "./treasure-quest";
import { PAUSABLE, useQuestLoop } from "./use-quest-loop";

const QUESTS: { label: string; background: string; hit: HitBox; Scene: typeof TreasureScene }[] = [
  { label: "Make the gentleman jump", background: TREASURE_NIGHT, hit: [30, 52, 110, 212], Scene: TreasureScene },
  { label: "Make the chef jump", background: BAKE_YELLOW, hit: [28, 60, 126, 210], Scene: BakeScene },
  { label: "Make the strongman jump", background: LIFT_BLUE, hit: [50, 112, 200, 160], Scene: LiftScene },
  { label: "Make the waiter jump", background: SERVE_PINK, hit: [56, 36, 130, 234], Scene: ServeScene },
];

/** How long he stays down and the owners cheer before the loop starts again. */
const CHEER = 2600;

/**
 * The four quests at the top of /side-quests: one row on wide screens, two by two below. When all four are done a thief
 * robs them in turn. Without JavaScript or with reduced motion each card shows its finished scene, with no thief.
 */
export function QuestRow() {
  const row = useRef<HTMLDivElement>(null);
  const [tripped, setTripped] = useState(false);
  const loop = useQuestLoop(row, tripped);
  const reset = useRef<() => void>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** He falls where he is and drops what he took, every scene goes back to finished, and the owners cheer. */
  const trip = (card: number, runner: SVGGElement) => {
    if (reset.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = parseFloat(getComputedStyle(runner).translate) || 0;
    const sack = runner.querySelector<SVGGElement>("[data-sack]")!;
    Object.assign(runner.style, { animation: "none", visibility: "visible", translate: `${x}px 0` });
    sack.style.opacity = "0";
    setTripped(true);

    const moves = [runner.querySelector("[data-fall]")!.animate([{ rotate: "0deg" }, { rotate: "88deg", translate: "6px -38px" }], { duration: 260, easing: "ease-in", fill: "forwards" })];
    const carried = card + (x > LOOT_AT[card] ? 1 : 0);
    runner.querySelectorAll<SVGGElement>("[data-dropped]").forEach((item, i) => {
      if (i >= carried) return;
      const to = (i - (carried - 1) / 2) * 46;
      moves.push(
        item.animate(
          [
            { opacity: 1, translate: "0 0" },
            { opacity: 1, translate: `${to / 2}px -90px`, offset: 0.45 },
            { opacity: 1, translate: `${to}px 26px` },
          ],
          { duration: 700, easing: "ease-out", fill: "forwards" },
        ),
      );
    });
    row.current!.querySelectorAll("[data-owner]").forEach((owner) => {
      moves.push(owner.animate([{ translate: "0 0" }, { translate: "0 -34px", offset: 0.5 }, { translate: "0 0" }], { duration: 420, delay: 250, iterations: 4, easing: "ease-in-out" }));
    });

    reset.current = () => {
      moves.forEach((m) => m.cancel());
      Object.assign(runner.style, { animation: "", visibility: "", translate: "" });
      sack.style.opacity = "";
      reset.current = null;
      setTripped(false);
    };
    timer.current = window.setTimeout(() => reset.current?.(), CHEER);
  };

  return (
    <div className="relative">
      <div ref={row} data-thief {...loop} className={`grid grid-cols-2 gap-4 lg:grid-cols-4 ${PAUSABLE}`}>
        {QUESTS.map(({ label, background, hit, Scene }, i) => (
          <QuestCard key={label} label={label} background={background} hit={hit} overlay={<Thief card={i} onTrip={trip} />}>
            {(jumper) => <Scene jumper={jumper} />}
          </QuestCard>
        ))}
      </div>
      <CoverToggle className="right-3 bottom-3 pointer-coarse:right-1.5 pointer-coarse:bottom-1.5" />
    </div>
  );
}
