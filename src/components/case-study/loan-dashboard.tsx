import Image from "next/image";
import { ArrowLeft, EllipsisVertical, Info } from "lucide-react";
import phoneFrame from "@/assets/work/carbon/phone-frame.webp";
import { IosStatusBar } from "./ios-status-bar";

// The mockup is laid out in px measured on a 424px-wide phone, then expressed
// in container units (cqw) so it scales with the frame at any width.
const cq = (px: number) => `${((px / 424) * 100).toFixed(2)}cqw`;

const LEFT = 38;
const RIGHT = 38;
const ROW_PITCH = 65.5;
/** Visible phone height in px (of 424 wide): the last After row ends near 650. */
const CROP_HEIGHT = 700;

type Status = "Active" | "Due" | "Settled" | "Overdue";
const REPAYMENTS: { amount: string; due: string; settled?: string; status: Status; late?: boolean }[] = [
  { amount: "$2,000.00", due: "15/09/26", status: "Active" },
  { amount: "$1,070.00", due: "01/10/26", status: "Due" },
  { amount: "$600.00", due: "15/08/26", settled: "19/08/26", status: "Settled", late: true },
  { amount: "$745.00", due: "01/08/26", status: "Overdue" },
];

function Badge({ status }: { status: Status }) {
  const style =
    status === "Overdue"
      ? "bg-black text-white"
      : status === "Active"
        ? "bg-[#f0f0f0] text-black"
        : "border border-black text-black";
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-medium leading-none ${style}`}
      style={{ height: cq(24), paddingInline: cq(11), fontSize: cq(12.5) }}
    >
      {status}
    </span>
  );
}

/**
 * The Carbon loan dashboard, before or after the redesign, drawn inside the
 * phone bezel. The screen is live text rather than a screenshot so it stays
 * crisp at any size.
 */
export function LoanDashboardPhone({ variant, label }: { variant: "before" | "after"; label: string }) {
  const after = variant === "after";
  // The reason banner pushes everything from the button down.
  const dy = after ? 70 : 0;
  const place = (centerY: number) => ({ top: cq(centerY), transform: "translateY(-50%)" }) as const;

  return (
    // Both states are cropped to the same height, just below the last repayment
    // row, so neither shows a large empty screen. The phone is never stretched.
    <div role="img" aria-label={label} className="relative mx-auto w-full max-w-[424px] select-none overflow-hidden" style={{ aspectRatio: `424 / ${CROP_HEIGHT}` }}>
    <div className="relative w-full" style={{ aspectRatio: "1736 / 3528", containerType: "inline-size" }}>
      {/* The bezel's screen is transparent; this is the white glass under it. */}
      <div aria-hidden className="absolute bg-white" style={{ inset: "2.18% 5.18%" }} />
      <Image src={phoneFrame} alt="" fill quality={90} unoptimized sizes="(min-width: 768px) 424px, 90vw" className="pointer-events-none" />

      <IosStatusBar />

      <div aria-hidden className="absolute inset-0 font-sans text-black" style={{ fontSize: cq(14) }}>
        {/* Nav */}
        <ArrowLeft className="absolute" style={{ left: cq(41), width: cq(18), height: cq(18), ...place(83) }} strokeWidth={2.25} />
        <span className="absolute inset-x-0 text-center font-semibold leading-none" style={{ fontSize: cq(16), ...place(83) }}>
          Dashboard
        </span>
        <EllipsisVertical className="absolute" style={{ right: cq(RIGHT), width: cq(16), height: cq(16), ...place(83) }} strokeWidth={2.5} />

        {/* Limit */}
        <span className="absolute uppercase leading-none text-[#4a4a4a]" style={{ left: cq(LEFT), fontSize: cq(12.5), ...place(124) }}>
          Loan limit
        </span>
        {/* Amount and, after the redesign, the deduction pill sit in one row, the pill right after the amount. */}
        <div className="absolute flex items-center whitespace-nowrap" style={{ left: cq(LEFT - 1), gap: cq(8), ...place(161) }}>
          <span className="font-extrabold leading-none tracking-tight" style={{ fontSize: cq(40) }}>
            $4,000.00
          </span>
          {after && (
            <span
              className="inline-flex items-center rounded-full border border-black font-semibold leading-none"
              style={{ height: cq(20), paddingInline: cq(8), fontSize: cq(11.5) }}
            >
              -$100
            </span>
          )}
        </div>

        {after && (
          <>
            <Info className="absolute" style={{ left: cq(LEFT + 3), width: cq(14), height: cq(14), ...place(220) }} strokeWidth={2} />
            <span className="absolute leading-none text-[#222]" style={{ left: cq(LEFT + 20), fontSize: cq(13.5), ...place(220) }}>
              Repaid 4 days late. Pay on time to recover it.
            </span>
            <span className="absolute h-px bg-[#e4e4e4]" style={{ left: cq(LEFT), right: cq(RIGHT), ...place(254) }} />
          </>
        )}

        {/* CTA */}
        <span
          className="absolute flex items-center justify-center bg-black font-semibold leading-none text-white"
          style={{ left: cq(LEFT), right: cq(RIGHT), top: cq(209 + dy), height: cq(48), borderRadius: cq(4), fontSize: cq(15) }}
        >
          Get a loan now
        </span>

        {/* Repayment history */}
        <span className="absolute font-semibold leading-none" style={{ left: cq(LEFT), fontSize: cq(20), ...place(311 + dy) }}>
          Repayment History
        </span>
        {REPAYMENTS.map(({ amount, due, settled, status, late }, i) => {
          const y = 360 + dy + i * ROW_PITCH;
          return (
            <div key={amount}>
              <span className="absolute font-bold leading-none" style={{ left: cq(LEFT), fontSize: cq(17), ...place(y) }}>
                {amount}
              </span>
              <span className="absolute flex items-center leading-none text-[#666]" style={{ left: cq(LEFT), gap: cq(12), fontSize: cq(12), ...place(y + 20.5) }}>
                <span>
                  Due: <b className="font-semibold text-[#333]">{due}</b>
                </span>
                {settled && (
                  <span>
                    Settled: <b className="font-semibold text-[#333]">{settled}</b>
                  </span>
                )}
                {after && late && (
                  <span className="rounded-full bg-black font-bold leading-none text-white" style={{ marginLeft: cq(-3), padding: `${cq(2)} ${cq(5)}`, fontSize: cq(6.5) }}>
                    LATE
                  </span>
                )}
              </span>
              <span className="absolute" style={{ right: cq(RIGHT), ...place(y + 8) }}>
                <Badge status={status} />
              </span>
              {i < REPAYMENTS.length - 1 && (
                <span className="absolute h-px bg-[#e4e4e4]" style={{ left: cq(LEFT), right: cq(RIGHT), ...place(y + 40) }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[8%] bg-gradient-to-t from-cream to-transparent" />
    </div>
  );
}
