/** The Exam 4 score predictor (src/lib/predictor.ts): what moves it, and that it stays honest. */
import { describe, expect, it } from "vitest";
import { EXAM4_TEST as E4, FREE_RESPONSE_TOPICS, type TestTopicId } from "../content/exam-4-test";
import { checkInPoints, type Evidence, examLayout, letterGrade, practiceScore, predict, PREDICTOR, priorFromProfile, topicPoints } from "../src/lib/predictor";

const EXAM = { minutes: 120, problems: 10, tf: 8, tfShare: 15 };

function ev(topic: TestTopicId, score: number, n: number, extra: Partial<Evidence> = {}): Evidence[] {
  return Array.from({ length: n }, () => ({ topic, score, level: topic === "T8" ? "tf" : "exam", source: "practice", daysAgo: 0, ...extra }) as Evidence);
}

function everywhere(score: number, n: number, extra: Partial<Evidence> = {}): Evidence[] {
  return [...FREE_RESPONSE_TOPICS.flatMap((t) => ev(t, score, n, extra)), ...ev("T8", score, n, { level: "tf", ...extra })];
}

describe("the exam's layout and points", () => {
  it("spreads 10 problems over the 7 topics (every topic once, the rest by the review sheet's weights) plus true/false", () => {
    const counts = examLayout(E4, EXAM);
    expect(Object.values(counts).reduce((m, c) => m + c, 0)).toBe(10);
    for (const t of FREE_RESPONSE_TOPICS) expect(counts[t], t).toBeGreaterThanOrEqual(1);
    // Substitution (6 sheet problems) and definite integrals (5) get the extra problems first.
    expect(counts.T5).toBe(2);
    expect(counts.T3).toBe(2);
    const pts = topicPoints(E4, EXAM);
    expect(Object.values(pts).reduce((m, p) => m + p, 0)).toBeCloseTo(100, 9);
    expect(pts.T8).toBe(15);
    expect(pts.T1).toBeCloseTo(8.5, 9);
  });
});

