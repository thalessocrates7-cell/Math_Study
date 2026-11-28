import type { SectionSeed } from "./types";

/**
 * The Exam 4 Test: a practice exam built from the instructor's "Review Problems for Exam #4" sheet
 * (23 problems), harder exam-style problems on the same topics, and a true/false section, with a
 * walk-through for every item (existing site problems, easiest first).
 *
 * It lives inside Integration Review (preparation "exam4"). Its own problems sit in the test
 * sections T1–T8 (kind "test"), which the adaptive planner never schedules. Nine review-sheet
 * problems are already on the site word for word (for example Problem 1 is 4.10-501), so the test
 * points at those instead of copying them, and work on them counts in both places.
 *
 * Everything here is data: pages, the mock exam and the predictor read it at runtime, so changing
 * a walk-through or a key needs no database change.
 */

const BOOK = "https://openstax.org/books/calculus-volume-1/pages/";

/** Exam 4's format as the owner described it (the admin can change these in /admin → Settings). */
export const TEST_DEFAULTS = {
  /** Length of the real exam, in minutes. */
  minutes: 120,
  /** Free-response problems on the real exam. */
  problems: 10,
  /** True/false statements on the real exam. */
  tf: 8,
  /** Share of the exam's points that the true/false section is worth, in percent. */
  tfShare: 15,
} as const;

/** The quick mock exam: a short timed check. */
export const QUICK_MOCK = { minutes: 30, problems: 3, tf: 3 } as const;

export type TestTopicId = "T1" | "T2" | "T3" | "T4" | "T5" | "T6" | "T7" | "T8";

export type TestTopic = {
  id: TestTopicId;
  title: string;
  /** Short name for chips and the predictor's list. */
  short: string;
  /** The review-sheet problem numbers on this topic. */
  sheet: number[];
};

export const TEST_TOPICS: TestTopic[] = [
  { id: "T1", title: "Antiderivatives and initial-value problems", short: "Antiderivatives", sheet: [1] },
  { id: "T2", title: "Riemann sums and sigma notation", short: "Riemann sums", sheet: [2, 3, 4] },
  { id: "T3", title: "Definite integrals: geometry, symmetry, absolute value", short: "Definite integrals", sheet: [5, 6, 7, 8, 11] },
  { id: "T4", title: "The Fundamental Theorem and average value", short: "FTC and average value", sheet: [9, 10] },
  { id: "T5", title: "Substitution", short: "Substitution", sheet: [12, 13, 14, 15, 16, 21] },
  { id: "T6", title: "Logarithms and exponentials", short: "Logs and exponentials", sheet: [17, 18, 19, 20] },
  { id: "T7", title: "Area between curves", short: "Area between curves", sheet: [22, 23] },
  { id: "T8", title: "True or false", short: "True or false", sheet: [] },
];

export const FREE_RESPONSE_TOPICS: TestTopicId[] = ["T1", "T2", "T3", "T4", "T5", "T6", "T7"];

/**
 * Each free-response topic's share of the free-response points: its share of the review sheet's
 * 23 problems (the best guess at the exam's blend). Sums to 1.
 */
export function freeResponseWeights(): Record<TestTopicId, number> {
  const total = TEST_TOPICS.reduce((m, t) => m + t.sheet.length, 0);
  const out = {} as Record<TestTopicId, number>;
  for (const t of TEST_TOPICS) out[t.id] = t.id === "T8" ? 0 : t.sheet.length / total;
  return out;
}

/**
 * How a typed answer is checked (src/lib/grade.ts). Expressions use calculator syntax:
 * `^` for powers, sqrt(), pi, e, ln(), arctan(). A test checks every key against the problem's
 * SymPy-verified check.
 *  - number: any expression with that value (exact or decimal); `accept` lists other right answers.
 *  - function: the same function of `var` (no added constant), compared on `domain`.
 *  - antiderivative: the same up to an added constant, compared on `domain`.
 *  - tf: a true/false statement.
 * No key means the student checks their own work against the answer.
 */
export type AnswerKey =
  | { type: "number"; value: string; accept?: string[] }
  | { type: "function"; expr: string; var?: string; domain?: [number, number] }
  | { type: "antiderivative"; expr: string; var?: string; domain?: [number, number] }
  | { type: "tf"; truth: boolean };

/** review = from the review sheet; exam = an exam-style problem (harder); tf = true or false. */
export type TestItemKind = "review" | "exam" | "tf";

