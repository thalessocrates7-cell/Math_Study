/**
 * The Final Exam Test: its content (both review sheets, every item, walk-through and answer key), and
 * its flows against a real (in-memory) Postgres with the real migrations and seed: practice with
 * walk-throughs inside the Final Exam's pages, the Final's planner left alone, its own mock exams
 * beside Exam 4's, and the predictor counting the Exam 4 Test's work.
 */
import { and, eq, inArray } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import {
  ALL_PROBLEMS,
  EXAM4_TEST as E4,
  FINAL_FREE_TOPICS,
  FINAL_TEST as FT,
  FINAL_TEST_ITEMS,
  FINAL_TEST_PROBLEMS,
  FINAL_TEST_SECTIONS,
  FINAL_TEST_TOPICS,
  FINAL_WEIGHTS,
  TEST_ITEMS,
} from "../content/index";
import { createPgliteDb, type DB } from "../src/db/client";
import { mockRuns, problems, reviewItems, sections } from "../src/db/schema";
import { composeMock, mockShape } from "../src/lib/mock";
import { itemLabel, nextInTest, parseTestContext, testHref, walkHref } from "../src/lib/practice-test";
import { resolveTestSettings } from "../src/lib/test-settings";
import { loadStudentModel } from "../src/server/model";
import { openAttempt, rateAttempt } from "../src/server/practice";
import { predict } from "../src/lib/predictor";
import { getTestSettings, loadEvidence, loadTestOverview, openMock, pickNextBest, profileFor, saveTestSettings, startMock } from "../src/server/practice-test";
import { findOrCreateStudent } from "../src/server/students";
import { keyAgrees } from "./key-agrees";

const byId = new Map(ALL_PROBLEMS.map((p) => [p.id, p]));
const item = (id: string) => FINAL_TEST_ITEMS.find((i) => i.id === id);
/** The Final Exam's sections: its four chapters and the test's ten topics. */
const finalSections = new Set(["2", "3", "4", "5", ...FINAL_TEST_SECTIONS.map((s) => s.id)]);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const E1 = "Exam 1 review";
const E4_SHEET = "Exam 4 review";

// ---------------------------------------------------------------- content

