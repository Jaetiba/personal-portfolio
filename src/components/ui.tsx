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
      className={`font-mono text-[11px] uppercase tracking-[0.14em] ${className}`}
      {...props}
    />
  );
}

type Variant = "burgundy" | "cream";

const buttonVariants: Record<Variant, string> = {
  burgundy: "bg-burgundy text-cream hover:bg-burgundy-deep",
  cream: "bg-cream text-burgundy hover:bg-paper",
};

export function ButtonLink({
  variant = "burgundy",
  className = "",
  ...props
}: ComponentProps<"a"> & { variant?: Variant }) {
  return (
    <a
      className={`inline-flex items-center justify-center rounded-[3px] px-4 py-2.5 text-sm font-medium transition-colors ${buttonVariants[variant]} ${className}`}
      {...props}
    />
  );
}

export function ArrowLink({
  children,
  className = "",
  ...props
}: ComponentProps<"a"> & { children: ReactNode }) {
  return (
    <a
      className={`group inline-flex items-center gap-1 text-sm font-medium ${className}`}
      {...props}
    >
      {children}
      <ArrowUpRight
        aria-hidden
        className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={1.75}
      />
    </a>
  );
}
