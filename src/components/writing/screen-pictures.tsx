import type { ReactNode } from "react";

const INK = "#1e1e1e";
const GREY = "#8c8a84";
const PAPER = "#fafaf8";
const LIME = "#cff35b";

/** Small drawings for the tops of app screens (see ScreenFlow). All share one 200 by 96 frame. */
const Frame = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 200 96" aria-hidden className="block w-full">
    <path fill="#efeeeb" d="M0 0h200v96H0z" />
    {children}
  </svg>
);

const Block = ({ x, height, fill }: { x: number; height: number; fill: string }) => (
  <>
    <path fill={fill} d={`M${x} ${96 - height}h40v${height}h-40z`} />
    <path stroke={PAPER} strokeWidth="6" strokeDasharray="6 8" d={`M${x + 13} ${106 - height}v${height - 22}M${x + 27} ${106 - height}v${height - 22}`} />
  </>
);

export const FlatsPicture = () => (
  <Frame>
    <Block x={20} height={52} fill={INK} />
    <Block x={80} height={74} fill={GREY} />
    <Block x={140} height={40} fill={INK} />
  </Frame>
);

export const HousePicture = () => (
  <Frame>
    <path fill={LIME} d="M52 20h96v76H52z" />
    <path fill={INK} d="M88 54h24v42H88z" />
    <path fill={PAPER} d="M62 30h20v18H62zM118 30h20v18h-20z" />
  </Frame>
);

export const TimesPicture = () => (
  <Frame>
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={20 + (i % 5) * 34} y={i > 4 ? 52 : 20} width="24" height="24" fill={i === 8 ? INK : "#d9d7d0"} />
    ))}
  </Frame>
);

export const EnvelopePicture = () => (
  <Frame>
    <path fill={INK} d="M56 24h88v52H56z" />
    <path fill="none" stroke={LIME} strokeWidth="4" d="M58 27l42 28 42-28" />
  </Frame>
);
