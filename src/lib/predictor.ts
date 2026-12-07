/**
 * The score predictor of a practice test (Exam 4, the Final Exam): "for fun", but honest about its
 * uncertainty. Pure: the server turns attempts and mock runs into Evidence, and this estimates a
 * likely score range for the test's exam.
 *
 * Model, per topic (the test's free-response topics, and its true/false topic):
 *  - The belief is "the chance of fully solving an exam-level problem on this topic": Beta(α, β).
 *  - The prior comes from the student's earlier exam scores (or a typical 68%). A score already
 *    includes partial credit and true/false guessing, so it is turned into that chance by inverting
 *    the scoring below: with no new answers, the prediction is the past average. It is worth 3 problems.
 *  - Each piece of evidence scores 0–1 (a mock answer right/partly/wrong; a practice rating
 *    Got it/Shaky/Lost, lowered when hints, the answer or the worked solution were used) and has a
 *    weight (exam-style > review sheet > the Study Plan's problems; mock answers count more; old
 *    evidence fades with a 4-day half-life).
 *  - The professor writes harder exams than the review sheet, so success on review-sheet and
 *    Study Plan problems counts 0.1 lower than on exam-style problems.
 *  - On the exam: free-response answers that aren't right still earn some partial credit (35% on
 *    average); a true/false guess is right half the time; problems not reached in time earn 0.
 *  - 2,000 simulated exams give the median and a 10th–90th percentile band. A night-before check-in
 *    (sleep, stress) nudges the result a little.
 *  - A test with practice finals (the Final Exam Test) is predicted as one of them: each simulated
 *    exam is a random practice final's real questions, each worth its own points (true/false ½,
 *    conceptual 1, the rest 3–7), so the prediction is in points out of 100, with each part's
 *    expected points. Without practice finals (the Exam 4 Test) the exam is laid out by topic weight.
 * Every constant is in PREDICTOR so it can be retuned in one place.
 */
import type { PartId, TestDef } from "../../content/practice-test";
import { allocateProblems, hashSeed, rng } from "./mock";

export type TestProfile = {
  /** Earlier exams' scores in percent, Exam 1 first (null where not entered). */
  pastScores?: Array<number | null>;
  /** Hours of sleep the night before the exam. */
  sleepHours?: number | null;
  /** How stressed, from 1 (calm) to 5 (very). */
  stress?: number | null;
  updatedAt?: string;
};

export const PREDICTOR = {
  /** A typical exam score (as a fraction) when the student hasn't entered earlier exams. */
  priorScore: 0.68,
  priorStrength: 3,
  /** The prior's skill stays inside this range whatever the past scores say. */
  priorRange: [0.05, 0.97] as const,
  /** Later exams say more about now: weights for Exam 1, 2, 3, 4. */
  pastExamWeights: [1, 1.5, 2, 2.5],
  rating: { got_it: 0.9, shaky: 0.5, lost: 0.1 } as const,
  hintPenalty: 0.15,
  hintPenaltyMax: 0.3,
  answerCap: 0.4,
  solutionCap: 0.3,
  weight: { exam: 1.5, review: 1, tf: 1, concept: 1, regular: 0.5 } as const,
  /** Timed, no hints: a mock answer counts this much more than practice. */
  mockBoost: 1.3,
  halfLifeDays: 4,
  /** "The professor is harder": how much lower success on a review-sheet or Study Plan problem counts. */
  professorPenalty: 0.1,
  /** Average share of a free-response problem's points earned for work when the answer isn't right. */
  partialCredit: 0.35,
  tfGuess: 0.5,
  /** Time to budget per true/false statement. */
  tfSeconds: 45,
  minPaceSamples: 3,
  sleep: [
    { below: 5, points: -4 },
    { below: 7, points: -2 },
  ],
  stress: { 1: 1, 2: 0, 3: 0, 4: -1, 5: -2 } as Record<number, number>,
  checkInCap: 5,
  simulations: 2000,
} as const;

export type EvidenceLevel = "exam" | "review" | "tf" | "concept" | "regular";

export type Evidence = {
  topic: string;
  /** 0–1: how well it went. */
  score: number;
  level: EvidenceLevel;
  source: "practice" | "mock";
  daysAgo: number;
  /** Seconds spent on a free-response problem with a clean solve (for pace), if known. */
  seconds?: number | null;
};

export type PracticeRating = "got_it" | "shaky" | "lost";

/** A practice rating's score, lowered by the help used. */
export function practiceScore(r: { rating: PracticeRating; hintsShown: number; answerRevealed: boolean; solutionViewed: boolean }): number {
  let s: number = PREDICTOR.rating[r.rating];
  s -= Math.min(PREDICTOR.hintPenaltyMax, PREDICTOR.hintPenalty * Math.max(0, r.hintsShown));
  if (r.answerRevealed) s = Math.min(s, PREDICTOR.answerCap);
  if (r.solutionViewed) s = Math.min(s, PREDICTOR.solutionCap);
  return Math.max(0, s);
}

