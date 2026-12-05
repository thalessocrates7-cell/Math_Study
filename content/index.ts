import p410 from "./problems/4-10";
import p51 from "./problems/5-1";
import p52 from "./problems/5-2";
import p53 from "./problems/5-3";
import p54 from "./problems/5-4";
import p55 from "./problems/5-5";
import p56 from "./problems/5-6";
import p57 from "./problems/5-7";
import final2 from "./problems/final-2";
import final3 from "./problems/final-3";
import final4 from "./problems/final-4";
import final5 from "./problems/final-5";
import f1 from "./problems/final-test-f1";
import f10 from "./problems/final-test-f10";
import f2 from "./problems/final-test-f2";
import f3 from "./problems/final-test-f3";
import f4 from "./problems/final-test-f4";
import f5 from "./problems/final-test-f5";
import f6 from "./problems/final-test-f6";
import f7 from "./problems/final-test-f7";
import f8 from "./problems/final-test-f8";
import f9 from "./problems/final-test-f9";
import t1 from "./problems/test-t1";
import t2 from "./problems/test-t2";
import t3 from "./problems/test-t3";
import t4 from "./problems/test-t4";
import t5 from "./problems/test-t5";
import t6 from "./problems/test-t6";
import t7 from "./problems/test-t7";
import t8 from "./problems/test-t8";
import { SECTIONS } from "./sections";
import type { ProblemSeed } from "./types";

export { CORE_SECTIONS, SECTIONS } from "./sections";
export { FINAL_EXAM, FINAL_POOL, FINAL_SECTIONS } from "./final-exam";
export {
  FREE_RESPONSE_TOPICS,
  QUICK_MOCK,
  TEST_DEFAULTS,
  TEST_ITEMS,
  TEST_SECTIONS,
  TEST_TOPICS,
  freeResponseWeights,
  testItem,
  topicOfRegular,
  type AnswerKey,
  type TestItem,
  type TestItemKind,
  type TestTopicId,
} from "./exam-4-test";
export {
  EXAM4_TO_FINAL,
  FINAL_FREE_TOPICS,
  FINAL_TEST,
  FINAL_TEST_ITEMS,
  FINAL_TEST_SECTIONS,
  FINAL_TEST_TOPICS,
  FINAL_WEIGHTS,
  finalTopicOfRegular,
  type FinalTopicId,
} from "./final-test";
export { EXAM4_TEST } from "./exam-4-test";
export { type TestDef, type TestFormat, type TestPrep, type TestTopic } from "./practice-test";
export { ALL_TESTS, findTestItem, isTestProblemId, itemOn, testFor, testOfItem, TESTS } from "./tests";
export * from "./types";

/** Integration Review problems (4.10, 5.1–5.7). */
export const SECTION_PROBLEMS: ProblemSeed[] = [...p410, ...p51, ...p52, ...p53, ...p54, ...p55, ...p56, ...p57];
/** The Exam 4 Test's own problems (sections T1–T8); the rest of the test points at SECTION_PROBLEMS. */
export const TEST_PROBLEMS: ProblemSeed[] = [...t1, ...t2, ...t3, ...t4, ...t5, ...t6, ...t7, ...t8];
/** The Final Exam's questions: chapter review exercises from Chapters 2, 3, 4 and 5. */
export const FINAL_PROBLEMS: ProblemSeed[] = [...final2, ...final3, ...final4, ...final5];
/**
 * The Final Exam Test's problems (sections F1–F10): the Exam 1 and Exam 4 review sheets, exam-style
 * problems and true/false. Every one of the test's items is one of these.
 */
export const FINAL_TEST_PROBLEMS: ProblemSeed[] = [...f1, ...f2, ...f3, ...f4, ...f5, ...f6, ...f7, ...f8, ...f9, ...f10];
export const ALL_PROBLEMS: ProblemSeed[] = [...SECTION_PROBLEMS, ...TEST_PROBLEMS, ...FINAL_PROBLEMS, ...FINAL_TEST_PROBLEMS];

/** Default plan: 15 problems per section (5 Foundation, 7 Core, 3 Challenge). */
export const DEFAULT_PLAN = { foundation: 5, core: 7, challenge: 3 } as const;
/** Fallback when a section's pool is too small for 15: 10 problems (3/5/2). */
export const SMALL_PLAN = { foundation: 3, core: 5, challenge: 2 } as const;

export const DEFAULT_EXAM = { name: "Exam 4", date: "2026-12-02" } as const;

export const ATTRIBUTION =
  "Practice problems adapted from Calculus Volume 1 by Gilbert Strang and Edwin “Jed” Herman, OpenStax, licensed under CC BY-NC-SA 4.0. Hints and worked solutions are original to this site and shared under the same license.";

export function sectionById(id: string) {
  return SECTIONS.find((s) => s.id === id);
}
