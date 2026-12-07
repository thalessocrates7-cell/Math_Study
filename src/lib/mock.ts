/**
 * Mock exams on a practice test (the Exam 4 Test, the Final Exam Test): which questions a run gets,
 * how its answers are graded, and its score. Pure (no database); src/server/practice-test.ts stores
 * runs in mock_runs.
 *
 * A full mock matches the real exam's format from settings (by default 10 problems and 8 true/false
 * statements in 120 minutes). Problems are spread over the test's free-response topics by its weights
 * (every topic at least once when there is room), mostly exam-style problems the student hasn't
 * met in a mock yet, with some of the instructor's own problems mixed in. A quick mock is 3 problems
 * and 3 true/false in 30 minutes. Neither repeats a concept: two questions of one run never practice
 * the same practice-final concept (content/final-blueprint.ts), and neither draws the
 * conceptual questions, which belong to the practice finals.
 *
 * A practice final ("paper", the Final Exam Test's numbered finals, content/practice-finals.ts) has
 * fixed questions in the blueprint's order and its own points: each question's points come from its
 * slot, and a question with a rubric earns the points of the rubric lines the student ticks.
 */
import type { PartId, TestDef, TestItem } from "../../content/practice-test";
import { findTestItem } from "../../content/tests";
import { gradeAnswer, gradeTrueFalse } from "./grade";
import type { TestSettings } from "./test-settings";

export type MockKind = "full" | "quick" | "paper";
export type MockAnswer = { value?: string; tf?: boolean | null; seconds?: number };
export type MockAnswers = Record<string, MockAnswer>;
/** unchecked: the student still has to compare it with the answer (no key, or it couldn't be read). */
export type MockVerdict = "right" | "partly" | "wrong" | "blank" | "unchecked";
/**
 * rubric: on a practice final, the indices of the rubric lines the student ticked (the points earned
 * are their sum). Left out, the verdict decides: right is full points, partly half.
 */
export type MockResult = { verdict: MockVerdict; auto: boolean; note?: string | null; rubric?: number[] };
export type MockResults = Record<string, MockResult>;

export type MockShape = { minutes: number; problems: number; tf: number; tfShare: number };

export function mockShape(def: TestDef, kind: MockKind, s: TestSettings): MockShape {
  if (kind === "paper") {
    // A practice final's questions and points are fixed; only its length comes from the settings.
    const tf = def.papers?.slots.filter((x) => x.kind === "tf") ?? [];
    return { minutes: s.minutes, problems: (def.papers?.slots.length ?? 0) - tf.length, tf: tf.length, tfShare: tf.reduce((m, x) => m + x.points, 0) };
  }
  if (kind === "quick") {
    const tf = s.tf > 0 ? def.quick.tf : 0;
    return { minutes: def.quick.minutes, problems: def.quick.problems, tf, tfShare: tf > 0 ? s.tfShare : 0 };
  }
  return { minutes: s.minutes, problems: s.problems, tf: s.tf, tfShare: s.tf > 0 ? s.tfShare : 0 };
}

// ---------------------------------------------------------------- seeded randomness

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: a small, good-enough generator so a run's draw can be reproduced from its seed. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], rand: () => number): T {
  return list[Math.floor(rand() * list.length)];
}

// ---------------------------------------------------------------- which questions

/**
 * How many problems each topic gets. With room for every topic, each gets one, and the rest go to
 * the topics furthest below their share. With fewer problems than topics, topics are drawn at
 * random by weight (no repeats).
 */
export function allocateProblems(def: TestDef, n: number, rand: () => number, available: Record<string, number>): Record<string, number> {
  const weights = def.weights;
  const topics = def.freeTopics.filter((t) => (available[t] ?? 0) > 0);
  const out: Record<string, number> = Object.fromEntries(def.freeTopics.map((t) => [t, 0]));
  const capacity = topics.reduce((m, t) => m + available[t], 0);
  let left = Math.min(n, capacity);
  if (left >= topics.length) {
    for (const t of topics) out[t] = 1;
    left -= topics.length;
  } else {
    const pool = [...topics];
    while (left > 0 && pool.length > 0) {
      const total = pool.reduce((m, t) => m + weights[t], 0);
      let r = rand() * total;
      let idx = pool.findIndex((t) => (r -= weights[t]) < 0);
      if (idx < 0) idx = pool.length - 1;
      out[pool[idx]] = 1;
      pool.splice(idx, 1);
      left--;
    }
    return out;
  }
  while (left > 0) {
    const open = topics.filter((t) => out[t] < available[t]);
    if (open.length === 0) break;
    open.sort((a, b) => weights[b] * n - out[b] - (weights[a] * n - out[a]) || weights[b] - weights[a]);
    out[open[0]]++;
    left--;
  }
  return out;
}

export type ComposeInput = {
  def: TestDef;
  kind: MockKind;
  shape: MockShape;
  /** Problem ids the student met in earlier mocks (new ones are preferred). */
  seen: ReadonlySet<string>;
  seed: string;
  items?: readonly TestItem[];
};

