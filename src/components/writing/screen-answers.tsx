"use client";

import { useState } from "react";
import { Toggle } from "./toggle";

type Row = {
  question: string;
  /** What the screen says: a bold line with a quieter one under it, or a button. */
  answer: { title: string; detail: string; /** A dot before the title: still going, or over. */ dot?: "waiting" | "over" } | { button: string };
};

/** One app screen beside the three questions it answers, each question level with its answer, and a switch between screens. */
export function ScreenAnswers({ states }: { states: { name: string; rows: Row[] }[] }) {
  const [at, setAt] = useState(0);
  const { rows } = states[at];
  return (
    <>
      <Toggle options={states.map((s) => s.name)} value={at} onChange={setAt} />
      <div
        data-cursor="on-dark"
        className="bg-coal px-5.5 py-6.5 text-paper min-[901px]:grid min-[901px]:grid-cols-[400px_1fr] min-[901px]:grid-rows-[repeat(3,minmax(104px,auto))] min-[901px]:gap-x-10 min-[901px]:p-13"
      >
        <div data-cursor="on-light" className="grid gap-y-5 rounded-[14px] bg-paper p-6 text-lg leading-[1.65] text-coal min-[901px]:row-span-3 min-[901px]:grid-rows-subgrid min-[901px]:gap-y-0 min-[901px]:p-7.5">
          {rows.map(({ question, answer }) => (
            <div key={question} className="self-center">
              {"button" in answer ? (
                <span className="flex min-h-12.5 items-center justify-center rounded-[3px] bg-lime px-6 font-[550]">{answer.button}</span>
              ) : (
                <>
                  <b className="block text-2xl leading-[1.25] font-semibold">
                    {answer.dot && <span className={`mr-2.5 inline-block size-3 rounded-full ${answer.dot === "over" ? "bg-[#8c8a84]" : "bg-peach"}`} />}
                    {answer.title}
                  </b>
                  {answer.detail}
                </>
              )}
            </div>
          ))}
        </div>
        {rows.map(({ question }) => (
          <p key={question} className="self-center pt-3.5 font-serif text-[22px] leading-[1.2] first-of-type:pt-6.5 min-[901px]:py-6! min-[901px]:text-[27px]">{question}</p>
        ))}
      </div>
    </>
  );
}