export type TestItem = {
  /** The problem's id: a test problem (T5-p14) or an existing site problem (4.10-501). */
  id: string;
  topic: TestTopicId;
  kind: TestItemKind;
  /** The review sheet's number for this problem. */
  sheet?: number;
  /** The walk-through: Integration Review problems to try first when stuck, easiest first. */
  walk: string[];
  key?: AnswerKey;
};

const num = (value: string, accept?: string[]): AnswerKey => (accept ? { type: "number", value, accept } : { type: "number", value });
const fn = (expr: string, domain: [number, number], v = "x"): AnswerKey => ({ type: "function", expr, var: v, domain });
const anti = (expr: string, domain: [number, number], v = "x"): AnswerKey => ({ type: "antiderivative", expr, var: v, domain });
const tf = (truth: boolean): AnswerKey => ({ type: "tf", truth });

/** Every item, in the order the test page lists them: topic by topic, review sheet first. */
export const TEST_ITEMS: TestItem[] = [
  // T1 antiderivatives and IVPs
  { id: "4.10-501", topic: "T1", kind: "review", sheet: 1, walk: ["4.10-481", "4.10-499", "4.10-500"], key: fn("sin(x)+tan(x)+1", [-1.2, 1.2]) },
  { id: "T1-v1", topic: "T1", kind: "exam", walk: ["4.10-499", "4.10-504"], key: fn("x^3+sin(x)+x+1", [-2, 2]) },
  { id: "T1-v2", topic: "T1", kind: "exam", walk: ["4.10-498", "4.10-471", "4.10-499"], key: fn("e^(2x)-4ln(x)+3", [0.3, 2]) },
  { id: "T1-v3", topic: "T1", kind: "exam", walk: ["4.10-487", "4.10-501"], key: fn("sec(x)-2sin(x)+sqrt(3)-1", [-1.2, 1.2]) },
  { id: "T1-v4", topic: "T1", kind: "exam", walk: ["4.10-493", "4.10-499"], key: fn("x^3/3+2x-1/x+2/3", [0.3, 3]) },
  // T2 Riemann sums and sigma notation
  { id: "5.1-13", topic: "T2", kind: "review", sheet: 2, walk: ["5.1-50", "5.1-12"], key: num("-1/4") },
  { id: "T2-p3", topic: "T2", kind: "review", sheet: 3, walk: ["5.1-50", "5.1-12", "5.1-20"], key: num("11/5") },
  { id: "T2-p4", topic: "T2", kind: "review", sheet: 4, walk: ["5.2-65", "5.2-60", "5.2-66"] },
  { id: "T2-v1", topic: "T2", kind: "exam", walk: ["5.1-50", "5.1-12", "5.1-53"], key: num("19/20") },
  { id: "T2-v2", topic: "T2", kind: "exam", walk: ["5.1-12", "5.1-22"], key: num("pi(2+sqrt(3))/6") },
  { id: "T2-v3", topic: "T2", kind: "exam", walk: ["5.2-65", "5.2-66"], key: num("20") },
  { id: "T2-v4", topic: "T2", kind: "exam", walk: ["5.1-3", "5.1-9", "5.2-65"], key: num("8/3") },
  { id: "T2-v5", topic: "T2", kind: "exam", walk: ["5.1-2", "5.1-3", "5.1-8"], key: num("550") },
  // T3 definite integrals: geometry, symmetry, absolute value, rules
  { id: "T3-p5", topic: "T3", kind: "review", sheet: 5, walk: ["5.2-76", "5.2-78", "5.2-83"], key: num("9") },
  { id: "5.2-81", topic: "T3", kind: "review", sheet: 6, walk: ["5.2-80", "5.2-76"], key: num("2pi") },
  { id: "T3-p7", topic: "T3", kind: "review", sheet: 7, walk: ["5.4-o2", "5.2-94", "5.4-o3"], key: num("0") },
  { id: "T3-p8", topic: "T3", kind: "review", sheet: 8, walk: ["5.2-88", "5.2-89", "5.3-184"] },
  { id: "5.3-195", topic: "T3", kind: "review", sheet: 11, walk: ["5.3-194", "5.3-196"], key: num("46/3") },
  { id: "T3-v1", topic: "T3", kind: "exam", walk: ["5.4-o2", "5.4-o1"], key: num("12") },
  { id: "T3-v2", topic: "T3", kind: "exam", walk: ["5.3-194", "5.3-195"], key: num("11/6") },
  { id: "T3-v3", topic: "T3", kind: "exam", walk: ["5.2-80", "5.2-81"], key: num("6+9pi/2") },
  { id: "T3-v4", topic: "T3", kind: "exam", walk: ["5.2-88", "5.2-93"] },
  { id: "T3-v5", topic: "T3", kind: "exam", walk: ["5.4-o3", "5.2-80"], key: num("pi/2") },
  // T4 the Fundamental Theorem and average value
  { id: "T4-p9", topic: "T4", kind: "review", sheet: 9, walk: ["5.3-148", "5.3-153", "5.3-156"], key: fn("2x*e^(cos(x^2))", [-2, 2]) },
  { id: "T4-p10", topic: "T4", kind: "review", sheet: 10, walk: ["5.3-192", "5.3-147", "5.2-110"], key: num("-1/2", ["-1"]) },
  { id: "T4-v1", topic: "T4", kind: "exam", walk: ["5.3-153", "5.3-152"], key: fn("3x^2*sqrt(1+x^6)-cos(x)*sqrt(1+sin(x)^2)", [-1.5, 1.5]) },
  { id: "T4-v2", topic: "T4", kind: "exam", walk: ["5.3-150", "5.3-158"], key: fn("-3cos(9x^2)", [-1, 1]) },
  { id: "T4-v3", topic: "T4", kind: "exam", walk: ["5.2-110", "5.2-114"], key: num("4/pi") },
  { id: "T4-v4", topic: "T4", kind: "exam", walk: ["5.3-148", "5.3-160"] },
  { id: "T4-v5", topic: "T4", kind: "exam", walk: ["5.3-192", "5.2-110"], key: num("3") },
  { id: "T4-v6", topic: "T4", kind: "exam", walk: ["5.3-184", "5.3-187", "5.3-185"], key: num("2") },
  // T5 substitution
  { id: "5.5-293", topic: "T5", kind: "review", sheet: 12, walk: ["5.5-265", "5.5-266", "5.5-292"], key: num("sqrt(2)-1") },
  { id: "5.5-297", topic: "T5", kind: "review", sheet: 13, walk: ["5.5-276", "5.5-275", "5.5-296"], key: num("(2sqrt(2)-1)/3") },
  { id: "T5-p14", topic: "T5", kind: "review", sheet: 14, walk: ["5.5-276", "5.5-275", "5.5-278"], key: anti("sin(theta)-sin(theta)^3/3", [-1.5, 1.5], "theta") },
  { id: "5.5-279", topic: "T5", kind: "review", sheet: 15, walk: ["5.5-276", "5.5-277"], key: anti("sin(t^2)^2/4", [-2, 2], "t") },
  { id: "T5-p16", topic: "T5", kind: "review", sheet: 16, walk: ["5.5-292", "5.4-o3", "5.5-306"], key: num("0") },
  { id: "5.7-413", topic: "T5", kind: "review", sheet: 21, walk: ["5.7-399", "5.7-411"], key: anti("arctan(2t)^2/4", [-2, 2], "t") },
  { id: "T5-v1", topic: "T5", kind: "exam", walk: ["5.5-261", "5.5-256", "5.5-271"], key: anti("(x^2+1)^(5/2)/5-(x^2+1)^(3/2)/3", [-2, 2]) },
  { id: "T5-v2", topic: "T5", kind: "exam", walk: ["5.5-276", "5.5-278"], key: anti("-cos(x)+2cos(x)^3/3-cos(x)^5/5", [-3, 3]) },
  { id: "T5-v3", topic: "T5", kind: "exam", walk: ["5.5-296", "5.5-292"], key: num("sqrt(3)") },
  { id: "T5-v4", topic: "T5", kind: "exam", walk: ["5.7-399", "5.7-400", "5.7-o1"], key: anti("arctan((x+3)/2)/2", [-6, 2]) },
  { id: "T5-v5", topic: "T5", kind: "exam", walk: ["5.7-411", "5.7-391"], key: num("pi^2/72") },
  { id: "T5-v6", topic: "T5", kind: "exam", walk: ["5.5-274", "5.5-265"], key: anti("2sin(sqrt(x))", [0.2, 9]) },
  { id: "T5-v7", topic: "T5", kind: "exam", walk: ["5.7-399", "5.7-424"], key: anti("arctan(x^2)/2", [-2, 2]) },
  // T6 logarithms and exponentials
  { id: "T6-p17", topic: "T6", kind: "review", sheet: 17, walk: ["5.6-325", "5.6-328", "5.6-330"], key: anti("-1/ln(x)", [1.3, 6]) },
  { id: "T6-p18", topic: "T6", kind: "review", sheet: 18, walk: ["5.6-330", "5.6-328"], key: anti("ln(abs(ln(ln(x))))", [3, 9]) },
  { id: "T6-p19", topic: "T6", kind: "review", sheet: 19, walk: ["5.6-332", "5.6-328"], key: anti("ln(sin(x))^2/2", [0.3, 2.8]) },
  { id: "5.6-355", topic: "T6", kind: "review", sheet: 20, walk: ["5.6-325", "5.6-354"], key: num("(1/3)ln(26/7)") },
  { id: "T6-v1", topic: "T6", kind: "exam", walk: ["5.6-339", "5.6-328"], key: num("1") },
  { id: "T6-v2", topic: "T6", kind: "exam", walk: ["5.6-330", "5.6-354"], key: anti("ln(abs(e^x+x))", [0.2, 3]) },
  { id: "T6-v3", topic: "T6", kind: "exam", walk: ["5.6-328", "5.6-330"], key: num("ln(2)") },
  { id: "T6-v4", topic: "T6", kind: "exam", walk: ["5.6-338", "5.6-336"], key: anti("-e^(1/x)", [0.5, 4]) },
  { id: "T6-v5", topic: "T6", kind: "exam", walk: ["5.6-328", "5.6-330"], key: num("1/4") },
  { id: "T6-v6", topic: "T6", kind: "exam", walk: ["5.6-332", "5.6-328"], key: anti("-ln(cos(x))^2/2", [-1.2, 1.2]) },
  { id: "T6-v7", topic: "T6", kind: "exam", walk: ["5.6-338", "5.6-354"], key: num("ln(3/2)") },
  // T7 area between curves (no 6.1 on the site, so the ladder is T7's own Foundation and Core problems)
  { id: "T7-p22", topic: "T7", kind: "review", sheet: 22, walk: ["T7-v1", "T7-v4", "T7-v7"], key: num("27/4") },
  { id: "T7-p23", topic: "T7", kind: "review", sheet: 23, walk: ["T7-v1", "T7-v5", "5.3-196"], key: num("2") },
  { id: "T7-v1", topic: "T7", kind: "exam", walk: ["5.2-76", "5.3-170"], key: num("1/6") },
  { id: "T7-v2", topic: "T7", kind: "exam", walk: ["5.3-170", "T7-v1"], key: num("32/3") },
  { id: "T7-v3", topic: "T7", kind: "exam", walk: ["T7-v1", "T7-v2"], key: num("9/2") },
  { id: "T7-v4", topic: "T7", kind: "exam", walk: ["T7-v1", "T7-v3"], key: num("9/2") },
  { id: "T7-v5", topic: "T7", kind: "exam", walk: ["T7-v1", "5.3-196"], key: num("2sqrt(2)") },
  { id: "T7-v6", topic: "T7", kind: "exam", walk: ["T7-v1", "T7-v3", "5.4-o2"], key: num("1/2") },
  { id: "T7-v7", topic: "T7", kind: "exam", walk: ["T7-v4", "T7-v3"], key: num("10/3") },
  { id: "T7-v8", topic: "T7", kind: "exam", walk: ["T7-v2", "5.3-184"], key: num("pi-2") },
  // T8 true or false
  { id: "T8-tf1", topic: "T8", kind: "tf", walk: ["4.10-466", "4.10-499"], key: tf(false) },
  { id: "T8-tf2", topic: "T8", kind: "tf", walk: ["5.4-209", "5.6-325"], key: tf(false) },
  { id: "T8-tf3", topic: "T8", kind: "tf", walk: ["5.3-148"], key: tf(true) },
  { id: "T8-tf4", topic: "T8", kind: "tf", walk: ["4.10-470", "4.10-474"], key: tf(false) },
  { id: "T8-tf5", topic: "T8", kind: "tf", walk: ["4.10-499"], key: tf(true) },
  { id: "T8-tf6", topic: "T8", kind: "tf", walk: ["5.1-53", "5.1-50"], key: tf(true) },
  { id: "T8-tf7", topic: "T8", kind: "tf", walk: ["5.1-4", "5.1-6"], key: tf(false) },
  { id: "T8-tf8", topic: "T8", kind: "tf", walk: ["5.1-2", "5.1-8"], key: tf(true) },
  { id: "T8-tf9", topic: "T8", kind: "tf", walk: ["5.1-55"], key: tf(true) },
  { id: "T8-tf10", topic: "T8", kind: "tf", walk: ["5.2-65", "5.2-60"], key: tf(true) },
  { id: "T8-tf11", topic: "T8", kind: "tf", walk: ["5.2-96", "5.2-94"], key: tf(false) },
  { id: "T8-tf12", topic: "T8", kind: "tf", walk: ["5.4-o2", "5.2-94"], key: tf(true) },
  { id: "T8-tf13", topic: "T8", kind: "tf", walk: ["5.4-o1"], key: tf(true) },
  { id: "T8-tf14", topic: "T8", kind: "tf", walk: ["5.2-96", "5.2-84"], key: tf(false) },
  { id: "T8-tf15", topic: "T8", kind: "tf", walk: ["5.2-88", "5.2-90"], key: tf(true) },
  { id: "T8-tf16", topic: "T8", kind: "tf", walk: ["5.2-88", "5.2-90"], key: tf(false) },
  { id: "T8-tf17", topic: "T8", kind: "tf", walk: ["5.5-305", "5.7-405"], key: tf(false) },
  { id: "T8-tf18", topic: "T8", kind: "tf", walk: ["5.3-196", "5.3-194"], key: tf(false) },
  { id: "T8-tf19", topic: "T8", kind: "tf", walk: ["5.3-148", "5.3-150"], key: tf(false) },
  { id: "T8-tf20", topic: "T8", kind: "tf", walk: ["5.3-153", "5.3-156"], key: tf(false) },
  { id: "T8-tf21", topic: "T8", kind: "tf", walk: ["5.3-148"], key: tf(true) },
  { id: "T8-tf22", topic: "T8", kind: "tf", walk: ["5.2-110"], key: tf(false) },
  { id: "T8-tf23", topic: "T8", kind: "tf", walk: ["5.2-110", "5.3-144"], key: tf(true) },
  { id: "T8-tf24", topic: "T8", kind: "tf", walk: ["5.5-292", "5.5-293"], key: tf(true) },
  { id: "T8-tf25", topic: "T8", kind: "tf", walk: ["5.5-274", "5.5-261"], key: tf(false) },
  { id: "T8-tf26", topic: "T8", kind: "tf", walk: ["5.7-399", "5.7-394"], key: tf(true) },
  { id: "T8-tf27", topic: "T8", kind: "tf", walk: ["5.6-336", "5.5-265"], key: tf(false) },
  { id: "T8-tf28", topic: "T8", kind: "tf", walk: ["5.6-332"], key: tf(true) },
  { id: "T8-tf29", topic: "T8", kind: "tf", walk: ["5.6-328"], key: tf(true) },
  { id: "T8-tf30", topic: "T8", kind: "tf", walk: ["5.6-322", "5.6-323"], key: tf(false) },
  { id: "T8-tf31", topic: "T8", kind: "tf", walk: ["T7-v5", "T7-v1"], key: tf(false) },
  { id: "T8-tf32", topic: "T8", kind: "tf", walk: ["T7-v4"], key: tf(true) },
];

