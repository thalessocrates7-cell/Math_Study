import { QUICK_MOCK, TEST_ITEMS as EXAM4_ITEMS, topicOfRegular as exam4TopicOfRegular } from "./exam-4-test";
import { FINAL_CONCEPTS, FINAL_FORMAT, FINAL_PARTS, FINAL_SLOTS } from "./final-blueprint";
import { FINAL_RUBRICS } from "./final-rubrics";
import { PRACTICE_FINALS } from "./practice-finals";
import { fn, num, sheetNote, tf, type AnswerKey, type TestDef, type TestItem, type TestTopic } from "./practice-test";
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

type FinalItem = TestItem & { topic: FinalTopicId };

const ORIGINAL_HELP = "Hints and worked solutions are original to this site.";

/** Problem `sheet` of the instructor's Exam 1 review sheet, copied word for word (F1–F3). */
const e1 = (topic: FinalTopicId, sheet: number, walk: string[], key?: AnswerKey): FinalItem => ({
  id: `${topic}-e1r${sheet}`,
  topic,
  kind: "review",
  sheet,
  sheetName: E1,
  walk,
  ...(key ? { key } : {}),
  credit: `From the instructor's Review Problems for Exam #1 (Problem ${sheet}). ${ORIGINAL_HELP}`,
});

/**
 * Problem `sheet` of the instructor's Exam 4 review sheet (F8–F9), a copy of the Exam 4 Test's problem
 * (content/problems/exam4-sheet.ts). Its answer key is the Exam 4 Test's, so the two can't disagree.
 */
const e4 = (topic: FinalTopicId, sheet: number, walk: string[]): FinalItem => {
  const from = EXAM4_ITEMS.find((i) => i.kind === "review" && i.sheet === sheet);
  if (!from) throw new Error(`The Exam 4 Test has no review item for sheet problem ${sheet}`);
  const book = /^(\d+\.\d+)-(\d+)$/.exec(from.id);
  return {
    id: `${topic}-e4r${sheet}`,
    topic,
    kind: "review",
    sheet,
    sheetName: E4,
    walk,
    ...(from.key ? { key: from.key } : {}),
    credit: book
      ? `Problem ${sheet} of the instructor's Review Problems for Exam #4, adapted from OpenStax Calculus Volume 1, Section ${book[1]}, Exercise ${book[2]} (CC BY-NC-SA 4.0).`
      : `From the instructor's Review Problems for Exam #4 (Problem ${sheet}). ${ORIGINAL_HELP}`,
  };
};

/** Exam-style problem `n` of a topic (an original, harder problem in the instructor's style). */
const exam = (topic: FinalTopicId, n: number, walk: string[], key?: AnswerKey, credit?: string): FinalItem => ({
  id: `${topic}-v${n}`,
  topic,
  kind: "exam",
  walk,
  ...(key ? { key } : {}),
  ...(credit ? { credit } : {}),
});

/** An exam-style problem built on one of Exam 3's questions (the owner's photographed exam). */
const modeledOn = (where: string, how = "the same setup, with new numbers") => `Modeled on ${where} of Exam 3: ${how}. Original to this site.`;

/** Graph or table question `n` of a topic (practice finals, Part II): exam-style, built around a figure. */
const graph = (topic: FinalTopicId, n: number, walk: string[], key?: AnswerKey, credit?: string): FinalItem => ({
  id: `${topic}-g${n}`,
  topic,
  kind: "exam",
  walk,
  ...(key ? { key } : {}),
  ...(credit ? { credit } : {}),
});

/** Conceptual question `n` of a topic (practice finals, Part I): a short "explain" answer, marked by the student. */
const concept = (topic: FinalTopicId, n: number, walk: string[], credit?: string): FinalItem => ({
  id: `${topic}-c${n}`,
  topic,
  kind: "concept",
  walk,
  ...(credit ? { credit } : {}),
});

/** True/false statement `n`, and whether it is true. */
const statement = (n: number, truth: boolean, walk: string[]): FinalItem => ({ id: `F10-tf${n}`, topic: "F10", kind: "tf", walk, key: tf(truth) });

