/**
 * The Exam 4 Test's navigation and labels, shared by pages, actions and tests (pure, no database).
 *
 * Practice addresses carry where a problem was opened from:
 *  - /practice/<id>?x=1        a test item (Previous/Next walk the test; Lost opens the walk-through)
 *  - /practice/<id>?w=<item>&k=<n>   step n of <item>'s walk-through (then the next step, then back)
 * A problem from the test's own sections (T1–T8) counts as a test item even without ?x=1.
 */
import { TEST_ITEMS, TEST_TOPICS, testItem, type TestItem, type TestTopicId } from "../../content/exam-4-test";
import { TEST_BASE } from "./prep";

export { TEST_BASE };
export const MOCK_BASE = `${TEST_BASE}/mock`;

export type TestContext = { kind: "test"; itemId: string } | { kind: "walk"; itemId: string; step: number };

/** True for a problem in one of the test's own sections (T1-p3, T8-tf12, ...). */
export function isTestProblemId(id: string): boolean {
  return /^T[0-9]-/.test(id);
}

/**
 * Where a practice page was opened from, checked against the test's data: a walk-through step must
 * be on that item's list, and a test item must be on the test. Anything else is null (plain practice).
 */
export function parseTestContext(problemId: string, sp: { x?: unknown; w?: unknown; k?: unknown; item?: unknown }): TestContext | null {
  if (typeof sp.w === "string") {
    const item = testItem(sp.w);
    const step = typeof sp.k === "string" && /^[0-9]{1,2}$/.test(sp.k) ? Number(sp.k) : -1;
    if (item && step >= 0 && item.walk[step] === problemId) return { kind: "walk", itemId: item.id, step };
    return null;
  }
  // A review-queue visit (?item=) keeps the review flow.
  if (typeof sp.item === "string" && sp.item) return null;
  if (!testItem(problemId)) return null;
  if (sp.x === "1" || isTestProblemId(problemId)) return { kind: "test", itemId: problemId };
  return null;
}

/** The context as the compact string the practice page hands to the rating action ("x" or "w:<item>:<n>"). */
export function contextToken(c: TestContext | null): string | null {
  if (!c) return null;
  return c.kind === "test" ? "x" : `w:${c.itemId}:${c.step}`;
}

/** Reads contextToken() back for a problem (null when it doesn't fit that problem). */
export function contextFromToken(problemId: string, token: unknown): TestContext | null {
  if (token === "x") return parseTestContext(problemId, { x: "1" });
  if (typeof token !== "string") return null;
  const m = /^w:([A-Za-z0-9.\-]+):([0-9]{1,2})$/.exec(token);
  return m ? parseTestContext(problemId, { w: m[1], k: m[2] }) : null;
}

export function testHref(itemId: string): string {
  return `/practice/${encodeURIComponent(itemId)}?x=1`;
}

export function walkHref(itemId: string, step: number): string | null {
  const item = testItem(itemId);
  const id = item?.walk[step];
  return id ? `/practice/${encodeURIComponent(id)}?w=${encodeURIComponent(itemId)}&k=${step}` : null;
}

export function topicHref(topic: TestTopicId): string {
  return `${TEST_BASE}#topic-${topic}`;
}

/** The item after (or before) this one in the test's order; null at either end. */
export function neighborItem(itemId: string, dir: 1 | -1): TestItem | null {
  const i = TEST_ITEMS.findIndex((x) => x.id === itemId);
  if (i < 0) return null;
  return TEST_ITEMS[i + dir] ?? null;
}

/** Position within the item's topic, for "Substitution 3 of 13". */
export function positionInTopic(itemId: string): { index: number; total: number } | null {
  const item = testItem(itemId);
  if (!item) return null;
  const list = TEST_ITEMS.filter((x) => x.topic === item.topic);
  return { index: list.findIndex((x) => x.id === itemId) + 1, total: list.length };
}

export function topicTitle(topic: TestTopicId): string {
  return TEST_TOPICS.find((t) => t.id === topic)?.title ?? topic;
}

export function topicShort(topic: TestTopicId): string {
  return TEST_TOPICS.find((t) => t.id === topic)?.short ?? topic;
}

/** "Review sheet 12", "Exam-style 3", "True or false 4": what a test item is called in lists. */
export function itemLabel(item: TestItem): string {
  if (item.kind === "review") return `Review sheet ${item.sheet}`;
  const n = /-(?:v|tf)([0-9]+)$/.exec(item.id)?.[1] ?? "";
  return item.kind === "tf" ? `True or false ${n}`.trim() : `Exam-style ${n}`.trim();
}

/** Where rating a problem in a test context goes next. */
export function nextInTest(
  c: TestContext,
  rating: "got_it" | "shaky" | "lost",
): { href: string; label: string } {
  const item = testItem(c.itemId)!;
  if (c.kind === "walk") {
    const next = walkHref(item.id, c.step + 1);
    if (next) return { href: next, label: `Walk-through step ${c.step + 2} of ${item.walk.length}` };
    return { href: testHref(item.id), label: `Back to ${itemLabel(item)}` };
  }
  if (rating === "lost" && item.walk.length > 0) {
    return { href: walkHref(item.id, 0)!, label: `Walk-through step 1 of ${item.walk.length}` };
  }
  const following = neighborItem(item.id, 1);
  if (following && following.topic === item.topic) return { href: testHref(following.id), label: "Next on the test" };
  return { href: topicHref(item.topic), label: "Back to the Exam 4 Test" };
}
