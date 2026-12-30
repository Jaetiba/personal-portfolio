import type { KeyboardEvent } from "react";
import { Character } from "../moustache-club";
import styles from "./thief.module.css";

/**
 * The small yellow character and his sack. Every card holds one, run in turn, so he is out of sight in the gaps, as if
 * he ran behind the page. Each carries a hidden copy of the loot, to drop when he is tripped.
 */
const [COAL, WHITE, SACK, GOLD] = ["#1e1e1e", "#ffffff", "#d9b98a", "#f9cf45"];

/** Where each card's loot is, across its scene: once he is past it, he has it. */
export const LOOT_AT = [222, 225, 150, 213];

const LOOT = [
  <g key="gold" fill={GOLD} stroke={COAL} strokeWidth="2.5">
    <circle cx="-9" r="9" />
    <circle cx="8" r="9" />
    <circle cy="-9" r="9" />
  </g>,
  <g key="cherry">
    <path d="M0 -8C1 -17 6 -20 11 -21" fill="none" stroke={COAL} strokeWidth="3" strokeLinecap="round" />
    <circle r="10" fill="#d92d3a" stroke={COAL} strokeWidth="3" />
  </g>,
  <g key="medal">
    <path d="M-10 -24L0 -8L10 -24" fill="none" stroke="#cff35b" strokeWidth="6" />
    <circle r="12" fill={GOLD} stroke={COAL} strokeWidth="4" />
  </g>,
  <g key="chicken">
    <ellipse rx="21" ry="13" fill="#c9762c" stroke={COAL} strokeWidth="3" />
    <path d="M10 -6L25 -17" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
  </g>,
];

export function Thief({ card, onTrip }: { card: number; onTrip: (card: number, runner: SVGGElement) => void }) {
  const press = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onTrip(card, e.currentTarget);
  };
  return (
    <svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-0 size-full">
      <g transform="translate(0 284)">
        <g role="button" tabIndex={0} aria-label="Trip the thief" data-runner className={`${styles.runner} ${styles[`run${card}`]}`} onClick={(e) => onTrip(card, e.currentTarget)} onKeyDown={press}>
          <g data-fall>
            <g transform="translate(-44 -4)">
              <g className={styles[`sack${card}`]} data-sack style={{ scale: 0.75 + 0.25 * card }}>
                <path d="M-6 -46C-34 -34 -36 0 -8 2H12C36 0 34 -32 8 -46Z" fill={SACK} stroke={COAL} strokeWidth="4" strokeLinejoin="round" />
                <path d="M-9 -46L-14 -58L0 -52L14 -58L9 -46Z" fill={SACK} stroke={COAL} strokeWidth="4" strokeLinejoin="round" />
              </g>
            </g>
            <g className={styles.legs} transform="scale(0.8)">
              <Character id="tiny" />
            </g>
          </g>
          {LOOT.map((item, i) => (
            <g key={i} transform="translate(-40 -36)">
              <g data-dropped={i} opacity="0">
                {item}
              </g>
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
