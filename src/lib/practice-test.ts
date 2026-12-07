/**
 * A practice test's navigation and labels (the Exam 4 Test, the Final Exam Test), shared by pages,
 * actions and tests (pure, no database). Every function takes the test (a TestDef from
 * content/tests.ts), so both tests use the same code.
 *
 * Practice addresses carry where a problem was opened from (inside the test's own environment:
 * /practice/... for the Exam 4 Test, /final-exam/practice/... for the Final Exam Test):
 *  - <practice>/<id>?x=1              a test item (Previous/Next walk the test; Lost opens the walk-through)
 *  - <practice>/<id>?w=<item>&k=<n>   step n of <item>'s walk-through (then the next step, then back)
 * A problem from the test's own sections (T1–T8, F1–F10) counts as a test item even without ?x=1.
 */
import { ALL_TESTS, findTestItem, isTestProblemId, itemOn } from "../../content/tests";
import type { PartId, TestDef, TestItem, TestPrep } from "../../content/practice-test";
import { routesFor, TEST_BASE } from "./prep";

export { isTestProblemId, TEST_BASE };
/** The Exam 4 Test's mock exams. */
export const MOCK_BASE = `${TEST_BASE}/mock`;

/** Where a test's mock exams live (/exam-4-test/mock, /final-exam/test/mock). */
export function mockBase(def: TestDef): string {
  return `${def.base}/mock`;
}

/** Where a practice page was opened from on a test: as a test item, or as a step of an item's walk-through. */
export type TestContext = { prep: TestPrep } & ({ kind: "test"; itemId: string } | { kind: "walk"; itemId: string; step: number });

/**
 * Where a practice page was opened from, checked against the test's data: a walk-through step must
 * be on that item's list, and a test item must be on the test. Anything else is null (plain practice).
 */
export function parseTestContext(
  def: TestDef,
  problemId: string,
  sp: { x?: unknown; w?: unknown; k?: unknown; item?: unknown },
): TestContext | null {
  if (typeof sp.w === "string") {
    const item = itemOn(def, sp.w);
    const step = typeof sp.k === "string" && /^[0-9]{1,2}$/.test(sp.k) ? Number(sp.k) : -1;
    if (item && step >= 0 && item.walk[step] === problemId) return { prep: def.prep, kind: "walk", itemId: item.id, step };
    return null;
  }
  // A review-queue visit (?item=) keeps the review flow.
  if (typeof sp.item === "string" && sp.item) return null;
  if (!itemOn(def, problemId)) return null;
  if (sp.x === "1" || def.ownProblem(problemId)) return { prep: def.prep, kind: "test", itemId: problemId };
  return null;
}

/** The context as the compact string the practice page hands to the rating action ("x" or "w:<item>:<n>"). */
export function contextToken(c: TestContext | null): string | null {
  if (!c) return null;
  return c.kind === "test" ? "x" : `w:${c.itemId}:${c.step}`;
}

/** Reads contextToken() back for a problem, on whichever test it fits (null when it fits none). */
export function contextFromToken(problemId: string, token: unknown): TestContext | null {
  if (typeof token !== "string") return null;
  const m = token === "x" ? null : /^w:([A-Za-z0-9.\-]+):([0-9]{1,2})$/.exec(token);
  if (token !== "x" && !m) return null;
  for (const def of ALL_TESTS) {
    const c = token === "x" ? parseTestContext(def, problemId, { x: "1" }) : parseTestContext(def, problemId, { w: m![1], k: m![2] });
    if (c) return c;
  }
  return null;
}

export function testHref(def: TestDef, itemId: string): string {
  return `${routesFor(def.prep).practice(itemId)}?x=1`;
}

export function walkHref(def: TestDef, itemId: string, step: number): string | null {
  const item = itemOn(def, itemId);
  const id = item?.walk[step];
  return id ? `${routesFor(def.prep).practice(id)}?w=${encodeURIComponent(itemId)}&k=${step}` : null;
}

