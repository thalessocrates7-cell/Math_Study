import type { PaperConcept, PaperPart, PaperSlot, TestFormat } from "./practice-test";

/**
 * The blueprint of a practice final: the instructor's exam format (from the graded Exam 3), doubled
 * to 100 points, and the concepts each question rotates through.
 *
 * Three parts, as on the instructor's exams:
 *  - Part I, True/False and Conceptual Questions (no calculator): 8 true/false at ½ point and 4
 *    "explain" questions at 1 point, one of each kind per chapter.
 *  - Part II, Applying the Concepts (no calculator): 11 questions at 3–4 points.
 *  - Part III, Applications (calculator allowed): 8 questions at 5–7 points.
 * That is 31 questions and 100 points: about 13 on limits (Chapter 2), 20 on derivatives (Chapter 3),
 * 38 on applications of derivatives (4.1–4.9) and 29 on integration (4.10–6.1).
 *
 * Each slot holds one question, and its family lists the concepts it rotates through. Families never
 * share a concept, so no concept appears twice in one practice final; across the finals each concept
 * comes back with a different question. Practice final n uses the concepts in family order.
 */

export const FINAL_PARTS: readonly PaperPart[] = [
  { id: "I", title: "True/False and Conceptual Questions", calculator: false, points: 8 },
  { id: "II", title: "Applying the Concepts", calculator: false, points: 42 },
  { id: "III", title: "Applications", calculator: true, points: 50 },
];

const c = (id: string, section: string, label: string): PaperConcept => ({ id, section, label });

