/**
 * Database side of the practice tests (the Exam 4 Test and the Final Exam Test, content/tests.ts):
 * each test's class settings, each student's progress on its items, the evidence its score
 * predictor uses, and its mock exams (mock_runs, one preparation per run).
 */
import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import type { TestDef, TestItem, TestPrep } from "../../content/practice-test";
import { findTestItem, itemOn, testFor } from "../../content/tests";
import type { Q } from "../db/client";
import { attempts, mockRuns, problems, sections, settings, students, type MockRun, type Problem, type Student } from "../db/schema";
import { todayISO } from "../lib/dates";
import { summarize, type ProblemStatus } from "../lib/mastery";
import { composeMock, composePaper, earnedPoints, gradeRun, mockShape, rubricTicks, scoreRun, verdictForTicks, type MockAnswer, type MockKind, type MockResults } from "../lib/mock";
import { type Availability, DEFAULT_AVAILABILITY, parseAvailability } from "../lib/availability";
import { availableFinals, finalSchedule, type FinalSchedule } from "../lib/practice-finals";
import { type Evidence, practiceScore, predict, type Prediction, type TestProfile } from "../lib/predictor";
import { resolveTestSettings, type TestSettings } from "../lib/test-settings";
import { examFor, studentFor } from "./settings";

// ---------------------------------------------------------------- settings

export async function getTestSettings(q: Q, prep: TestPrep): Promise<TestSettings> {
  const [row] = await q.select({ exam4: settings.testSettings, final: settings.finalTestSettings }).from(settings).where(eq(settings.id, 1));
  return resolveTestSettings(row?.[prep], testFor(prep).defaults);
}

export async function saveTestSettings(q: Q, prep: TestPrep, value: TestSettings): Promise<void> {
  // The settings row always exists after the seed; update only this test's column.
  await q
    .update(settings)
    .set(prep === "final" ? { finalTestSettings: value, updatedAt: new Date() } : { testSettings: value, updatedAt: new Date() })
    .where(eq(settings.id, 1));
}

// ---------------------------------------------------------------- the student's progress

export type ItemRow = {
  item: TestItem;
  problem: Pick<Problem, "id" | "statement" | "difficulty" | "sectionId" | "openstaxNumber" | "active">;
  status: ProblemStatus;
  /** How many times the student rated it in practice. */
  rated: number;
};

export type TestOverview = {
  rows: ItemRow[];
  byTopic: Record<string, { done: number; total: number; weak: number }>;
};

export async function loadTestOverview(q: Q, def: TestDef, studentId: string): Promise<TestOverview> {
  const ids = def.items.map((i) => i.id);
  const byTopic: TestOverview["byTopic"] = Object.fromEntries(def.topics.map((t) => [t.id, { done: 0, total: 0, weak: 0 }]));
  if (ids.length === 0) return { rows: [], byTopic };
  const [probs, rated] = await Promise.all([
    q
      .select({ id: problems.id, statement: problems.statement, difficulty: problems.difficulty, sectionId: problems.sectionId, openstaxNumber: problems.openstaxNumber, active: problems.active })
      .from(problems)
      .where(inArray(problems.id, ids)),
    q
      .select({ problemId: attempts.problemId, rating: attempts.rating, ratedDay: attempts.ratedDay, ratedAt: attempts.ratedAt })
      .from(attempts)
      .where(and(eq(attempts.studentId, studentId), isNotNull(attempts.ratedAt), inArray(attempts.problemId, ids))),
  ]);
  const byId = new Map(probs.map((p) => [p.id, p]));
  const sums = summarize(rated.map((r) => ({ problemId: r.problemId, rating: r.rating!, ratedDay: r.ratedDay!, ratedAt: r.ratedAt! })));
  const counts = new Map<string, number>();
  for (const r of rated) counts.set(r.problemId, (counts.get(r.problemId) ?? 0) + 1);

  const rows: ItemRow[] = [];
  for (const item of def.items) {
    const problem = byId.get(item.id);
    // A problem retired by the admin (or missing from an old database) drops out of the test.
    if (!problem || !problem.active) continue;
    rows.push({ item, problem, status: sums.get(item.id)?.status ?? "new", rated: counts.get(item.id) ?? 0 });
  }
  for (const r of rows) {
    const b = byTopic[r.item.topic];
    if (!b) continue;
    b.total++;
    if (r.status !== "new") b.done++;
    if (r.status === "shaky" || r.status === "lost") b.weak++;
  }
  return { rows, byTopic };
}

