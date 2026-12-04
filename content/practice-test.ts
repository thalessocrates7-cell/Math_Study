/**
 * What a practice test is (the Exam 4 Test, the Final Exam Test): its topics, its items and the
 * format of its mock exams. Each test is data (content/exam-4-test.ts, content/final-test.ts); the
 * pages, the mock exam and the score predictor read a TestDef, so both tests share one set of code.
 *
 * A test belongs to one study environment ("preparation", src/lib/prep.ts): its own problems sit in
 * sections of kind "test" in that preparation, which the adaptive planner never schedules.
 */

/** The study environment a test belongs to (the same values as Prep in src/lib/prep.ts). */
export type TestPrep = "exam4" | "final";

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

/** review = the instructor's own problem; exam = an exam-style problem (harder); tf = true or false. */
export type TestItemKind = "review" | "exam" | "tf";

export type TestItem = {
  /** The problem's id: one of the test's own problems (T5-p14, F1-r9) or an existing site problem (4.10-501). */
  id: string;
  topic: string;
  kind: TestItemKind;
  /** The instructor's number for this problem on their sheet. */
  sheet?: number;
  /** Which sheet, as lists name it ("Exam 1 review"); "Review sheet" when not given. */
  sheetName?: string;
  /** The walk-through: problems of the same study environment to try first when stuck, easiest first. */
  walk: string[];
  key?: AnswerKey;
  /** Where the problem comes from, when it isn't plain ("Modeled on Problem 4 of Exam 3"): shown under the problem. */
  credit?: string;
};

export type TestTopic = {
  id: string;
  title: string;
  /** Short name for chips and the predictor's list. */
  short: string;
  /** The instructor's sheet numbers on this topic (Exam 4's review sheet; empty for none). */
  sheet: number[];
  /** What the test page says about the instructor's problems in this topic ("Review sheet problems 2, 3, 4."). */
  note: string;
};

export type TestFormat = {
  /** Length of the real exam, in minutes. */
  minutes: number;
  /** Free-response problems on the real exam. */
  problems: number;
  /** True/false statements on the real exam. */
  tf: number;
  /** Share of the exam's points that the true/false section is worth, in percent. */
  tfShare: number;
};

export type TestDef = {
  prep: TestPrep;
  /** The test's name: "Exam 4 Test". */
  name: string;
  /** The exam it prepares for, in titles ("Exam 4", "Final Exam") and mid-sentence ("Exam 4", "the Final Exam"). */
  exam: string;
  examInSentence: string;
  /** Where its page lives ("/exam-4-test"); mock exams are below it at /mock. */
  base: string;
  topics: readonly TestTopic[];
  /** The free-response topics, in the order a mock exam lists them. */
  freeTopics: readonly string[];
  /** The true/false topic. */
  tfTopic: string;
  /** Every item, in the order the test page lists them: topic by topic. */
  items: readonly TestItem[];
  /** Each free-response topic's share of the free-response points. Sums to 1. */
  weights: Readonly<Record<string, number>>;
  /** The real exam's format (the admin can change it in /admin → Settings). */
  defaults: TestFormat;
  /** The quick mock exam: a short timed check. */
  quick: { minutes: number; problems: number; tf: number };
  /** Earlier exams the score predictor asks about (Exams 1 to pastExams). */
  pastExams: number;
  /** True for the id of a problem in the test's own sections (T1-p3, F10-tf12, ...). */
  ownProblem: (problemId: string) => boolean;
  /** Which topic a problem that isn't on the test practices (for the predictor), from its section and skill tags. */
  topicOfRegular: (sectionId: string, concepts: readonly string[]) => string | null;
  /** Another test whose practice and mock answers also count here, with its topics mapped onto this test's. */
  borrows?: { prep: TestPrep; topic: (topic: string) => string | null };
  /** Words for the pages. */
  text: {
    /** The test page's introduction, after the exam date. */
    intro: string;
    /** The Dashboard card's line, before "N of M tried". */
    card: string;
    /** The full mock's line on the mock exam page. */
    fullMock: string;
    /** Under "Next best problem" before any answers. */
    start: string;
    /** "Exam 4 is harder than the review sheet, so ..." */
    harder: string;
  };
};

export const num = (value: string, accept?: string[]): AnswerKey => (accept ? { type: "number", value, accept } : { type: "number", value });
export const fn = (expr: string, domain: [number, number], v = "x"): AnswerKey => ({ type: "function", expr, var: v, domain });
export const anti = (expr: string, domain: [number, number], v = "x"): AnswerKey => ({ type: "antiderivative", expr, var: v, domain });
export const tf = (truth: boolean): AnswerKey => ({ type: "tf", truth });

/** The quick mock exam both tests use. */
export const QUICK_MOCK = { minutes: 30, problems: 3, tf: 3 } as const;

/** "Review sheet problems 2, 3, 4." from a list of sheet numbers (empty for none). */
export function sheetNote(name: string, numbers: readonly number[]): string {
  if (numbers.length === 0) return "";
  return `${name} ${numbers.length === 1 ? "problem" : "problems"} ${numbers.join(", ")}.`;
}