export const FINAL_CONCEPTS: readonly PaperConcept[] = [
  // Part I: true/false (two slots per chapter)
  c("tf-limit-evaluation", "2.3", "Evaluating limits: 0/0 forms and trig limits"),
  c("tf-limit-value", "2.2", "A limit doesn't depend on the value at the point"),
  c("tf-infinite-limit", "2.2", "Infinite limits"),
  c("tf-one-sided", "2.2", "One-sided and two-sided limits"),
  c("tf-continuity", "2.4", "The definition of continuity"),
  c("tf-discontinuity", "2.4", "Kinds of discontinuity"),
  c("tf-ivt", "2.4", "What the Intermediate Value Theorem promises"),
  c("tf-precise-definition", "2.5", "The ε–δ definition"),
  c("tf-corner", "3.2", "Corners and differentiability"),
  c("tf-implicit", "3.8", "Implicit differentiation"),
  c("tf-differentiable-continuous", "3.2", "Differentiable implies continuous"),
  c("tf-tangent-line", "3.1", "Tangent lines"),
  c("tf-exp-log-derivative", "3.9", "Derivatives of exponentials and logarithms"),
  c("tf-product-rule", "3.3", "The product rule"),
  c("tf-inverse-trig-derivative", "3.7", "Derivatives of inverse trig functions"),
  c("tf-chain-rule", "3.6", "The chain rule"),
  c("tf-linear-approximation", "4.2", "Linear approximation: over- or underestimate"),
  c("tf-first-derivative-test", "4.5", "The First Derivative Test"),
  c("tf-evt", "4.3", "The Extreme Value Theorem"),
  c("tf-critical-numbers", "4.3", "Critical numbers and Fermat's Theorem"),
  c("tf-increasing", "4.5", "Increasing functions and the sign of f′"),
  c("tf-newton", "4.9", "When Newton's method works"),
  c("tf-inflection", "4.5", "Inflection points need a change of concavity"),
  c("tf-concavity", "4.5", "Concavity and the second derivative"),
  c("tf-symmetry", "5.4", "Integrals of odd and even functions"),
  c("tf-integral-bounds", "5.2", "Bounding an integral"),
  c("tf-signed-area", "5.2", "Net signed area"),
  c("tf-riemann-sum", "5.1", "Riemann sums"),
  c("tf-ftc1", "5.3", "The Fundamental Theorem, Part 1"),
  c("tf-ftc2", "5.3", "The Fundamental Theorem, Part 2"),
  c("tf-substitution", "5.5", "Substitution"),
  c("tf-net-change", "5.4", "Displacement and total distance"),

  // Part I: conceptual (one slot per chapter)
  c("c-ivt-contradict", "2.4", "Does a function contradict the Intermediate Value Theorem?"),
  c("c-continuity-conditions", "2.4", "Which condition of continuity fails"),
  c("c-limit-dne", "2.2", "Why a limit doesn't exist"),
  c("c-vertical-asymptote", "2.2", "Is the line a vertical asymptote?"),
  c("c-derivative-units", "3.4", "What a derivative means, with units"),
  c("c-differentiable-continuous", "3.2", "Continuous but not differentiable"),
  c("c-second-derivative-meaning", "3.4", "What the second derivative means in context"),
  c("c-rule-mistake", "3.3", "Find the mistake in a derivative"),
  c("c-classify-extremum", "4.5", "Classify a critical number from values of f′"),
  c("c-rolle-contradict", "4.4", "Does a function contradict Rolle's Theorem?"),
  c("c-second-derivative-test", "4.5", "The Second Derivative Test"),
  c("c-mvt-applies", "4.4", "Does the Mean Value Theorem apply?"),
  c("c-integral-meaning", "5.4", "What a definite integral means, with units"),
  c("c-riemann-estimate", "5.1", "Is a Riemann sum an over- or underestimate?"),
  c("c-net-vs-total", "5.4", "Displacement versus total distance"),
  c("c-accumulation", "5.3", "Where an accumulation function increases"),

  // Part II: applying the concepts
  c("s-continuity-graph", "2.4", "Continuity from a graph"),
  c("s-infinite-graph", "2.2", "Infinite limits and vertical asymptotes from a graph"),
  c("s-limit-table", "2.2", "Estimating a limit from a table"),
  c("s-limits-graph", "2.2", "Limits and one-sided limits from a graph"),
  c("s-one-sided-infinite", "2.2", "One-sided and infinite limits from a formula"),
  c("s-limit-factor", "2.3", "Limits by factoring or a complex fraction"),
  c("s-limit-conjugate", "2.3", "Limits with a conjugate"),
  c("s-trig-squeeze", "2.3", "Trig limits and the Squeeze Theorem"),
  c("s-epsilon-delta", "2.5", "An ε–δ proof"),
  c("s-find-delta", "2.5", "Finding δ for a given ε"),
  c("s-piecewise-continuous", "2.4", "Making a piecewise function continuous"),
  c("s-ivt", "2.4", "Using the Intermediate Value Theorem"),
  c("s-limit-definition", "3.1", "The derivative from the limit definition"),
  c("s-higher-derivatives", "3.2", "Higher derivatives"),
  c("s-derivative-graph", "3.2", "Sketching f′ from the graph of f"),
  c("s-differentiability", "3.2", "Differentiability of a piecewise function"),
  c("s-quotient-trig", "3.5", "Quotient and trig rules"),
  c("s-chain-rule", "3.6", "The chain rule"),
  c("s-exp-log-derivative", "3.9", "Derivatives of logarithms and exponentials"),
  c("s-log-differentiation", "3.9", "Logarithmic differentiation"),
  c("s-implicit-tangent", "3.8", "Implicit differentiation and a tangent line"),
  c("s-inverse-function", "3.7", "The derivative of an inverse function"),
  c("s-implicit-second", "3.8", "A second derivative by implicit differentiation"),
  c("s-inverse-trig-derivative", "3.7", "Derivatives of inverse trig functions"),
  c("s-mvt", "4.4", "The Mean Value Theorem, hypotheses stated"),
  c("s-absolute-extrema-poly", "4.3", "Absolute extrema of a polynomial on a closed interval"),
  c("s-rolle", "4.4", "Rolle's Theorem, hypotheses stated"),
  c("s-absolute-extrema-trig", "4.3", "Absolute extrema of a trig function, in exact values"),
  c("s-epsilon-n", "4.6", "The smallest N for a given ε"),
  c("s-asymptotes", "4.6", "All the asymptotes of a function"),
  c("s-limit-neg-infinity", "4.6", "Limits as x → −∞ with radicals"),
  c("s-limit-arctan-exp", "4.6", "Limits at infinity with arctan and exponentials"),
  c("s-signs-graph", "4.5", "Signs of f′ and f″ from a graph"),
  c("s-sketch-conditions", "4.5", "Sketching a graph from conditions"),
  c("s-fprime-graph", "4.5", "Reading f's behavior from the graph of f′"),
  c("s-match-graphs", "4.5", "Matching the graphs of f, f′ and f″"),
  c("s-area-graph", "5.2", "Integrals from areas on a graph"),
  c("s-ftc1", "5.3", "The Fundamental Theorem, Part 1, with variable limits"),
  c("s-integral-properties", "5.4", "Integral properties and symmetry"),
  c("s-ftc2", "5.3", "Evaluating integrals with absolute values or pieces"),
  c("s-log-exp-integral", "5.6", "Integrals giving logarithms"),
  c("s-substitution-definite", "5.5", "Substitution in a definite integral"),
  c("s-inverse-trig-integral", "5.7", "Integrals giving inverse trig functions"),
  c("s-substitution-indefinite", "5.5", "Substitution in an indefinite integral"),

  // Part III: applications
  c("t-ladder", "4.1", "Related rates: a sliding ladder"),
  c("t-cone", "4.1", "Related rates: a conical tank"),
  c("t-two-objects", "4.1", "Related rates: two moving objects"),
  c("t-angle", "4.1", "Related rates: an angle of elevation"),
  c("t-container", "4.7", "Optimization: an open container"),
  c("t-fence", "4.7", "Optimization: fencing an area"),
  c("t-distance", "4.7", "Optimization: the closest point on a curve"),
  c("t-revenue", "4.7", "Optimization: maximum revenue"),
  c("t-log-extrema", "4.5", "Extrema and inflection points of a logarithmic function"),
  c("t-polynomial-shape", "4.5", "Increasing, decreasing and concavity of a polynomial"),
  c("t-curve-sketch", "4.6", "A full curve sketch with asymptotes"),
  c("t-exp-shape", "4.5", "Extrema and inflection points of an exponential function"),
  c("t-newton-decimals", "4.9", "Newton's method to six decimal places"),
  c("t-linear-approximation", "4.2", "Linear approximation"),
  c("t-differentials", "4.2", "Differentials and error"),
  c("t-newton-exact", "4.9", "Newton's method with exact fractions"),
  c("t-particle-motion", "3.4", "Motion of a particle on a line"),
  c("t-marginal", "3.4", "Marginal cost and revenue"),
  c("t-population", "3.4", "A rate of change in context, with units"),
  c("t-projectile", "3.4", "Vertical motion"),
  c("t-riemann-formula", "5.1", "A Riemann sum from a formula"),
  c("t-net-change", "5.4", "Displacement and total distance"),
  c("t-riemann-table", "5.1", "A Riemann sum from a table of data"),
  c("t-average-value", "5.4", "Average value of a function"),
  c("t-area-x", "6.1", "Area between curves, in x"),
  c("t-area-split", "6.1", "Area between curves that cross"),
  c("t-area-y", "6.1", "Area between curves, in y"),
  c("t-area-numeric", "6.1", "Area between curves with a calculator"),
  c("t-ivp-first", "4.10", "An initial-value problem"),
  c("t-ivp-second", "4.10", "An initial-value problem with f″"),
  c("t-motion-ivp", "4.10", "From acceleration to position"),
  c("t-general-antiderivative", "4.10", "Antiderivatives with conditions"),
];

