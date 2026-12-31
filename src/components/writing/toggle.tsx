"use client";

/** Two or more choices side by side; the pressed one is dark. Sits above a diagram and changes what it shows. */
export function Toggle({ options, value, onChange }: { options: string[]; value: number; onChange: (index: number) => void }) {
  return (
    <div className="mb-5 inline-flex gap-1 rounded-md bg-line p-1">
      {options.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-pressed={i === value}
          data-cursor={i === value ? "on-dark" : "on-light"}
          onClick={() => onChange(i)}
          className="min-h-11 cursor-pointer rounded-[4px] px-[13px] text-base whitespace-nowrap transition-colors duration-200 aria-pressed:bg-coal aria-pressed:text-paper min-[481px]:px-4.5"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
