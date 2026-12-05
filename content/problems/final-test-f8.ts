import { sectionProblems, t } from "../helpers";
import { exam4SheetCopy } from "./exam4-sheet";

// Final Exam Test, F8: antiderivatives, Riemann sums, definite integrals and the Fundamental Theorem.
// e4r1–e4r11 are Problems 1–11 of the instructor's "Review Problems for Exam #4", copied with their
// hints and solutions (see exam4-sheet.ts). The v-problems are original exam-style problems.

/** The skill each copied sheet problem practices (tags from the F8 section). */
const SHEET_SKILLS: Record<number, string[]> = {
  1: ["antiderivatives"],
  2: ["riemann-sums"],
  3: ["riemann-sums"],
  4: ["riemann-sums", "definite-integrals"],
  5: ["definite-integrals"],
  6: ["definite-integrals"],
  7: ["definite-integrals"],
  8: ["definite-integrals"],
  9: ["ftc"],
  10: ["ftc"],
  11: ["ftc", "definite-integrals"],
};

const copies = Object.entries(SHEET_SKILLS).map(([sheet, skills]) => exam4SheetCopy(Number(sheet), "F8", skills));

export default [
  ...copies,
  ...sectionProblems("F8", [
    {
      n: "v1", d: "C", c: ["antiderivatives"],
      q: t`Find $f(x)$.
$$f''(x)=12x^2+4\cos(2x),\qquad f'(0)=3,\qquad f(0)=0$$`,
      hints: [
        t`Antidifferentiate twice, with a new constant each time. Use the first condition right after the first step.`,
        t`$f'(x)=4x^3+2\sin(2x)+C$, and $f'(0)=3$ gives $C=3$. Then $f(x)=x^4-\cos(2x)+3x+D$.`,
      ],
      a: t`$f(x)=x^4-\cos(2x)+3x+1$`,
      steps: [
        ["First antiderivative", t`$f'(x)=4x^3+2\sin(2x)+C$ (check: the derivative of $2\sin(2x)$ is $4\cos(2x)$).`],
        ["Use f′(0) = 3", t`$0+0+C=3$, so $f'(x)=4x^3+2\sin(2x)+3$.`],
        ["Second antiderivative", t`$f(x)=x^4-\cos(2x)+3x+D$ (the derivative of $-\cos(2x)$ is $2\sin(2x)$).`],
        ["Use f(0) = 0", t`$0-\cos0+0+D=0$, so $D=1$ and $f(x)=x^4-\cos(2x)+3x+1$.`],
      ],
      check: [
        { kind: "ivp", df: "12*x**2 + 4*cos(2*x)", F: "x**4 - cos(2*x) + 3*x + 1", x0: "0", y0: "0", order: 2 },
        { kind: "value", expr: "diff(x**4 - cos(2*x) + 3*x + 1, x).subs(x, 0)", value: "3" },
      ],
    },
    {
      n: "v2", d: "C", c: ["riemann-sums", "definite-integrals"],
      q: t`Write the limit as a definite integral, then evaluate it.
$$\lim_{n\to\infty}\sum_{i=1}^{n}\frac{\pi}{2n}\cos\left(\frac{i\pi}{2n}\right)$$`,
      hints: [
        t`A right-endpoint sum is $\displaystyle\sum_{i=1}^n f(x_i)\,\Delta x$ with $x_i=a+i\,\Delta x$. Here $\Delta x=\dfrac{\pi}{2n}$ and $x_i=\dfrac{i\pi}{2n}$.`,
        t`So $a=0$, $b=a+n\Delta x=\dfrac\pi2$ and $f(x)=\cos x$.`,
      ],
      a: t`$\displaystyle\int_0^{\pi/2}\cos x\,dx=1$`,
      steps: [
        ["Read off the pieces", t`$\Delta x=\dfrac{\pi}{2n}$, $x_i=\dfrac{i\pi}{2n}=0+i\,\Delta x$, so $a=0$ and $b=0+n\cdot\dfrac{\pi}{2n}=\dfrac\pi2$. The function is $f(x)=\cos x$.`],
        ["The integral", t`$\displaystyle\lim_{n\to\infty}\sum_{i=1}^{n}\frac{\pi}{2n}\cos\left(\frac{i\pi}{2n}\right)=\int_0^{\pi/2}\cos x\,dx$`],
        ["Evaluate", t`$\Big[\sin x\Big]_0^{\pi/2}=1-0=1$`],
      ],
      check: { kind: "definite", f: "cos(x)", a: "0", b: "pi/2", value: "1" },
    },
    {
      n: "v3", d: "C", c: ["definite-integrals"],
      q: t`Evaluate $\displaystyle\int_0^3f(x)\,dx$, where
$$f(x)=\begin{cases}x^2, & x\le1\\ 2-x, & x>1\end{cases}$$`,
      hints: [
        t`Split the integral at the break point: $\displaystyle\int_0^3f(x)\,dx=\int_0^1x^2\,dx+\int_1^3(2-x)\,dx$.`,
        t`For the second integral, the line $2-x$ is above the axis on $[1,2]$ and below it on $[2,3]$: two triangles of the same size.`,
      ],
      a: t`$\dfrac13$`,
      steps: [
        ["Split", t`$\displaystyle\int_0^3f(x)\,dx=\int_0^1x^2\,dx+\int_1^3(2-x)\,dx$`],
        ["First piece", t`$\displaystyle\int_0^1x^2\,dx=\left[\frac{x^3}3\right]_0^1=\frac13$`],
        ["Second piece", t`$\displaystyle\int_1^3(2-x)\,dx=\left[2x-\frac{x^2}2\right]_1^3=\left(6-\frac92\right)-\left(2-\frac12\right)=\frac32-\frac32=0$. (The triangle above the axis on $[1,2]$ and the one below it on $[2,3]$ cancel.)`],
        ["Add", t`$\dfrac13+0=\dfrac13$`],
      ],
      check: { kind: "value", expr: "integrate(x**2, (x, 0, 1)) + integrate(2 - x, (x, 1, 3))", value: "1/3" },
    },
    {
      n: "v4", d: "Ch", c: ["definite-integrals", "ftc"],
      q: t`A particle moves along a line with velocity $v(t)=t^2-2t-3$ m/s for $0\le t\le5$.

(a) Find the displacement of the particle over $[0,5]$.

(b) Find the total distance it travels over $[0,5]$.`,
      hints: [
        t`Displacement is $\displaystyle\int_0^5v(t)\,dt$. Distance is $\displaystyle\int_0^5|v(t)|\,dt$.`,
        t`$v(t)=(t-3)(t+1)$ is negative on $[0,3)$ and positive on $(3,5]$. Split the distance integral at $t=3$.`,
      ],
      a: t`(a) $\dfrac53$ m (b) $\dfrac{59}3$ m`,
      steps: [
        ["An antiderivative", t`$V(t)=\dfrac{t^3}3-t^2-3t$`],
        ["(a) Displacement", t`$\displaystyle\int_0^5v(t)\,dt=V(5)-V(0)=\frac{125}3-25-15=\frac53$ m`],
        ["(b) Where v changes sign", t`$v(t)=(t-3)(t+1)$: negative for $0\le t<3$ and positive for $3<t\le5$.`],
        ["(b) Each leg", t`$\displaystyle\int_0^3v\,dt=V(3)-V(0)=9-9-9=-9$ and $\displaystyle\int_3^5v\,dt=V(5)-V(3)=\frac53+9=\frac{32}3$.`],
        ["(b) Distance", t`$|-9|+\dfrac{32}3=\dfrac{59}3$ m`],
      ],
      check: [
        { kind: "definite", f: "t**2 - 2*t - 3", a: "0", b: "5", value: "5/3", var: "t" },
        { kind: "definite", f: "Abs(t**2 - 2*t - 3)", a: "0", b: "5", value: "59/3", var: "t" },
      ],
    },
  ]),
];