const slot = (id: string, part: PaperSlot["part"], points: number, kind: PaperSlot["kind"], family: string[], graph?: boolean): PaperSlot => ({
  id,
  part,
  points,
  kind,
  family,
  ...(graph ? { graph } : {}),
});

/** The 31 slots of a practice final, in the order the paper prints them. */
export const FINAL_SLOTS: readonly PaperSlot[] = [
  slot("TF1", "I", 0.5, "tf", ["tf-limit-evaluation", "tf-limit-value", "tf-infinite-limit", "tf-one-sided"]),
  slot("TF2", "I", 0.5, "tf", ["tf-continuity", "tf-discontinuity", "tf-ivt", "tf-precise-definition"]),
  slot("TF3", "I", 0.5, "tf", ["tf-corner", "tf-implicit", "tf-differentiable-continuous", "tf-tangent-line"]),
  slot("TF4", "I", 0.5, "tf", ["tf-exp-log-derivative", "tf-product-rule", "tf-inverse-trig-derivative", "tf-chain-rule"]),
  slot("TF5", "I", 0.5, "tf", ["tf-linear-approximation", "tf-first-derivative-test", "tf-evt", "tf-critical-numbers"]),
  slot("TF6", "I", 0.5, "tf", ["tf-increasing", "tf-newton", "tf-inflection", "tf-concavity"]),
  slot("TF7", "I", 0.5, "tf", ["tf-symmetry", "tf-integral-bounds", "tf-signed-area", "tf-riemann-sum"]),
  slot("TF8", "I", 0.5, "tf", ["tf-ftc1", "tf-ftc2", "tf-substitution", "tf-net-change"]),
  slot("C1", "I", 1, "concept", ["c-ivt-contradict", "c-continuity-conditions", "c-limit-dne", "c-vertical-asymptote"]),
  slot("C2", "I", 1, "concept", ["c-derivative-units", "c-differentiable-continuous", "c-second-derivative-meaning", "c-rule-mistake"]),
  slot("C3", "I", 1, "concept", ["c-classify-extremum", "c-rolle-contradict", "c-second-derivative-test", "c-mvt-applies"]),
  slot("C4", "I", 1, "concept", ["c-integral-meaning", "c-riemann-estimate", "c-net-vs-total", "c-accumulation"]),
  slot("S1", "II", 3, "free", ["s-continuity-graph", "s-infinite-graph", "s-limit-table", "s-limits-graph"], true),
  slot("S2", "II", 4, "free", ["s-one-sided-infinite", "s-limit-factor", "s-limit-conjugate", "s-trig-squeeze"]),
  slot("S3", "II", 4, "free", ["s-epsilon-delta", "s-find-delta", "s-piecewise-continuous", "s-ivt"]),
  slot("S4", "II", 4, "free", ["s-limit-definition", "s-higher-derivatives", "s-derivative-graph", "s-differentiability"]),
  slot("S5", "II", 4, "free", ["s-quotient-trig", "s-chain-rule", "s-exp-log-derivative", "s-log-differentiation"]),
  slot("S6", "II", 4, "free", ["s-implicit-tangent", "s-inverse-function", "s-implicit-second", "s-inverse-trig-derivative"]),
  slot("S7", "II", 4, "free", ["s-mvt", "s-absolute-extrema-poly", "s-rolle", "s-absolute-extrema-trig"]),
  slot("S8", "II", 4, "free", ["s-epsilon-n", "s-asymptotes", "s-limit-neg-infinity", "s-limit-arctan-exp"]),
  slot("S9", "II", 3, "free", ["s-signs-graph", "s-sketch-conditions", "s-fprime-graph", "s-match-graphs"], true),
  slot("S10", "II", 4, "free", ["s-area-graph", "s-ftc1", "s-integral-properties", "s-ftc2"]),
  slot("S11", "II", 4, "free", ["s-log-exp-integral", "s-substitution-definite", "s-inverse-trig-integral", "s-substitution-indefinite"]),
  slot("T1", "III", 6, "free", ["t-ladder", "t-cone", "t-two-objects", "t-angle"]),
  slot("T2", "III", 7, "free", ["t-container", "t-fence", "t-distance", "t-revenue"]),
  slot("T3", "III", 7, "free", ["t-log-extrema", "t-polynomial-shape", "t-curve-sketch", "t-exp-shape"]),
  slot("T4", "III", 5, "free", ["t-newton-decimals", "t-linear-approximation", "t-differentials", "t-newton-exact"]),
  slot("T5", "III", 6, "free", ["t-particle-motion", "t-marginal", "t-population", "t-projectile"]),
  slot("T6", "III", 6, "free", ["t-riemann-formula", "t-net-change", "t-riemann-table", "t-average-value"]),
  slot("T7", "III", 7, "free", ["t-area-x", "t-area-split", "t-area-y", "t-area-numeric"]),
  slot("T8", "III", 6, "free", ["t-ivp-first", "t-ivp-second", "t-motion-ivp", "t-general-antiderivative"]),
];

