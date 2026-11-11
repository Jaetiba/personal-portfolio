import type { ReactNode } from "react";

export type CompareState = { id: string; label: string; media: ReactNode };

/**
 * States of one screen side by side: equal columns, same top alignment, a small
 * uppercase label centred above each. Two states stack under 768px (first state
 * first); three or more become a horizontal swipe there.
 */
export function CompareRow({ states }: { states: CompareState[] }) {
  const swipe = states.length > 2;
  return (
    <div
      className={
        swipe
          ? "-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-flow-col md:auto-cols-fr md:overflow-visible md:px-0"
          : "grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-8"
      }
    >
      {states.map(({ id, label, media }) => (
        <div key={id} className={`flex flex-col items-center ${swipe ? "w-[78%] shrink-0 snap-center md:w-auto" : ""}`}>
          <p className="mb-5 text-center font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-burgundy">{label}</p>
          <div className="w-full">{media}</div>
        </div>
      ))}
    </div>
  );
}
