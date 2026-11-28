/** The typed-answer parser and checker (src/lib/math-expr.ts, src/lib/grade.ts) with real student inputs. */
import { describe, expect, it } from "vitest";
import type { AnswerKey } from "../content/exam-4-test";
import { gradeAnswer, gradeTrueFalse, previewTex } from "../src/lib/grade";
import { evaluate, parseExpr, toTex } from "../src/lib/math-expr";

const ev = (s: string, vars: Record<string, number> = {}) => evaluate(parseExpr(s), vars);

describe("parsing and evaluating", () => {
  it("reads calculator syntax with implicit multiplication", () => {
    expect(ev("2sqrt(2)/3")).toBeCloseTo((2 * Math.SQRT2) / 3, 12);
    expect(ev("(1/3)ln(26/7)")).toBeCloseTo(Math.log(26 / 7) / 3, 12);
    expect(ev("6+9pi/2")).toBeCloseTo(6 + (9 * Math.PI) / 2, 12);
    expect(ev("2x e^(cos(x^2))", { x: 0.7 })).toBeCloseTo(2 * 0.7 * Math.exp(Math.cos(0.49)), 12);
    expect(ev("x(x+1)", { x: 3 })).toBe(12);
    expect(ev("(x+1)(x-1)", { x: 3 })).toBe(8);
    expect(ev("-1/4")).toBe(-0.25);
    expect(ev("2^-1")).toBe(0.5);
    expect(ev("-2^2")).toBe(-4);
    expect(ev("2^3^2")).toBe(512);
  });

  it("reads function powers, inverse functions and functions without brackets", () => {
    expect(ev("sin^2(x)", { x: 0.4 })).toBeCloseTo(Math.sin(0.4) ** 2, 12);
    expect(ev("sin^2 x", { x: 0.4 })).toBeCloseTo(Math.sin(0.4) ** 2, 12);
    expect(ev("tan^-1(2t)", { t: 0.3 })).toBeCloseTo(Math.atan(0.6), 12);
    expect(ev("tan^{-1}(2t)", { t: 0.3 })).toBeCloseTo(Math.atan(0.6), 12);
    expect(ev("arctan(2t)", { t: 0.3 })).toBeCloseTo(Math.atan(0.6), 12);
    expect(ev("sin 2x", { x: 0.3 })).toBeCloseTo(Math.sin(0.6), 12);
    expect(ev("sin x cos x", { x: 0.3 })).toBeCloseTo(Math.sin(0.3) * Math.cos(0.3), 12);
    expect(ev("sinx", { x: 0.3 })).toBeCloseTo(Math.sin(0.3), 12);
    expect(ev("ln|x|", { x: -2 })).toBeCloseTo(Math.log(2), 12);
    expect(ev("ln x^2", { x: 3 })).toBeCloseTo(Math.log(9), 12);
    expect(ev("sqrt x", { x: 9 })).toBe(3);
  });

  it("accepts the symbols people paste or type", () => {
    expect(ev("π/4")).toBeCloseTo(Math.PI / 4, 12);
    expect(ev("√2 − 1")).toBeCloseTo(Math.SQRT2 - 1, 12);
    expect(ev("x²", { x: 3 })).toBe(9);
    expect(ev("sin θ", { theta: 0.5 })).toBeCloseTo(Math.sin(0.5), 12);
    expect(ev("2×3÷4")).toBe(1.5);
    expect(ev("x**3", { x: 2 })).toBe(8);
  });

  it("gives real odd roots of negatives and NaN outside a function's domain", () => {
    expect(ev("(-8)^(1/3)")).toBeCloseTo(-2, 12);
    expect(Number.isNaN(ev("ln(-1)"))).toBe(true);
    expect(Number.isNaN(ev("sqrt(-4)"))).toBe(true);
  });

  it("explains what it can't read", () => {
    expect(() => parseExpr("2+")).toThrow();
    expect(() => parseExpr("(2+3")).toThrow(/closing/);
    expect(() => parseExpr("2 + q")).toThrow(/variable/);
    expect(() => parseExpr("")).toThrow();
  });

  it("previews the input as TeX", () => {
    expect(toTex(parseExpr("2sqrt(2)/3"))).toBe("\\frac{2\\,\\sqrt{2}}{3}");
    expect(toTex(parseExpr("sin(x)^2/4"))).toBe("\\frac{\\sin^{2}\\left(x\\right)}{4}");
    expect(previewTex("x^2/2 + C")).toBe("\\frac{x^{2}}{2}+C");
    expect(previewTex("2+")).toBeNull();
  });
});

const num = (value: string, accept?: string[]): AnswerKey => ({ type: "number", value, ...(accept ? { accept } : {}) });