describe("predictions", () => {
  it("with no answers, predicts a typical exam score, with a wide range", () => {
    const p = predict({ def: E4, evidence: [], profile: {}, exam: EXAM, seed: "s" });
    expect(p.priorFrom).toBe("default");
    expect(p.evidenceCount).toBe(0);
    expect(p.expected).toBe(Math.round(PREDICTOR.priorScore * 100));
    expect(Math.abs(p.median - p.expected)).toBeLessThanOrEqual(2);
    expect(p.high - p.low).toBeGreaterThan(10);
    expect(p.byTopic.every((t) => t.status === "untested")).toBe(true);
  });

  it("with no answers, predicts the past exams' average (later exams weigh more)", () => {
    const avg = (60 * 1 + 70 * 1.5 + 90 * 2) / 4.5;
    expect(priorFromProfile({ pastScores: [60, 70, 90] }).score).toBeCloseTo(avg / 100, 9);
    // Partial credit and true/false guessing are already inside a past score, so they aren't added again.
    expect(predict({ def: E4, evidence: [], profile: { pastScores: [60, 70, 90] }, exam: EXAM, seed: "s" }).expected).toBe(Math.round(avg));
    const strong = predict({ def: E4, evidence: [], profile: { pastScores: [92, 95, 90] }, exam: EXAM, seed: "s" });
    const weak = predict({ def: E4, evidence: [], profile: { pastScores: [55, 50, 60] }, exam: EXAM, seed: "s" });
    expect(strong.priorFrom).toBe("past-exams");
    expect(strong.median).toBeGreaterThan(weak.median + 15);
  });

  it("counts review-sheet success a little lower than exam-style success", () => {
    const review = predict({ def: E4, evidence: ev("T3", 0.9, 6, { level: "review" }), profile: {}, exam: EXAM, seed: "s" });
    const exam = predict({ def: E4, evidence: ev("T3", 0.9, 6, { level: "exam" }), profile: {}, exam: EXAM, seed: "s" });
    const m = (p: typeof review) => p.byTopic.find((t) => t.topic === "T3")!.mastery;
    expect(m(review)).toBeLessThan(m(exam));
  });

  it("rises with clean Got its on exam-style problems everywhere, and falls with Losts", () => {
    const good = predict({ def: E4, evidence: everywhere(0.9, 6), profile: {}, exam: EXAM, seed: "s" });
    const bad = predict({ def: E4, evidence: everywhere(0.1, 6), profile: {}, exam: EXAM, seed: "s" });
    expect(good.median).toBeGreaterThanOrEqual(85);
    expect(bad.median).toBeLessThan(55);
    expect(good.byTopic.filter((t) => t.topic !== "T8").every((t) => t.status === "solid")).toBe(true);
  });

  it("puts a weak, heavy topic first in where the next points are", () => {
    const evidence = [...everywhere(0.9, 4), ...ev("T5", 0.1, 8)];
    const p = predict({ def: E4, evidence, profile: {}, exam: EXAM, seed: "s" });
    expect(p.gains[0].topic).toBe("T5");
    expect(p.gains[0].points).toBeGreaterThan(5);
  });

  it("narrows the range as evidence builds up", () => {
    const few = predict({ def: E4, evidence: everywhere(0.7, 1), profile: {}, exam: EXAM, seed: "s" });
    const many = predict({ def: E4, evidence: everywhere(0.7, 12), profile: {}, exam: EXAM, seed: "s" });
    expect(many.high - many.low).toBeLessThan(few.high - few.low);
  });

  it("keeps the true/false floor: guessing gets about half", () => {
    // Knows every free-response topic, knows no true/false at all.
    const evidence = [...FREE_RESPONSE_TOPICS.flatMap((t) => ev(t, 1, 12)), ...ev("T8", 0, 30, { level: "tf" })];
    const p = predict({ def: E4, evidence, profile: {}, exam: EXAM, seed: "s" });
    const tf = p.byTopic.find((t) => t.topic === "T8")!;
    expect(tf.mastery).toBeLessThan(0.15);
    // 85 points of problems nearly all earned, about 7.5 of the 15 true/false points from guessing.
    expect(p.expected).toBeGreaterThan(85);
    expect(p.expected).toBeLessThan(97);
  });

  it("counts problems you wouldn't reach at your pace", () => {
    const budget = (EXAM.minutes * 60 - EXAM.tf * PREDICTOR.tfSeconds) / EXAM.problems;
    const fast = predict({ def: E4, evidence: everywhere(0.9, 6, { seconds: budget / 2 }), profile: {}, exam: EXAM, seed: "s" });
    const slow = predict({ def: E4, evidence: everywhere(0.9, 6, { seconds: budget * 2 }), profile: {}, exam: EXAM, seed: "s" });
    expect(fast.pace.finish).toBe(1);
    expect(slow.pace.finish).toBeCloseTo(0.5, 2);
    expect(slow.median).toBeLessThan(fast.median - 20);
    expect(predict({ def: E4, evidence: everywhere(0.9, 1), profile: {}, exam: EXAM, seed: "s" }).pace.secondsPerProblem).toBeNull();
  });

  it("fades old evidence and counts mock answers more", () => {
    const old = predict({ def: E4, evidence: [...everywhere(0.9, 2), ...ev("T5", 0.1, 6, { daysAgo: 20 })], profile: {}, exam: EXAM, seed: "s" });
    const recent = predict({ def: E4, evidence: [...everywhere(0.9, 2), ...ev("T5", 0.1, 6, { daysAgo: 0 })], profile: {}, exam: EXAM, seed: "s" });
    expect(old.byTopic.find((t) => t.topic === "T5")!.mastery).toBeGreaterThan(recent.byTopic.find((t) => t.topic === "T5")!.mastery);
    const practice = predict({ def: E4, evidence: ev("T3", 0, 3), profile: {}, exam: EXAM, seed: "s" });
    const mock = predict({ def: E4, evidence: ev("T3", 0, 3, { source: "mock" }), profile: {}, exam: EXAM, seed: "s" });
    expect(mock.byTopic.find((t) => t.topic === "T3")!.mastery).toBeLessThan(practice.byTopic.find((t) => t.topic === "T3")!.mastery);
  });

  it("is the same every time for the same input", () => {
    const a = predict({ def: E4, evidence: everywhere(0.6, 3), profile: {}, exam: EXAM, seed: "same" });
    const b = predict({ def: E4, evidence: everywhere(0.6, 3), profile: {}, exam: EXAM, seed: "same" });
    expect(a).toEqual(b);
  });
});

describe("the parts", () => {
  it("lowers a practice score for the help used", () => {
    expect(practiceScore({ rating: "got_it", hintsShown: 0, answerRevealed: false, solutionViewed: false })).toBe(0.9);
    expect(practiceScore({ rating: "got_it", hintsShown: 1, answerRevealed: false, solutionViewed: false })).toBeCloseTo(0.75, 9);
    expect(practiceScore({ rating: "got_it", hintsShown: 5, answerRevealed: false, solutionViewed: false })).toBeCloseTo(0.6, 9);
    expect(practiceScore({ rating: "got_it", hintsShown: 0, answerRevealed: true, solutionViewed: false })).toBe(0.4);
    expect(practiceScore({ rating: "got_it", hintsShown: 0, answerRevealed: false, solutionViewed: true })).toBe(0.3);
    expect(practiceScore({ rating: "lost", hintsShown: 3, answerRevealed: true, solutionViewed: true })).toBe(0);
  });

  it("nudges for the night before, within ±5", () => {
    expect(checkInPoints({})).toBe(0);
    expect(checkInPoints({ sleepHours: 8, stress: 1 })).toBe(1);
    expect(checkInPoints({ sleepHours: 6, stress: 3 })).toBe(-2);
    expect(checkInPoints({ sleepHours: 3, stress: 5 })).toBe(-5);
  });

  it("names the letter grade", () => {
    expect([95, 85, 75, 65, 40].map(letterGrade)).toEqual(["A", "B", "C", "D", "F"]);
  });
});
