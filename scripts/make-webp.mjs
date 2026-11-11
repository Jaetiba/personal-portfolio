// Writes a WebP next to each case study screenshot (same pixel dimensions, quality 90).
// Originals are kept. Run: node scripts/make-webp.mjs [file ...]  (no args = the list below; .png/.jpg/.jpeg accepted)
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
  "src/assets/work/shuttlers/shuttlers-redesign-1.png",
  "src/assets/work/shuttlers/shuttlers-redesign-2.png",
  "src/assets/work/shuttlers/shuttlers-reviews.jpg",
];

const targets = process.argv.length > 2 ? process.argv.slice(2) : files;

for (const input of targets) {
  const output = input.replace(/\.(png|jpe?g)$/i, ".webp").replace("Agent Profile - Edit", "agent-profile-edit");
  const info = await sharp(input).webp({ quality: 90, effort: 6 }).toFile(output);
  const before = statSync(input).size;
  console.log(`${output}: ${info.width}x${info.height}, ${Math.round(before / 1024)}KB -> ${Math.round(info.size / 1024)}KB`);
}