export type TopicEstimate = {
  topic: string;
  /** Expected chance of getting a problem on this topic right (after the professor adjustment). */
  mastery: number;
  /** Total evidence weight behind it (0 = only the prior). */
  evidence: number;
  /** Points this topic is worth on a 100-point exam. */
  points: number;
  status: "untested" | "weak" | "shaky" | "solid";
};

/** A practice final's part: its points, and the points the student is expected to earn there. */
export type PartEstimate = { part: PartId; possible: number; expected: number };

export type Prediction = {
  median: number;
  low: number;
  high: number;
  /** The plain expected score (no simulation noise). */
  expected: number;
  grade: string;
  byTopic: TopicEstimate[];
  /** Points gained if the topic reached 90% mastery, biggest first (only topics with a gain). */
  gains: Array<{ topic: string; points: number }>;
  pace: { secondsPerProblem: number | null; budgetSeconds: number; finish: number };
  /** Points added or taken off by the night-before check-in. */
  checkIn: number;
  priorFrom: "past-exams" | "default";
  /** The exam score the prior stands for (a fraction): the past exams' weighted average, or the typical score. */
  priorScore: number;
  evidenceCount: number;
  /** A test with practice finals: the questions on each one and the expected points per part. */
  paper?: { questions: number; parts: PartEstimate[] };
};

export type PredictorInput = {
  def: TestDef;
  evidence: Evidence[];
  profile: TestProfile;
  exam: { minutes: number; problems: number; tf: number; tfShare: number };
  seed: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The exam score the prior stands for (0–1): the weighted average of earlier exams, or the typical score. */
export function priorFromProfile(p: TestProfile): { score: number; from: "past-exams" | "default" } {
  const scores: Array<{ s: number; w: number }> = [];
  (p.pastScores ?? []).forEach((s, i) => {
    if (typeof s === "number" && Number.isFinite(s)) scores.push({ s, w: PREDICTOR.pastExamWeights[i] ?? 1 });
  });
  if (scores.length === 0) return { score: PREDICTOR.priorScore, from: "default" };
  const total = scores.reduce((m, x) => m + x.w, 0);
  const avg = scores.reduce((m, x) => m + x.w * clamp(x.s, 0, 100), 0) / total / 100;
  return { score: clamp(avg, 0, 1), from: "past-exams" };
}

/**
 * The per-problem chance of a full solution that gives this exam score, by inverting the scoring:
 * score = (1 − s)·(p + (1 − p)·partial) + s·(p + (1 − p)·guess), with s the true/false share.
 */
export function skillFromScore(score: number, exam: PredictorInput["exam"]): number {
  const s = exam.tf > 0 ? exam.tfShare / 100 : 0;
  const slope = (1 - s) * (1 - PREDICTOR.partialCredit) + s * (1 - PREDICTOR.tfGuess);
  const floor = (1 - s) * PREDICTOR.partialCredit + s * PREDICTOR.tfGuess;
  return clamp((score - floor) / slope, PREDICTOR.priorRange[0], PREDICTOR.priorRange[1]);
}

export function checkInPoints(p: TestProfile): number {
  let pts = 0;
  if (typeof p.sleepHours === "number" && Number.isFinite(p.sleepHours)) {
    const band = PREDICTOR.sleep.find((b) => p.sleepHours! < b.below);
    if (band) pts += band.points;
  }
  if (typeof p.stress === "number") pts += PREDICTOR.stress[Math.round(p.stress)] ?? 0;
  return clamp(pts, -PREDICTOR.checkInCap, PREDICTOR.checkInCap);
}

function weightOf(e: Evidence): number {
  const base = PREDICTOR.weight[e.level];
  const boost = e.source === "mock" ? PREDICTOR.mockBoost : 1;
  return base * boost * Math.pow(0.5, Math.max(0, e.daysAgo) / PREDICTOR.halfLifeDays);
}

type Belief = { alpha: number; beta: number; total: number };

/** An evidence score at exam level: success on easier problems (review sheet, Study Plan) counts a bit lower. */
function examLevelScore(e: Evidence): number {
  const s = clamp(e.score, 0, 1);
  return e.level === "review" || e.level === "regular" ? Math.max(0, s - PREDICTOR.professorPenalty) : s;
}

function beliefs(def: TestDef, evidence: readonly Evidence[], priorSkill: number): Record<string, Belief> {
  const out: Record<string, Belief> = {};
  for (const t of def.topics) {
    out[t.id] = { alpha: priorSkill * PREDICTOR.priorStrength, beta: (1 - priorSkill) * PREDICTOR.priorStrength, total: 0 };
  }
  for (const e of evidence) {
    const b = out[e.topic];
    if (!b) continue;
    const w = weightOf(e);
    const s = examLevelScore(e);
    b.alpha += w * s;
    b.beta += w * (1 - s);
    b.total += w;
  }
  return out;
}

/**
 * How many of the exam's problems each topic is likely to get (whole problems, by the test's
 * weights; every topic once when there is room). Seeded, so it is the same every time.
 */
export function examLayout(def: TestDef, exam: PredictorInput["exam"]): Record<string, number> {
  const unlimited = Object.fromEntries(def.freeTopics.map((t) => [t, exam.problems]));
  return allocateProblems(def, exam.problems, rng(hashSeed("exam-layout")), unlimited);
}

/** Points each topic is worth on a 100-point exam: equal points per problem, plus the true/false share. */
export function topicPoints(def: TestDef, exam: PredictorInput["exam"], counts = examLayout(def, exam)): Record<string, number> {
  const tfShare = exam.tf > 0 ? exam.tfShare : 0;
  const per = exam.problems > 0 ? (100 - tfShare) / exam.problems : 0;
  const out: Record<string, number> = {};
  for (const t of def.freeTopics) out[t] = (counts[t] ?? 0) * per;
  out[def.tfTopic] = exam.problems > 0 ? tfShare : exam.tf > 0 ? 100 : 0;
  return out;
}

/** One question of a practice final, as the predictor sees it. */
export type PaperQuestion = { topic: string; points: number; part: PartId };

/**
 * The practice finals' questions (topic, points, part), one list per complete final. Empty when the
 * test has no practice finals.
 */
export function paperLayouts(def: TestDef): PaperQuestion[][] {
  if (!def.papers) return [];
  const byId = new Map(def.items.map((i) => [i.id, i]));
  const out: PaperQuestion[][] = [];
  for (const f of def.papers.finals) {
    const qs = def.papers.slots.map((s) => {
      const it = byId.get(f.items[s.id] ?? "");
      return it ? { topic: it.topic, points: s.points, part: s.part } : null;
    });
    if (qs.every((x) => x !== null)) out.push(qs as PaperQuestion[]);
  }
  return out;
}

/** Points each topic is worth on an average practice final. */
export function paperTopicPoints(def: TestDef, layouts: readonly PaperQuestion[][]): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(def.topics.map((t) => [t.id, 0]));
  for (const qs of layouts) for (const x of qs) out[x.topic] = (out[x.topic] ?? 0) + x.points / layouts.length;
  return out;
}

