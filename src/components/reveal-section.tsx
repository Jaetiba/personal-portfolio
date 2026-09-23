"use client";

import { useRef, type ComponentProps } from "react";
import { useSectionReveal } from "@/lib/reveal";

type Props = Omit<ComponentProps<"section">, "ref"> & { as?: "section" | "div" };

/** A section whose `[data-reveal]` heading/subline animate in on scroll. */
export function RevealSection({ as: Tag = "section", ...props }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useSectionReveal(ref);
  return <Tag ref={ref} {...props} />;
}
