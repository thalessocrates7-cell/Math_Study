import { TEST_ITEMS } from "../exam-4-test";
import { copyProblem } from "../helpers";
import type { ProblemSeed, SectionId } from "../types";
import p410 from "./4-10";
import p51 from "./5-1";
import p52 from "./5-2";
import p53 from "./5-3";
import p55 from "./5-5";
import p56 from "./5-6";
import p57 from "./5-7";
import t2 from "./test-t2";
import t3 from "./test-t3";
import t4 from "./test-t4";
import t5 from "./test-t5";
import t6 from "./test-t6";
import t7 from "./test-t7";

/**
 * The instructor's "Review Problems for Exam #4" (23 problems) live in Integration Review: nine are
 * OpenStax exercises already on the site, the rest are in the Exam 4 Test's sections. The Exam 4
 * Test's review items say which problem is which (by sheet number), so the Final Exam Test copies
 * from there and the two tests always show the same text.
 */
const SOURCES: ProblemSeed[] = [...p410, ...p51, ...p52, ...p53, ...p55, ...p56, ...p57, ...t2, ...t3, ...t4, ...t5, ...t6, ...t7];

/** The site problem that is Problem `sheet` of the Exam 4 review sheet. */
export function exam4SheetProblem(sheet: number): ProblemSeed {
  const item = TEST_ITEMS.find((i) => i.kind === "review" && i.sheet === sheet);
  if (!item) throw new Error(`The Exam 4 Test has no review item for sheet problem ${sheet}`);
  const problem = SOURCES.find((p) => p.id === item.id);
  if (!problem) throw new Error(`Exam 4 review problem ${sheet} (${item.id}) is not among the copy sources`);
  return problem;
}

/** Problem `sheet` of the Exam 4 review sheet, copied into a Final Exam Test section as "<section>-e4r<sheet>". */
export function exam4SheetCopy(sheet: number, section: SectionId, concepts: string[]): ProblemSeed {
  return copyProblem(exam4SheetProblem(sheet), {
    id: `${section}-e4r${sheet}`,
    section,
    concepts,
    sort: sheet,
    source: "professor",
  });
}