/** Pace: the median clean solving time against the time per problem on the exam. */
function pace(def: TestDef, evidence: readonly Evidence[], exam: PredictorInput["exam"]) {
  const budgetSeconds = Math.max(60, (exam.minutes * 60 - exam.tf * PREDICTOR.tfSeconds) / Math.max(1, exam.problems));
  const times = evidence
    .filter((e) => e.topic !== def.tfTopic && typeof e.seconds === "number" && e.seconds! > 20)
    .map((e) => e.seconds!)
    .sort((a, b) => a - b);
  if (times.length < PREDICTOR.minPaceSamples) return { secondsPerProblem: null, budgetSeconds, finish: 1 };
  const mid = Math.floor(times.length / 2);
  const median = times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  return { secondsPerProblem: Math.round(median), budgetSeconds: Math.round(budgetSeconds), finish: clamp(budgetSeconds / median, 0, 1) };
}

function itemExpectation(def: TestDef, topic: string, p: number, finish: number): number {
  if (topic === def.tfTopic) return p + (1 - p) * PREDICTOR.tfGuess;
  return finish * (p + (1 - p) * PREDICTOR.partialCredit);
}

function expectedScore(def: TestDef, mastery: Record<string, number>, points: Record<string, number>, finish: number): number {
  let s = 0;
  for (const t of def.topics) s += (points[t.id] ?? 0) * itemExpectation(def, t.id, mastery[t.id], finish);
  return s;
}

// ---------------------------------------------------------------- sampling