describe("the Final Exam Test's content", () => {
  it("has both of the instructor's review sheets, every problem once, on the right topic", () => {
    const sheet = (name: string) => FINAL_TEST_ITEMS.filter((i) => i.kind === "review" && i.sheetName === name).map((i) => i.sheet!);
    expect(sheet(E1).sort((a, b) => a - b)).toEqual(range(1, 13));
    expect(sheet(E4_SHEET).sort((a, b) => a - b)).toEqual(range(1, 23));
    expect(FINAL_TEST_ITEMS.filter((i) => i.kind === "review")).toHaveLength(36);

    const topicOf = (name: string, n: number) => FINAL_TEST_ITEMS.find((i) => i.sheetName === name && i.sheet === n)?.topic;
    for (const n of range(1, 13)) expect(topicOf(E1, n), `Exam 1 review ${n}`).toBe(n === 1 ? "F2" : n <= 11 ? "F1" : "F3");
    for (const n of range(1, 23)) expect(topicOf(E4_SHEET, n), `Exam 4 review ${n}`).toBe(n <= 11 ? "F8" : "F9");

    // What each topic's note says about the sheets is what the topic holds.
    for (const t of FINAL_TEST_TOPICS) {
      const listed = (/problems? ([\d, ]+)\.$/.exec(t.note)?.[1] ?? "").split(", ").filter(Boolean).map(Number);
      const held = FINAL_TEST_ITEMS.filter((i) => i.topic === t.id && i.kind === "review").map((i) => i.sheet!);
      expect(listed, t.id).toEqual(held.sort((a, b) => a - b));
    }
  });

  it("lists each of its own problems exactly once, in its own sections", () => {
    const ids = FINAL_TEST_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(FINAL_TEST_PROBLEMS.map((p) => p.id).sort()).toEqual([...ids].sort());
    for (const i of FINAL_TEST_ITEMS) {
      expect(FT.ownProblem(i.id), i.id).toBe(true);
      expect(byId.get(i.id)?.section, i.id).toBe(i.topic);
    }
    const count = (kind: string) => FINAL_TEST_ITEMS.filter((i) => i.kind === kind).length;
    // 78 exam-style problems (10 of them graph or table questions), 41 true/false, 16 conceptual.
    expect([count("review"), count("exam"), count("tf"), count("concept")]).toEqual([36, 78, 41, 16]);
    // A graph question shows a graph, or (a sketch) has a model graph to compare with.
    for (const i of FINAL_TEST_ITEMS.filter((x) => /-g\d+$/.test(x.id))) expect(i.kind === "exam" && Boolean(byId.get(i.id)!.figure ?? i.modelGraph), i.id).toBe(true);
    expect(FINAL_TEST_ITEMS.filter((i) => /-c\d+$/.test(i.id)).every((i) => i.kind === "concept" && !i.key)).toBe(true);
  });

  it("copies the Exam 4 review sheet from the Exam 4 Test: same text, solution, check and key", () => {
    for (const i of FINAL_TEST_ITEMS.filter((x) => x.sheetName === E4_SHEET)) {
      const from = TEST_ITEMS.find((x) => x.kind === "review" && x.sheet === i.sheet)!;
      const copy = byId.get(i.id)!;
      const original = byId.get(from.id)!;
      expect(copy.statement, i.id).toBe(original.statement);
      expect(copy.hints, i.id).toEqual(original.hints);
      expect(copy.answer, i.id).toBe(original.answer);
      expect(copy.steps, i.id).toEqual(original.steps);
      expect(copy.check, i.id).toEqual(original.check);
      expect(copy.image, i.id).toEqual(original.image);
      expect(copy.openstax, i.id).toBeNull();
      expect(i.key, i.id).toEqual(from.key);
      expect(i.id).toBe(`${i.topic}-e4r${i.sheet}`);
    }
  });

  it("marks the instructor's problems as theirs and credits every source", () => {
    for (const p of FINAL_TEST_PROBLEMS) expect(p.source === "professor", p.id).toBe(item(p.id)!.kind === "review");
    for (const i of FINAL_TEST_ITEMS.filter((x) => x.kind === "review")) {
      expect(i.credit, i.id).toMatch(new RegExp(`Review Problems for Exam #${i.sheetName === E1 ? 1 : 4}\\b`));
      expect(i.credit, i.id).toMatch(new RegExp(`Problem ${i.sheet}\\b`));
    }
    // Copies of OpenStax exercises keep the license notice the original's page shows.
    expect(item("F8-e4r1")!.credit).toContain("OpenStax Calculus Volume 1, Section 4.10, Exercise 501 (CC BY-NC-SA 4.0)");
    // Exactly the questions built on Exam 3 say so, and which of its questions.
    const exam3 = FINAL_TEST_ITEMS.filter((i) => /Exam 3/.test(i.credit ?? ""));
    expect(exam3.map((i) => i.id).sort()).toEqual(["F2-v4", "F5-v8", "F6-c1", "F6-c2", "F6-g1", "F6-g2", "F6-v1", "F6-v10", "F6-v9", "F7-v1"]);
    for (const i of exam3) expect(i.credit, i.id).toMatch(/^Modeled on Part (I|II|III), (Problem \d|Conceptual Question \d)/);
  });

  it("gives every item a walk-through of 1 to 3 Final Exam problems, no repeats, never true/false", () => {
    for (const i of FINAL_TEST_ITEMS) {
      expect(i.walk.length, i.id).toBeGreaterThan(0);
      expect(i.walk.length, i.id).toBeLessThanOrEqual(3);
      expect(new Set(i.walk).size, i.id).toBe(i.walk.length);
      for (const id of i.walk) {
        expect(id, i.id).not.toBe(i.id);
        const p = byId.get(id);
        expect(p, `${i.id} walks through ${id}`).toBeDefined();
        // A step outside the Final Exam would send the student to another environment's pages.
        expect(finalSections.has(p!.section), `${i.id}: ${id} is in ${p!.section}`).toBe(true);
        expect(item(id)?.kind, `${i.id}: a walk-through step is never a true/false statement`).not.toBe("tf");
      }
    }
  });

  it("agrees with the SymPy-verified checks on every answer key", () => {
    let keyed = 0;
    for (const i of FINAL_TEST_ITEMS) {
      if (!i.key || i.key.type === "tf") continue;
      keyed++;
      expect(keyAgrees(i.key, byId.get(i.id)!), `${i.id} key ${JSON.stringify(i.key)}`).toBe(true);
    }
    expect(keyed).toBeGreaterThanOrEqual(60);
    // The comparison catches a wrong key (so the loop above means something).
    expect(keyAgrees({ type: "number", value: "16" }, byId.get("F2-v4")!)).toBe(false);
    expect(keyAgrees({ type: "function", expr: "1/sqrt(x+2)", var: "x", domain: [-1.5, 3] }, byId.get("F3-e1r12")!)).toBe(false);
    expect(keyAgrees({ type: "function", expr: "x^4-cos(2x)+3x", var: "x", domain: [-1.5, 1.5] }, byId.get("F8-v1")!)).toBe(false);
  });

  it("keys every true/false statement: ten per chapter (Chapter 4 has an eleventh), about half true, each answer starting with its word", () => {
    const tfs = FINAL_TEST_ITEMS.filter((i) => i.topic === "F10");
    expect(tfs).toHaveLength(41);
    for (const i of tfs) {
      expect(i.kind, i.id).toBe("tf");
      expect(i.key?.type, i.id).toBe("tf");
      const truth = i.key!.type === "tf" && i.key!.truth;
      expect(byId.get(i.id)!.answer.startsWith(truth ? "True." : "False."), i.id).toBe(true);
    }
    expect(tfs.filter((i) => i.key?.type === "tf" && i.key.truth)).toHaveLength(21);
    for (const [k, tag] of ["tf-limits", "tf-derivatives", "tf-applications", "tf-integrals"].entries()) {
      const ids = FINAL_TEST_PROBLEMS.filter((p) => p.concepts.includes(tag)).map((p) => p.id);
      // Statement 41 (concavity) was added to Chapter 4 with the practice finals.
      const extra = tag === "tf-applications" ? ["F10-tf41"] : [];
      expect(ids, tag).toEqual([...range(10 * k + 1, 10 * k + 10).map((n) => `F10-tf${n}`), ...extra]);
    }
    // None repeats a statement from the Exam 4 Test.
    const exam4 = new Set(TEST_ITEMS.filter((i) => i.kind === "tf").map((i) => byId.get(i.id)!.statement));
    for (const i of tfs) expect(exam4.has(byId.get(i.id)!.statement), i.id).toBe(false);
  });

  it("uses only its sections' skill tags, and every tag is used", () => {
    for (const s of FINAL_TEST_SECTIONS) {
      expect(s.kind).toBe("test");
      const known = new Set(s.concepts.map((c) => c.id));
      const used = new Set(FINAL_TEST_PROBLEMS.filter((p) => p.section === s.id).flatMap((p) => p.concepts));
      for (const c of used) expect(known.has(c), `${s.id} uses unknown ${c}`).toBe(true);
      for (const c of known) expect(used.has(c), `${s.id} tag ${c} is unused`).toBe(true);
    }
  });

  it("weights the topics to 1, about a quarter for each exam's material", () => {
    const share = (ts: string[]) => ts.reduce((m, t) => m + FINAL_WEIGHTS[t], 0);
    expect(share(FINAL_FREE_TOPICS)).toBeCloseTo(1, 9);
    for (const exam of [["F1", "F2"], ["F3", "F4"], ["F5", "F6", "F7"], ["F8", "F9"]]) {
      expect(share(exam), exam.join("+")).toBeGreaterThanOrEqual(0.2);
      expect(share(exam), exam.join("+")).toBeLessThanOrEqual(0.3);
    }
  });
});

