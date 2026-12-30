import type { Ref } from "react";
import { Character } from "../moustache-club";
import styles from "./bake-quest.module.css";

/** The bake: three cake layers drop in while the chef watches, then a cherry. Still, it is the finished cake. */
const [COAL, WHITE, PINK, SPONGE] = ["#1e1e1e", "#ffffff", "#f39ac0", "#b97a3c"];
export const BAKE_YELLOW = "#f9cf45";
const LAYERS = [
  { y: 222, width: 96, fill: SPONGE },
  { y: 192, width: 84, fill: PINK },
  { y: 162, width: 72, fill: WHITE },
];

export function BakeScene({ jumper }: { jumper?: Ref<SVGGElement> }) {
  return (
    <g className={styles.scene}>
      <path d="M0 270H300V300H0Z" fill="#e0b52f" />
      {/* The cake stand. */}
      <path d="M216 256H234L242 270H208Z" fill={COAL} />
      <rect x="166" y="250" width="118" height="9" rx="4.5" fill={COAL} />
      {LAYERS.map(({ y, width, fill }, i) => (
        <g key={y} className={styles[`layer${i}`]}>
          <rect x={225 - width / 2} y={y} width={width} height="28" rx="9" fill={fill} stroke={COAL} strokeWidth="4" />
        </g>
      ))}
      <g className={styles.loot}>
        <g className={styles.cherry}>
          <path d="M225 146C226 134 232 128 240 126" fill="none" stroke={COAL} strokeWidth="4" strokeLinecap="round" />
          <circle cx="225" cy="152" r="11" fill="#d92d3a" stroke={COAL} strokeWidth="3" />
          <circle cx="221" cy="148" r="3" fill={WHITE} />
        </g>
      </g>
      <g transform="translate(90 270) scale(0.72)">
        <g className={styles.shock}>
          <g ref={jumper} data-owner>
            <Character id="baker" />
          </g>
        </g>
      </g>
    </g>
  );
}