function normal(rand: () => number): number {
  const u = Math.max(1e-12, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Marsaglia–Tsang gamma sampler (shape k > 0, scale 1). */
function gamma(k: number, rand: () => number): number {
  if (k < 1) return gamma(k + 1, rand) * Math.pow(Math.max(1e-12, rand()), 1 / k);
  const d = k - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number;
    let v: number;
    do {
      x = normal(rand);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = rand();
    if (u < 1 - 0.0331 * x * x * x * x) return d * v;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

function betaSample(a: number, b: number, rand: () => number): number {
  const x = gamma(a, rand);
  const y = gamma(b, rand);
  return x / (x + y);
}

function percentile(sorted: number[], q: number): number {
  const idx = clamp((sorted.length - 1) * q, 0, sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function letterGrade(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function predict(input: PredictorInput): Prediction {
  const { def } = input;
  const prior = priorFromProfile(input.profile);
  const b = beliefs(def, input.evidence, skillFromScore(prior.score, input.exam));
  const layouts = paperLayouts(def);
  const counts = examLayout(def, input.exam);
  const points = layouts.length > 0 ? paperTopicPoints(def, layouts) : topicPoints(def, input.exam, counts);
  const p = pace(def, input.evidence, input.exam);
  const checkIn = checkInPoints(input.profile);

  const mastery: Record<string, number> = {};
  const byTopic: TopicEstimate[] = [];
  for (const t of def.topics) {
    const bt = b[t.id];
    const m = clamp(bt.alpha / (bt.alpha + bt.beta), 0.01, 0.99);
    mastery[t.id] = m;
    const status: TopicEstimate["status"] = bt.total < 0.5 ? "untested" : m >= 0.75 ? "solid" : m >= 0.5 ? "shaky" : "weak";
    byTopic.push({ topic: t.id, mastery: m, evidence: Math.round(bt.total * 10) / 10, points: points[t.id] ?? 0, status });
  }

  const expected = clamp(expectedScore(def, mastery, points, p.finish) + checkIn, 0, 100);

  // Simulated exams: draw each topic's skill from its belief, then each question.
  const rand = rng(hashSeed(input.seed));
  const scores: number[] = [];
  for (let s = 0; s < PREDICTOR.simulations && layouts.length > 0; s++) {
    // A random practice final, each question at its own points.
    const qs = layouts[Math.floor(rand() * layouts.length)];
    const skill: Record<string, number> = {};
    let total = 0;
    for (const x of qs) {
      const bt = b[x.topic];
      if (!bt) continue;
      const sk = (skill[x.topic] ??= clamp(betaSample(bt.alpha, bt.beta, rand), 0, 1));
      if (x.topic === def.tfTopic) {
        if (rand() < sk || rand() < PREDICTOR.tfGuess) total += x.points;
        continue;
      }
      if (rand() > p.finish) continue;
      total += x.points * (rand() < sk ? 1 : rand() * 2 * PREDICTOR.partialCredit);
    }
    scores.push(clamp(total + checkIn, 0, 100));
  }
  for (let s = 0; s < PREDICTOR.simulations && layouts.length === 0; s++) {
    let total = 0;
    for (const t of def.freeTopics) {
      if (!counts[t]) continue;
      const bt = b[t];
      const skill = betaSample(bt.alpha, bt.beta, rand);
      const per = points[t] / counts[t];
      for (let k = 0; k < counts[t]; k++) {
        if (rand() > p.finish) continue;
        const earned = rand() < skill ? 1 : rand() * 2 * PREDICTOR.partialCredit;
        total += per * earned;
      }
    }
    const tfPoints = points[def.tfTopic] ?? 0;
    if (input.exam.tf > 0 && tfPoints > 0) {
      const bt = b[def.tfTopic];
      const skill = clamp(betaSample(bt.alpha, bt.beta, rand), 0, 1);
      let right = 0;
      for (let k = 0; k < input.exam.tf; k++) if (rand() < skill || rand() < PREDICTOR.tfGuess) right++;
      total += (tfPoints * right) / input.exam.tf;
    }
    scores.push(clamp(total + checkIn, 0, 100));
  }
  scores.sort((x, y) => x - y);
  const median = percentile(scores, 0.5);

  const gains = def.topics.map((t) => {
    const better = { ...mastery, [t.id]: Math.max(mastery[t.id], 0.9) };
    return { topic: t.id, points: Math.round((expectedScore(def, better, points, p.finish) - expectedScore(def, mastery, points, p.finish)) * 10) / 10 };
  })
    .filter((g) => g.points >= 0.1)
    .sort((x, y) => y.points - x.points);

  return {
    median: Math.round(median),
    low: Math.round(percentile(scores, 0.1)),
    high: Math.round(percentile(scores, 0.9)),
    expected: Math.round(expected),
    grade: letterGrade(median),
    byTopic,
    gains,
    pace: p,
    checkIn,
    priorFrom: prior.from,
    priorScore: prior.score,
    evidenceCount: input.evidence.length,
    ...(layouts.length > 0 && def.papers
      ? {
          paper: {
            questions: def.papers.slots.length,
            parts: def.papers.parts.map((part) => {
              let expectedPts = 0;
              for (const qs of layouts) {
                for (const x of qs) if (x.part === part.id) expectedPts += (x.points * itemExpectation(def, x.topic, mastery[x.topic] ?? 0, p.finish)) / layouts.length;
              }
              return { part: part.id, possible: part.points, expected: Math.round(expectedPts * 10) / 10 };
            }),
          },
        }
      : {}),
  };
}
