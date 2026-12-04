/**
 * Checks a typed answer against a practice test's answer key (content/practice-test.ts). Numeric, so
 * equivalent forms pass: 2sqrt(2)/4 for sqrt(2)/2, sin(x^2)^2/4 or -cos(2x^2)/16 for the same
 * antiderivative. Pure and dependency-free: the practice page uses it for instant feedback, and the
 * mock exam grades with it on the server.
 */
import type { AnswerKey } from "../../content/practice-test";
import { evaluate, type Node, ParseError, parseExpr, stripConstant, toTex, variablesOf } from "./math-expr";

export type Verdict = "right" | "wrong" | "unreadable";

export type GradeResult = {
  verdict: Verdict;
  /** A short note for the student (why it was marked, or what to fix). */
  note: string | null;
  /** How the input was read, as TeX (null when it couldn't be read). */
  tex: string | null;
};

const REL = 1e-7;

function close(a: number, b: number, tol = REL): boolean {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

/** Points spread across the domain, offset so they avoid "nice" values like 0, π/2 and 1. */
function samplePoints([lo, hi]: [number, number], n = 11): number[] {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) pts.push(lo + ((hi - lo) * (i + 0.37)) / n);
  return pts;
}

function parseKey(src: string): Node {
  // Keys are written by us; a bad key is a bug, so let it throw.
  return parseExpr(src);
}

type Parsed = { node: Node; hadC: boolean } | { error: string };

function parseAnswer(raw: string): Parsed {
  const trimmed = raw.trim();
  if (!trimmed) return { error: "Type an answer first." };
  // "= 9/2" or "A = 9/2": keep what follows the last equals sign.
  const afterEq = trimmed.includes("=") ? trimmed.slice(trimmed.lastIndexOf("=") + 1).trim() : trimmed;
  const { text, hadC } = stripConstant(afterEq);
  try {
    return { node: parseExpr(text), hadC };
  } catch (e) {
    return { error: e instanceof ParseError ? `${e.message}.` : "I couldn't read that." };
  }
}

/**
 * True when the typed text is a plain decimal like 6.28 or -0.785 that matches `exact` when
 * rounded to the decimals given (at least 3 significant digits). The exam wants exact answers, so
 * this is reported as right with a reminder.
 */
function roundedMatch(text: string, exact: number): boolean {
  const m = /^\s*(-?)(\d*)\.(\d+)\s*$/.exec(text);
  if (!m) return false;
  const digits = (m[2].replace(/^0+/, "") + m[3]).replace(/^0+/, "");
  if (digits.length < 3) return false;
  const typed = Number(text);
  const places = m[3].length;
  return Math.abs(typed - exact) <= 0.5 * 10 ** -places + 1e-12;
}

function gradeNumber(raw: string, node: Node, key: { value: string; accept?: string[] }): GradeResult {
  const tex = toTex(node);
  const vars = variablesOf(node);
  if (vars.size > 0) return { verdict: "wrong", note: `The answer is a number, but yours has ${[...vars].join(", ")} in it.`, tex };
  const v = evaluate(node);
  if (!Number.isFinite(v)) return { verdict: "wrong", note: "That doesn't come out to a real number.", tex };
  const targets = [key.value, ...(key.accept ?? [])].map((s) => evaluate(parseKey(s)));
  if (targets.some((tv) => close(v, tv))) return { verdict: "right", note: null, tex };
  const answerText = raw.includes("=") ? raw.slice(raw.lastIndexOf("=") + 1) : raw;
  if (targets.some((tv) => roundedMatch(stripConstant(answerText).text, tv))) {
    return { verdict: "right", note: "Right when rounded. On the exam, give the exact form.", tex };
  }
  return { verdict: "wrong", note: null, tex };
}

function gradeFunction(node: Node, hadC: boolean, key: { expr: string; var?: string; domain?: [number, number] }, upToConstant: boolean): GradeResult {
  const tex = toTex(node);
  const v = key.var ?? "x";
  const extra = [...variablesOf(node)].filter((x) => x !== v);
  if (extra.length > 0) {
    return { verdict: "wrong", note: `Use ${v === "theta" ? "θ" : v} as the variable (your answer has ${extra.map((x) => (x === "theta" ? "θ" : x)).join(", ")}).`, tex };
  }
  const k = parseKey(key.expr);
  const pairs: Array<[number, number]> = [];
  for (const p of samplePoints(key.domain ?? [-2, 2])) {
    const kv = evaluate(k, { [v]: p });
    if (!Number.isFinite(kv)) continue;
    const sv = evaluate(node, { [v]: p });
    if (!Number.isFinite(sv)) return { verdict: "wrong", note: null, tex };
    pairs.push([sv, kv]);
  }
  if (pairs.length < 4) return { verdict: "unreadable", note: "This answer couldn't be checked automatically. Compare it with the answer instead.", tex };
  const scale = Math.max(1, ...pairs.map(([s, kv]) => Math.max(Math.abs(s), Math.abs(kv))));
  const d0 = pairs[0][0] - pairs[0][1];
  const ok = upToConstant
    ? pairs.every(([s, kv]) => Math.abs(s - kv - d0) <= 1e-6 * scale)
    : pairs.every(([s, kv]) => close(s, kv, 1e-6));
  if (!ok) return { verdict: "wrong", note: null, tex };
  if (upToConstant && !hadC) return { verdict: "right", note: "Right. Don't forget the + C on the exam.", tex };
  if (!upToConstant && hadC) return { verdict: "wrong", note: "This one has no + C: use the given value to find the constant.", tex };
  return { verdict: "right", note: null, tex };
}

/** Grades a typed answer. True/false keys are graded by gradeTrueFalse instead. */
export function gradeAnswer(raw: string, key: AnswerKey): GradeResult {
  if (key.type === "tf") return { verdict: "unreadable", note: "Pick True or False.", tex: null };
  const parsed = parseAnswer(raw);
  if ("error" in parsed) return { verdict: "unreadable", note: parsed.error, tex: null };
  if (key.type === "number") return gradeNumber(raw, parsed.node, key);
  return gradeFunction(parsed.node, parsed.hadC, key, key.type === "antiderivative");
}

export function gradeTrueFalse(choice: boolean | null | undefined, key: AnswerKey): Verdict {
  if (key.type !== "tf" || typeof choice !== "boolean") return "unreadable";
  return choice === key.truth ? "right" : "wrong";
}

/** How the input reads, for the live preview (null while it can't be read yet). */
export function previewTex(raw: string): string | null {
  const parsed = parseAnswer(raw);
  if ("error" in parsed) return null;
  return toTex(parsed.node) + (parsed.hadC ? "+C" : "");
}