/**
 * Puts each item that is on a practice final there: its final, slot, part, points and concept (the
 * slot's family, cycling with the final's number), with its rubric and model graph from
 * final-rubrics.ts. Items on no practice final are unchanged. tests/practice-finals.test.ts checks that
 * no item is on two finals and that every rubric adds up.
 */
function placeOnPapers(items: FinalItem[]): FinalItem[] {
  const placed = new Map<string, Pick<TestItem, "paper" | "slot" | "part" | "points" | "concept">>();
  for (const final of PRACTICE_FINALS) {
    for (const [slotId, itemId] of Object.entries(final.items)) {
      const slot = FINAL_SLOTS.find((s) => s.id === slotId);
      if (!slot || placed.has(itemId)) continue;
      placed.set(itemId, {
        paper: final.n,
        slot: slot.id,
        part: slot.part,
        points: slot.points,
        concept: slot.family[(final.n - 1) % slot.family.length],
      });
    }
  }
  return items.map((item) => {
    const where = placed.get(item.id);
    const marking = FINAL_RUBRICS[item.id];
    if (!where && !marking?.modelGraph) return item;
    return {
      ...item,
      ...(where ?? {}),
      ...(where && marking?.rubric ? { rubric: marking.rubric } : {}),
      ...(marking?.modelGraph ? { modelGraph: marking.modelGraph } : {}),
    };
  });
}

/**
 * Every item, in the order the test page lists them: topic by topic, the instructor's problems first.
 * Walk-throughs use the Final Exam's own chapter questions (2-208 … 5-463), easiest first, or this
 * test's easier items where the chapter questions don't cover a skill.
 */
