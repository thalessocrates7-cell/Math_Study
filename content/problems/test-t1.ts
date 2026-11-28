import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T1: antiderivatives and initial-value problems.
// Review sheet Problem 1 is the site's 4.10-501 (the same problem), so it isn't repeated here.
// These exam-style problems are original to this site, a step harder than the review sheet.

export default sectionProblems("T1", [
  {
    n: "v1", d: "Ch", c: ["second-derivative", "ivp"],
    q: t`Solve the initial-value problem.
$$f''(x)=6x-\sin x,\qquad f'(0)=2,\qquad f(0)=1$$`,
    hints: [
      t`Integrate twice. Use $f'(0)=2$ to find the first constant before you integrate again.`,
      t`$f'(x)=3x^2+\cos x+C_1$. Careful: $\cos0=1$, not $0$.`,
    ],
    a: t`$f(x)=x^3+\sin x+x+1$`,
    steps: [
      ["Integrate once", t`$f'(x)=\int\left(6x-\sin x\right)dx=3x^2+\cos x+C_1$`],
      ["Use f′(0) = 2", t`$f'(0)=0+\cos0+C_1=1+C_1=2$, so $C_1=1$ and $f'(x)=3x^2+\cos x+1$.`],
      ["Integrate again", t`$f(x)=\int\left(3x^2+\cos x+1\right)dx=x^3+\sin x+x+C_2$`],
      ["Use f(0) = 1", t`$f(0)=0+0+0+C_2=1$, so $C_2=1$ and $f(x)=x^3+\sin x+x+1$.`],
    ],
    check: [
      { kind: "ivp", df: "6*x - sin(x)", F: "x**3 + sin(x) + x + 1", x0: "0", y0: "1", order: 2 },
      { kind: "derivative", expr: "x**3 + sin(x) + x + 1", value: "3*x**2 + cos(x) + 1" },
      { kind: "value", expr: "3*0**2 + cos(0) + 1", value: "2" },
    ],
  },
  {
    n: "v2", d: "C", c: ["ivp"],
    q: t`Solve the initial-value problem for $x>0$.
$$f'(x)=2e^{2x}-\frac{4}{x},\qquad f(1)=e^2+3$$`,
    hints: [
      t`$\int e^{2x}\,dx=\frac12e^{2x}+C$ and $\int\frac1x\,dx=\ln|x|+C$ (here $x>0$, so $\ln x$).`,
      t`At $x=1$, $\ln1=0$.`,
    ],
    a: t`$f(x)=e^{2x}-4\ln x+3$`,
    steps: [
      ["Antiderivative", t`$f(x)=\int\left(2e^{2x}-\frac4x\right)dx=e^{2x}-4\ln x+C$ (for $x>0$).`],
      ["Use f(1)", t`$f(1)=e^2-4\ln1+C=e^2+C=e^2+3$, so $C=3$.`],
      ["Answer", t`$f(x)=e^{2x}-4\ln x+3$`],
    ],
    check: { kind: "ivp", df: "2*exp(2*x) - 4/x", F: "exp(2*x) - 4*log(x) + 3", x0: "1", y0: "exp(2) + 3" },
  },
  {
    n: "v3", d: "C", c: ["ivp"],
    q: t`Solve the initial-value problem.
$$f'(x)=\sec x\tan x-2\cos x,\qquad f\!\left(\frac{\pi}{3}\right)=1$$`,
    hints: [
      t`Which function has derivative $\sec x\tan x$?`,
      t`$\sec\frac\pi3=2$ and $\sin\frac\pi3=\frac{\sqrt3}{2}$.`,
    ],
    a: t`$f(x)=\sec x-2\sin x+\sqrt3-1$`,
    steps: [
      ["Antiderivative", t`$\frac{d}{dx}\sec x=\sec x\tan x$, so $f(x)=\sec x-2\sin x+C$.`],
      ["Use f(π/3) = 1", t`$f\left(\frac\pi3\right)=2-2\cdot\frac{\sqrt3}{2}+C=2-\sqrt3+C=1$, so $C=\sqrt3-1$.`],
      ["Answer", t`$f(x)=\sec x-2\sin x+\sqrt3-1$`],
    ],
    check: { kind: "ivp", df: "sec(x)*tan(x) - 2*cos(x)", F: "sec(x) - 2*sin(x) + sqrt(3) - 1", x0: "pi/3", y0: "1" },
  },
  {
    n: "v4", d: "C", c: ["rewrite-first", "ivp"],
    q: t`Solve the initial-value problem for $x>0$.
$$f'(x)=\frac{\left(x^2+1\right)^2}{x^2},\qquad f(1)=2$$`,
    hints: [
      t`Expand the top, then divide each term by $x^2$ before integrating.`,
      t`$\frac{x^4+2x^2+1}{x^2}=x^2+2+x^{-2}$`,
    ],
    a: t`$f(x)=\dfrac{x^3}{3}+2x-\dfrac1x+\dfrac23$`,
    steps: [
      ["Rewrite", t`$\frac{\left(x^2+1\right)^2}{x^2}=\frac{x^4+2x^2+1}{x^2}=x^2+2+x^{-2}$`],
      ["Antiderivative", t`$f(x)=\frac{x^3}{3}+2x-x^{-1}+C=\frac{x^3}{3}+2x-\frac1x+C$`],
      ["Use f(1) = 2", t`$f(1)=\frac13+2-1+C=\frac43+C=2$, so $C=\frac23$.`],
      ["Answer", t`$f(x)=\frac{x^3}{3}+2x-\frac1x+\frac23$`],
    ],
    check: { kind: "ivp", df: "(x**2 + 1)**2/x**2", F: "x**3/3 + 2*x - 1/x + Rational(2, 3)", x0: "1", y0: "2" },
  },
]);
