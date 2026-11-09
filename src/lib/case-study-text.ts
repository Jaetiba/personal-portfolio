import { caseStudies, type CaseStudyContent } from "@/content/case-studies";
import { caseSummaries } from "@/content/case-summaries";
import {
  loopChanged,
  loopDecisions,
  loopDecisionsIntro,
  loopDifferently,
  loopHook,
  loopIa,
  loopImpact,
  loopInsight,
  loopLeadership,
  loopMeta,
  loopOutcome,
  loopRole,
  loopSummary,
} from "@/content/loop";
import { projects } from "@/content/site";

/**
 * Plain-text view of every case study, built from the content files in src/content
 * (the same data the pages render), so Doherty reads the single source of truth.
 * A block is one paragraph, list item or table row; `section` is its heading.
 */
export type CaseBlock = { section: string; text: string };
export type CaseDoc = { slug: string; title: string; blocks: CaseBlock[] };

const clean = (s: string) => s.trim();

function fromContent(slug: string, c: CaseStudyContent): CaseBlock[] {
  const out: CaseBlock[] = [];
  const add = (section: string, lines: string[]) =>
    lines.map(clean).filter(Boolean).forEach((text) => out.push({ section, text }));

  const summary = caseSummaries[slug];
  if (summary) add("Summary", [summary.problem, summary.did, summary.result]);
  add("Status", [c.status]);
  add("Overview", c.context);
  add("Problem", c.problem);
  add("Evidence", c.evidence);
  add("Constraints", c.constraints);
  add("What I changed", c.changes ?? []);
  (c.quotes ?? []).forEach((q) => add("Reviews quoted", [`${q.store} review, ${q.date}: "${q.text}"`]));
  c.decisions.forEach((d, i) =>
    add("Decisions", [
      [
        `Decision ${i + 1}: ${d.chosen}`,
        d.rejected && `Rejected: ${d.rejected}`,
        d.why && `Why: ${d.why}`,
      ]
        .filter(Boolean)
        .join(" "),
    ]),
  );
  add("Rejection and error states", c.rejectionStates);
  Object.values(c.captions).forEach((cap) => add("Final screens", cap.split(/\n\s*\n/)));
  add("Outcome", c.outcome);
  c.outcomeLists.forEach((l) => add(`Outcome: ${l.title}`, l.items));
  add("What I would do differently", c.differently);
  return out;
}

function loopBlocks(): CaseBlock[] {
  const out: CaseBlock[] = [];
  const add = (section: string, lines: string[]) =>
    lines.map(clean).filter(Boolean).forEach((text) => out.push({ section, text }));
  const row = (headers: string[], cells: string[]) => cells.map((cell, i) => `${headers[i]}: ${cell}`).join(" | ");

  add("Summary", [loopSummary]);
  add("At a glance", loopMeta.map((m) => `${m.label}: ${m.value.join(", ")}`));
  add("Overview", [loopHook.question, ...loopHook.body]);
  add("Role and constraints", [...loopRole.body, ...loopRole.constraints.map((c) => `Constraint: ${c}`)]);
  add("The insight", loopInsight);
  add("Impact", loopImpact.map((f) => `${f.numeral} ${f.label}`));
  add("Decisions", [loopDecisionsIntro]);
  loopDecisions.forEach((d) => add(`Decision: ${d.title}`, d.fields.map((f) => `${f.label}: ${f.text}`)));
  add("Information architecture audit", [loopIa.intro, ...loopIa.problems.map((p) => `${p.lead}: ${p.text}`)]);
  add("Information architecture audit: the fix", [...loopIa.fix.rows.map((r) => row(loopIa.fix.headers, r)), ...loopIa.after]);
  add("What changed my mind", loopChanged.rows.map((r) => row(loopChanged.headers, r)));
  add("Design leadership", loopLeadership);
  add("Outcome", loopOutcome);
  add("What I would do differently", loopDifferently);
  return out;
}

let cache: CaseDoc[] | undefined;

/** Every published case study, flattened once per server instance. */
export function getCaseStudyDocs(): CaseDoc[] {
  cache ??= projects
    .filter((p) => p.href.startsWith("/work/"))
    .map((p) => {
      const blocks = p.slug === "loop" ? loopBlocks() : caseStudies[p.slug] ? fromContent(p.slug, caseStudies[p.slug]) : [];
      return { slug: p.slug, title: p.name, blocks };
    })
    .filter((d) => d.blocks.length > 0);
  return cache;
}