/**
 * The best next problem: in the topic worth the most points to improve, an unseen problem (the
 * instructor's first), else the latest Lost, else Shaky, else one not yet mastered.
 */
export function pickNextBest(rows: readonly ItemRow[], topicOrder: readonly string[]): ItemRow | null {
  const rank: Record<ProblemStatus, number> = { new: 0, lost: 1, shaky: 2, got_it: 3, mastered: 9 };
  const kindRank: Record<TestItem["kind"], number> = { review: 0, exam: 1, concept: 2, tf: 2 };
  for (const topic of topicOrder) {
    const inTopic = rows.filter((r) => r.item.topic === topic && r.status !== "mastered");
    if (inTopic.length === 0) continue;
    inTopic.sort((a, b) => rank[a.status] - rank[b.status] || kindRank[a.item.kind] - kindRank[b.item.kind]);
    if (rank[inTopic[0].status] <= 2) return inTopic[0];
  }
  // Everything in good shape: anything not yet mastered.
  return rows.find((r) => r.status !== "mastered") ?? null;
}

// ---------------------------------------------------------------- predictor evidence

function daysBetween(fromISO: string, toISO: string): number {
  const [y1, m1, d1] = fromISO.split("-").map(Number);
  const [y2, m2, d2] = toISO.split("-").map(Number);
  return Math.max(0, Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000));
}

/**
 * Which topic of this test a problem counts toward, and at what level: one of its own items; an item
 * of the test it borrows from (mapped onto its topics); or any other problem of those environments,
 * by section and skill tags ("regular"). Null when it fits no topic.
 */
function evidenceTopic(def: TestDef, problemId: string, sectionId: string, concepts: readonly string[]): { topic: string; level: Evidence["level"] } | null {
  const own = itemOn(def, problemId);
  if (own) return { topic: own.topic, level: own.kind };
  const other = findTestItem(problemId);
  if (other) {
    const topic = def.borrows?.topic(other.topic) ?? null;
    return topic ? { topic, level: other.kind } : null;
  }
  const topic = def.topicOfRegular(sectionId, concepts);
  return topic ? { topic, level: "regular" } : null;
}

/** The environments whose work counts toward a test's prediction: its own, and the one it borrows from. */
function evidencePreps(def: TestDef): TestPrep[] {
  return def.borrows ? [def.prep, def.borrows.prep] : [def.prep];
}

/** Practice ratings (test items and the related problems) and mock answers, as evidence. */
export async function loadEvidence(q: Q, def: TestDef, studentId: string, now = new Date()): Promise<Evidence[]> {
  const today = todayISO(now);
  const preps = evidencePreps(def);
  const [rated, runs] = await Promise.all([
    q
      .select({
        problemId: attempts.problemId,
        rating: attempts.rating,
        ratedDay: attempts.ratedDay,
        hintsShown: attempts.hintsShown,
        answerRevealed: attempts.answerRevealed,
        solutionViewed: attempts.solutionViewed,
        activeSeconds: attempts.activeSeconds,
        sectionId: problems.sectionId,
        concepts: problems.concepts,
      })
      .from(attempts)
      .innerJoin(problems, eq(problems.id, attempts.problemId))
      .innerJoin(sections, eq(sections.id, problems.sectionId))
      .where(and(eq(attempts.studentId, studentId), isNotNull(attempts.ratedAt), inArray(sections.preparation, preps))),
    q
      .select()
      .from(mockRuns)
      .where(and(eq(mockRuns.studentId, studentId), isNotNull(mockRuns.submittedAt), inArray(mockRuns.preparation, preps))),
  ]);
  const out: Evidence[] = [];
  for (const r of rated) {
    if (r.rating !== "got_it" && r.rating !== "shaky" && r.rating !== "lost") continue;
    const at = evidenceTopic(def, r.problemId, r.sectionId, r.concepts);
    if (!at) continue;
    const clean = r.rating === "got_it" && !r.solutionViewed && !r.answerRevealed;
    out.push({
      topic: at.topic,
      score: practiceScore({ rating: r.rating, hintsShown: r.hintsShown, answerRevealed: r.answerRevealed, solutionViewed: r.solutionViewed }),
      level: at.level,
      source: "practice",
      daysAgo: r.ratedDay ? daysBetween(r.ratedDay, today) : 0,
      seconds: clean && at.topic !== def.tfTopic && r.activeSeconds > 0 ? r.activeSeconds : null,
    });
  }
  for (const run of runs) {
    const results = run.results ?? {};
    const day = todayISO(run.submittedAt ?? run.startedAt);
    for (const id of run.itemIds) {
      const res = results[id];
      const item = findTestItem(id);
      if (!res || !item || res.verdict === "unchecked") continue;
      const topic = itemOn(def, id) ? item.topic : (def.borrows?.topic(item.topic) ?? null);
      if (!topic) continue;
      // The share of the question's points it earned: the ticked rubric lines, else the verdict.
      const credit = earnedPoints(id, res, 1);
      if (credit === null) continue;
      const secs = run.answers[id]?.seconds;
      out.push({
        topic,
        score: credit,
        level: item.kind,
        source: "mock",
        daysAgo: daysBetween(day, today),
        seconds: item.kind !== "tf" && res.verdict === "right" && typeof secs === "number" ? secs : null,
      });
    }
  }
  return out;
}

