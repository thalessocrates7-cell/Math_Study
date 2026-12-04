/**
 * The Exam 4 Test: its content (every item, walk-through and answer key), and its flows against a
 * real (in-memory) Postgres with the real migrations and seed: practice with walk-throughs, the
 * planner leaving the test's own sections alone, mock exams, and the predictor's evidence.
 */
import { and, eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import {
  ALL_PROBLEMS,
  EXAM4_TEST as E4,
  SECTIONS,
  TEST_ITEMS,
  TEST_PROBLEMS,
  TEST_SECTIONS,
  TEST_TOPICS,
  testItem,
  type AnswerKey,
  type Check,
  type ProblemSeed,
} from "../content/index";
import { createPgliteDb, type DB } from "../src/db/client";
import { mockRuns, problems, reviewItems, sections } from "../src/db/schema";
import { contextFromToken, contextToken, itemLabel, nextInTest, parseTestContext, testHref, walkHref } from "../src/lib/practice-test";
import { evaluate, parseExpr } from "../src/lib/math-expr";
import { composeMock, gradeRun, mockShape, pointsFor, scoreRun } from "../src/lib/mock";
import { resolveTestSettings, validateTestSettings } from "../src/lib/test-settings";
import {
  finishMock,
  getTestSettings,
  loadEvidence,
  loadTestOverview,
  markMockAnswer,
  openMock,
  parseProfile,
  pickNextBest,
  predictionFor,
  saveMockAnswer,
  saveTestSettings,
  startMock,
} from "../src/server/practice-test";
import { loadStudentModel } from "../src/server/model";
import { openAttempt, rateAttempt } from "../src/server/practice";
import { findOrCreateStudent } from "../src/server/students";

const byId = new Map(ALL_PROBLEMS.map((p) => [p.id, p]));
const examSectionIds = new Set([...SECTIONS, ...TEST_SECTIONS].map((s) => s.id));

// ---------------------------------------------------------------- content

/** SymPy syntax (the checks) to the calculator syntax math-expr reads. */
function fromSympy(s: string): string {
  return s
    .replace(/Rational\((-?\d+),\s*(\d+)\)/g, "($1/$2)")
    .replace(/\*\*/g, "^")
    .replace(/\bAbs\(/g, "abs(")
    .replace(/\bE\b/g, "e")
    .replace(/\blog\(/g, "ln(");
}

function checksOf(p: ProblemSeed): Check[] {
  return Array.isArray(p.check) ? p.check : [p.check];
}

function tryEval(src: string, vars: Record<string, number> = {}): number | null {
  try {
    const v = evaluate(parseExpr(fromSympy(src)), vars);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** Whether a key agrees with one of the problem's SymPy-verified checks. */
function keyAgrees(key: Exclude<AnswerKey, { type: "tf" }>, p: ProblemSeed): boolean {
  const checks = checksOf(p);
  if (key.type === "number") {
    const want = [key.value, ...(key.accept ?? [])].map((v) => evaluate(parseExpr(v)));
    const have = checks.flatMap((c) => (c.kind === "definite" || c.kind === "value" ? [tryEval(c.value)] : [])).filter((v): v is number => v !== null);
    return want.every((w) => have.some((h) => Math.abs(h - w) < 1e-9 * Math.max(1, Math.abs(w))));
  }
  const v = key.var ?? "x";
  const k = parseExpr(key.expr);
  const [lo, hi] = key.domain ?? [-2, 2];
  const candidates = checks.flatMap((c) => (c.kind === "antiderivative" ? [c.F] : c.kind === "ivp" ? [c.F] : c.kind === "derivative" ? [c.value] : []));
  return candidates.some((cand) => {
    let offset: number | null = null;
    let points = 0;
    for (let i = 0; i < 9; i++) {
      const x = lo + ((hi - lo) * (i + 0.37)) / 9;
      const a = evaluate(k, { [v]: x });
      const b = tryEval(cand, { [v]: x });
      if (!Number.isFinite(a) || b === null) continue;
      const d = a - b;
      if (key.type === "function" && Math.abs(d) > 1e-7 * Math.max(1, Math.abs(a))) return false;
      if (key.type === "antiderivative") {
        if (offset === null) offset = d;
        else if (Math.abs(d - offset) > 1e-7 * Math.max(1, Math.abs(a))) return false;
      }
      points++;
    }
    return points >= 5;
  });
}

describe("the Exam 4 Test's content", () => {
  it("lists every review-sheet problem once, 1 to 23, on the right topic", () => {
    const sheet = TEST_ITEMS.filter((i) => i.kind === "review").map((i) => i.sheet!);
    expect([...sheet].sort((a, b) => a - b)).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
    for (const t of TEST_TOPICS) {
      const mine = TEST_ITEMS.filter((i) => i.topic === t.id && i.kind === "review").map((i) => i.sheet);
      expect(mine.sort((a, b) => a! - b!), t.id).toEqual(t.sheet);
    }
  });

  it("points only at Integration Review problems, and lists each test problem exactly once", () => {
    const ids = TEST_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of TEST_ITEMS) {
      const p = byId.get(item.id);
      expect(p, item.id).toBeDefined();
      expect(examSectionIds.has(p!.section), `${item.id} in ${p!.section}`).toBe(true);
    }
    // Every problem written for the test is on it.
    expect(TEST_PROBLEMS.map((p) => p.id).sort()).toEqual(ids.filter((id) => /^T\d-/.test(id)).sort());
  });

  it("gives every item a walk-through of other Integration Review problems, no repeats", () => {
    for (const item of TEST_ITEMS) {
      expect(item.walk.length, item.id).toBeGreaterThan(0);
      expect(new Set(item.walk).size, item.id).toBe(item.walk.length);
      for (const id of item.walk) {
        expect(id, item.id).not.toBe(item.id);
        const p = byId.get(id);
        expect(p, `${item.id} walks through ${id}`).toBeDefined();
        expect(examSectionIds.has(p!.section), `${id} in ${p!.section}`).toBe(true);
        expect(testItem(id)?.kind, `${item.id}: a walk-through step is never a true/false statement`).not.toBe("tf");
      }
    }
  });

  it("marks the problems copied from the review sheet as the instructor's", () => {
    for (const p of TEST_PROBLEMS) expect(p.source === "professor", p.id).toBe(/-p\d+$/.test(p.id));
  });

  it("agrees with the SymPy-verified checks on every answer key", () => {
    for (const item of TEST_ITEMS) {
      if (!item.key || item.key.type === "tf") continue;
      expect(keyAgrees(item.key, byId.get(item.id)!), `${item.id} key ${JSON.stringify(item.key)}`).toBe(true);
    }
    // The comparison itself catches a wrong key (so the loop above means something).
    expect(keyAgrees({ type: "number", value: "27/5" }, byId.get("T7-p22")!)).toBe(false);
    expect(keyAgrees({ type: "antiderivative", expr: "-cos(2t^2)/8", var: "t", domain: [-2, 2] }, byId.get("5.5-279")!)).toBe(true);
    expect(keyAgrees({ type: "antiderivative", expr: "-cos(2t^2)/16", var: "t", domain: [-2, 2] }, byId.get("5.5-279")!)).toBe(false);
    expect(keyAgrees({ type: "function", expr: "sin(x)+tan(x)", var: "x", domain: [-1.2, 1.2] }, byId.get("4.10-501")!)).toBe(false);
  });

  it("keys every true/false statement, and its answer starts with the same word", () => {
    for (const item of TEST_ITEMS.filter((i) => i.topic === "T8")) {
      expect(item.kind, item.id).toBe("tf");
      expect(item.key?.type, item.id).toBe("tf");
      const truth = item.key!.type === "tf" && item.key!.truth;
      expect(byId.get(item.id)!.answer.startsWith(truth ? "True." : "False."), item.id).toBe(true);
    }
    expect(TEST_ITEMS.filter((i) => i.kind === "tf").length).toBeGreaterThanOrEqual(30);
  });

  it("uses only its sections' skill tags, and every tag is used", () => {
    for (const s of TEST_SECTIONS) {
      expect(s.kind).toBe("test");
      const known = new Set(s.concepts.map((c) => c.id));
      const used = new Set(TEST_PROBLEMS.filter((p) => p.section === s.id).flatMap((p) => p.concepts));
      for (const c of used) expect(known.has(c), `${s.id} uses unknown ${c}`).toBe(true);
      for (const c of known) expect(used.has(c), `${s.id} tag ${c} is unused`).toBe(true);
    }
  });
});

describe("test navigation", () => {
  it("reads where a practice page was opened from, and refuses what doesn't fit", () => {
    expect(parseTestContext(E4, "4.10-501", { x: "1" })).toEqual({ prep: "exam4", kind: "test", itemId: "4.10-501" });
    expect(parseTestContext(E4, "T5-p14", {})).toEqual({ prep: "exam4", kind: "test", itemId: "T5-p14" });
    expect(parseTestContext(E4, "4.10-501", {})).toBeNull(); // the Study Plan's own visit
    expect(parseTestContext(E4, "4.10-470", { x: "1" })).toBeNull(); // not on the test
    expect(parseTestContext(E4, "T5-p14", { item: "abc" })).toBeNull(); // a Review Queue visit
    const first = testItem("T5-p14")!.walk[0];
    expect(parseTestContext(E4, first, { w: "T5-p14", k: "0" })).toEqual({ prep: "exam4", kind: "walk", itemId: "T5-p14", step: 0 });
    expect(parseTestContext(E4, first, { w: "T5-p14", k: "1" })).toBeNull(); // wrong step
    expect(parseTestContext(E4, "5.1-2", { w: "T5-p14", k: "0" })).toBeNull(); // not on its walk-through
    expect(contextFromToken(first, contextToken({ prep: "exam4", kind: "walk", itemId: "T5-p14", step: 0 }))).toEqual({ prep: "exam4", kind: "walk", itemId: "T5-p14", step: 0 });
    expect(contextFromToken("T5-p14", "w:../x:0")).toBeNull();
  });

  it("goes to the walk-through after Lost, through its steps, then back", () => {
    const item = testItem("T6-p17")!;
    expect(nextInTest(E4, { prep: "exam4", kind: "test", itemId: item.id }, "lost").href).toBe(walkHref(E4, item.id, 0));
    expect(nextInTest(E4, { prep: "exam4", kind: "walk", itemId: item.id, step: 0 }, "got_it").href).toBe(walkHref(E4, item.id, 1));
    const last = item.walk.length - 1;
    expect(nextInTest(E4, { prep: "exam4", kind: "walk", itemId: item.id, step: last }, "lost")).toEqual({ href: testHref(E4, item.id), label: `Back to ${itemLabel(item)}` });
    // Got it moves on through the topic; the topic's last item goes back to the test page.
    expect(nextInTest(E4, { prep: "exam4", kind: "test", itemId: "T6-p17" }, "got_it").href).toBe(testHref(E4, "T6-p18"));
    expect(nextInTest(E4, { prep: "exam4", kind: "test", itemId: "T6-v7" }, "got_it").href).toBe("/exam-4-test#topic-T6");
  });
});

describe("mock exams (pure)", () => {
  const settings = resolveTestSettings({}, E4.defaults);

  it("draws the full format: every topic, true/false first, no repeats, new problems first", () => {
    const shape = mockShape(E4, "full", settings);
    const ids = composeMock({ def: E4, kind: "full", shape, seen: new Set(), seed: "a" });
    expect(ids).toHaveLength(settings.problems + settings.tf);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, settings.tf).every((id) => testItem(id)?.kind === "tf")).toBe(true);
    const topics = new Set(ids.slice(settings.tf).map((id) => testItem(id)!.topic));
    expect([...topics].sort()).toEqual(["T1", "T2", "T3", "T4", "T5", "T6", "T7"]);
    // A second mock avoids the first one's problems while it can.
    const again = composeMock({ def: E4, kind: "full", shape, seen: new Set(ids), seed: "b" });
    expect(again.filter((id) => ids.includes(id)).length).toBeLessThan(4);
  });

  it("makes a quick mock of 3 problems and 3 true/false", () => {
    const shape = mockShape(E4, "quick", settings);
    expect(shape).toMatchObject({ minutes: 30, problems: 3, tf: 3 });
    const ids = composeMock({ def: E4, kind: "quick", shape, seen: new Set(), seed: "q" });
    expect(ids).toHaveLength(6);
    expect(new Set(ids.slice(3).map((id) => testItem(id)!.topic)).size).toBe(3);
  });

  it("splits 100 points: true/false share, then the problems equally", () => {
    const shape = mockShape(E4, "full", settings);
    const ids = composeMock({ def: E4, kind: "full", shape, seen: new Set(), seed: "p" });
    const pts = pointsFor(ids, shape);
    expect(Object.values(pts).reduce((m, p) => m + p, 0)).toBeCloseTo(100, 9);
    expect(pts[ids[0]]).toBeCloseTo(15 / 8, 9);
    expect(pts[ids[ids.length - 1]]).toBeCloseTo(8.5, 9);
  });

  it("grades what it can and leaves the rest for the student", () => {
    const ids = ["T8-tf1", "T8-tf3", "T7-p22", "T2-p4", "T5-p14", "T3-p5"];
    const results = gradeRun(ids, {
      "T8-tf1": { tf: false },
      "T8-tf3": { tf: false },
      "T7-p22": { value: "27/4" },
      "T2-p4": { value: "integral from 3 to 6 of x" },
      "T5-p14": { value: "sin(theta) - sin(theta)^3/3 + C" },
    });
    expect(results["T8-tf1"].verdict).toBe("right");
    expect(results["T8-tf3"].verdict).toBe("wrong");
    expect(results["T7-p22"].verdict).toBe("right");
    expect(results["T2-p4"].verdict).toBe("unchecked");
    expect(results["T5-p14"].verdict).toBe("right");
    expect(results["T3-p5"].verdict).toBe("blank");
    const s = scoreRun(ids, results, { minutes: 30, problems: 4, tf: 2, tfShare: 15 });
    expect(s.pending).toBe(1);
    expect(s.right).toBe(3);
    expect(s.score).toBeCloseTo(7.5 + 2 * 21.25, 5);
  });

  it("checks the admin's format", () => {
    expect(validateTestSettings({ minutes: 120, problems: 10, tf: 8, tfShare: 15 })).toBeNull();
    expect(validateTestSettings({ minutes: 5, problems: 10, tf: 8, tfShare: 15 })).toMatch(/length/);
    expect(validateTestSettings({ minutes: 120, problems: 10, tf: 0, tfShare: 15 })).toMatch(/share must be 0/);
    expect(resolveTestSettings({ minutes: 9999, tf: 0 }, E4.defaults)).toMatchObject({ minutes: 120, tf: 0, tfShare: 0, enabled: true });
  });
});

// ---------------------------------------------------------------- against the database

let db: DB;
const NOW = new Date("2026-11-28T18:00:00Z"); // 1 pm in New York

async function rate(studentId: string, problemId: string, rating: "got_it" | "shaky" | "lost", context: ReturnType<typeof parseTestContext>) {
  const att = await openAttempt(db, studentId, problemId, { origin: "plan" });
  return rateAttempt(db, studentId, att.id, rating, NOW, { context });
}

beforeAll(async () => {
  db = await createPgliteDb(null);
});

describe("the Exam 4 Test in the database", () => {
  it("seeds its sections inside Integration Review as kind test, with the instructor's problems marked", async () => {
    const rows = await db.select().from(sections).where(and(eq(sections.kind, "test"), eq(sections.preparation, "exam4")));
    expect(rows.map((r) => r.id).sort()).toEqual(["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"]);
    expect(rows.every((r) => r.preparation === "exam4")).toBe(true);
    const [p] = await db.select().from(problems).where(eq(problems.id, "T5-p14"));
    expect(p.source).toBe("professor");
    const [v] = await db.select().from(problems).where(eq(problems.id, "T5-v1"));
    expect(v.source).toBe("original");
    expect((await getTestSettings(db, "exam4")).enabled).toBe(true);
  });

  it("keeps the test's own sections out of the adaptive planner", async () => {
    const { student } = await findOrCreateStudent(db, "Planner", "Apart");
    const loaded = await loadStudentModel(db, student, NOW, "exam4");
    expect(loaded.sections.some((s) => s.kind === "test")).toBe(false);
    expect(loaded.problems.some((p) => /^T\d-/.test(p.id))).toBe(false);
    expect(loaded.problems.some((p) => p.id === "4.10-501")).toBe(true);
  });

  it("opens the walk-through after a Lost on a test item, instead of a random easier problem", async () => {
    const { student } = await findOrCreateStudent(db, "Walk", "Through");
    const ctx = parseTestContext(E4, "T6-p17", {});
    const out = await rate(student.id, "T6-p17", "lost", ctx);
    expect(out.nextHref).toBe(walkHref(E4, "T6-p17", 0));
    const pending = await db.select().from(reviewItems).where(and(eq(reviewItems.studentId, student.id), eq(reviewItems.status, "pending")));
    // The problem itself comes back tomorrow; no "easier" follow-up is added (the walk-through is that).
    expect(pending.map((r) => [r.problemId, r.reason])).toEqual([["T6-p17", "lost"]]);

    // Step 1, step 2, ... then back to the problem.
    const item = testItem("T6-p17")!;
    let href = out.nextHref;
    for (let k = 0; k < item.walk.length; k++) {
      const step = parseTestContext(E4, item.walk[k], { w: item.id, k: String(k) });
      expect(step).not.toBeNull();
      const r = await rate(student.id, item.walk[k], "got_it", step);
      href = r.nextHref;
    }
    expect(href).toBe(testHref(E4, item.id));
  });

  it("moves through the test after Got it, and leaves an existing problem's other uses alone", async () => {
    const { student } = await findOrCreateStudent(db, "Next", "Item");
    const out = await rate(student.id, "4.10-501", "got_it", parseTestContext(E4, "4.10-501", { x: "1" }));
    expect(out.nextHref).toBe(testHref(E4, "T1-v1"));
    // Opened from the Study Plan (no test context), the same problem keeps the Study Plan's flow.
    const plain = await rate(student.id, "4.10-499", "got_it", null);
    expect(plain.nextHref).toMatch(/^\/practice\/4\.10-|^\/plan/);
  });

  it("reports progress per topic and picks the next best problem", async () => {
    const { student } = await findOrCreateStudent(db, "Over", "View");
    await rate(student.id, "T5-p14", "lost", parseTestContext(E4, "T5-p14", {}));
    const o = await loadTestOverview(db, E4, student.id);
    expect(o.rows).toHaveLength(TEST_ITEMS.length);
    expect(o.byTopic.T5).toMatchObject({ done: 1, weak: 1 });
    const next = pickNextBest(o.rows, ["T5", "T1"]);
    // An untried problem in the most valuable topic comes before redoing the Lost one.
    expect(next?.item.topic).toBe("T5");
    expect(next?.status).toBe("new");
    expect(next?.item.kind).toBe("review");
  });

  it("runs a mock: one at a time, saves until the deadline, grades, takes self-marks, feeds the predictor", async () => {
    const { student } = await findOrCreateStudent(db, "Mock", "Exam");
    const run = await startMock(db, E4, student.id, "quick", NOW);
    expect(run.itemIds).toHaveLength(6);
    expect((await startMock(db, E4, student.id, "full", NOW)).id).toBe(run.id); // still running: same run
    expect((await openMock(db, "exam4", student.id, NOW))?.id).toBe(run.id);

    const tf = run.itemIds[0];
    const truth = (testItem(tf)!.key as { truth: boolean }).truth;
    expect(await saveMockAnswer(db, student.id, run.id, tf, { tf: truth, seconds: 30 }, NOW)).toBe("saved");
    const free = run.itemIds[3];
    expect(await saveMockAnswer(db, student.id, run.id, free, { value: "0", seconds: 400 }, NOW)).toBe("saved");
    expect(await saveMockAnswer(db, student.id, run.id, "T1-v1", { value: "1" }, NOW)).toBe("not_found");
    const late = new Date(run.deadline.getTime() + 60_000);
    expect(await saveMockAnswer(db, student.id, run.id, free, { value: "2" }, late)).toBe("closed");

    const done = await finishMock(db, student.id, run.id, late);
    expect(done?.submittedAt?.getTime()).toBe(run.deadline.getTime());
    expect(done?.results?.[tf].verdict).toBe("right");
    expect(done?.results?.[run.itemIds[1]].verdict).toBe("blank");
    expect(await openMock(db, "exam4", student.id, late)).toBeNull();

    const marked = await markMockAnswer(db, student.id, run.id, free, "partly");
    expect(marked?.results?.[free]).toEqual({ verdict: "partly", auto: false });
    expect(marked!.score!).toBeGreaterThan(done!.score!);
    // True/false can't be self-marked.
    const tfMark = await markMockAnswer(db, student.id, run.id, tf, "wrong");
    expect(tfMark?.results?.[tf].verdict).toBe("right");

    const evidence = await loadEvidence(db, E4, student.id, late);
    expect(evidence.filter((e) => e.source === "mock").length).toBeGreaterThanOrEqual(6);
    const p = await predictionFor(db, E4, { id: student.id, testProfile: {} }, late);
    expect(p.evidenceCount).toBe(evidence.length);
    const [row] = await db.select().from(mockRuns).where(eq(mockRuns.id, run.id));
    expect(row.kind).toBe("quick");
  });

  it("turns the predictor's form into a profile, and the switch off and on", async () => {
    expect(parseProfile({ past: ["82", "", "91%"], sleep: "7.5", stress: "2" })).toMatchObject({ pastScores: [82, null, 91], sleepHours: 7.5, stress: 2 });
    expect(parseProfile({ past: ["200"], sleep: "", stress: "" })).toEqual({ error: expect.stringMatching(/0 to 110/) });
    expect(parseProfile({ past: [], sleep: "", stress: "9" })).toEqual({ error: expect.stringMatching(/1 to 5/) });
    await saveTestSettings(db, "exam4", { ...resolveTestSettings({}, E4.defaults), enabled: false });
    expect((await getTestSettings(db, "exam4")).enabled).toBe(false);
    await saveTestSettings(db, "exam4", { ...resolveTestSettings({}, E4.defaults), enabled: true, minutes: 100 });
    expect(await getTestSettings(db, "exam4")).toMatchObject({ enabled: true, minutes: 100 });
  });
});
