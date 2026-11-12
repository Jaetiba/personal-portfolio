import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-[1312px] px-5 sm:px-8 lg:px-16 ${className}`}
      {...props}
    />
  );
}

export function Eyebrow({ className = "", ...props }: ComponentProps<"p">) {
  return (
    <p
      className={`font-mono text-[13px] leading-snug tracking-[0.01em] ${className}`}
      {...props}
    />
  );
}

/** Screen-reader-only warning for links that leave the current tab. */
export function NewTabHint({ target }: { target?: string }) {
  return target === "_blank" ? <span className="sr-only"> (opens in a new tab)</span> : null;
}

type Variant = "burgundy" | "cream" | "outline" | "outline-cream";

const buttonVariants: Record<Variant, string> = {
  burgundy: "btn-fill btn-fill-burgundy",
  cream: "btn-fill btn-fill-cream",
  // Outlined: the secondary button. "outline-cream" is the same on dark surfaces.
  outline: "btn-fill btn-fill-outline",
  "outline-cream": "btn-fill btn-fill-outline-cream",
};

/** Class string for anything that should look like a ButtonLink (e.g. the email popover trigger). */
export function buttonClass(variant: Variant = "burgundy", extra = "") {
  return `inline-flex items-center justify-center rounded-[3px] px-4 py-2.5 text-sm font-medium pointer-coarse:min-h-11 ${buttonVariants[variant]} ${extra}`;
}

export function ButtonLink({
  variant = "burgundy",
  className = "",
  ...props
}: ComponentProps<"a"> & { variant?: Variant }) {
  return (
    <a
      data-cursor={variant === "burgundy" || variant === "outline-cream" ? "on-dark" : "on-light"}
      className={`inline-flex items-center justify-center rounded-[3px] px-4 py-2.5 text-sm font-medium pointer-coarse:min-h-11 ${buttonVariants[variant]} ${className}`}
      {...props}
    >
      {props.children}
      <NewTabHint target={props.target} />
    </a>
  );
}

export function ArrowLink({
  children,
  className = "",
  iconClassName = "",
  ...props
}: ComponentProps<"a"> & { children: ReactNode; iconClassName?: string }) {
  return (
    <a
      className={`group link-draw inline-flex items-center gap-1 text-sm font-medium pointer-coarse:min-h-11 ${className}`}
      {...props}
    >
      {children}
      <NewTabHint target={props.target} />
      <ArrowUpRight
        aria-hidden
        className={`size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0 ${iconClassName}`}
        strokeWidth={1.75}
      />
    </a>
  );
}
