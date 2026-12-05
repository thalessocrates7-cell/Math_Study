/**
 * Shared by the practice tests' unit tests (tests/exam4-test.test.ts, tests/final-test.test.ts): does an
 * answer key agree with the problem's SymPy-verified checks? The checks are proved by
 * `npm run content:check`; comparing each key with them means a typo in a key can't mark right answers
 * wrong.
 */
import type { AnswerKey, Check, ProblemSeed } from "../content/index";
import { evaluate, parseExpr } from "../src/lib/math-expr";

/** SymPy syntax (the checks) to the calculator syntax math-expr reads. */
export function fromSympy(s: string): string {
  return s
    .replace(/Rational\((-?\d+),\s*(\d+)\)/g, "($1/$2)")
    .replace(/\*\*/g, "^")
    .replace(/\bAbs\(/g, "abs(")
    .replace(/\bE\b/g, "e")
    .replace(/\blog\(/g, "ln(");
}

export function checksOf(p: ProblemSeed): Check[] {
  return Array.isArray(p.check) ? p.check : [p.check];
}

function tryEval(src: string, vars: Record<string, number> = {}): number | null {
  try {
    const v = evaluate(parseExpr(fromSympy(src)), vars);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** Whether a key agrees with one of the problem's SymPy-verified checks. */
export function keyAgrees(key: Exclude<AnswerKey, { type: "tf" }>, p: ProblemSeed): boolean {
  const checks = checksOf(p);
  if (key.type === "number") {
    const want = [key.value, ...(key.accept ?? [])].map((v) => evaluate(parseExpr(v)));
    const have = checks.flatMap((c) => (c.kind === "definite" || c.kind === "value" ? [tryEval(c.value)] : [])).filter((v): v is number => v !== null);
    return want.every((w) => have.some((h) => Math.abs(h - w) < 1e-9 * Math.max(1, Math.abs(w))));
  }
  const v = key.var ?? "x";
  const k = parseExpr(key.expr);
  const [lo, hi] = key.domain ?? [-2, 2];
  const candidates = checks.flatMap((c) => (c.kind === "antiderivative" ? [c.F] : c.kind === "ivp" ? [c.F] : c.kind === "derivative" ? [c.value] : []));
  return candidates.some((cand) => {
    let offset: number | null = null;
    let points = 0;
    for (let i = 0; i < 9; i++) {
      const x = lo + ((hi - lo) * (i + 0.37)) / 9;
      const a = evaluate(k, { [v]: x });
      const b = tryEval(cand, { [v]: x });
      if (!Number.isFinite(a) || b === null) continue;
      const d = a - b;
      if (key.type === "function" && Math.abs(d) > 1e-7 * Math.max(1, Math.abs(a))) return false;
      if (key.type === "antiderivative") {
        if (offset === null) offset = d;
        else if (Math.abs(d - offset) > 1e-7 * Math.max(1, Math.abs(a))) return false;
      }
      points++;
    }
    return points >= 5;
  });
}