/** The questions for a new run: true/false first (the quick part), then the problems by topic. */
export function composeMock(input: ComposeInput): string[] {
  // Conceptual questions belong to the practice finals: an explain-in-words answer with a rubric.
  const items = (input.items ?? input.def.items).filter((i) => i.kind !== "concept");
  const rand = rng(hashSeed(input.seed));
  const free = items.filter((i) => i.kind !== "tf");
  const concepts = new Set<string>();
  const available: Record<string, number> = {};
  for (const i of free) available[i.topic] = (available[i.topic] ?? 0) + 1;
  const counts = allocateProblems(input.def, input.shape.problems, rand, available);
  const chosen: string[] = [];
  const used = new Set<string>();

  const draw = (cands: TestItem[]): TestItem | null => {
    const unused = cands.filter((c) => !used.has(c.id));
    // Never two questions on one concept (only if there is no other way does a concept come back).
    const newConcept = unused.filter((c) => !c.concept || !concepts.has(c.concept));
    const open = newConcept.length > 0 ? newConcept : unused;
    if (open.length === 0) return null;
    const fresh = open.filter((c) => !input.seen.has(c.id));
    const it = pick(fresh.length > 0 ? fresh : open, rand);
    if (it.concept) concepts.add(it.concept);
    return it;
  };

  const tfs: string[] = [];
  for (let k = 0; k < input.shape.tf; k++) {
    const it = draw(items.filter((i) => i.kind === "tf"));
    if (!it) break;
    used.add(it.id);
    tfs.push(it.id);
  }

  for (const topic of input.def.freeTopics) {
    for (let k = 0; k < counts[topic]; k++) {
      // About 3 in 10 problems are the instructor's own; the rest are the harder exam-style ones.
      const wantReview = rand() < 0.3;
      const inTopic = free.filter((i) => i.topic === topic);
      const preferred = inTopic.filter((i) => (wantReview ? i.kind === "review" : i.kind === "exam"));
      const other = inTopic.filter((i) => (wantReview ? i.kind === "exam" : i.kind === "review"));
      const ok = (i: TestItem) => !used.has(i.id) && !input.seen.has(i.id) && !(i.concept && concepts.has(i.concept));
      const freshPreferred = preferred.filter(ok);
      const freshOther = other.filter(ok);
      const it = freshPreferred.length > 0 ? draw(freshPreferred) : freshOther.length > 0 ? draw(freshOther) : draw(inTopic);
      if (!it) continue;
      used.add(it.id);
      chosen.push(it.id);
    }
  }
  return [...tfs, ...chosen];
}

/** A practice final's questions, in the blueprint's order (Part I, II, III). Empty if it doesn't exist. */
export function composePaper(def: TestDef, n: number): string[] {
  const paper = def.papers?.finals.find((f) => f.n === n);
  if (!paper || !def.papers) return [];
  return def.papers.slots.map((s) => paper.items[s.id]).filter((id): id is string => typeof id === "string");
}

// ---------------------------------------------------------------- grading and score

/** Points per question, out of 100 for the whole run (a practice final: each question's own points). */
export function pointsFor(itemIds: readonly string[], shape: MockShape, kind?: MockKind): Record<string, number> {
  if (kind === "paper") return Object.fromEntries(itemIds.map((id) => [id, findTestItem(id)?.points ?? 0]));
  const tfIds = itemIds.filter((id) => findTestItem(id)?.kind === "tf");
  const freeIds = itemIds.filter((id) => findTestItem(id)?.kind !== "tf");
  const tfShare = tfIds.length > 0 ? shape.tfShare : 0;
  const freeShare = freeIds.length > 0 ? 100 - tfShare : 0;
  const out: Record<string, number> = {};
  for (const id of tfIds) out[id] = (tfShare || (freeIds.length === 0 ? 100 : 0)) / tfIds.length;
  for (const id of freeIds) out[id] = (freeShare || 100) / freeIds.length;
  return out;
}

const CREDIT: Record<MockVerdict, number> = { right: 1, partly: 0.5, wrong: 0, blank: 0, unchecked: 0 };

export function creditOf(v: MockVerdict): number {
  return CREDIT[v];
}

/**
 * Grades every question it can; the rest are left for the student to check. On a practice final a
 * typed answer the site confirms starts with every rubric line ticked (full points): the student
 * unticks what their written work left out.
 */
export function gradeRun(itemIds: readonly string[], answers: MockAnswers, kind?: MockKind): MockResults {
  const out = gradeAnswers(itemIds, answers);
  if (kind !== "paper") return out;
  for (const id of itemIds) {
    const rubric = findTestItem(id)?.rubric;
    if (rubric && out[id]?.verdict === "right") out[id] = { ...out[id], rubric: rubric.map((_, i) => i) };
  }
  return out;
}