/** Which part of the course a concept's section belongs to, for the points-per-chapter balance. */
export type CourseUnit = "limits" | "derivatives" | "applications" | "integration";

export function unitOfSection(section: string): CourseUnit {
  const [ch, sub] = section.split(".").map(Number);
  if (ch === 2) return "limits";
  if (ch === 3) return "derivatives";
  if (ch === 4 && sub < 10) return "applications";
  return "integration";
}

/** The points each unit gets on every practice final (the tests hold each final to these bounds). */
export const UNIT_POINT_BOUNDS: Readonly<Record<CourseUnit, readonly [number, number]>> = {
  limits: [12, 18],
  derivatives: [16, 22],
  applications: [34, 42],
  integration: [24, 30],
};

/**
 * A practice final's format, as the Final Exam Test's default settings: two hours (the real Final's
 * length), the questions that aren't true/false, the true/false statements, and their share of the
 * 100 points. The admin can change only the length; the rest always comes from FINAL_SLOTS.
 */
export const FINAL_FORMAT: TestFormat = {
  minutes: 120,
  problems: FINAL_SLOTS.filter((s) => s.kind !== "tf").length,
  tf: FINAL_SLOTS.filter((s) => s.kind === "tf").length,
  tfShare: FINAL_SLOTS.filter((s) => s.kind === "tf").reduce((m, s) => m + s.points, 0),
};