describe("Final Exam Test navigation", () => {
  it("reads where a practice page was opened from, and refuses what isn't on the test", () => {
    expect(parseTestContext(FT, "F6-v1", {})).toEqual({ prep: "final", kind: "test", itemId: "F6-v1" });
    expect(parseTestContext(FT, "F8-e4r1", { x: "1" })).toEqual({ prep: "final", kind: "test", itemId: "F8-e4r1" });
    expect(parseTestContext(FT, "2-213", { x: "1" })).toBeNull(); // a chapter question, not a test item
    expect(parseTestContext(FT, "T5-p14", {})).toBeNull(); // the Exam 4 Test's
    const first = item("F6-v1")!.walk[0];
    expect(parseTestContext(FT, first, { w: "F6-v1", k: "0" })).toEqual({ prep: "final", kind: "walk", itemId: "F6-v1", step: 0 });
    expect(parseTestContext(E4, first, { w: "F6-v1", k: "0" })).toBeNull();
  });

  it("stays in the Final Exam's pages: Lost opens the walk-through, Got it moves through the topic", () => {
    const i = item("F6-v1")!;
    expect(testHref(FT, "F6-v2")).toBe("/final-exam/practice/F6-v2?x=1");
    expect(walkHref(FT, i.id, 0)).toBe(`/final-exam/practice/${i.walk[0]}?w=F6-v1&k=0`);
    expect(nextInTest(FT, { prep: "final", kind: "test", itemId: i.id }, "lost").href).toBe(walkHref(FT, i.id, 0));
    const last = i.walk.length - 1;
    expect(nextInTest(FT, { prep: "final", kind: "walk", itemId: i.id, step: last }, "got_it")).toEqual({ href: testHref(FT, i.id), label: `Back to ${itemLabel(i)}` });
    expect(nextInTest(FT, { prep: "final", kind: "test", itemId: "F6-v1" }, "got_it").href).toBe(testHref(FT, "F6-v2"));
    const lastF6 = FINAL_TEST_ITEMS.filter((x) => x.topic === "F6").at(-1)!.id;
    expect(nextInTest(FT, { prep: "final", kind: "test", itemId: lastF6 }, "got_it").href).toBe("/final-exam/test#topic-F6");
  });

  it("names items by sheet or number", () => {
    expect(itemLabel(item("F1-e1r9")!)).toBe("Exam 1 review 9");
    expect(itemLabel(item("F9-e4r17")!)).toBe("Exam 4 review 17");
    expect(itemLabel(item("F4-v10")!)).toBe("Exam-style 10");
    expect(itemLabel(item("F10-tf40")!)).toBe("True or false 40");
    expect(itemLabel(item("F6-g2")!)).toBe("Graph 2");
    expect(itemLabel(item("F8-c3")!)).toBe("Conceptual 3");
  });
});