export const getCaseStudyDoc = (slug: string) => getCaseStudyDocs().find((d) => d.slug === slug);

/** The whole case study as plain text, with section headings. */
export function getCaseStudyText(slug: string): string | undefined {
  const doc = getCaseStudyDoc(slug);
  if (!doc) return undefined;
  const lines: string[] = [`# ${doc.title} (/work/${doc.slug})`];
  let section = "";
  for (const b of doc.blocks) {
    if (b.section !== section) {
      section = b.section;
      lines.push(`\n## ${section}`);
    }
    lines.push(b.text);
  }
  return lines.join("\n");
}

const brief = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n)).trimEnd()}\u2026`);

/**
 * A few lines per case study (what it is, and how it ended), so Doherty can place
 * every project from any page without sending every full text on every request.
 */
export function getCaseStudyDigest(slug: string): string | undefined {
  const doc = getCaseStudyDoc(slug);
  if (!doc) return undefined;
  const pick = (...sections: string[]) => sections.map((s) => doc.blocks.find((b) => b.section === s)?.text).find(Boolean);
  const lines = [pick("Summary", "Overview", "Problem"), pick("Outcome", "Status")].filter(Boolean) as string[];
  return `- ${doc.title} (/work/${doc.slug}): ${lines.map((l) => brief(l, 260)).join(" ")}`;
}

// ---- Finding a highlighted or pasted passage ------------------------------------

/** Lowercase, straighten quotes, drop punctuation, collapse whitespace. */
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/'/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const tokens = (s: string) => normalize(s).split(" ").filter((t) => t.length > 1);

export type PassageMatch = {
  slug: string;
  title: string;
  section: string;
  /** The matched block or blocks, in page order. */
  passage: string;
  method: "substring" | "overlap";
};

const MIN_OVERLAP = 0.6;

function matchInDoc(doc: CaseDoc, selected: string): Omit<PassageMatch, "slug" | "title"> | null {
  const needle = normalize(selected);
  if (needle.length < 8) return null;
  const hay = doc.blocks.map((b) => ({ b, n: normalize(b.text) }));

  // 1) Substring: blocks that contain the selection, else blocks the selection fully contains
  // (a selection that runs across a heading and a paragraph).
  const containing = hay.filter((h) => h.n.includes(needle));
  if (containing.length) {
    const best = containing.sort((a, b) => a.n.length - b.n.length)[0];
    return { section: best.b.section, passage: best.b.text, method: "substring" };
  }
  const contained = hay.filter((h) => h.n.length >= 20 && needle.includes(h.n));
  if (contained.length) {
    // The pieces of the selection left over (a paragraph cut off at its end, say) belong to the next blocks.
    let rest = needle;
    contained.forEach((h) => (rest = rest.replace(h.n, "|")));
    const picked = new Set(contained);
    rest
      .split("|")
      .map((f) => f.trim())
      .filter((f) => f.length >= 8)
      .forEach((f) => {
        const home = hay.find((h) => h.n.includes(f));
        if (home) picked.add(home);
      });
    const ordered = hay.filter((h) => picked.has(h));
    return { section: ordered[0].b.section, passage: ordered.map((h) => h.b.text).join("\n"), method: "substring" };
  }

  // 2) Best token overlap against each block.
  const want = new Set(tokens(selected));
  if (want.size < 3) return null;
  let top: { b: CaseBlock; score: number } | null = null;
  for (const { b } of hay) {
    const have = new Set(tokens(b.text));
    let shared = 0;
    want.forEach((t) => have.has(t) && shared++);
    const score = shared / want.size;
    if (score >= MIN_OVERLAP && (!top || score > top.score)) top = { b, score };
  }
  return top ? { section: top.b.section, passage: top.b.text, method: "overlap" } : null;
}

/** Finds where a highlighted or pasted passage comes from: the page's case study first, then the others. */
export function findPassage(selected: string, slug?: string): PassageMatch | null {
  const docs = getCaseStudyDocs();
  const ordered = [...docs.filter((d) => d.slug === slug), ...docs.filter((d) => d.slug !== slug)];
  for (const doc of ordered) {
    const m = matchInDoc(doc, selected);
    if (m) return { slug: doc.slug, title: doc.title, ...m };
  }
  return null;
}
