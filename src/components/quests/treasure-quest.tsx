import { useId, type Ref } from "react";
import { Character } from "../moustache-club";
import styles from "./treasure-quest.module.css";

/**
 * Treasure hunt: the gentleman digs at night, a chest rises and opens on gold coins. Drawn in a 300 x 300 space. As it
 * stands, without animation, it is the finished quest; inside a quest row it plays from the start of each loop.
 */
const [COAL, STONE, GOLD, GOLD_EDGE, WOOD, WOOD_DARK, EARTH, EARTH_DARK] = ["#1e1e1e", "#efeeeb", "#f9cf45", "#b98a12", "#b97a3c", "#7d4f22", "#4a3728", "#33261b"];
export const TREASURE_NIGHT = "#022658";

const COINS = [
  [197, 214], [214, 210], [232, 213], [249, 215], [206, 201], [224, 197], [241, 203], [216, 187],
];

export function TreasureScene({ jumper }: { jumper?: Ref<SVGGElement> }) {
  const ground = `${useId().replace(/:/g, "")}ground`;
  return (
    <g className={styles.scene}>
      <clipPath id={ground}>
        <rect x="0" y="0" width="300" height="262" />
      </clipPath>
      {/* A moon behind the hat, so it stands out from the night. */}
      <circle cx="80" cy="88" r="60" fill={STONE} />
      {[[160, 40], [206, 76], [262, 34], [276, 112], [140, 104], [22, 26]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill={STONE} />
      ))}
      <path d="M0 262H300V300H0Z" fill={EARTH} />
      <ellipse cx="222" cy="264" rx="62" ry="7" fill={EARTH_DARK} />

      <g clipPath={`url(#${ground})`}>
        <g className={styles.chest}>
          {/* The dark inside, seen once the lid is up. */}
          <rect className={styles.inside} x="182" y="204" width="80" height="20" fill={COAL} />
          <g transform="translate(222 218)">
            <g className={styles.lid}>
              <path d="M-44 0V-10C-44 -26 -28 -30 0 -30C28 -30 44 -26 44 -10V0Z" fill={WOOD} stroke={COAL} strokeWidth="4" />
              <path d="M-24 0V-28M24 0V-28" stroke={GOLD} strokeWidth="7" />
            </g>
          </g>
          <g className={styles.loot}>
            <g className={styles.coins}>
              {COINS.map(([x, y]) => (
                <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                  <circle r="11" fill={GOLD} stroke={COAL} strokeWidth="2.5" />
                  <circle r="5.5" fill="none" stroke={GOLD_EDGE} strokeWidth="2.5" />
                </g>
              ))}
            </g>
          </g>
          <rect x="178" y="218" width="88" height="46" rx="4" fill={WOOD} stroke={COAL} strokeWidth="4" />
          <path d="M198 218V264M246 218V264" stroke={GOLD} strokeWidth="7" />
          <path d="M178 232H266" stroke={WOOD_DARK} strokeWidth="4" />
          <rect x="213" y="224" width="18" height="20" rx="4" fill={GOLD} stroke={COAL} strokeWidth="3" />
        </g>
      </g>

      {[0, 1, 2].map((i) => (
        <circle key={i} className={styles[`dirt${i}`]} cx="190" cy="260" r={7 - i} fill={EARTH} opacity="0" />
      ))}

      <g transform="translate(80 264) scale(-0.95 0.95)">
        <g className={styles.shock}>
          <g ref={jumper} data-owner>
          <Character id="gentleman" />
          {/* The shovel, swung from his hand. */}
          <g transform="translate(-76 -58)">
            <g className={styles.shovel}>
              <path d="M9 -14L-32 50" stroke={WOOD} strokeWidth="8" strokeLinecap="round" />
              <path d="M-42 44L-24 56L-34 74C-40 78 -52 70 -50 62Z" fill="#c9c7c0" stroke={COAL} strokeWidth="3" strokeLinejoin="round" />
              <circle r="8" fill="#3f6ff2" />
            </g>
          </g>
          </g>
        </g>
      </g>
    </g>
  );
}
