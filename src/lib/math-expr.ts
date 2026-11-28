/**
 * A small parser for typed math answers ("calculator syntax"), with a numeric evaluator and a TeX
 * preview so the student sees how their input was read. No dependencies, so it runs in the browser
 * (live preview) and on the server (grading) alike.
 *
 * Accepted: numbers (2, 0.5, .5), + - * / ^ (and **), parentheses ( ) [ ] { }, absolute value |x|,
 * implicit multiplication (2x, 2sqrt(3), x(x+1), (x+1)(x-1)), the constants pi (π) and e, and the
 * functions sin cos tan sec csc cot, asin/arcsin acos/arccos atan/arctan (and sin^-1 etc.),
 * sinh cosh tanh, sqrt (√), exp, ln, log (natural log, as in calculus), abs.
 * A function without parentheses takes the product that follows it: "sin 2x" is sin(2x) and
 * "sin x cos x" is sin(x)·cos(x). "sin^2(x)" is (sin x)².
 */

export type Node =
  | { t: "num"; v: number; text: string }
  | { t: "const"; name: "pi" | "e" }
  | { t: "var"; name: string }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Node; b: Node }
  | { t: "fn"; name: FnName; a: Node };

export type FnName =
  | "sin"
  | "cos"
  | "tan"
  | "sec"
  | "csc"
  | "cot"
  | "asin"
  | "acos"
  | "atan"
  | "asec"
  | "acsc"
  | "acot"
  | "sinh"
  | "cosh"
  | "tanh"
  | "sqrt"
  | "exp"
  | "ln"
  | "abs";

const FN_ALIASES: Record<string, FnName> = {
  sin: "sin",
  cos: "cos",
  tan: "tan",
  sec: "sec",
  csc: "csc",
  cot: "cot",
  asin: "asin",
  acos: "acos",
  atan: "atan",
  asec: "asec",
  acsc: "acsc",
  acot: "acot",
  arcsin: "asin",
  arccos: "acos",
  arctan: "atan",
  arcsec: "asec",
  arccsc: "acsc",
  arccot: "acot",
  sinh: "sinh",
  cosh: "cosh",
  tanh: "tanh",
  sqrt: "sqrt",
  exp: "exp",
  ln: "ln",
  log: "ln",
  abs: "abs",
};

const INVERSE: Partial<Record<FnName, FnName>> = { sin: "asin", cos: "acos", tan: "atan", sec: "asec", csc: "acsc", cot: "acot" };

/** Variables an answer may use. */
export const VARIABLES = ["x", "t", "theta", "u", "y"] as const;

/** Names matched greedily, longest first, so "arctan" beats "a", "theta" beats "t", "sinx" is sin x. */
const WORDS = [...Object.keys(FN_ALIASES), "theta", "pi"].sort((a, b) => b.length - a.length);

type Tok =
  | { k: "num"; v: number; text: string }
  | { k: "name"; v: string }
  | { k: "op"; v: "+" | "-" | "*" | "/" | "^" }
  | { k: "open" }
  | { k: "close" }
  | { k: "bar" }
  | { k: "comma" };

export class ParseError extends Error {}

const SUPERSCRIPTS: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

/** Unicode and keyboard variants to the plain form the tokenizer reads. */
export function normalizeInput(raw: string): string {
  // Superscripts first: NFKC would turn "x²" into "x2" (x times 2).
  let s = raw.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUPERSCRIPTS[c]).join("")})`);
  s = s.normalize("NFKC");
  s = s
    .replace(/π/g, "pi")
    .replace(/θ/g, "theta")
    .replace(/√/g, "sqrt")
    .replace(/[×·⋅∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–—]/g, "-")
    .replace(/\*\*/g, "^");
  return s;
}

/** Removes a trailing "+ C" (the constant of integration). Returns the rest and whether one was there. */
export function stripConstant(raw: string): { text: string; hadC: boolean } {
  const m = /\+\s*[cC]\s*$/.exec(raw);
  return m ? { text: raw.slice(0, m.index).trimEnd(), hadC: true } : { text: raw, hadC: false };
}

function tokenize(input: string): Tok[] {
  const s = normalizeInput(input).toLowerCase();
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new ParseError(`Unexpected "${c}"`);
      const v = Number(m[1]);
      if (!Number.isFinite(v)) throw new ParseError(`Bad number "${m[1]}"`);
      out.push({ k: "num", v, text: m[1] });
      i += m[1].length;
      continue;
    }
    if (/[a-z]/.test(c)) {
      const rest = s.slice(i);
      const word = WORDS.find((w) => rest.startsWith(w));
      if (word) {
        out.push({ k: "name", v: word });
        i += word.length;
      } else {
        out.push({ k: "name", v: c });
        i++;
      }
      continue;
    }
    if ("+-*/^".includes(c)) {
      out.push({ k: "op", v: c as "+" | "-" | "*" | "/" | "^" });
      i++;
      continue;
    }
    if ("([{".includes(c)) {
      out.push({ k: "open" });
      i++;
      continue;
    }
    if (")]}".includes(c)) {
      out.push({ k: "close" });
      i++;
      continue;
    }
    if (c === "|") {
      out.push({ k: "bar" });
      i++;
      continue;
    }
    if (c === ",") {
      out.push({ k: "comma" });
      i++;
      continue;
    }
    throw new ParseError(`"${c}" isn't something I can read`);
  }
  return out;
}

