// iOS 18 status bar, drawn in SVG. Positions are px on the 424px-wide phone
// bezel (see loan-dashboard.tsx), so the ears sit either side of the Dynamic Island.
const cq = (px: number) => `${((px / 424) * 100).toFixed(2)}cqw`;

const ISLAND_CENTER_Y = 47;
const LEFT_EAR_CENTER_X = 87;
const RIGHT_EAR_CENTER_X = 337;

const FONT = '-apple-system, "SF Pro Text", Inter, system-ui, sans-serif';

/** Cellular (4 bars, the 4th lightest), Wi-Fi and battery in the right ear; no percentage text. */
function RightIcons() {
  return (
    <svg
      viewBox="0 0 73 13"
      fill="currentColor"
      className="absolute"
      style={{ left: cq(RIGHT_EAR_CENTER_X - 36.5), top: cq(ISLAND_CENTER_Y - 6.5), width: cq(73), height: cq(13) }}
    >
      {/* Cellular */}
      <rect x="0" y="8.2" width="3.2" height="4.3" rx="1" />
      <rect x="4.8" y="5.6" width="3.2" height="6.9" rx="1" />
      <rect x="9.6" y="3" width="3.2" height="9.5" rx="1" />
      <rect x="14.4" y="0.4" width="3.2" height="12.1" rx="1" opacity="0.35" />
      {/* Wi-Fi */}
      <path d="M33.3 2.6c2.4 0 4.6.9 6.3 2.5.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.3 0-.4A11.1 11.1 0 0 0 33.3.8c-2.9 0-5.6 1.1-7.6 3.1-.1.1-.1.3 0 .4L26.9 5.5c.1.1.3.1.4 0 1.7-1.6 3.9-2.5 6-2.5z" transform="translate(-3.8 0)" />
      <path d="M33.3 6.3c1.4 0 2.7.5 3.7 1.5.1.1.3.1.4 0L38.6 6.6c.1-.1.1-.3 0-.4a8.1 8.1 0 0 0-5.3-2.2 8.1 8.1 0 0 0-5.3 2.2c-.1.1-.1.3 0 .4L29.2 7.8c.1.1.3.1.4 0 1-.9 2.3-1.5 3.7-1.5z" transform="translate(-3.8 0)" />
      <path d="M33.3 10c.7 0 1.4.3 1.9.8.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.3 0-.4a4.9 4.9 0 0 0-3.5-1.3 4.9 4.9 0 0 0-3.5 1.3c-.1.1-.1.3 0 .4l1.2 1.2c.1.1.3.1.4 0 .5-.5 1.2-.8 1.9-.8z" transform="translate(-3.8 0)" />
      {/* Battery: outline, solid fill, nub */}
      <rect x="41.5" y="0.5" width="26" height="12" rx="3.6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <rect x="43.1" y="2.1" width="22.8" height="8.8" rx="2.3" />
      <path d="M69.3 4.4v4.2c.9-.4 1.5-1.2 1.5-2.1s-.6-1.7-1.5-2.1z" opacity="0.45" />
    </svg>
  );
}

/** Decorative status bar for the Dynamic Island phone; `className` sets the colour (black on light, white on dark). */
export function IosStatusBar({ className = "text-black" }: { className?: string }) {
  return (
    <div aria-hidden className={`absolute inset-0 ${className}`}>
      <span
        className="absolute flex items-center justify-center leading-none"
        style={{
          left: cq(LEFT_EAR_CENTER_X - 40),
          width: cq(80),
          top: cq(ISLAND_CENTER_Y),
          transform: "translateY(-50%)",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: cq(17),
          letterSpacing: "-0.01em",
        }}
      >
        9:41
      </span>
      <RightIcons />
    </div>
  );
}
