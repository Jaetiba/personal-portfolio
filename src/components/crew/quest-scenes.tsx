"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useCoversPaused, useReducedMotion } from "../covers/cover-motion";
import { CoverToggle } from "../covers/project-cover";
import { lookAt, runScene, type SceneHandle } from "./loop";
import { FINISHED, QUESTS, stageQuests } from "./quests";

const BACKDROPS = QUESTS.map((quest) => ({ __html: quest.bg }));

/**
 * The four quests at the top of /side-quests: one row on wide screens, two by two below. When all four are done a thief
 * robs them in turn; press him and he trips. With reduced motion each card shows its finished scene, with no thief.
 */
export function QuestScenes() {
  const row = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneHandle>(null);
  const stage = useRef<ReturnType<typeof stageQuests>>(null);
  const reduced = useReducedMotion();
  const paused = useCoversPaused();

  useLayoutEffect(() => {
    const el = row.current!;
    const slots = [...el.querySelectorAll("[data-quest]")].map((card) => ({ card, scene: card.querySelector("[data-scene]")!, thief: card.querySelector("[data-thief]")! }));
    const quests = (stage.current = stageQuests(slots, lookAt));
    quests.thieves.forEach((thief, card) => {
      thief.insertAdjacentHTML("afterbegin", '<rect x="-112" y="-128" width="176" height="134" fill="none" pointer-events="all"/>');
      thief.setAttribute("role", "button");
      thief.setAttribute("tabindex", "0");
      thief.setAttribute("aria-label", "Trip the thief");
      thief.setAttribute("class", "pointer-events-auto cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-coal");
      thief.addEventListener("click", () => quests.trip(card));
      thief.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        quests.trip(card);
      });
    });
    scene.current = runScene(el, quests.draw, FINISHED, reduced);
    return () => {
      scene.current?.stop();
      slots.forEach((slot) => slot.scene.replaceChildren());
      slots.forEach((slot) => slot.thief.replaceChildren());
    };
  }, [reduced]);

  useEffect(() => scene.current?.pause(paused), [paused, reduced]);

  return (
    <div className="relative">
      <div ref={row} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {QUESTS.map(({ kind, label, jump, hit: [x, y, w, h] }, i) => (
          <div key={kind} data-quest className="relative aspect-square overflow-hidden lg:aspect-[19/20]">
            {/* The scene is a little taller than the card and stands on its bottom edge, so only empty wall is cut. */}
            <div className="absolute inset-x-0 bottom-0 aspect-[400/440]">
              <svg role="img" aria-label={label} viewBox="0 0 400 440" className="absolute inset-0 size-full">
                <g dangerouslySetInnerHTML={BACKDROPS[i]} />
                <g data-scene />
              </svg>
              {!reduced && (
                <button
                  type="button"
                  aria-label={jump}
                  onClick={() => stage.current?.jump(i)}
                  className="absolute cursor-pointer outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-coal"
                  style={{ left: `${x / 4}%`, top: `${y / 4.4}%`, width: `${w / 4}%`, height: `${h / 4.4}%` }}
                />
              )}
              <svg data-thief viewBox="0 0 400 440" className="pointer-events-none absolute inset-0 size-full" />
            </div>
          </div>
        ))}
      </div>
      <CoverToggle className="right-3 bottom-3 pointer-coarse:right-1.5 pointer-coarse:bottom-1.5" />
    </div>
  );
}
