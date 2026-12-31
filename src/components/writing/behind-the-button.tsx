"use client";

import { useState } from "react";

type Side = { button: string; steps: { who: string; does: string }[]; result: string };

/** Buttons side by side, each with what happens behind it. Pressing one plays its steps in order. The first result is lime, the second peach. */
export function BehindTheButton({ sides }: { sides: Side[] }) {
  return (
    <div className="grid gap-5 min-[901px]:grid-cols-2">
      {sides.map((side, i) => (
        <Panel key={side.button} {...side} tone={i % 2 ? "bg-peach" : "bg-lime"} />
      ))}
    </div>
  );
}

function Panel({ button, steps, result, tone }: Side & { tone: string }) {
  const [plays, setPlays] = useState(0);
  const step = "step-in w-full px-5 py-4 text-[17px] leading-[1.4]";
  return (
    <div className="flex flex-col items-start bg-paper px-5.5 py-6.5 min-[901px]:p-9">
      <button
        type="button"
        data-cursor="on-dark"
        onClick={() => setPlays(plays + 1)}
        className="mb-6.5 min-h-14.5 cursor-pointer rounded-[4px] bg-coal px-6 text-[19px] font-[550] text-paper transition-[translate] duration-200 ease-grow hover:-translate-y-0.5"
      >
        {button}
      </button>
      {/* A new key replaces the steps, which starts their motion again. */}
      <div key={plays} className="grid w-full gap-2.5">
        {steps.map(({ who, does }, i) => (
          <p key={who} className={`${step} bg-stone`} style={{ animationDelay: `${i * 450}ms` }}>
            <span className="block text-[14.5px] font-medium text-muted">{who} </span>
            {does}
          </p>
        ))}
        <p className={`${step} ${tone} font-[550] text-coal`} style={{ animationDelay: `${steps.length * 450}ms` }}>
          {result}
        </p>
      </div>
    </div>
  );
}
