import { EXAM4_TEST, QUICK_MOCK, topicOfRegular as exam4TopicOfRegular } from "./exam-4-test";
import { sheetNote, type TestDef, type TestItem, type TestTopic } from "./practice-test";
import type { SectionSeed } from "./types";

/**
 * The Final Exam Test: the Exam 4 Test's structure for the cumulative Final (Chapters 2–5, plus 6.1).
 *
 * It lives inside the Final Exam environment (preparation "final", at /final-exam/test). Its own
 * problems sit in the test sections F1–F10 (kind "test"), which the adaptive planner never schedules:
 *  - the instructor's "Review Problems for Exam #1" (13 problems, word for word);
 *  - the instructor's "Review Problems for Exam #4" (23 problems), copied from the Exam 4 Test so the
 *    Final's pages can show them (a problem belongs to one study environment);
 *  - harder exam-style problems in the instructor's style, some modeled on the graded Exam 3;
 *  - a true/false section over all four chapters.
 * Each item has a walk-through of easier Final Exam questions (2-208 … 5-463), or of the topic's own
 * easier items where the chapter questions don't reach (ε–N, related rates, optimization, ...).
 *
 * Everything here is data: pages, the mock exam and the predictor read FINAL_TEST at runtime.
 */

const BOOK = "https://openstax.org/books/calculus-volume-1/pages/";

export type FinalTopicId = "F1" | "F2" | "F3" | "F4" | "F5" | "F6" | "F7" | "F8" | "F9" | "F10";

const E1 = "Exam 1 review";
const E4 = "Exam 4 review";

const topic = (id: FinalTopicId, title: string, short: string, note: string): TestTopic & { id: FinalTopicId } => ({ id, title, short, sheet: [], note });

export const FINAL_TEST_TOPICS: Array<TestTopic & { id: FinalTopicId }> = [
  topic("F1", "Limits and continuity", "Limits and continuity", sheetNote(E1, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11])),
  topic("F2", "The precise definition of a limit (ε–δ and ε–N)", "Precise definition", sheetNote(E1, [1])),
  topic("F3", "The derivative: definition, tangent lines and rates", "The derivative", sheetNote(E1, [12, 13])),
  topic("F4", "Differentiation rules", "Differentiation rules", ""),
  topic("F5", "Related rates, linear approximation and Newton's method", "Related rates and approximation", ""),
  topic("F6", "Extrema, the Mean Value Theorem and the shape of a graph", "Extrema and graph shape", ""),
  topic("F7", "Optimization", "Optimization", ""),
  topic("F8", "Antiderivatives, Riemann sums and the Fundamental Theorem", "Antiderivatives and the FTC", sheetNote(E4, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])),
  topic("F9", "Substitution, logs and exponentials, and area between curves", "Substitution and area", sheetNote(E4, [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23])),
  topic("F10", "True or false", "True or false", ""),
];

export const FINAL_FREE_TOPICS: FinalTopicId[] = ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9"];

/**
 * Each free-response topic's share of the free-response points: about a quarter for each exam's
 * material (Exam 1: F1–F2, Exam 2: F3–F4, Exam 3: F5–F7, Exam 4: F8–F9). With 10 problems every topic
 * gets one and differentiation rules a second. Sums to 1.
 */
export const FINAL_WEIGHTS: Record<string, number> = {
  F1: 0.14,
  F2: 0.1,
  F3: 0.1,
  F4: 0.16,
  F5: 0.08,
  F6: 0.1,
  F7: 0.07,
  F8: 0.12,
  F9: 0.13,
};

/** The Exam 4 Test's topics, as the Final's (work on the Exam 4 Test counts toward the Final's prediction). */
export const EXAM4_TO_FINAL: Record<string, FinalTopicId> = {
  T1: "F8",
  T2: "F8",
  T3: "F8",
  T4: "F8",
  T5: "F9",
  T6: "F9",
  T7: "F9",
  T8: "F10",
};

/** Which topic a Final Exam chapter question practices, by skill tag (the first tag that maps wins). */
const CHAPTER_TOPICS: Record<string, Record<string, FinalTopicId>> = {
  "2": {
    "limit-facts": "F10",
    "precise-definition": "F2",
    "limits-graph": "F1",
    "limits-algebra": "F1",
    squeeze: "F1",
    continuity: "F1",
    ivt: "F1",
    velocity: "F3",
  },
  "3": {
    differentiability: "F10",
    "limit-definition": "F3",
    "tangent-lines": "F3",
    "derivative-graphs": "F3",
    "rates-of-change": "F3",
    "derivative-rules": "F4",
    "chain-rule": "F4",
    "exp-log-derivatives": "F4",
    "trig-derivatives": "F4",
    "implicit-differentiation": "F4",
    "higher-derivatives": "F4",
  },
  "4": {
    "derivative-facts": "F10",
    "related-rates": "F5",
    "linear-approximation": "F5",
    "newtons-method": "F5",
    optimization: "F7",
    extrema: "F6",
    "graph-shape": "F6",
    limits: "F6",
    "curve-sketching": "F6",
    antiderivatives: "F8",
  },
  "5": {
    "integral-facts": "F10",
    "riemann-sums": "F8",
    "definite-integrals": "F8",
    antiderivatives: "F8",
    "ftc-derivatives": "F8",
    "net-change": "F8",
  },
};