describe("the Final's predictor", () => {
  it("starts from the Exam 4 Test's earlier scores until the student saves the Final's own", () => {
    const exam4 = { pastScores: [81, null, 74] };
    expect(profileFor(FT, { id: "s", testProfile: exam4, finalTestProfile: null })).toEqual({ pastScores: [81, null, 74, null] });
    expect(profileFor(FT, { id: "s", testProfile: null, finalTestProfile: {} })).toEqual({});
    const own = { pastScores: [81, 70, 74, 88], sleepHours: 7, updatedAt: "2026-12-05T18:00:00Z" };
    expect(profileFor(FT, { id: "s", testProfile: exam4, finalTestProfile: own })).toEqual(own);
    // The Exam 4 Test never reads the Final's.
    expect(profileFor(E4, { id: "s", testProfile: exam4, finalTestProfile: own })).toEqual(exam4);
  });

  it("sends a new student to the most valuable topic first, with the instructor's problem first where it has one", () => {
    const rows = (def: typeof FT) => def.items.map((i) => ({ item: i, problem: byId.get(i.id)!, status: "new" as const, lastAt: null }));
    const firstPick = (def: typeof FT) => {
      const p = predict({ def, evidence: [], profile: {}, exam: { minutes: 120, problems: 10, tf: 8, tfShare: 0.15 }, seed: "new" });
      const order = [...new Set([...p.gains.map((g) => g.topic), ...p.byTopic.map((t) => t.topic)])];
      return pickNextBest(rows(def) as never, order)!.item;
    };
    // Differentiation rules gets two of a full final's ten problems, and has no review-sheet problems.
    expect(firstPick(FT)).toMatchObject({ id: "F4-v1", kind: "exam" });
    expect(firstPick(E4).kind).toBe("review");
  });
});

