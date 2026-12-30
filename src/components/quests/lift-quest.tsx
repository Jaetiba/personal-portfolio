"use client";

import { useEffect, useRef, type Ref } from "react";
import { Character } from "../moustache-club";
import styles from "./lift-quest.module.css";

/** The big lift: the strongman fails once, then gets the barbell up, and a medal drops onto him. */
const [COAL, PINK, GOLD, LIME] = ["#1e1e1e", "#f39ac0", "#f9cf45", "#cff35b"];
export const LIFT_BLUE = "#3f6ff2";

/** Both arms for a bar that far off the floor position (0 to -178), as in the footer's lift. */
function arms(y: number) {
  const up = -y / 178;
  const [x, elbow, hand] = [122 - 6 * up, -132 - 78 * up, -104 + y];
  return [`M-86 -168L${-x} ${elbow}L-104 ${hand}`, `M86 -168L${x} ${elbow}L104 ${hand}`];
}

export function LiftScene({ jumper }: { jumper?: Ref<SVGGElement> }) {
  const scene = useRef<SVGGElement>(null);

  // CSS moves the bar. The arms are two bent paths, so they are redrawn to follow it.
  useEffect(() => {
    const el = scene.current!;
    const bar = el.querySelector<SVGGElement>('[data-part="bar"]')!;
    const paths = el.querySelectorAll<SVGPathElement>("[data-arm]");
    let frame = 0;
    const follow = () => {
      const { translate } = getComputedStyle(bar);
      arms(parseFloat(translate.split(" ")[1] ?? "0")).forEach((d, i) => paths[i].setAttribute("d", d));
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <g ref={scene} className={styles.scene}>
      <path d="M0 272H300V300H0Z" fill="#2f55c4" />
      <g transform="translate(150 272) scale(0.62)">
        <g className={styles.shock}>
          <g ref={jumper} data-owner>
            <g className={styles.strain}>
              <Character id="strongman" />
              {arms(-178).map((d) => (
                <path key={d} data-arm d={d} fill="none" stroke={PINK} strokeWidth="27" strokeLinecap="round" strokeLinejoin="round" />
              ))}
              <g className={styles.loot}>
                <g className={styles.medal}>
                  <path d="M-30 -118L0 -74L30 -118" fill="none" stroke={LIME} strokeWidth="13" strokeLinejoin="round" />
                  <circle cy="-62" r="24" fill={GOLD} stroke={COAL} strokeWidth="6" />
                  <circle cy="-62" r="11" fill="none" stroke="#b98a12" strokeWidth="5" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