export function topicHref(def: TestDef, topic: string): string {
  return `${def.base}#topic-${topic}`;
}

/** The item after (or before) this one in the test's order; null at either end. */
export function neighborItem(def: TestDef, itemId: string, dir: 1 | -1): TestItem | null {
  const i = def.items.findIndex((x) => x.id === itemId);
  if (i < 0) return null;
  return def.items[i + dir] ?? null;
}

/** Position within the item's topic, for "Substitution 3 of 13". */
export function positionInTopic(def: TestDef, itemId: string): { index: number; total: number } | null {
  const item = itemOn(def, itemId);
  if (!item) return null;
  const list = def.items.filter((x) => x.topic === item.topic);
  return { index: list.findIndex((x) => x.id === itemId) + 1, total: list.length };
}

export function topicTitle(def: TestDef, topic: string): string {
  return def.topics.find((t) => t.id === topic)?.title ?? topic;
}

export function topicShort(def: TestDef, topic: string): string {
  return def.topics.find((t) => t.id === topic)?.short ?? topic;
}

/** "Review sheet 12", "Exam 1 review 9", "Exam-style 3", "True or false 4": what a test item is called in lists. */
export function itemLabel(item: TestItem): string {
  if (item.kind === "review") return `${item.sheetName ?? "Review sheet"} ${item.sheet}`;
  const m = /-(v|tf|g|c)([0-9]+)$/.exec(item.id);
  const n = m?.[2] ?? "";
  if (item.kind === "tf") return `True or false ${n}`.trim();
  if (item.kind === "concept" || m?.[1] === "c") return `Conceptual ${n}`.trim();
  return m?.[1] === "g" ? `Graph ${n}` : `Exam-style ${n}`.trim();
}

/** A mock run's name: "Practice Final 2", "Full mock exam" or "Quick mock exam". */
export function runTitle(run: { kind: string; paper?: number | null }): string {
  if (run.kind === "paper") return `Practice Final ${run.paper ?? ""}`.trim();
  return run.kind === "full" ? "Full mock exam" : "Quick mock exam";
}

/**
 * Where each question of a run sits on the paper: its part, and its number within that part (numbers
 * restart in each part, as on the printed exam). A run without parts numbers its questions 1, 2, 3, ...
 */
export function paperNumbering(itemIds: readonly string[]): Map<string, { part: PartId | null; n: number }> {
  const out = new Map<string, { part: PartId | null; n: number }>();
  const count = new Map<PartId | null, number>();
  for (const id of itemIds) {
    const part = findTestItem(id)?.part ?? null;
    const n = (count.get(part) ?? 0) + 1;
    count.set(part, n);
    out.set(id, { part, n });
  }
  return out;
}

/** Points as written on an exam: whole numbers as they are, halves as ½ ("3½", "½"). */
export function pointsText(x: number): string {
  const r = Math.round(x * 2) / 2;
  const whole = Math.floor(r);
  if (r === whole) return String(whole);
  return whole === 0 ? "½" : `${whole}½`;
}

/** Where rating a problem in a test context goes next. */
export function nextInTest(def: TestDef, c: TestContext, rating: "got_it" | "shaky" | "lost"): { href: string; label: string } {
  const item = itemOn(def, c.itemId)!;
  if (c.kind === "walk") {
    const next = walkHref(def, item.id, c.step + 1);
    if (next) return { href: next, label: `Walk-through step ${c.step + 2} of ${item.walk.length}` };
    return { href: testHref(def, item.id), label: `Back to ${itemLabel(item)}` };
  }
  if (rating === "lost" && item.walk.length > 0) {
    return { href: walkHref(def, item.id, 0)!, label: `Walk-through step 1 of ${item.walk.length}` };
  }
  const following = neighborItem(def, item.id, 1);
  if (following && following.topic === item.topic) return { href: testHref(def, following.id), label: "Next on the test" };
  return { href: topicHref(def, item.topic), label: `Back to the ${def.name}` };
}
