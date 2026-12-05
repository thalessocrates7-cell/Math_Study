import type { Check, Difficulty, PlotSpec, ProblemImage, ProblemSeed, SectionId, Step } from "./types";

/** Tag for TeX-heavy strings: keeps backslashes literal. */
export const t = String.raw;

type ProblemInput = {
  /** OpenStax exercise number, or a string like "o1" for an original problem. */
  n: number | string;
  d: Difficulty;
  c: string[];
  q: string;
  hints: string[];
  a: string;
  steps: Array<[string, string]>;
  check: Check | Check[];
  figure?: PlotSpec;
  image?: ProblemImage;
  /** "professor" for a problem copied from the instructor's review sheet (see ProblemSeed.source). */
  source?: ProblemSeed["source"];
};

/** Builds the problems for one section with consistent ids and sort order. */
export function sectionProblems(section: SectionId, items: ProblemInput[]): ProblemSeed[] {
  return items.map((p, i) => {
    const isOpenstax = typeof p.n === "number";
    const steps: Step[] = p.steps.map(([title, body]) => ({ title, body }));
    return {
      id: `${section}-${p.n}`,
      section,
      openstax: isOpenstax ? (p.n as number) : null,
      difficulty: p.d,
      concepts: p.c,
      statement: p.q,
      figure: p.figure,
      image: p.image,
      hints: p.hints,
      answer: p.a,
      steps,
      check: p.check,
      sort: isOpenstax ? (p.n as number) : 10_000 + i,
      ...(p.source ? { source: p.source } : {}),
    };
  });
}

/**
 * A problem copied under a new id and section, with that section's skill tags. A problem belongs to
 * one study environment, so a test that reuses another environment's problem (the Final Exam Test
 * reusing the Exam 4 review sheet) needs its own copy; the text, hints and solution stay the same.
 */
export function copyProblem(
  src: ProblemSeed,
  to: { id: string; section: SectionId; concepts: string[]; sort: number; source?: ProblemSeed["source"] },
): ProblemSeed {
  return {
    ...src,
    id: to.id,
    section: to.section,
    openstax: null,
    concepts: to.concepts,
    sort: to.sort,
    ...(to.source ? { source: to.source } : {}),
  };
}

/** Samples y = f(x) on [a, b] into a polyline for a PlotSpec (runs at seed time only). */
export function sample(f: (x: number) => number, a: number, b: number, n = 96): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    pts.push([round(x), round(f(x))]);
  }
  return pts;
}

/**
 * Samples y = f(x) on [a, b] and keeps the points with yMin ≤ y ≤ yMax, so a curve that runs off to
 * an asymptote stops at the edge of the graph instead of drawing over the axis labels. The kept
 * points must be one stretch of the curve (split the interval at the asymptote first).
 */
export function sampleWithin(f: (x: number) => number, a: number, b: number, yMin: number, yMax: number, n = 160): Array<[number, number]> {
  return sample(f, a, b, n).filter(([, y]) => Number.isFinite(y) && y >= yMin && y <= yMax);
}

function round(v: number): number {
  return Math.round(v * 1e4) / 1e4;
}
