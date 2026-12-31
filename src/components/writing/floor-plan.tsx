import { TapButton } from "./tap-button";

const FAINT = "#c2c0b8";

/** A flat seen from above, drawn in lines. It fills its box and loses its edges first. */
function Plan() {
  return (
    <svg viewBox="0 0 1430 600" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
      <g transform="rotate(-7 715 300)" fill="none" strokeLinecap="square">
        <path fill="#eff8cf" d="M440 90h560v420H440z" />
        <path
          stroke={FAINT}
          strokeWidth="2.5"
          d="M120 150h150v190H120zM136 166h54v40h-54zM200 166h54v40h-54zM120 226h150M120 420h90v60h-90zM340 120h60v140h-60zM370 120v140M480 116h190v64H480zM496 132h158v48M575 132v48M740 116h70v36h-70zM860 120h110v70H860zM480 430h150v52H480zM700 440h40v42h-40zM1040 116h230v60h-230zM1062 132h60v28h-60zM1210 116v60M1226 230h44v110h-44zM1050 400h180v100h-180zM1066 380h40v20h-40zM1126 380h40v20h-40zM1186 380h40v20h-40zM1066 500h40v20h-40zM1126 500h40v20h-40zM1360 120h110v170h-110zM-60 120h110v80H-60zM-60 330h100v150H-60zM1350 400h130v80h-130z"
        />
        <g stroke={FAINT} strokeWidth="2.5" strokeLinecap="butt">
          <circle cx="900" cy="450" r="30" />
          <circle cx="900" cy="450" r="15" />
          <circle cx="1158" cy="146" r="10" />
          <circle cx="1186" cy="146" r="10" />
          <circle cx="320" cy="470" r="24" />
          <circle cx="1140" cy="280" r="34" />
          <path d="M440 330a80 80 0 0 0-80-80M1000 200a80 80 0 0 0 80 80M660 510a90 90 0 0 1 90-90M750 510v-90M85 400a70 70 0 0 1 70-70" />
        </g>
        <path
          stroke="#1e1e1e"
          strokeWidth="10"
          d="M-200 90H1700M-200 510H660M750 510H1700M440 90v160M440 330v180M1000 90v110M1000 280v230M85 90v240M85 400v110M1320 90v150M1320 330v180M85 370h120M290 370h150M-200 -160v900M1700-160v900M260-200v290M700-200v290M1160-200v290M330 510v300M900 510v300M1240 510v300"
        />
      </g>
    </svg>
  );
}

type Words = { label: string; pressed: string; reply: string };

/**
 * An opening picture: a floor plan with one button on it. Pressing the button changes its word and brings up a reply.
 * As a `still` (on the Writing page) the button is only drawn, because the whole block there is a link.
 */
export function FloorPlan({ label, pressed, reply, still = false }: Words & { still?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-paper">
      <Plan />
      <div className="absolute top-1/2 left-1/2 grid -translate-1/2 justify-items-center">
        {still ? <span className={tapClass}>{label}</span> : <TapButton label={label} pressed={pressed} reply={reply} className={tapClass} />}
      </div>
    </div>
  );
}
const tapClass = "inline-flex min-h-19 items-center rounded-[60px] bg-coal px-11 text-[clamp(20px,2.2vw,28px)] font-[550] whitespace-nowrap text-paper";