/**
 * Which Final Exam Test topic a problem that isn't on the test practices (for the predictor): the
 * Final's chapter questions by skill tag, and Integration Review's problems through the Exam 4 Test's
 * topics. Null when it fits none.
 */
export function finalTopicOfRegular(sectionId: string, concepts: readonly string[]): FinalTopicId | null {
  const chapter = CHAPTER_TOPICS[sectionId];
  if (chapter) {
    for (const c of concepts) if (chapter[c]) return chapter[c];
    return null;
  }
  const t = exam4TopicOfRegular(sectionId, concepts);
  return t ? EXAM4_TO_FINAL[t] : null;
}

/** Every item, in the order the test page lists them: topic by topic, the instructor's problems first. */
export const FINAL_TEST_ITEMS: Array<TestItem & { topic: FinalTopicId }> = [];

/**
 * The Final Exam Test's own sections (preparation final, kind "test"). Skill tags are this site's.
 * Sorts come after every Final Exam chapter.
 */
export const FINAL_TEST_SECTIONS: SectionSeed[] = [
  {
    id: "F1",
    title: "Final Exam Test: Limits and Continuity",
    kind: "test",
    sort: 2001,
    url: BOOK + "2-3-the-limit-laws",
    objectives: ["Evaluate limits algebraically and from one side, use the squeeze theorem, and decide continuity and the Intermediate Value Theorem."],
    concepts: [
      { id: "limit-laws", label: "Limit laws and algebra" },
      { id: "one-sided", label: "One-sided limits and piecewise functions" },
      { id: "squeeze", label: "The squeeze theorem" },
      { id: "continuity", label: "Continuity" },
      { id: "ivt", label: "The Intermediate Value Theorem" },
    ],
  },
  {
    id: "F2",
    title: "Final Exam Test: The Precise Definition",
    kind: "test",
    sort: 2002,
    url: BOOK + "2-5-the-precise-definition-of-a-limit",
    objectives: ["Prove limits with ε and δ, and find δ for a given ε or N for a limit at infinity."],
    concepts: [
      { id: "epsilon-delta", label: "ε–δ proofs" },
      { id: "find-delta", label: "Finding δ for a given ε" },
      { id: "epsilon-n", label: "Limits at infinity: finding N" },
    ],
  },
  {
    id: "F3",
    title: "Final Exam Test: The Derivative",
    kind: "test",
    sort: 2003,
    url: BOOK + "3-1-defining-the-derivative",
    objectives: ["Find derivatives from the limit definition, decide differentiability, and use tangent lines and rates of change."],
    concepts: [
      { id: "limit-definition", label: "The limit definition" },
      { id: "differentiability", label: "Differentiability" },
      { id: "tangent-lines", label: "Tangent lines" },
      { id: "rates", label: "Rates of change and motion" },
    ],
  },
  {
    id: "F4",
    title: "Final Exam Test: Differentiation Rules",
    kind: "test",
    sort: 2004,
    url: BOOK + "3-6-the-chain-rule",
    objectives: ["Differentiate with the chain rule, trig, inverse trig, exponential and log functions, implicitly and logarithmically."],
    concepts: [
      { id: "chain-rule", label: "The chain rule" },
      { id: "trig-derivatives", label: "Trig and inverse trig derivatives" },
      { id: "exp-log", label: "Exponential and log derivatives" },
      { id: "implicit", label: "Implicit differentiation" },
      { id: "log-diff", label: "Logarithmic differentiation" },
      { id: "inverse-functions", label: "Derivatives of inverse functions" },
      { id: "higher-order", label: "Higher derivatives" },
    ],
  },
  {
    id: "F5",
    title: "Final Exam Test: Related Rates and Approximation",
    kind: "test",
    sort: 2005,
    url: BOOK + "4-1-related-rates",
    objectives: ["Solve related-rates problems, approximate with a tangent line or differentials, and use Newton's method."],
    concepts: [
      { id: "related-rates", label: "Related rates" },
      { id: "linear-approx", label: "Linear approximation and differentials" },
      { id: "newton", label: "Newton's method" },
    ],
  },
  {
    id: "F6",
    title: "Final Exam Test: Extrema and Graph Shape",
    kind: "test",
    sort: 2006,
    url: BOOK + "4-3-maxima-and-minima",
    objectives: ["Find extrema, use the Mean Value Theorem, and describe a graph's shape, asymptotes and sketch."],
    concepts: [
      { id: "extrema", label: "Critical points and extrema" },
      { id: "mvt", label: "The Mean Value Theorem" },
      { id: "shape", label: "Increasing, decreasing and concavity" },
      { id: "asymptotes", label: "Limits at infinity and asymptotes" },
      { id: "sketching", label: "Curve sketching" },
    ],
  },
  {
    id: "F7",
    title: "Final Exam Test: Optimization",
    kind: "test",
    sort: 2007,
    url: BOOK + "4-7-applied-optimization-problems",
    objectives: ["Write the primary and secondary equations, optimize with calculus, and justify the maximum or minimum."],
    concepts: [
      { id: "setup", label: "Primary and secondary equations" },
      { id: "optimize", label: "Optimizing and justifying" },
    ],
  },
  {
    id: "F8",
    title: "Final Exam Test: Antiderivatives and the FTC",
    kind: "test",
    sort: 2008,
    url: BOOK + "5-3-the-fundamental-theorem-of-calculus",
    objectives: ["Solve initial-value problems, compute Riemann sums, evaluate definite integrals and use the Fundamental Theorem."],
    concepts: [
      { id: "antiderivatives", label: "Antiderivatives and initial-value problems" },
      { id: "riemann-sums", label: "Riemann sums and sigma notation" },
      { id: "definite-integrals", label: "Definite integrals: area, symmetry, rules" },
      { id: "ftc", label: "The Fundamental Theorem and average value" },
    ],
  },
  {
    id: "F9",
    title: "Final Exam Test: Substitution and Area",
    kind: "test",
    sort: 2009,
    url: BOOK + "5-5-substitution",
    objectives: ["Integrate by substitution, with logs, exponentials and inverse trig, and find areas between curves."],
    concepts: [
      { id: "substitution", label: "Substitution" },
      { id: "log-exp", label: "Logarithms and exponentials" },
      { id: "inverse-trig", label: "Inverse trig integrals" },
      { id: "area-between", label: "Area between curves" },
    ],
  },
  {
    id: "F10",
    title: "Final Exam Test: True or False",
    kind: "test",
    sort: 2010,
    url: BOOK + "2-introduction",
    objectives: ["Decide whether a statement about limits, derivatives or integrals is true, and know a counterexample when it isn't."],
    concepts: [
      { id: "tf-limits", label: "Limits and continuity (true or false)" },
      { id: "tf-derivatives", label: "Derivatives (true or false)" },
      { id: "tf-applications", label: "Applications of derivatives (true or false)" },
      { id: "tf-integrals", label: "Integrals (true or false)" },
    ],
  },
];

