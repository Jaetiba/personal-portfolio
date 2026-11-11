import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"section">, "ref"> & { as?: "section" | "div" | "header" | "figure" };

/**
 * A page region. Its headings and blocks are revealed by the shared page reveal (PageReveal), so this is only a
 * wrapper. `data-reveal-scope` is kept for the code that groups a region's own items.
 */
export function RevealSection({ as: Tag = "section", ...props }: Props) {
  return <Tag data-reveal-scope="" {...props} />;
}
