"use client";

import { useState, type ReactNode } from "react";
import { captionClass } from "./article-parts";
import { Toggle } from "./toggle";

type Screen = { picture: ReactNode; title: string; detail: string; /** One word or phrase for each version. */ buttons: string[] };

/**
 * The same app screens with two (or more) sets of button labels, and a switch between them. The last version is the
 * good one, so its buttons turn lime. On phones the screens swipe sideways inside their own row.
 */
export function ScreenFlow({ label, versions, screens }: { label: string; versions: { name: string; caption: string }[]; screens: Screen[] }) {
  const [version, setVersion] = useState(0);
  const good = version === versions.length - 1;
  return (
    <>
      <Toggle options={versions.map((v) => v.name)} value={version} onChange={setVersion} />
      <div
        role="group"
        tabIndex={0}
        aria-label={label}
        className="-mx-5.5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto overscroll-x-contain px-5.5 pb-1.5 [scrollbar-width:none] min-[901px]:mx-0 min-[901px]:grid min-[901px]:grid-cols-4 min-[901px]:overflow-visible min-[901px]:p-0"
      >
        {screens.map(({ picture, title, detail, buttons }) => (
          <div key={title} className="flex min-h-82.5 shrink-0 basis-[74%] snap-center flex-col rounded-[18px] bg-paper p-4.5 min-[901px]:min-w-0">
            <div className="mb-3.5 overflow-hidden rounded-lg">{picture}</div>
            <h3 className="text-[17px] leading-[1.35] font-[550]">{title}</h3>
            <p className="mt-1 mb-4 text-[15px] leading-[1.45] text-muted">{detail}</p>
            <span className={`mt-auto grid min-h-13.5 place-items-center rounded-[4px] p-2 text-center text-base leading-[1.2] font-[550] transition-colors duration-350 ${good ? "bg-lime text-coal" : "bg-line"}`}>
              {buttons[version]}
            </span>
          </div>
        ))}
      </div>
      <figcaption aria-live="polite" className={captionClass}>
        {versions[version].caption}
      </figcaption>
    </>
  );
}