export const FINAL_TEST_ITEMS: FinalItem[] = placeOnPapers([
  // F1: limits and continuity (Exam 1 review, Problems 2–11)
  e1("F1", 2, ["2-213", "2-219", "2-216"]),
  e1("F1", 3, ["2-214", "2-215"], num("-1/2")),
  e1("F1", 4, ["2-223", "2-224"], num("0")),
  e1("F1", 5, ["2-221", "2-220"], num("sqrt(3)/3")),
  e1("F1", 6, ["2-212", "2-214"], num("2")),
  e1("F1", 7, ["2-212", "2-226"], num("2")),
  e1("F1", 8, ["2-225", "2-226"]),
  e1("F1", 9, ["2-226", "2-227"], num("-1/2")),
  e1("F1", 10, ["2-230"]),
  e1("F1", 11, ["2-217", "2-222", "2-216"]),
  exam("F1", 1, ["2-221", "F1-e1r5"], num("1/36")),
  exam("F1", 2, ["F1-e1r9", "2-226", "2-227"]),
  exam("F1", 3, ["2-216", "F1-e1r2"], num("1/2")),
  exam("F1", 4, ["2-230", "F1-e1r10"]),
  exam("F1", 5, ["2-218", "2-219"], num("-1/64")),
  graph("F1", 1, ["2-212", "2-226"]),
  graph("F1", 2, ["2-212", "2-222"]),
  graph("F1", 3, ["2-213", "2-216"], num("1/4")),
  graph("F1", 4, ["2-212"]),
  concept("F1", 1, ["2-230", "F1-e1r10"]),
  concept("F1", 2, ["2-226", "2-227"]),
  concept("F1", 3, ["2-212", "F1-e1r6"]),
  concept("F1", 4, ["2-217", "2-222"]),

  // F2: the precise definition (Exam 1 review, Problem 1)
  e1("F2", 1, ["2-228"]),
  exam("F2", 1, ["F2-e1r1", "2-228"]),
  exam("F2", 2, ["2-228", "2-229"]),
  exam("F2", 3, ["F2-e1r1", "2-228"], num("0.39")),
  exam("F2", 4, ["4-539", "F2-v5"], num("17"), modeledOn("Part III, Problem 5")),
  exam("F2", 5, ["4-539", "F2-e1r1"], num("52")),

  // F3: the derivative (Exam 1 review, Problems 12–13)
  e1("F3", 12, ["3-371", "3-372"], fn("1/(2sqrt(x+2))", [-1.5, 3])),
  e1("F3", 13, ["2-212", "3-370"]),
  exam("F3", 1, ["3-372", "F3-e1r12"], fn("1/(x+1)^2", [-0.5, 3])),
  exam("F3", 2, ["3-384", "3-385"], fn("25x-54", [-2, 5])),
  exam("F3", 3, ["2-226", "3-370"]),
  exam("F3", 4, ["2-231", "2-232"]),
  exam("F3", 5, ["3-385", "F3-v2"]),
  exam("F3", 6, ["3-390", "3-373"]),
  exam("F3", 7, ["3-375", "3-389"]),
  exam("F3", 8, ["2-231", "F3-v4"]),
  graph("F3", 1, ["3-386", "3-387"]),
  concept("F3", 1, ["3-390", "3-391"]),
  concept("F3", 2, ["3-369", "3-370"]),
  concept("F3", 3, ["2-231", "3-382"]),

  // F4: differentiation rules
  exam("F4", 1, ["3-374", "3-378", "3-375"], fn("24x*sin(4x^2+1)^2*cos(4x^2+1)", [-1, 1])),
  exam("F4", 2, ["3-376", "3-381"], fn("2x/(x^2+1)-1/(2x-1)", [0.7, 4])),
  exam("F4", 3, ["3-384", "3-379"], fn("arcsin(x)", [-0.9, 0.9])),
  exam("F4", 4, ["3-385", "3-380"], fn("-4x/5+14/5", [-2, 4])),
  exam("F4", 5, ["3-376", "3-383"], fn("x^sqrt(x)*(ln(x)+2)/(2sqrt(x))", [0.3, 4])),
  exam("F4", 6, ["3-373", "F4-v3"], num("1/5")),
  exam("F4", 7, ["3-382", "3-383"], fn("4(x+1)e^(2x)", [-2, 1.5])),
  exam("F4", 8, ["3-374", "3-377"]),
  exam("F4", 9, ["3-382", "F4-v4"], num("-25/64")),
  exam("F4", 10, ["3-373", "3-377"], fn("sec(x)*(tan(x)-1)/(1+tan(x))^2", [-0.6, 0.6])),
  concept("F4", 1, ["3-377", "3-381"]),

  // F5: related rates, linear approximation, Newton's method
  exam("F5", 1, ["3-380", "4-549"], num("5/6", ["-5/6"])),
  exam("F5", 2, ["F5-v1", "4-549"], num("3/(4pi)", ["-3/(4pi)"])),
  exam("F5", 3, ["F5-v1", "3-388"], num("36")),
  exam("F5", 4, ["4-531", "4-532"], num("29.6")),
  exam("F5", 5, ["4-532", "F5-v4"]),
  exam("F5", 6, ["4-543", "4-544"], num("161/72")),
  exam("F5", 7, ["F5-v1", "4-549"], num("65")),
  exam("F5", 8, ["4-543", "F5-v6"], undefined, modeledOn("Part III, Problem 1")),

  // F6: extrema, the Mean Value Theorem, graph shape
  exam("F6", 1, ["4-534", "4-537"], undefined, modeledOn("Part III, Problem 4")),
  exam("F6", 2, ["4-534", "4-533"]),
  exam("F6", 3, ["4-525", "4-533"], num("2sqrt(3)/3")),
  exam("F6", 4, ["4-539", "4-540"]),
  exam("F6", 5, ["4-535", "4-537"]),
  exam("F6", 6, ["4-529", "4-530"]),
  exam("F6", 7, ["4-539", "4-547"]),
  exam("F6", 8, ["4-533", "4-538"]),
  exam("F6", 9, ["F6-v3", "4-533"], undefined, modeledOn("Part II, Problem 1", "the same kind of question, with Rolle's Theorem")),
  exam("F6", 10, ["4-539", "F6-v4"], undefined, modeledOn("Part II, Problem 3(a)", "the same kind of limit, with new numbers")),
  exam("F6", 11, ["4-540", "4-539"]),
  exam("F6", 12, ["4-535", "F6-v5"]),
  graph("F6", 1, ["4-535", "4-529"], undefined, modeledOn("Part II, Problem 4", "the same kind of question, with a new graph")),
  graph("F6", 2, ["4-529", "4-536"], undefined, modeledOn("Part II, Problem 5", "the same kind of question, with new conditions")),
  graph("F6", 3, ["4-529", "4-530"]),
  graph("F6", 4, ["4-530", "3-386"]),
  concept("F6", 1, ["4-534", "4-535"], modeledOn("Part I, Conceptual Question 1", "the same kind of question, with new numbers")),
  concept("F6", 2, ["4-525", "F6-v3"], modeledOn("Part I, Conceptual Question 2", "the same kind of question, with a new function")),
  concept("F6", 3, ["4-534", "4-535"]),
  concept("F6", 4, ["4-525", "F6-v3"]),

  // F7: optimization
  exam("F7", 1, ["F7-v2", "F7-v3"], undefined, modeledOn("Part III, Problem 3")),
  exam("F7", 2, ["4-534"], num("45000")),
  exam("F7", 3, ["F7-v2", "4-534"], num("128")),
  exam("F7", 4, ["F7-v2"], num("sqrt(11)/2")),
  exam("F7", 5, ["F7-v2", "4-552"], num("18")),
  exam("F7", 6, ["F7-v2", "4-534"], num("32")),

  // F8: antiderivatives, Riemann sums, the FTC (Exam 4 review, Problems 1–11)
  e4("F8", 1, ["4-545", "4-546"]),
  e4("F8", 2, ["5-443", "5-444"]),
  e4("F8", 3, ["5-443", "5-445"]),
  e4("F8", 4, ["5-443", "5-444"]),
  e4("F8", 5, ["5-447"]),
  e4("F8", 6, ["5-447", "F8-e4r5"]),
  e4("F8", 7, ["5-447"]),
  e4("F8", 8, ["5-447", "5-449"]),
  e4("F8", 9, ["5-455", "5-456"]),
  e4("F8", 10, ["5-463", "5-457"]),
  e4("F8", 11, ["5-447", "F8-v3"]),
  exam("F8", 1, ["4-545", "4-546"], fn("x^4-cos(2x)+3x+1", [-1.5, 1.5])),
  exam("F8", 2, ["5-443", "F8-e4r4"], num("1")),
  exam("F8", 3, ["5-447", "F8-e4r5"], num("1/3")),
  exam("F8", 4, ["5-462", "5-463"]),
  exam("F8", 5, ["5-443", "5-444"]),
  exam("F8", 6, ["5-463", "5-462"]),
  exam("F8", 7, ["4-546", "F8-v1"]),
  exam("F8", 8, ["4-545", "4-546"]),
  graph("F8", 1, ["5-447", "F8-e4r5"]),
  concept("F8", 1, ["5-459", "5-462"]),
  concept("F8", 2, ["5-443", "5-444"]),
  concept("F8", 3, ["5-462", "F8-v4"]),
  concept("F8", 4, ["5-455", "5-456"]),

  // F9: substitution, logs, inverse trig, area between curves (Exam 4 review, Problems 12–23)
  e4("F9", 12, ["5-448"]),
  e4("F9", 13, ["5-448", "5-449"]),
  e4("F9", 14, ["5-450", "5-448"]),
  e4("F9", 15, ["5-450", "5-448"]),
  e4("F9", 16, ["5-447", "5-448"]),
  e4("F9", 17, ["3-376", "5-451"]),
  e4("F9", 18, ["3-376", "F9-e4r17"]),
  e4("F9", 19, ["3-376", "F9-e4r17"]),
  e4("F9", 20, ["5-448", "F9-v3"]),
  e4("F9", 21, ["5-454", "5-453"]),
  e4("F9", 22, ["5-447", "F9-v4"]),
  e4("F9", 23, ["F9-v4", "5-449"]),
  exam("F9", 1, ["5-448", "F9-e4r12"], num("116/15")),
  exam("F9", 2, ["5-454", "5-453"], num("pi/4")),
  exam("F9", 3, ["3-376", "5-451"], num("ln(4)")),
  exam("F9", 4, ["5-447"], num("9")),
  exam("F9", 5, ["F9-v4", "5-451"], num("3/2-ln(2)")),
  exam("F9", 6, ["F9-v4", "5-447"]),

  // F10: true or false, ten statements per chapter (Chapter 2: 1–10, 3: 11–20, 4: 21–30, 5: 31–40)
  statement(1, false, ["2-208", "2-212"]),
  statement(2, true, ["2-208", "2-225"]),
  statement(3, true, ["2-209", "F1-e1r11"]),
  statement(4, false, ["2-212", "2-211"]),
  statement(5, true, ["2-223"]),
  statement(6, false, ["2-230", "F1-e1r10"]),
  statement(7, true, ["2-213", "2-208"]),
  statement(8, false, ["2-213", "2-219"]),
  statement(9, true, ["2-228"]),
  statement(10, false, ["2-217", "2-222"]),
  statement(11, true, ["3-369"]),
  statement(12, true, ["3-370"]),
  statement(13, false, ["3-376"]),
  statement(14, false, ["3-378", "3-375"]),
  statement(15, false, ["3-377"]),
  statement(16, true, ["3-384"]),
  statement(17, true, ["3-385"]),
  statement(18, false, ["3-383"]),
  statement(19, true, ["3-380"]),
  statement(20, false, ["3-384"]),
  statement(21, true, ["4-526", "4-534"]),
  statement(22, false, ["4-528", "4-535"]),
  statement(23, true, ["4-534"]),
  statement(24, true, ["4-525"]),
  statement(25, false, ["4-526", "4-529"]),
  statement(26, true, ["4-531", "4-532"]),
  statement(27, false, ["4-543", "4-544"]),
  statement(28, true, ["4-539"]),
  statement(29, false, ["4-533"]),
  statement(30, false, ["4-526", "4-533"]),
  statement(31, true, ["5-441"]),
  statement(32, false, ["5-447", "5-449"]),
  statement(33, true, ["5-447"]),
  statement(34, false, ["5-451", "5-447"]),
  statement(35, false, ["5-455", "5-458"]),
  statement(36, true, ["5-451"]),
  statement(37, true, ["5-443", "5-444"]),
  statement(38, false, ["5-462", "5-463"]),
  statement(39, true, ["5-450"]),
  statement(40, false, ["5-448", "5-450"]),
  // Added with the practice finals: concavity (Chapter 4).
  statement(41, true, ["4-535", "4-537"]),
]);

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
      { id: "graphs", label: "Limits and continuity from a graph or a table" },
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
      { id: "derivative-graphs", label: "Graphs of f and f′" },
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
      { id: "product-quotient", label: "The product and quotient rules" },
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
  // A practice final's format (2 hours, 31 questions, 100 points); the admin sets only the length.
  defaults: FINAL_FORMAT,
  quick: QUICK_MOCK,
  pastExams: 4,
  ownProblem: (id) => /^F(?:[1-9]|10)-/.test(id),
  topicOfRegular: finalTopicOfRegular,
  borrows: { prep: "exam4", topic: (t) => EXAM4_TO_FINAL[t] ?? null },
  // The practice finals: Exam 3's three parts at twice the size (content/final-blueprint.ts).
  papers: { parts: FINAL_PARTS, slots: FINAL_SLOTS, concepts: FINAL_CONCEPTS, finals: PRACTICE_FINALS },
  text: {
    intro:
      "Here are your instructor's Exam 1 and Exam 4 review problems, harder exam-style problems on all four chapters and a true/false section, each with a walk-through for when you're stuck.",
    card: "Your instructor's review problems, exam-style problems on all four chapters, true/false and timed practice finals, with walk-throughs.",
    fullMock: "Every topic from all four chapters, mostly the harder exam-style problems, the way a cumulative final is set.",
    start: "Start with your instructor's own review problems.",
    harder:
      "The Final Exam is harder than the review sheets, so a Got it on a review-sheet or Study Plan problem counts for a little less than one on an exam-style problem or in a mock exam.",
  },
};
