import type { ComponentProps } from "react";

export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-[1312px] px-5 sm:px-8 lg:px-16 ${className}`}
      {...props}
    />
  );
}

/** Screen-reader-only warning for links that leave the current tab. */
export function NewTabHint({ target }: { target?: string }) {
  return target === "_blank" ? <span className="sr-only"> (opens in a new tab)</span> : null;
}

type Variant = "lime" | "coal" | "stone" | "outline" | "outline-stone";

const buttonVariants: Record<Variant, string> = {
  // The loudest one: the main action on a page.
  lime: "btn-fill btn-fill-lime",
  coal: "btn-fill btn-fill-coal",
  stone: "btn-fill btn-fill-stone",
  // Outlined: the secondary button. "outline-stone" is the same on dark surfaces.
  outline: "btn-fill btn-fill-outline",
  "outline-stone": "btn-fill btn-fill-outline-stone",
};

/** Class string for anything that should look like a ButtonLink (e.g. the email popover trigger). */
export function buttonClass(variant: Variant = "coal", extra = "") {
  return `inline-flex items-center justify-center rounded-[3px] px-4 py-2.5 text-sm font-medium pointer-coarse:min-h-11 ${buttonVariants[variant]} ${extra}`;
}

export function ButtonLink({
  variant = "coal",
  className = "",
  ...props
}: ComponentProps<"a"> & { variant?: Variant }) {
  return (
    <a
      data-cursor={variant === "coal" || variant === "outline-stone" ? "on-dark" : "on-light"}
      className={`inline-flex items-center justify-center rounded-[3px] px-4 py-2.5 text-sm font-medium pointer-coarse:min-h-11 ${buttonVariants[variant]} ${className}`}
      {...props}
    >
      {props.children}
      <NewTabHint target={props.target} />
    </a>
  );
}
