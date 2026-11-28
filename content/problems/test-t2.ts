import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T2: Riemann sums and sigma notation.
// Review sheet Problem 2 is the site's 5.1-13. Problems 3 and 4 are copied from the review sheet
// (source "professor"); the v-problems are original exam-style problems.

export default sectionProblems("T2", [
  {
    n: "p3", d: "C", c: ["endpoint-sums"], source: "professor",
    q: t`Approximate $\displaystyle\int_{-2}^{2}\frac{1}{x^2+1}\,dx$ using left endpoints and 4 rectangles (partitions).`,
    hints: [
      t`$\Delta x=\frac{2-(-2)}{4}=1$. Left endpoints are the first four grid points: $-2,-1,0,1$.`,
      t`$L_4=\Delta x\left[f(-2)+f(-1)+f(0)+f(1)\right]$`,
    ],
    a: t`$L_4=\dfrac{11}{5}=2.2$`,
    steps: [
      ["Grid", t`$\Delta x=\frac{2-(-2)}{4}=1$, so the grid is $-2,-1,0,1,2$ and the left endpoints are $-2,-1,0,1$.`],
      ["Heights", t`$f(-2)=\frac15$, $f(-1)=\frac12$, $f(0)=1$, $f(1)=\frac12$.`],
      ["Sum", t`$L_4=1\cdot\left(\frac15+\frac12+1+\frac12\right)=\frac{11}{5}=2.2$`],
      ["Compare (optional)", t`The exact value is $\left[\tan^{-1}x\right]_{-2}^{2}=2\tan^{-1}2\approx2.214$, so $L_4$ is close.`],
    ],
    check: [
      { kind: "value", expr: "1*(1/((-2)**2 + 1) + 1/((-1)**2 + 1) + 1/(0**2 + 1) + 1/(1**2 + 1))", value: "11/5" },
      { kind: "definite", f: "1/(x**2 + 1)", a: "-2", b: "2", value: "2*atan(2)" },
    ],
  },
  {
    n: "p4", d: "C", c: ["limit-to-integral"], source: "professor",
    q: t`Express as a definite integral: $\displaystyle R_n=\frac3n\sum_{i=1}^{n}\left(3+3\,\frac in\right)$, where $R_n$ are defined as the right endpoints.`,
    hints: [
      t`Match the pattern $R_n=\sum f(x_i)\,\Delta x$ with $x_i=a+i\,\Delta x$. What are $\Delta x$ and $a$?`,
      t`$\Delta x=\frac3n$ and $x_i=3+\frac{3i}{n}$, so $a=3$ and $b=a+3=6$. What is $f(x_i)$?`,
    ],
    a: t`$\displaystyle\lim_{n\to\infty}R_n=\int_3^6x\,dx$ (equivalently $\displaystyle\int_0^3(3+x)\,dx$). Its value is $\frac{27}{2}$.`,
    steps: [
      ["Read off Δx", t`$\Delta x=\frac3n$, so the interval has length $b-a=3$.`],
      ["Read off the right endpoints", t`$x_i=3+3\cdot\frac in=3+i\,\Delta x$, so $a=3$ and $b=6$.`],
      ["Find f", t`The term being summed is $f(x_i)=3+\frac{3i}{n}=x_i$, so $f(x)=x$.`],
      ["Write the integral", t`$\displaystyle\lim_{n\to\infty}R_n=\int_3^6x\,dx$. (Choosing $a=0$ instead gives the same number as $\int_0^3(3+x)\,dx$.) Both equal $\frac{27}{2}$.`],
    ],
    check: [
      { kind: "value", expr: "limit(Sum((3/n)*(3 + 3*i/n), (i, 1, n)).doit(), n, oo)", value: "27/2" },
      { kind: "definite", f: "x", a: "3", b: "6", value: "27/2" },
      { kind: "definite", f: "3 + x", a: "0", b: "3", value: "27/2" },
    ],
  },
  {
    n: "v1", d: "C", c: ["endpoint-sums"],
    q: t`Approximate $\displaystyle\int_1^3\frac1x\,dx$ using right endpoints and 4 rectangles. Is your answer an overestimate or an underestimate? Explain.`,
    hints: [
      t`$\Delta x=\frac{3-1}{4}=\frac12$, and the right endpoints are $\frac32,\,2,\,\frac52,\,3$.`,
      t`$f(x)=\frac1x$ is decreasing. On each subinterval, where is it smallest?`,
    ],
    a: t`$R_4=\dfrac{19}{20}=0.95$. It is an underestimate, because $\frac1x$ is decreasing, so each right endpoint gives the smallest height on its subinterval. (The exact value is $\ln3\approx1.0986$.)`,
    steps: [
      ["Grid", t`$\Delta x=\frac12$; right endpoints $\frac32,2,\frac52,3$.`],
      ["Heights", t`$f\left(\frac32\right)=\frac23$, $f(2)=\frac12$, $f\left(\frac52\right)=\frac25$, $f(3)=\frac13$.`],
      ["Sum", t`$R_4=\frac12\left(\frac23+\frac12+\frac25+\frac13\right)=\frac12\cdot\frac{57}{30}=\frac{19}{20}$`],
      ["Over or under", t`$f$ is decreasing, so each rectangle (height at the right end) sits below the curve: $R_4$ underestimates $\int_1^3\frac{dx}{x}=\ln3$.`],
    ],
    check: [
      { kind: "value", expr: "(1/2)*(1/(3/2) + 1/2 + 1/(5/2) + 1/3)", value: "19/20" },
      { kind: "definite", f: "1/x", a: "1", b: "3", value: "log(3)" },
    ],
  },
  {
    n: "v2", d: "Ch", c: ["endpoint-sums"],
    q: t`Approximate $\displaystyle\int_0^{\pi}\sin x\,dx$ using left endpoints and 6 rectangles. Give the exact value of the sum (no calculator), then compare it with the exact integral.`,
    hints: [
      t`$\Delta x=\frac\pi6$. The left endpoints are $0,\frac\pi6,\frac\pi3,\frac\pi2,\frac{2\pi}3,\frac{5\pi}6$.`,
      t`Use the unit circle: $\sin\frac\pi6=\frac12$, $\sin\frac\pi3=\frac{\sqrt3}2$, $\sin\frac\pi2=1$.`,
    ],
    a: t`$L_6=\dfrac{\pi}{6}\left(2+\sqrt3\right)\approx1.954$. The exact value is $\int_0^\pi\sin x\,dx=2$, so $L_6$ is a slight underestimate.`,
    steps: [
      ["Grid", t`$\Delta x=\frac{\pi-0}{6}=\frac\pi6$, left endpoints $0,\frac\pi6,\frac\pi3,\frac\pi2,\frac{2\pi}3,\frac{5\pi}6$.`],
      ["Heights", t`$\sin$ at those points: $0,\ \frac12,\ \frac{\sqrt3}2,\ 1,\ \frac{\sqrt3}2,\ \frac12$. Their sum is $2+\sqrt3$.`],
      ["Sum", t`$L_6=\frac\pi6\left(2+\sqrt3\right)$`],
      ["Compare", t`$\int_0^\pi\sin x\,dx=\left[-\cos x\right]_0^\pi=1-(-1)=2$, and $\frac\pi6(2+\sqrt3)\approx1.954<2$.`],
    ],
    check: [
      { kind: "value", expr: "(pi/6)*(sin(0) + sin(pi/6) + sin(pi/3) + sin(pi/2) + sin(2*pi/3) + sin(5*pi/6))", value: "pi*(2 + sqrt(3))/6" },
      { kind: "definite", f: "sin(x)", a: "0", b: "pi", value: "2" },
    ],
  },
  {
    n: "v3", d: "C", c: ["limit-to-integral"],
    q: t`Express the limit as a definite integral, then evaluate it.
$$\lim_{n\to\infty}\sum_{i=1}^{n}\frac2n\left(1+\frac{2i}{n}\right)^3$$`,
    hints: [
      t`$\Delta x=\frac2n$ and $x_i=1+\frac{2i}{n}=1+i\,\Delta x$. So $a=1$ and $b=3$.`,
      t`The term is $f(x_i)=x_i^3$.`,
    ],
    a: t`$\displaystyle\int_1^3x^3\,dx=20$ (equivalently $\displaystyle\int_0^2(1+x)^3\,dx$).`,
    steps: [
      ["Read off the pieces", t`$\Delta x=\frac2n$, $x_i=1+\frac{2i}n$, so the interval is $[1,3]$ and $f(x)=x^3$.`],
      ["Write the integral", t`$\displaystyle\lim_{n\to\infty}\sum_{i=1}^n\frac2n\left(1+\frac{2i}n\right)^3=\int_1^3x^3\,dx$`],
      ["Evaluate", t`$\left[\frac{x^4}{4}\right]_1^3=\frac{81}{4}-\frac14=20$`],
    ],
    check: [
      { kind: "value", expr: "limit(Sum((2/n)*(1 + 2*i/n)**3, (i, 1, n)).doit(), n, oo)", value: "20" },
      { kind: "definite", f: "x**3", a: "1", b: "3", value: "20" },
    ],
  },
  {
    n: "v4", d: "Ch", c: ["sum-formulas", "limit-to-integral"],
    q: t`For $f(x)=x^2$ on $[0,2]$, write the right-endpoint sum $R_n$ in sigma notation, simplify it with the sum formulas, and take the limit as $n\to\infty$ to find $\displaystyle\int_0^2x^2\,dx$.`,
    hints: [
      t`$\Delta x=\frac2n$ and $x_i=\frac{2i}{n}$, so $R_n=\sum_{i=1}^{n}\frac2n\left(\frac{2i}n\right)^2=\frac{8}{n^3}\sum_{i=1}^ni^2$.`,
      t`$\sum_{i=1}^ni^2=\frac{n(n+1)(2n+1)}{6}$`,
    ],
    a: t`$R_n=\dfrac{4(n+1)(2n+1)}{3n^2}$, and $\displaystyle\lim_{n\to\infty}R_n=\frac83=\int_0^2x^2\,dx$.`,
    steps: [
      ["Set up", t`$\Delta x=\frac2n$, $x_i=\frac{2i}n$: $R_n=\sum_{i=1}^n\left(\frac{2i}n\right)^2\frac2n=\frac8{n^3}\sum_{i=1}^ni^2$.`],
      ["Sum formula", t`$\frac8{n^3}\cdot\frac{n(n+1)(2n+1)}6=\frac{4(n+1)(2n+1)}{3n^2}$`],
      ["Limit", t`$\frac{4(n+1)(2n+1)}{3n^2}=\frac{4}{3}\left(1+\frac1n\right)\left(2+\frac1n\right)\to\frac43\cdot2=\frac83$`],
      ["Check with FTC", t`$\int_0^2x^2\,dx=\left[\frac{x^3}3\right]_0^2=\frac83$`],
    ],
    check: [
      { kind: "value", expr: "Sum((2/n)*(2*i/n)**2, (i, 1, n)).doit()", value: "4*(n + 1)*(2*n + 1)/(3*n**2)" },
      { kind: "value", expr: "limit(4*(n + 1)*(2*n + 1)/(3*n**2), n, oo)", value: "8/3" },
      { kind: "definite", f: "x**2", a: "0", b: "2", value: "8/3" },
    ],
  },
  {
    n: "v5", d: "C", c: ["sum-formulas"],
    q: t`Use the sum formulas to evaluate the sum.
$$\sum_{i=1}^{10}\left(i^2+3i\right)$$`,
    hints: [
      t`Split it: $\sum i^2+3\sum i$.`,
      t`$\sum_{i=1}^{10}i=\frac{10\cdot11}2=55$ and $\sum_{i=1}^{10}i^2=\frac{10\cdot11\cdot21}6=385$.`,
    ],
    a: t`$550$`,
    steps: [
      ["Split", t`$\sum_{i=1}^{10}\left(i^2+3i\right)=\sum_{i=1}^{10}i^2+3\sum_{i=1}^{10}i$`],
      ["Formulas", t`$\sum_{i=1}^{10}i^2=\frac{10\cdot11\cdot21}{6}=385$ and $\sum_{i=1}^{10}i=\frac{10\cdot11}{2}=55$.`],
      ["Add", t`$385+3\cdot55=385+165=550$`],
    ],
    check: { kind: "value", expr: "Sum(i**2 + 3*i, (i, 1, 10)).doit()", value: "550" },
  },
]);
