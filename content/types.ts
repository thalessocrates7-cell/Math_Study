/**
 * Content model for the problem bank.
 *
 * Text fields use a small markup: plain text with inline math in $...$ and display math in $$...$$.
 * Write TeX with the `t` tag (String.raw) so backslashes stay literal. Never write the two-character
 * sequence "$" + "{" inside a t`` template (it would be read as a template interpolation).
 */

export type Difficulty = "F" | "C" | "Ch";

export const DIFFICULTIES: readonly Difficulty[] = ["F", "C", "Ch"] as const;

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  F: "Foundation",
  C: "Core",
  Ch: "Challenge",
};

export const DIFFICULTY_BLURB: Record<Difficulty, string> = {
  F: "Build the basics",
  C: "Standard problems",
  Ch: "Multi-step or applied",
};

export type Step = { title: string; body: string };

/** A machine-checkable claim about the answer, verified by dev/verify_content.py (SymPy). */
export type Check =
  /** d/d(var) F == f */
  | { kind: "antiderivative"; f: string; F: string; var?: string }
  /** integral of f from a to b == value */
  | { kind: "definite"; f: string; a: string; b: string; value: string; var?: string }
  /** expr (any SymPy expression, may use Sum/Integral) == value */
  | { kind: "value"; expr: string; value: string }
  /** F^(order)(var) == df and F(x0) == y0 (order defaults to 1) */
  | { kind: "ivp"; df: string; F: string; x0: string; y0: string; var?: string; order?: number }
  /** d/d(var) expr == value (expr may contain an Integral with variable limits) */
  | { kind: "derivative"; expr: string; value: string; var?: string }
  /** A conceptual answer that SymPy cannot check; say what a human verified. */
  | { kind: "manual"; note: string };

/** Graph data for a figure. Points are precomputed so no expression is ever evaluated at runtime. */
export type PlotSpec = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  /**
   * One or more polylines (sampled curves or piecewise-linear graphs). shade: fill to the x-axis.
   * dashed: a second curve drawn dashed (a model answer next to the given graph, say).
   */
  curves: Array<{ points: Array<[number, number]>; label?: string; shade?: boolean; dashed?: boolean }>;
  /** "equal" keeps 1 unit the same length on both axes (circles look round). Default: 0.6 height/width. */
  aspect?: "equal" | number;
  /** Riemann-sum rectangles: left edge x, width w, height h. */
  rects?: Array<{ x: number; w: number; h: number }>;
  /** Marked points (e.g. given data points). */
  dots?: Array<[number, number]>;
  /** Points on the graph, drawn filled (the function's value there). */
  closedDots?: Array<[number, number]>;
  /** Holes in the graph, drawn hollow (the graph leaves this point out). */
  openDots?: Array<[number, number]>;
  /** Dashed vertical lines at these x: asymptotes and guides. */
  vLines?: number[];
  /** Dashed horizontal lines at these y. */
  hLines?: number[];
  /** Words on the graph ("y = f(x)", a point's coordinates). */
  labels?: Array<{ x: number; y: number; text: string; anchor?: "start" | "middle" | "end" }>;
  /** Named places on the x-axis (a, b, c, ...), marked under the axis like the instructor's graphs. */
  xNames?: Array<{ x: number; name: string }>;
  xTicks?: number[];
  yTicks?: number[];
  /** Required text alternative describing everything the figure shows. */
  alt: string;
};

/**
 * An original source figure (e.g. an OpenStax graph the question depends on), served from public/.
 * `width`/`height` are the image's pixel size (reserved on the page so nothing jumps while it loads).
 * `alt` must describe everything the question needs from the picture.
 */
export type ProblemImage = { src: string; alt: string; width: number; height: number };

export type ProblemSeed = {
  /** Stable id, e.g. "5.2-80" (section + OpenStax exercise number) or "5.4-o1" for originals. */
  id: string;
  section: SectionId;
  /** OpenStax Calculus Volume 1 exercise number, or null for an original problem. */
  openstax: number | null;
  difficulty: Difficulty;
  /** Concept tags from CONCEPTS[section]. Used to pick similar and easier follow-up problems. */
  concepts: string[];
  statement: string;
  figure?: PlotSpec;
  /** An original source figure the question depends on (shown instead of a drawn graph). */
  image?: ProblemImage;
  hints: string[];
  answer: string;
  steps: Step[];
  check: Check | Check[];
  /** Ordering within the section (OpenStax number; originals sort after). */
  sort: number;
  /**
   * Where the problem comes from. Left out, it follows `openstax` (an OpenStax exercise, or an
   * original). "professor" marks a problem copied from the instructor's own review sheet.
   */
  source?: "openstax" | "original" | "professor";
};

/**
 * Integration Review sections (4.1 ... 5.7), the Exam 4 Test's topics ("T1" ... "T8"; see
 * exam-4-test.ts), the Final Exam's chapters ("2" ... "5"; see final-exam.ts), then the Final Exam
 * Test's topics ("F1" ... "F10"; see final-test.ts).
 */
export type SectionId =
  | "4.1"
  | "4.2"
  | "4.10"
  | "5.1"
  | "5.2"
  | "5.3"
  | "5.4"
  | "5.5"
  | "5.6"
  | "5.7"
  | "T1"
  | "T2"
  | "T3"
  | "T4"
  | "T5"
  | "T6"
  | "T7"
  | "T8"
  | "2"
  | "3"
  | "4"
  | "5"
  | "F1"
  | "F2"
  | "F3"
  | "F4"
  | "F5"
  | "F6"
  | "F7"
  | "F8"
  | "F9"
  | "F10";

/**
 * Core sections are on the exam. Supplementary sections are optional extra practice and never count
 * toward it. Test sections hold a practice test's own problems (the Exam 4 Test's T1–T8, the Final
 * Exam Test's F1–F10: the instructor's problems, exam-style problems and true/false); the adaptive
 * planner never schedules them.
 */
export type SectionKind = "core" | "supplementary" | "test";

/**
 * A skill (concept tag). `prerequisites` are skills it builds on, written "section:skill"
 * (e.g. "4.10:power-rule"). The planner uses them to decide which earlier units come back sooner.
 */
export type ConceptSeed = { id: string; label: string; prerequisites?: string[] };

export type SectionSeed = {
  id: SectionId;
  title: string;
  kind: SectionKind;
  objectives: string[];
  concepts: ConceptSeed[];
  sort: number;
  url: string;
};