describe("Final mock exams (pure)", () => {
  const settings = resolveTestSettings({}, FT.defaults);
  const full = mockShape(FT, "full", settings);

  it("draws a full practice final: 8 true/false first, then 10 problems over all nine topics", () => {
    const ids = composeMock({ def: FT, kind: "full", shape: full, seen: new Set(), seed: "final-a" });
    expect(ids).toHaveLength(18);
    expect(new Set(ids).size).toBe(18);
    expect(ids.every((id) => item(id) !== undefined)).toBe(true);
    expect(ids.slice(0, 8).every((id) => item(id)!.kind === "tf")).toBe(true);
    const topics = ids.slice(8).map((id) => item(id)!.topic);
    expect([...new Set(topics)].sort()).toEqual([...FINAL_FREE_TOPICS].sort());
    // Ten problems over nine topics: the heaviest (differentiation rules) gets the second.
    expect(topics.filter((t) => t === "F4")).toHaveLength(2);
  });

  it("gives five full practice finals before any problem repeats", () => {
    const seen = new Set<string>();
    for (let k = 0; k < 5; k++) {
      const ids = composeMock({ def: FT, kind: "full", shape: full, seen, seed: `final-run-${k}` });
      expect(ids, `mock ${k + 1}`).toHaveLength(18);
      for (const id of ids) {
        expect(seen.has(id), `mock ${k + 1} repeats ${id}`).toBe(false);
        seen.add(id);
      }
    }
  });

  it("makes a quick mock of 3 problems from 3 topics and 3 true/false", () => {
    const shape = mockShape(FT, "quick", settings);
    expect(shape).toMatchObject({ minutes: 30, problems: 3, tf: 3 });
    const ids = composeMock({ def: FT, kind: "quick", shape, seen: new Set(), seed: "final-q" });
    expect(ids).toHaveLength(6);
    expect(new Set(ids.slice(3).map((id) => item(id)!.topic)).size).toBe(3);
  });
});

// ---------------------------------------------------------------- against the database

let db: DB;
const NOW = new Date("2026-12-05T18:00:00Z"); // 1 pm in New York

async function rate(studentId: string, problemId: string, rating: "got_it" | "shaky" | "lost", context: ReturnType<typeof parseTestContext>) {
  const att = await openAttempt(db, studentId, problemId, { origin: "plan" });
  return rateAttempt(db, studentId, att.id, rating, NOW, { context });
}

beforeAll(async () => {
  db = await createPgliteDb(null);
});

