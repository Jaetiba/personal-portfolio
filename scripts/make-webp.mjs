// Writes a WebP next to each case study screenshot (same pixel dimensions, quality 90).
// Originals are kept. Run: node scripts/make-webp.mjs
import sharp from "sharp";
import { statSync } from "node:fs";

const files = [
  "src/assets/work/aura-hero.png",
  "src/assets/work/aura-dashboard-quick-look.png",
  "src/assets/work/aura-control.png",
  "src/assets/work/carbon/carbon-redesign.png",
  "src/assets/work/zenvyra/agent-flow-3.png",
  "src/assets/work/zenvyra/agent-flow-4.png",
  "src/assets/work/zenvyra/agent-snapshot.png",
  "src/assets/work/zenvyra/entry-point-results.png",
  "src/assets/work/zenvyra/agent-directory.png",
  "src/assets/work/zenvyra/Agent Profile - Edit.png",
];

for (const input of files) {
  const output = input.replace(/\.png$/, ".webp").replace("Agent Profile - Edit", "agent-profile-edit");
  const info = await sharp(input).webp({ quality: 90, effort: 6 }).toFile(output);
  const before = statSync(input).size;
  console.log(`${output}: ${info.width}x${info.height}, ${Math.round(before / 1024)}KB -> ${Math.round(info.size / 1024)}KB`);
}