/** The Final Exam Test as a TestDef (content/practice-test.ts), for the shared pages, mock exam and predictor. */
export const FINAL_TEST: TestDef = {
  prep: "final",
  name: "Final Exam Test",
  exam: "Final Exam",
  examInSentence: "the Final Exam",
  base: "/final-exam/test",
  topics: FINAL_TEST_TOPICS,
  freeTopics: FINAL_FREE_TOPICS,
  tfTopic: "F10",
  items: FINAL_TEST_ITEMS,
  weights: FINAL_WEIGHTS,
  // The Final's format is assumed to match Exam 4's until the owner says otherwise (admin settings).
  defaults: EXAM4_TEST.defaults,
  quick: QUICK_MOCK,
  pastExams: 4,
  ownProblem: (id) => /^F(?:[1-9]|10)-/.test(id),
  topicOfRegular: finalTopicOfRegular,
  borrows: { prep: "exam4", topic: (t) => EXAM4_TO_FINAL[t] ?? null },
  text: {
    intro:
      "Here are your instructor's Exam 1 and Exam 4 review problems, harder exam-style problems on all four chapters and a true/false section, each with a walk-through for when you're stuck.",
    card: "Your instructor's review problems, harder exam-style problems on all four chapters and true/false, with walk-throughs.",
    fullMock: "Every topic from all four chapters, mostly the harder exam-style problems, the way a cumulative final is set.",
    start: "Start with your instructor's own review problems.",
    harder:
      "The Final Exam is harder than the review sheets, so a Got it on a review-sheet or Study Plan problem counts for a little less than one on an exam-style problem or in a mock exam.",
  },
};