type ProfileStudent = { id: string; testProfile: TestProfile | null; finalTestProfile?: TestProfile | null };

/**
 * The predictor's inputs for a test. The Final Exam Test asks for Exams 1–4; until the student enters
 * its own, the Exam 4 Test's answers (Exams 1–3) fill in the earlier exams.
 */
export function profileFor(def: TestDef, student: ProfileStudent): TestProfile {
  if (def.prep !== "final") return student.testProfile ?? {};
  const own = student.finalTestProfile ?? {};
  if (own.updatedAt) return own;
  const earlier = student.testProfile?.pastScores ?? [];
  return earlier.some((s) => typeof s === "number") ? { pastScores: [0, 1, 2, 3].map((i) => earlier[i] ?? null) } : {};
}

export async function predictionFor(q: Q, def: TestDef, student: ProfileStudent, now = new Date()): Promise<Prediction> {
  const [evidence, s] = await Promise.all([loadEvidence(q, def, student.id, now), getTestSettings(q, def.prep)]);
  // A test with practice finals predicts a practice final: the blueprint's format, the settings' length.
  const shape = mockShape(def, def.papers ? "paper" : "full", s);
  return predict({
    def,
    evidence,
    profile: profileFor(def, student),
    exam: { minutes: shape.minutes, problems: shape.problems, tf: shape.tf, tfShare: shape.tfShare },
    // Same day, same evidence: the same number (it only moves when something changes).
    seed: `${student.id}:${todayISO(now)}`,
  });
}

export async function saveTestProfile(q: Q, prep: TestPrep, studentId: string, profile: TestProfile): Promise<void> {
  await q
    .update(students)
    .set(prep === "final" ? { finalTestProfile: profile } : { testProfile: profile })
    .where(eq(students.id, studentId));
}

/** Reads the predictor's form values (`count` earlier exams); returns the profile or an error message. */
export function parseProfile(raw: { past: unknown[]; sleep: unknown; stress: unknown }, count = 3): TestProfile | { error: string } {
  const toNum = (v: unknown): number | null => {
    if (v === null || v === undefined) return null;
    const s = String(v).trim().replace(/%$/, "");
    if (s === "") return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : Number.NaN;
  };
  const past = raw.past.slice(0, count).map(toNum);
  if (past.some((p) => p !== null && (Number.isNaN(p) || p < 0 || p > 110))) return { error: "Exam scores are percentages from 0 to 110 (leave a box empty to skip it)." };
  const sleep = toNum(raw.sleep);
  if (sleep !== null && (Number.isNaN(sleep) || sleep < 0 || sleep > 16)) return { error: "Sleep is hours from 0 to 16." };
  const stress = toNum(raw.stress);
  if (stress !== null && (Number.isNaN(stress) || !Number.isInteger(stress) || stress < 1 || stress > 5)) return { error: "Stress is a whole number from 1 to 5." };
  return { pastScores: past, sleepHours: sleep, stress, updatedAt: new Date().toISOString() };
}

// ---------------------------------------------------------------- mock exams

export async function listMocks(q: Q, prep: TestPrep, studentId: string): Promise<MockRun[]> {
  return q
    .select()
    .from(mockRuns)
    .where(and(eq(mockRuns.studentId, studentId), eq(mockRuns.preparation, prep)))
    .orderBy(desc(mockRuns.startedAt))
    .limit(20);
}

