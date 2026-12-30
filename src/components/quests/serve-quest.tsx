import type { Ref } from "react";
import { Character } from "../moustache-club";
import styles from "./serve-quest.module.css";

/** The serve: the waiter lifts the cloche on a roast chicken. */
const [COAL, WHITE, SILVER, ROAST, ROAST_DARK] = ["#1e1e1e", "#ffffff", "#c9c7c0", "#c9762c", "#8f4d15"];
export const SERVE_PINK = "#f39ac0";

export function ServeScene({ jumper }: { jumper?: Ref<SVGGElement> }) {
  return (
    <g className={styles.scene}>
      <path d="M0 270H300V300H0Z" fill="#d97ca4" />
      <g transform="translate(112 270) scale(0.8)">
        <g className={styles.shock}>
          <g ref={jumper} data-owner>
            <Character id="butler" />
            {/* On his tray. */}
            <g transform="translate(116 -152)">
              <g className={styles.loot}>
                <path d="M-44 -6C-46 -38 -20 -48 2 -46C28 -46 44 -30 42 -6Z" fill={ROAST} stroke={COAL} strokeWidth="4" />
                <path d="M-6 -12C-30 -12 -32 -36 -14 -40C2 -42 10 -30 24 -30" fill="none" stroke={ROAST_DARK} strokeWidth="4" strokeLinecap="round" />
                <path d="M24 -30L46 -48" stroke={ROAST} strokeWidth="13" strokeLinecap="round" />
                <path d="M46 -48L54 -55" stroke={WHITE} strokeWidth="7" strokeLinecap="round" />
                <circle cx="56" cy="-59" r="5" fill={WHITE} />
                <circle cx="59" cy="-52" r="5" fill={WHITE} />
              </g>
              <g className={styles.cloche}>
                <path d="M-52 -5A52 56 0 0 1 52 -5Z" fill={SILVER} />
                <path d="M-35 -16A36 38 0 0 1 -12 -48" fill="none" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
                <circle cy="-66" r="7" fill={COAL} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