class Parser {
  private i = 0;
  private absDepth = 0;
  constructor(private toks: Tok[]) {}

  parse(): Node {
    if (this.toks.length === 0) throw new ParseError("Type an answer first");
    const n = this.expr();
    if (this.i < this.toks.length) throw new ParseError("Something is left over at the end. Check the brackets");
    return n;
  }

  private peek(): Tok | undefined {
    return this.toks[this.i];
  }

  private expr(): Node {
    let a = this.term();
    for (;;) {
      const p = this.peek();
      if (p?.k === "op" && (p.v === "+" || p.v === "-")) {
        this.i++;
        a = { t: "bin", op: p.v, a, b: this.term() };
      } else return a;
    }
  }

  /** Can the next token start a factor (for implicit multiplication)? */
  private startsFactor(): boolean {
    const p = this.peek();
    if (!p) return false;
    if (p.k === "num" || p.k === "name" || p.k === "open") return true;
    // A bar starts a new |...| only when we aren't inside one (inside, it closes).
    return p.k === "bar" && this.absDepth === 0;
  }

  private term(): Node {
    let a = this.unary();
    for (;;) {
      const p = this.peek();
      if (p?.k === "op" && (p.v === "*" || p.v === "/")) {
        this.i++;
        a = { t: "bin", op: p.v, a, b: this.unary() };
      } else if (this.startsFactor()) {
        a = { t: "bin", op: "*", a, b: this.power() };
      } else return a;
    }
  }

  private unary(): Node {
    const p = this.peek();
    if (p?.k === "op" && (p.v === "-" || p.v === "+")) {
      this.i++;
      const a = this.unary();
      return p.v === "-" ? { t: "neg", a } : a;
    }
    return this.power();
  }

  private power(): Node {
    const base = this.primary();
    const p = this.peek();
    if (p?.k === "op" && p.v === "^") {
      this.i++;
      // Right-associative, and the exponent may carry its own sign: 2^-x, x^-1.
      return { t: "bin", op: "^", a: base, b: this.unary() };
    }
    return base;
  }

  private group(): Node {
    // Called after an opening bracket.
    const n = this.expr();
    if (this.peek()?.k !== "close") throw new ParseError("A bracket is missing its closing )");
    this.i++;
    return n;
  }

  private primary(): Node {
    const p = this.peek();
    if (!p) throw new ParseError("The answer ends too early");
    if (p.k === "num") {
      this.i++;
      return { t: "num", v: p.v, text: p.text };
    }
    if (p.k === "open") {
      this.i++;
      return this.group();
    }
    if (p.k === "bar") {
      this.i++;
      this.absDepth++;
      const n = this.expr();
      this.absDepth--;
      if (this.peek()?.k !== "bar") throw new ParseError("An absolute value is missing its closing |");
      this.i++;
      return { t: "fn", name: "abs", a: n };
    }
    if (p.k === "name") {
      this.i++;
      if (p.v === "pi") return { t: "const", name: "pi" };
      if (p.v === "e") return { t: "const", name: "e" };
      const fn = FN_ALIASES[p.v];
      if (fn) return this.call(fn);
      if ((VARIABLES as readonly string[]).includes(p.v)) return { t: "var", name: p.v };
      throw new ParseError(`"${p.v}" isn't a variable here`);
    }
    if (p.k === "close") throw new ParseError("There's a ) without a matching (");
    if (p.k === "comma") throw new ParseError("Commas aren't needed: type one answer");
    throw new ParseError("Something is missing before this operator");
  }

