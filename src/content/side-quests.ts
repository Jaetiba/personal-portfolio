/** A project by slug (see projects in site.ts) with its cover's shape. `tall` picks the cover drawn for a tall box. */
type ProjectQuest = {
  slug: string;
  shape: string;
  tall?: boolean;
  /** Where the pause button goes, when the usual corner would cover words. */
  toggle?: string;
};
/** The three columns on /side-quests, top to bottom. On narrow screens the cards make one column, by `order`. */
export const sideQuests: { start: string; cards: (ProjectQuest & { order: string })[] }[] = [
  {
    start: "",
    cards: [
      { slug: "shuttlers-teardown", shape: "aspect-[4/5]", tall: true, order: "order-1" },
    ],
  },
  {
    start: "min-[900px]:mt-24",
    cards: [
      { slug: "carbon-teardown", shape: "aspect-[3/4.4]", tall: true, toggle: "top-1 left-1 pointer-coarse:top-0 pointer-coarse:left-0", order: "order-2" },
      { slug: "loop", shape: "aspect-[4/3]", order: "order-4" },
    ],
  },
  {
    start: "min-[900px]:mt-8",
    cards: [
      { slug: "auratradebot", shape: "aspect-[5/4]", order: "order-3" },
    ],
  },
];
