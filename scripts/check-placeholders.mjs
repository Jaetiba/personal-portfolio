// Fails the build if placeholder text like "[Draft" could reach a page.
//
//   node scripts/check-placeholders.mjs            before the build: scans src/
//   node scripts/check-placeholders.mjs --output   after the build: scans the built pages
//
// Content files (src/content) must never contain "[Draft" outside comments. Code files that
// define the dev-only placeholders (shown only by `next dev`, never in production) are listed
// below; a "[Draft" anywhere else in src/ fails. The --output pass is the real guarantee: it
// reads the built HTML and fails if "[Draft" made it into any page.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const NEEDLE = "[Draft";

// Files that define dev-only placeholders (gated by SHOW_DRAFTS).
const DEV_ONLY = new Set([
  "src/app/about/page.tsx",
  "src/app/work/zenvyra/page.tsx",
  "src/components/about/draft.tsx",
  "src/components/case-study/case-study-page.tsx",
  "src/components/case-study/decision.tsx",
  "src/components/hero.tsx",
]);

function* walk(dir, test) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path, test);
    else if (test(path)) yield path;
  }
}

const isComment = (line) => /^\s*(\/\/|\/\*|\*)/.test(line);
const hits = [];

if (process.argv.includes("--output")) {
  try {
    for (const file of walk(join(ROOT, ".next/server/app"), (p) => p.endsWith(".html") || p.endsWith(".rsc"))) {
      if (readFileSync(file, "utf8").includes(NEEDLE)) hits.push(`${relative(ROOT, file)} (built page)`);
    }
  } catch {
    console.error("check-placeholders: no build output found to scan.");
    process.exit(1);
  }
} else {
  for (const file of walk(join(ROOT, "src"), (p) => /\.(tsx?|md|mdx)$/.test(p))) {
    const rel = relative(ROOT, file);
    if (DEV_ONLY.has(rel)) continue;
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (line.includes(NEEDLE) && !(rel.startsWith("src/content/") && isComment(line))) hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 100)}`);
      });
  }
}

if (hits.length) {
  console.error(`check-placeholders: found "${NEEDLE}" where it could reach a page:\n  ${hits.join("\n  ")}`);
  process.exit(1);
}
console.log("check-placeholders: no placeholder text found.");