export async function getMock(q: Q, studentId: string, runId: string): Promise<MockRun | null> {
  const [row] = await q.select().from(mockRuns).where(and(eq(mockRuns.id, runId), eq(mockRuns.studentId, studentId)));
  return row ?? null;
}

/** The student's unfinished run on this test, if one is still inside its time. */
export async function openMock(q: Q, prep: TestPrep, studentId: string, now = new Date()): Promise<MockRun | null> {
  const rows = await q
    .select()
    .from(mockRuns)
    .where(and(eq(mockRuns.studentId, studentId), eq(mockRuns.preparation, prep), isNull(mockRuns.submittedAt)))
    .orderBy(desc(mockRuns.startedAt));
  return rows.find((r) => r.deadline.getTime() > now.getTime()) ?? null;
}

/** Starts a mock exam on a test, unless one is already running there (then that one is returned). */
export async function startMock(q: Q, def: TestDef, studentId: string, kind: MockKind, now = new Date()): Promise<MockRun> {
  const running = await openMock(q, def.prep, studentId, now);
  if (running) return running;
  const [s, earlier] = await Promise.all([getTestSettings(q, def.prep), listMocks(q, def.prep, studentId)]);
  const shape = mockShape(def, kind, s);
  const seen = new Set(earlier.flatMap((r) => r.itemIds));
  const itemIds = composeMock({ def, kind, shape, seen, seed: `${studentId}:${now.toISOString()}` });
  const deadline = new Date(now.getTime() + shape.minutes * 60_000);
  const [row] = await q.insert(mockRuns).values({ studentId, preparation: def.prep, kind, startedAt: now, deadline, itemIds, answers: {} }).returning();
  return row;
}

/** The student's practice-final runs on this test, newest first (every one, for the schedule and best scores). */
export async function listPaperRuns(q: Q, prep: TestPrep, studentId: string): Promise<MockRun[]> {
  return q
    .select()
    .from(mockRuns)
    .where(and(eq(mockRuns.studentId, studentId), eq(mockRuns.preparation, prep), eq(mockRuns.kind, "paper")))
    .orderBy(desc(mockRuns.startedAt));
}

/**
 * Starts practice final `n` (its fixed questions, in the blueprint's order) with the test's length on
 * the clock, unless a run is already open on this test: then that one is returned, as with startMock.
 * Null when the test has no such final.
 */
export async function startPaper(q: Q, def: TestDef, studentId: string, n: number, now = new Date()): Promise<MockRun | null> {
  const itemIds = composePaper(def, n);
  if (itemIds.length === 0) return null;
  const running = await openMock(q, def.prep, studentId, now);
  if (running) return running;
  const shape = mockShape(def, "paper", await getTestSettings(q, def.prep));
  const deadline = new Date(now.getTime() + shape.minutes * 60_000);
  const [row] = await q
    .insert(mockRuns)
    .values({ studentId, preparation: def.prep, kind: "paper", paper: n, startedAt: now, deadline, itemIds, answers: {} })
    .returning();
  return row;
}

/**
 * A student's practice-final schedule (src/lib/practice-finals.ts) from their study times and exam
 * date. Null when the test has no practice finals or students don't see it.
 */
export async function finalScheduleFor(
  q: Q,
  def: TestDef,
  studentId: string,
  availability: Availability,
  examDate: string,
  now = new Date(),
): Promise<FinalSchedule | null> {
  const finals = availableFinals(def);
  if (finals.length === 0) return null;
  const [s, runs] = await Promise.all([getTestSettings(q, def.prep), listPaperRuns(q, def.prep, studentId)]);
  if (!s.enabled) return null;
  return finalSchedule({ now, examDate, availability, finals, runs, minutes: s.minutes });
}

/**
 * The same schedule for a page that hasn't loaded the planner: the student's own study times and
 * exam date for the test's preparation (the defaults until they set their own).
 */
export async function practiceFinalSchedule(q: Q, def: TestDef, student: Student, now = new Date()): Promise<FinalSchedule | null> {
  if (!def.papers) return null;
  const [row] = await q.select().from(settings).where(eq(settings.id, 1));
  const own = studentFor(def.prep, student);
  const examDate = own.examDateOverride ?? examFor(def.prep, row).classDate;
  const availability = parseAvailability(own.availability) ?? DEFAULT_AVAILABILITY;
  return finalScheduleFor(q, def, student.id, availability, examDate, now);
}

/** A little grace for the last save racing the clock. */
const GRACE_MS = 5_000;