  /** A function, after its name: optional ^n (or ^-1 for the inverse), then its argument. */
  private call(name: FnName): Node {
    let fname = name;
    let outer: Node | null = null;
    const p = this.peek();
    if (p?.k === "op" && p.v === "^") {
      this.i++;
      const neg = this.peek()?.k === "op" && (this.peek() as { v: string }).v === "-";
      if (neg) this.i++;
      const q = this.peek();
      let expTok: Node;
      if (q?.k === "num") {
        this.i++;
        expTok = { t: "num", v: q.v, text: q.text };
      } else if (q?.k === "open") {
        this.i++;
        expTok = this.group();
      } else throw new ParseError(`Put a number after ${name}^`);
      // sin^-1 and sin^(-1) both mean the inverse function, as in tan^{-1}(2t).
      const minusOne =
        (neg && expTok.t === "num" && expTok.v === 1) || (!neg && expTok.t === "neg" && expTok.a.t === "num" && expTok.a.v === 1);
      if (minusOne && INVERSE[name]) fname = INVERSE[name]!;
      else outer = neg ? { t: "neg", a: expTok } : expTok;
    }
    const arg = this.argument();
    const call: Node = { t: "fn", name: fname, a: arg };
    return outer ? { t: "bin", op: "^", a: call, b: outer } : call;
  }

  private argument(): Node {
    const p = this.peek();
    if (p?.k === "open") {
      this.i++;
      return this.group();
    }
    if (p?.k === "bar" && this.absDepth === 0) return this.primary();
    // No brackets: the product of plain factors that follows (numbers, variables, constants, powers),
    // stopping at the next function, so "sin 2x" is sin(2x) and "sin x cos x" is sin(x)·cos(x).
    if (!p || (p.k !== "num" && p.k !== "name")) throw new ParseError("A function needs something to act on, like sin(x)");
    let a = this.plainPower();
    for (;;) {
      const q = this.peek();
      if (q?.k === "num" || (q?.k === "name" && !FN_ALIASES[q.v])) a = { t: "bin", op: "*", a, b: this.plainPower() };
      else return a;
    }
  }

  private plainPower(): Node {
    const p = this.peek()!;
    if (p.k === "name" && FN_ALIASES[p.v]) {
      // "ln sqrt x": a function as the argument of a function.
      this.i++;
      return this.call(FN_ALIASES[p.v]);
    }
    return this.power();
  }
}

export function parseExpr(input: string): Node {
  return new Parser(tokenize(input)).parse();
}

/** The variables an expression uses. */
export function variablesOf(n: Node, out = new Set<string>()): Set<string> {
  switch (n.t) {
    case "var":
      out.add(n.name);
      break;
    case "neg":
    case "fn":
      variablesOf(n.a, out);
      break;
    case "bin":
      variablesOf(n.a, out);
      variablesOf(n.b, out);
      break;
  }
  return out;
}

/** Evaluates with real numbers. Anything undefined (ln of a negative, 1/0) gives NaN or ±Infinity. */
export function evaluate(n: Node, vars: Record<string, number> = {}): number {
  switch (n.t) {
    case "num":
      return n.v;
    case "const":
      return n.name === "pi" ? Math.PI : Math.E;
    case "var":
      return n.name in vars ? vars[n.name] : Number.NaN;
    case "neg":
      return -evaluate(n.a, vars);
    case "bin": {
      const a = evaluate(n.a, vars);
      const b = evaluate(n.b, vars);
      switch (n.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return a / b;
        case "^":
          return realPow(a, b);
      }
      break;
    }
    case "fn": {
      const a = evaluate(n.a, vars);
      switch (n.name) {
        case "sin":
          return Math.sin(a);
        case "cos":
          return Math.cos(a);
        case "tan":
          return Math.tan(a);
        case "sec":
          return 1 / Math.cos(a);
        case "csc":
          return 1 / Math.sin(a);
        case "cot":
          return Math.cos(a) / Math.sin(a);
        case "asin":
          return Math.asin(a);
        case "acos":
          return Math.acos(a);
        case "atan":
          return Math.atan(a);
        case "asec":
          return Math.acos(1 / a);
        case "acsc":
          return Math.asin(1 / a);
        case "acot":
          return Math.atan(1 / a);
        case "sinh":
          return Math.sinh(a);
        case "cosh":
          return Math.cosh(a);
        case "tanh":
          return Math.tanh(a);
        case "sqrt":
          return a < 0 ? Number.NaN : Math.sqrt(a);
        case "exp":
          return Math.exp(a);
        case "ln":
          return a <= 0 ? Number.NaN : Math.log(a);
        case "abs":
          return Math.abs(a);
      }
    }
  }
  return Number.NaN;
}