const ITEM_BY_ID = new Map(TEST_ITEMS.map((i) => [i.id, i]));

/** The test item for a problem id, if the problem is on the Exam 4 Test. */
export function testItem(problemId: string): TestItem | undefined {
  return ITEM_BY_ID.get(problemId);
}

/**
 * Which Exam 4 Test topic an Integration Review problem practices (for the predictor), from its
 * section and skill tags; null when it isn't on the review sheet's topics.
 */
export function topicOfRegular(sectionId: string, concepts: readonly string[]): TestTopicId | null {
  switch (sectionId) {
    case "4.10":
      return "T1";
    case "5.1":
      return "T2";
    case "5.2":
      if (concepts.includes("limit-to-integral")) return "T2";
      if (concepts.includes("average-value")) return "T4";
      return "T3";
    case "5.3":
      return concepts.includes("absolute-value") ? "T3" : "T4";
    case "5.4":
      if (concepts.includes("even-odd")) return "T3";
      if (concepts.includes("basic-formulas")) return "T1";
      return null;
    case "5.5":
    case "5.7":
      return "T5";
    case "5.6":
      return "T6";
    default:
      return null;
  }
}

/**
 * The Exam 4 Test's own sections (preparation exam4, kind "test"). Skill tags are this site's.
 * Sorts come after every Integration Review section.
 */