function gradeAnswers(itemIds: readonly string[], answers: MockAnswers): MockResults {
  const out: MockResults = {};
  for (const id of itemIds) {
    const item = findTestItem(id);
    const a = answers[id] ?? {};
    if (item?.kind === "tf" && item.key) {
      const v = gradeTrueFalse(a.tf, item.key);
      out[id] = { verdict: v === "unreadable" ? "blank" : v, auto: true };
      continue;
    }
    const typed = (a.value ?? "").trim();
    if (!typed) {
      out[id] = { verdict: "blank", auto: true };
      continue;
    }
    if (!item?.key) {
      out[id] = { verdict: "unchecked", auto: false };
      continue;
    }
    const g = gradeAnswer(typed, item.key);
    out[id] =
      g.verdict === "right"
        ? { verdict: "right", auto: true, note: g.note }
        : g.verdict === "wrong"
          ? { verdict: "wrong", auto: true, note: g.note }
          : { verdict: "unchecked", auto: false, note: g.note };
  }
  return out;
}

/**
 * The points a marked question earned, out of `points`: the ticked rubric lines' share of the
 * rubric when the student ticked any (on a practice final the rubric adds up to the question's
 * points, so that is their sum), else its verdict's share. Null while it waits for the student's own check.
 */
export function earnedPoints(id: string, result: MockResult | undefined, points: number): number | null {
  if (!result) return null;
  const rubric = findTestItem(id)?.rubric;
  if (rubric && result.rubric) {
    const ticked = new Set(result.rubric);
    const total = rubric.reduce((m, [p]) => m + p, 0);
    const got = rubric.reduce((m, [p], i) => m + (ticked.has(i) ? p : 0), 0);
    return total > 0 ? Math.min(points, (points * got) / total) : 0;
  }
  if (result.verdict === "unchecked") return null;
  return points * CREDIT[result.verdict];
}

export type RunScore = {
  /** Percent of the run's points earned (unchecked questions count 0 until they are marked). */
  score: number;
  /** Questions still waiting for the student's own check. */
  pending: number;
  right: number;
  total: number;
  /** Points earned and possible (a practice final: out of 100, so the same as the score). */
  earned: number;
  possible: number;
  /** A practice final's points per part, in the blueprint's order. */
  byPart?: Array<{ part: PartId; earned: number; possible: number; pending: number }>;
};

const round1 = (x: number) => Math.round(x * 10) / 10;
const PART_ORDER: readonly PartId[] = ["I", "II", "III"];

export function scoreRun(itemIds: readonly string[], results: MockResults, shape: MockShape, kind?: MockKind): RunScore {
  const pts = pointsFor(itemIds, shape, kind);
  const possible = itemIds.reduce((m, id) => m + (pts[id] ?? 0), 0);
  let earned = 0;
  let pending = 0;
  let right = 0;
  const parts = new Map<PartId, { part: PartId; earned: number; possible: number; pending: number }>();
  for (const id of itemIds) {
    const r = results[id];
    const got = earnedPoints(id, r, pts[id] ?? 0);
    const part = kind === "paper" ? findTestItem(id)?.part : undefined;
    const p = part ? (parts.get(part) ?? parts.set(part, { part, earned: 0, possible: 0, pending: 0 }).get(part)!) : null;
    if (p) p.possible += pts[id] ?? 0;
    if (got === null) {
      pending++;
      if (p) p.pending++;
      continue;
    }
    if (r?.verdict === "right") right++;
    earned += got;
    if (p) p.earned += got;
  }
  const score = possible > 0 ? round1((earned / possible) * 100) : 0;
  return {
    score,
    pending,
    right,
    total: itemIds.length,
    earned: round1(earned),
    possible: round1(possible),
    ...(kind === "paper" ? { byPart: PART_ORDER.flatMap((part) => (parts.has(part) ? [{ ...parts.get(part)!, earned: round1(parts.get(part)!.earned) }] : [])) } : {}),
  };
}

/** A self-check mark the student may set on a free-response question after submitting. */
export function canSelfMark(id: string, v: unknown): v is "right" | "partly" | "wrong" {
  return findTestItem(id)?.kind !== "tf" && (v === "right" || v === "partly" || v === "wrong");
}

/**
 * The rubric lines a student may tick on a question: indices into its rubric, each once, in order.
 * Null when the question has no rubric or the list is not one.
 */
export function rubricTicks(id: string, raw: unknown): number[] | null {
  const rubric = findTestItem(id)?.rubric;
  if (!rubric || !Array.isArray(raw)) return null;
  const out = [...new Set(raw)].filter((i): i is number => Number.isInteger(i) && i >= 0 && i < rubric.length);
  return out.length === raw.length ? out.sort((a, b) => a - b) : null;
}

/** The verdict that goes with ticked rubric lines: all of them right, none wrong, some partly. */
export function verdictForTicks(id: string, ticks: readonly number[]): "right" | "partly" | "wrong" {
  const lines = findTestItem(id)?.rubric?.length ?? 0;
  return ticks.length === 0 ? "wrong" : ticks.length >= lines ? "right" : "partly";
}