/** a^b for reals, including odd roots of negatives ((-8)^(1/3) = -2), which Math.pow refuses. */
function realPow(a: number, b: number): number {
  if (a >= 0 || Number.isInteger(b)) return Math.pow(a, b);
  // b = p/q with q odd (checked up to a small denominator): a real root exists.
  for (let q = 3; q <= 15; q += 2) {
    const p = Math.round(b * q);
    if (Math.abs(p / q - b) < 1e-12) return (p % 2 === 0 ? 1 : -1) * Math.pow(-a, b);
  }
  return Number.NaN;
}

// ---------------------------------------------------------------- TeX preview

const PREC = { "+": 1, "-": 1, "*": 2, "/": 2, neg: 3, "^": 4, atom: 5 } as const;

function prec(n: Node): number {
  if (n.t === "bin") return PREC[n.op];
  if (n.t === "neg") return PREC.neg;
  return PREC.atom;
}

const FN_TEX: Record<FnName, string> = {
  sin: "\\sin",
  cos: "\\cos",
  tan: "\\tan",
  sec: "\\sec",
  csc: "\\csc",
  cot: "\\cot",
  asin: "\\sin^{-1}",
  acos: "\\cos^{-1}",
  atan: "\\tan^{-1}",
  asec: "\\sec^{-1}",
  acsc: "\\csc^{-1}",
  acot: "\\cot^{-1}",
  sinh: "\\sinh",
  cosh: "\\cosh",
  tanh: "\\tanh",
  sqrt: "\\sqrt",
  exp: "\\exp",
  ln: "\\ln",
  abs: "",
};

function wrap(s: string): string {
  return `\\left(${s}\\right)`;
}

/** Starts with a digit (so "2·3" needs a dot, not juxtaposition). */
function leadsWithDigit(n: Node): boolean {
  if (n.t === "num") return true;
  if (n.t === "bin") return leadsWithDigit(n.a);
  return false;
}

export function toTex(n: Node): string {
  switch (n.t) {
    case "num":
      return n.text;
    case "const":
      return n.name === "pi" ? "\\pi" : "e";
    case "var":
      return n.name === "theta" ? "\\theta" : n.name;
    case "neg": {
      const inner = toTex(n.a);
      return `-${prec(n.a) <= PREC["-"] ? wrap(inner) : inner}`;
    }
    case "fn": {
      if (n.name === "abs") return `\\left|${toTex(n.a)}\\right|`;
      if (n.name === "sqrt") return `\\sqrt{${toTex(n.a)}}`;
      return `${FN_TEX[n.name]}${wrap(toTex(n.a))}`;
    }
    case "bin": {
      if (n.op === "/") return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
      if (n.op === "^") {
        // (sin x)^2 reads best as sin^2 x.
        if (n.a.t === "fn" && n.a.name !== "abs" && n.a.name !== "sqrt" && n.b.t === "num") {
          return `${FN_TEX[n.a.name]}^{${n.b.text}}${wrap(toTex(n.a.a))}`;
        }
        const base = prec(n.a) < PREC.atom || n.a.t === "fn" ? wrap(toTex(n.a)) : toTex(n.a);
        return `${base}^{${toTex(n.b)}}`;
      }
      const a = prec(n.a) < PREC[n.op] ? wrap(toTex(n.a)) : toTex(n.a);
      // Subtraction needs brackets around a sum on its right: a - (b + c).
      const needB = n.op === "-" ? prec(n.b) <= PREC["-"] : prec(n.b) < PREC[n.op];
      const b = needB ? wrap(toTex(n.b)) : toTex(n.b);
      if (n.op === "*") return leadsWithDigit(n.b) || b.startsWith("-") ? `${a}\\cdot ${b}` : `${a}\\,${b}`;
      return `${a}${n.op}${b}`;
    }
  }
}