describe("checking answers", () => {
  it("accepts any exact form of a number, and rounded decimals with a reminder", () => {
    expect(gradeAnswer("(2sqrt(2)-1)/3", num("(2sqrt(2)-1)/3")).verdict).toBe("right");
    expect(gradeAnswer("2/3*sqrt(2) - 1/3", num("(2sqrt(2)-1)/3")).verdict).toBe("right");
    expect(gradeAnswer("46/3", num("46/3")).verdict).toBe("right");
    expect(gradeAnswer("15.333", num("46/3"))).toMatchObject({ verdict: "right", note: expect.stringMatching(/exact/) });
    // Three significant digits, correctly rounded, pass (with the reminder); a wrong rounding doesn't.
    expect(gradeAnswer("15.3", num("46/3")).verdict).toBe("right");
    expect(gradeAnswer("15.4", num("46/3")).verdict).toBe("wrong");
    expect(gradeAnswer("0.5", num("sqrt(2)-1")).verdict).toBe("wrong");
    expect(gradeAnswer("6.28", num("2pi")).verdict).toBe("right");
    expect(gradeAnswer("6", num("2pi")).verdict).toBe("wrong");
    expect(gradeAnswer("= 27/4", num("27/4")).verdict).toBe("right");
    expect(gradeAnswer("A = 6.75", num("27/4")).verdict).toBe("right");
  });

  it("takes the other accepted answers (problem 10's two readings)", () => {
    const key = num("-1/2", ["-1"]);
    expect(gradeAnswer("-1/2", key).verdict).toBe("right");
    expect(gradeAnswer("-1", key).verdict).toBe("right");
    expect(gradeAnswer("1/2", key).verdict).toBe("wrong");
  });

  it("marks antiderivatives right up to a constant, and reminds about + C", () => {
    const key: AnswerKey = { type: "antiderivative", expr: "sin(x^2)^2/4", var: "x", domain: [-2, 2] };
    expect(gradeAnswer("sin(x^2)^2/4 + C", key)).toMatchObject({ verdict: "right", note: null });
    // Three equivalent forms of problem 15's answer (sin²u/4 = 1/8 − cos(2u)/8).
    expect(gradeAnswer("-cos(2x^2)/8 + C", key).verdict).toBe("right");
    expect(gradeAnswer("-cos(2x^2)/16 + C", key).verdict).toBe("wrong");
    expect(gradeAnswer("-cos(x^2)^2/4 + C", key).verdict).toBe("right");
    expect(gradeAnswer("sin(x^2)^2/4", key)).toMatchObject({ verdict: "right", note: expect.stringMatching(/\+ C/) });
    expect(gradeAnswer("sin(x^2)^2/2 + C", key).verdict).toBe("wrong");
    expect(gradeAnswer("sin(t^2)^2/4 + C", key)).toMatchObject({ verdict: "wrong", note: expect.stringMatching(/variable/) });
  });

  it("accepts ln|x| where the key has ln x on a positive domain", () => {
    const key: AnswerKey = { type: "antiderivative", expr: "-1/ln(x)", var: "x", domain: [1.3, 6] };
    expect(gradeAnswer("-1/ln|x| + C", key).verdict).toBe("right");
    expect(gradeAnswer("1/ln(x) + C", key).verdict).toBe("wrong");
  });

  it("checks functions exactly (no constant allowed)", () => {
    const key: AnswerKey = { type: "function", expr: "sin(x)+tan(x)+1", var: "x", domain: [-1.2, 1.2] };
    expect(gradeAnswer("1 + sin x + tan x", key).verdict).toBe("right");
    expect(gradeAnswer("sin(x)+tan(x)", key).verdict).toBe("wrong");
    expect(gradeAnswer("sin(x)+tan(x)+1+C", key).verdict).toBe("wrong");
  });

  it("works with θ as the variable", () => {
    const key: AnswerKey = { type: "antiderivative", expr: "sin(theta)-sin(theta)^3/3", var: "theta", domain: [-1.5, 1.5] };
    expect(gradeAnswer("sinθ - sin^3θ/3 + C", key).verdict).toBe("right");
    expect(gradeAnswer("sin(theta) - (1/3)sin(theta)^3 + C", key).verdict).toBe("right");
  });

  it("says when it can't read the input instead of marking it wrong", () => {
    expect(gradeAnswer("", num("1")).verdict).toBe("unreadable");
    expect(gradeAnswer("2 +* 3", num("1")).verdict).toBe("unreadable");
    expect(gradeAnswer("x", num("1"))).toMatchObject({ verdict: "wrong", note: expect.stringMatching(/number/) });
  });

  it("grades true/false picks", () => {
    expect(gradeTrueFalse(true, { type: "tf", truth: true })).toBe("right");
    expect(gradeTrueFalse(false, { type: "tf", truth: true })).toBe("wrong");
    expect(gradeTrueFalse(null, { type: "tf", truth: true })).toBe("unreadable");
  });
});