export const TEST_SECTIONS: SectionSeed[] = [
  {
    id: "T1",
    title: "Exam 4 Test: Antiderivatives",
    kind: "test",
    sort: 1001,
    url: BOOK + "4-10-antiderivatives",
    objectives: ["Solve initial-value problems, including second-order ones and ones that need rewriting first."],
    concepts: [
      { id: "ivp", label: "Initial-value problems" },
      { id: "second-derivative", label: "Two initial conditions" },
      { id: "rewrite-first", label: "Rewrite before integrating" },
    ],
  },
  {
    id: "T2",
    title: "Exam 4 Test: Riemann Sums",
    kind: "test",
    sort: 1002,
    url: BOOK + "5-1-approximating-areas",
    objectives: ["Compute left and right sums exactly, and turn a limit of sums into a definite integral."],
    concepts: [
      { id: "endpoint-sums", label: "Left and right endpoint sums" },
      { id: "sum-formulas", label: "Sum formulas" },
      { id: "limit-to-integral", label: "Sums to definite integrals" },
    ],
  },
  {
    id: "T3",
    title: "Exam 4 Test: Definite Integrals",
    kind: "test",
    sort: 1003,
    url: BOOK + "5-2-the-definite-integral",
    objectives: ["Evaluate definite integrals with area formulas, symmetry, absolute values and the integral rules."],
    concepts: [
      { id: "area-geometry", label: "Integrals from area formulas" },
      { id: "symmetry", label: "Odd and even symmetry" },
      { id: "absolute-value", label: "Integrals of absolute values" },
      { id: "integral-rules", label: "Rules for definite integrals" },
    ],
  },
  {
    id: "T4",
    title: "Exam 4 Test: The Fundamental Theorem",
    kind: "test",
    sort: 1004,
    url: BOOK + "5-3-the-fundamental-theorem-of-calculus",
    objectives: ["Differentiate integrals with variable limits, evaluate with FTC Part 2, and find average values."],
    concepts: [
      { id: "ftc1-chain", label: "FTC Part 1 with the chain rule" },
      { id: "ftc2", label: "FTC Part 2" },
      { id: "average-value", label: "Average value" },
    ],
  },
  {
    id: "T5",
    title: "Exam 4 Test: Substitution",
    kind: "test",
    sort: 1005,
    url: BOOK + "5-5-substitution",
    objectives: ["Choose a substitution for algebraic, trigonometric and inverse trigonometric integrals, indefinite and definite."],
    concepts: [
      { id: "usub-indefinite", label: "Substitution: indefinite integrals" },
      { id: "usub-definite", label: "Substitution: definite integrals" },
      { id: "trig-powers", label: "Powers of sine and cosine" },
      { id: "inverse-trig", label: "Inverse trig forms" },
      { id: "back-substitution", label: "Back-substitution" },
    ],
  },
  {
    id: "T6",
    title: "Exam 4 Test: Logs and Exponentials",
    kind: "test",
    sort: 1006,
    url: BOOK + "5-6-integrals-involving-exponential-and-logarithmic-functions",
    objectives: ["Integrate with logarithm and exponential substitutions, including u′/u."],
    concepts: [
      { id: "log-usub", label: "Logarithm substitutions" },
      { id: "exp-usub", label: "Exponential substitutions" },
      { id: "explog-definite", label: "Definite integrals with e and ln" },
    ],
  },
  {
    id: "T7",
    title: "Exam 4 Test: Area Between Curves",
    kind: "test",
    sort: 1007,
    url: BOOK + "6-1-areas-between-curves",
    objectives: ["Find areas between curves in x and in y, splitting where the curves cross."],
    concepts: [
      { id: "area-dx", label: "Area in x (top minus bottom)" },
      { id: "area-dy", label: "Area in y (right minus left)" },
      { id: "crossing-curves", label: "Curves that cross" },
    ],
  },
  {
    id: "T8",
    title: "Exam 4 Test: True or False",
    kind: "test",
    sort: 1008,
    url: BOOK + "5-introduction",
    objectives: ["Decide whether a statement about antiderivatives, sums or integrals is true, and know a counterexample when it isn't."],
    concepts: [
      { id: "tf-antiderivatives", label: "Antiderivatives (true or false)" },
      { id: "tf-sums", label: "Sums (true or false)" },
      { id: "tf-integrals", label: "Definite integrals (true or false)" },
      { id: "tf-ftc", label: "The Fundamental Theorem (true or false)" },
      { id: "tf-substitution", label: "Substitution (true or false)" },
      { id: "tf-logs", label: "Logs and exponentials (true or false)" },
      { id: "tf-area", label: "Area (true or false)" },
    ],
  },
];