describe("the Final Exam Test in the database", () => {
  it("seeds its ten sections inside the Final Exam as kind test, with every problem and its source", async () => {
    const rows = await db.select().from(sections).where(and(eq(sections.kind, "test"), eq(sections.preparation, "final")));
    expect(rows.map((r) => r.id).sort()).toEqual(FINAL_TEST_SECTIONS.map((s) => s.id).sort());
    const seeded = await db
      .select({ id: problems.id, source: problems.source, openstax: problems.openstaxNumber })
      .from(problems)
      .where(inArray(problems.sectionId, FINAL_TEST_SECTIONS.map((s) => s.id)));
    expect(seeded.map((p) => p.id).sort()).toEqual(FINAL_TEST_PROBLEMS.map((p) => p.id).sort());
    const row = (id: string) => seeded.find((p) => p.id === id)!;
    expect(row("F1-e1r9").source).toBe("professor");
    expect(row("F8-e4r1")).toMatchObject({ source: "professor", openstax: null });
    expect(row("F6-v1").source).toBe("original");
    expect(row("F10-tf1").source).toBe("original");
    expect((await getTestSettings(db, "final")).enabled).toBe(true);
  });

  it("keeps the test's sections out of the Final Exam's planner: still its 102 questions", async () => {
    const { student } = await findOrCreateStudent(db, "Final", "Planner");
    const loaded = await loadStudentModel(db, student, NOW, "final");
    expect(loaded.sections.some((s) => s.kind === "test")).toBe(false);
    expect(loaded.problems).toHaveLength(102);
    expect(loaded.problems.some((p) => /^F\d+-/.test(p.id))).toBe(false);
  });

  it("opens the walk-through after a Lost, step by step, then back to the problem", async () => {
    const { student } = await findOrCreateStudent(db, "Final", "Walk");
    const out = await rate(student.id, "F6-v1", "lost", parseTestContext(FT, "F6-v1", {}));
    expect(out.nextHref).toBe(walkHref(FT, "F6-v1", 0));
    const pending = await db.select().from(reviewItems).where(and(eq(reviewItems.studentId, student.id), eq(reviewItems.status, "pending")));
    expect(pending.map((r) => [r.problemId, r.reason])).toEqual([["F6-v1", "lost"]]);

    const i = item("F6-v1")!;
    let href = out.nextHref;
    for (let k = 0; k < i.walk.length; k++) {
      const step = parseTestContext(FT, i.walk[k], { w: i.id, k: String(k) });
      expect(step, `step ${k}`).not.toBeNull();
      href = (await rate(student.id, i.walk[k], "got_it", step)).nextHref;
    }
    expect(href).toBe(testHref(FT, i.id));
  });

  it("moves through the test after Got it, and reports progress per topic", async () => {
    const { student } = await findOrCreateStudent(db, "Final", "Progress");
    const out = await rate(student.id, "F1-e1r2", "got_it", parseTestContext(FT, "F1-e1r2", { x: "1" }));
    expect(out.nextHref).toBe(testHref(FT, "F1-e1r3"));
    await rate(student.id, "F9-e4r17", "lost", parseTestContext(FT, "F9-e4r17", {}));
    const o = await loadTestOverview(db, FT, student.id);
    expect(o.rows).toHaveLength(FINAL_TEST_ITEMS.length);
    expect(o.byTopic.F9).toMatchObject({ done: 1, weak: 1 });
    expect(o.byTopic.F1).toMatchObject({ done: 1, weak: 0 });
    const next = pickNextBest(o.rows, ["F9", "F1"]);
    expect(next?.item.topic).toBe("F9");
    expect(next?.status).toBe("new");
  });

  it("runs a Final mock beside an Exam 4 mock: separate runs and separate settings", async () => {
    const { student } = await findOrCreateStudent(db, "Two", "Mocks");
    const exam4Run = await startMock(db, E4, student.id, "quick", NOW);
    const finalRun = await startMock(db, FT, student.id, "quick", NOW);
    expect(finalRun.id).not.toBe(exam4Run.id);
    expect(finalRun.itemIds).toHaveLength(6);
    expect(finalRun.itemIds.every((id) => item(id) !== undefined)).toBe(true);
    expect((await openMock(db, "final", student.id, NOW))?.id).toBe(finalRun.id);
    expect((await openMock(db, "exam4", student.id, NOW))?.id).toBe(exam4Run.id);
    expect((await startMock(db, FT, student.id, "full", NOW)).id).toBe(finalRun.id); // still running: same run
    const [row] = await db.select().from(mockRuns).where(eq(mockRuns.id, finalRun.id));
    expect(row.preparation).toBe("final");

    await saveTestSettings(db, "final", { ...resolveTestSettings({}, FT.defaults), minutes: 150 });
    expect((await getTestSettings(db, "final")).minutes).toBe(150);
    expect((await getTestSettings(db, "exam4")).minutes).toBe(120);
  });

  it("counts the Exam 4 Test's work toward the Final's prediction, but not the other way", async () => {
    const { student } = await findOrCreateStudent(db, "Borrowed", "Work");
    await rate(student.id, "T6-p17", "got_it", parseTestContext(E4, "T6-p17", {}));
    await rate(student.id, "F4-v1", "got_it", parseTestContext(FT, "F4-v1", {}));
    const forFinal = await loadEvidence(db, FT, student.id, NOW);
    // T6 (logs and exponentials) is the Final's F9.
    expect(forFinal.some((e) => e.topic === "F9" && e.level === "review")).toBe(true);
    expect(forFinal.some((e) => e.topic === "F4" && e.level === "exam")).toBe(true);
    const forExam4 = await loadEvidence(db, E4, student.id, NOW);
    expect(forExam4.some((e) => e.topic === "T6")).toBe(true);
    expect(forExam4.some((e) => e.topic.startsWith("F"))).toBe(false);
  });
});