/** The longest answer kept: a conceptual question's few sentences, or a short typed answer. */
const answerLimit = (itemId: string) => (findTestItem(itemId)?.kind === "concept" ? 2000 : 300);

export async function saveMockAnswer(q: Q, studentId: string, runId: string, itemId: string, answer: MockAnswer, now = new Date()): Promise<"saved" | "closed" | "not_found"> {
  return q.transaction(async (tx) => {
    const run = await getMock(tx, studentId, runId);
    if (!run || !run.itemIds.includes(itemId)) return "not_found";
    if (run.submittedAt || now.getTime() > run.deadline.getTime() + GRACE_MS) return "closed";
    const prev = run.answers[itemId] ?? {};
    const next: MockAnswer = {
      value: typeof answer.value === "string" ? answer.value.slice(0, answerLimit(itemId)) : prev.value,
      tf: typeof answer.tf === "boolean" || answer.tf === null ? answer.tf : prev.tf,
      seconds: Math.min(4 * 3600, Math.max(prev.seconds ?? 0, Math.round(Number(answer.seconds) || 0))),
    };
    await tx.update(mockRuns).set({ answers: { ...run.answers, [itemId]: next } }).where(eq(mockRuns.id, runId));
    return "saved";
  });
}

/** Ends a run (when the student submits, or when time is up): grades it and stores the score. */
export async function finishMock(q: Q, studentId: string, runId: string, now = new Date()): Promise<MockRun | null> {
  const run = await getMock(q, studentId, runId);
  if (!run) return null;
  if (run.submittedAt) return run;
  const s = await getTestSettings(q, run.preparation);
  const results = gradeRun(run.itemIds, run.answers, run.kind);
  const score = scoreRun(run.itemIds, results, mockShape(testFor(run.preparation), run.kind, s), run.kind).score;
  const submittedAt = now.getTime() > run.deadline.getTime() ? run.deadline : now;
  const [row] = await q
    .update(mockRuns)
    .set({ results, score, submittedAt })
    .where(and(eq(mockRuns.id, runId), isNull(mockRuns.submittedAt)))
    .returning();
  return row ?? (await getMock(q, studentId, runId));
}

/** The student's own mark on a free-response question after the run (right, partly, wrong). */
export async function markMockAnswer(q: Q, studentId: string, runId: string, itemId: string, verdict: "right" | "partly" | "wrong"): Promise<MockRun | null> {
  const run = await getMock(q, studentId, runId);
  if (!run || !run.submittedAt || !run.itemIds.includes(itemId) || findTestItem(itemId)?.kind === "tf") return run;
  const s = await getTestSettings(q, run.preparation);
  const results: MockResults = { ...(run.results ?? {}), [itemId]: { verdict, auto: false } };
  const score = scoreRun(run.itemIds, results, mockShape(testFor(run.preparation), run.kind, s), run.kind).score;
  const [row] = await q.update(mockRuns).set({ results, score }).where(eq(mockRuns.id, runId)).returning();
  return row;
}

/**
 * The rubric lines the student ticked on a question after the run (indices into its rubric; none
 * ticked is 0 points). The question earns those lines' points, and the run's score follows. A
 * question with no rubric, or ticks that aren't its lines, leave the run as it was.
 */
export async function markRubric(q: Q, studentId: string, runId: string, itemId: string, ticks: unknown): Promise<MockRun | null> {
  const run = await getMock(q, studentId, runId);
  if (!run || !run.submittedAt || !run.itemIds.includes(itemId)) return run;
  const lines = rubricTicks(itemId, ticks);
  if (!lines) return run;
  const s = await getTestSettings(q, run.preparation);
  const prev = run.results?.[itemId];
  const results: MockResults = { ...(run.results ?? {}), [itemId]: { verdict: verdictForTicks(itemId, lines), auto: false, note: prev?.note ?? null, rubric: lines } };
  const score = scoreRun(run.itemIds, results, mockShape(testFor(run.preparation), run.kind, s), run.kind).score;
  const [row] = await q.update(mockRuns).set({ results, score }).where(eq(mockRuns.id, runId)).returning();
  return row;
}

/** The problems of a run, keyed by id (statement, answer and steps for the results page). */
export async function problemsFor(q: Q, ids: readonly string[]): Promise<Map<string, Problem>> {
  if (ids.length === 0) return new Map();
  const rows = await q.select().from(problems).where(inArray(problems.id, [...ids]));
  return new Map(rows.map((p) => [p.id, p]));
}
