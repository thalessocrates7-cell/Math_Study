import { EXAM4_TEST } from "./exam-4-test";
import { FINAL_TEST } from "./final-test";
import type { TestDef, TestItem, TestPrep } from "./practice-test";

/**
 * The practice tests, one per study environment: the Exam 4 Test (Integration Review) and the Final
 * Exam Test. A problem is an item on at most one of them (their problems belong to different
 * environments), so an item can be found from its id alone.
 */
export const TESTS: Readonly<Record<TestPrep, TestDef>> = { exam4: EXAM4_TEST, final: FINAL_TEST };
export const ALL_TESTS: readonly TestDef[] = [EXAM4_TEST, FINAL_TEST];

export function testFor(prep: TestPrep): TestDef {
  return TESTS[prep];
}

const BY_ID = new Map<string, { def: TestDef; item: TestItem }>();
for (const def of ALL_TESTS) for (const item of def.items) BY_ID.set(item.id, { def, item });

/** The test item for a problem id, on whichever test it is. */
export function findTestItem(problemId: string): TestItem | undefined {
  return BY_ID.get(problemId)?.item;
}

/** The test a problem is an item on, if any. */
export function testOfItem(problemId: string): TestDef | undefined {
  return BY_ID.get(problemId)?.def;
}

/** The item for a problem id on this test (undefined when it is on the other test, or none). */
export function itemOn(def: TestDef, problemId: string): TestItem | undefined {
  const hit = BY_ID.get(problemId);
  return hit && hit.def.prep === def.prep ? hit.item : undefined;
}

/** True for a problem in either test's own sections (T1-p3, F10-tf12, ...). */
export function isTestProblemId(problemId: string): boolean {
  return ALL_TESTS.some((d) => d.ownProblem(problemId));
}

export type { TestDef, TestItem, TestPrep } from "./practice-test";
