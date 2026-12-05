import { sample, sectionProblems, t } from "../helpers";
import type { PlotSpec } from "../types";

// Final Exam Test, F6: extrema, the Mean Value Theorem, increasing/decreasing and concavity,
// asymptotes, curve sketching. v1 is modeled on Part III, Problem 4 of the graded Exam 3 (same setup,
// new numbers); c1, c2, g1, g2, v9 and v10 are modeled on other Exam 3 questions (the credit is in
// content/final-test.ts). Everything else is original. The g-problems read or draw a graph and the
// c-problems are short "explain" questions (both for the practice finals).

/** g1: P is a cubic with a peak at b, an inflection point at c and a low point at d, then a corner at f. */
const G1_P = (x: number) => (x <= 5 ? x ** 3 / 3 - 3 * x ** 2 + 8 * x - 4 : 8 / 3 - 2 * (x - 5));
const G1_NAMES: Array<[number, string]> = [
  [1, "a"],
  [2, "b"],
  [3, "c"],
  [4, "d"],
  [4.5, "e"],
  [5, "f"],
];
const G1: PlotSpec = {
  xMin: -0.5,
  xMax: 6.5,
  yMin: -4.5,
  yMax: 3.5,
  curves: [{ points: sample(G1_P, 0, 5, 150) }, { points: sample(G1_P, 5, 6.2, 2) }],
  closedDots: G1_NAMES.map(([x]) => [x, Math.round(G1_P(x) * 1e4) / 1e4] as [number, number]),
  xNames: G1_NAMES.map(([x, name]) => ({ x, name })),
  alt: "The graph of y = P(x), with six points marked a to f on the x-axis, left to right. The graph starts low at x = 0, crosses the x-axis between 0 and a, and rises, bending downward (concave down), through the point above a. It reaches a peak with a horizontal tangent above b. It falls, and above c it is falling and changes from bending downward to bending upward. It reaches a low point with a horizontal tangent above d, where the graph is still above the x-axis. It rises, bending upward, through the point above e, up to the point above f. At f the graph has a sharp corner: from there it falls along a straight line.",
};

/** g3: the graph of f′(x) = 2 sin(πx/2) on [−1, 5] (only the graph is given). */
const G3: PlotSpec = {
  xMin: -1.5,
  xMax: 5.5,
  yMin: -2.5,
  yMax: 2.5,
  curves: [{ points: sample((x) => 2 * Math.sin((Math.PI * x) / 2), -1, 5, 150), label: "y = f′(x)" }],
  labels: [{ x: 5.1, y: 2.25, text: "y = f′(x)", anchor: "end" }],
  xTicks: [-1, 0, 1, 2, 3, 4, 5],
  yTicks: [-2, -1, 0, 1, 2],
  alt: "The graph of the derivative y = f′(x) (not f) from x = −1 to x = 5: a smooth wave. It starts at its lowest value, −2, at x = −1, rises to cross the x-axis at x = 0, reaches its highest value, 2, at x = 1, falls to cross the x-axis at x = 2, reaches −2 at x = 3, rises to cross the x-axis at x = 4, and reaches 2 again at x = 5.",
};

/** g4: f(x) = x³/3 − x (curve C), f′ (curve A) and f″ (curve B) on one set of axes. */
const G4: PlotSpec = {
  xMin: -2.8,
  xMax: 2.5,
  yMin: -4.6,
  yMax: 4.6,
  curves: [
    { points: sample((x) => x * x - 1, -2.2, 2.2, 120), label: "A" },
    { points: sample((x) => 2 * x, -2.2, 2.2, 2), label: "B" },
    { points: sample((x) => x ** 3 / 3 - x, -2.2, 2.2, 120), label: "C" },
  ],
  labels: [
    { x: -2.3, y: 3.84, text: "A", anchor: "end" },
    { x: -2.3, y: -4.4, text: "B", anchor: "end" },
    { x: -2.3, y: -1.35, text: "C", anchor: "end" },
  ],
  xTicks: [-2, -1, 0, 1, 2],
  yTicks: [-4, -2, 0, 2, 4],
  alt: "Three curves on one set of axes from x = −2.2 to x = 2.2. Curve A is a U-shaped parabola: it starts at about (−2.2, 3.8), falls to its lowest point (0, −1), crossing the x-axis at x = −1 and x = 1, and rises to about (2.2, 3.8). Curve B is a straight line through the origin, rising from about (−2.2, −4.4) to (2.2, 4.4). Curve C starts at about (−2.2, −1.35), rises to a peak with a horizontal tangent at x = −1, falls through the origin to a low point with a horizontal tangent at x = 1, and rises to about (2.2, 1.35).",
};

export default sectionProblems("F6", [
  {
    n: "v1", d: "Ch", c: ["extrema", "shape"],
    q: t`Let $f(x)=\dfrac{4\ln x}{x^2}$ for $x>0$.

Part A: Using a calculus approach, find the local extrema of $f$. Express using exact values.

Part B: Find the inflection points of $f$. Express using exact values.`,
    hints: [
      t`Quotient rule: $f'(x)=\dfrac{4(1-2\ln x)}{x^3}$. Where is it zero, and how does its sign change there?`,
      t`$f''(x)=\dfrac{4(6\ln x-5)}{x^4}$. Where does it change sign?`,
    ],
    a: t`Part A: a local maximum at $\left(\sqrt e,\ \dfrac2e\right)$, and no local minimum. Part B: one inflection point, at $\left(e^{5/6},\ \dfrac{10}{3e^{5/3}}\right)$.`,
    steps: [
      ["First derivative", t`$f'(x)=4\cdot\dfrac{x^2\cdot\frac1x-\ln x\cdot2x}{x^4}=\dfrac{4(x-2x\ln x)}{x^4}=\dfrac{4(1-2\ln x)}{x^3}$`],
      ["Critical point", t`$f'(x)=0\iff\ln x=\dfrac12\iff x=\sqrt e$. Since $x^3>0$, $f'>0$ for $x<\sqrt e$ and $f'<0$ for $x>\sqrt e$.`],
      ["Local maximum", t`$f\left(\sqrt e\right)=\dfrac{4\cdot\frac12}{e}=\dfrac2e$: a local maximum at $\left(\sqrt e,\dfrac2e\right)$. There is no local minimum.`],
      ["Second derivative", t`$f''(x)=4\cdot\dfrac{-\frac2x\cdot x^3-(1-2\ln x)\cdot3x^2}{x^6}=\dfrac{4(-2-3+6\ln x)}{x^4}=\dfrac{4(6\ln x-5)}{x^4}$`],
      ["Inflection point", t`$f''$ changes sign at $\ln x=\dfrac56$, that is $x=e^{5/6}$ (concave down before, concave up after). $f\left(e^{5/6}\right)=\dfrac{4\cdot\frac56}{e^{5/3}}=\dfrac{10}{3e^{5/3}}$.`],
    ],
    check: [
      { kind: "derivative", expr: "4*log(x)/x**2", value: "4*(1 - 2*log(x))/x**3" },
      { kind: "derivative", expr: "4*(1 - 2*log(x))/x**3", value: "4*(6*log(x) - 5)/x**4" },
      { kind: "value", expr: "4*log(sqrt(E))/E", value: "2/E" },
      { kind: "value", expr: "4*log(exp(Rational(5, 6)))/exp(Rational(5, 3))", value: "10/(3*exp(Rational(5, 3)))" },
    ],
  },
  {
    n: "v2", d: "C", c: ["extrema"],
    q: t`Find the absolute maximum and absolute minimum values of $f(x)=x^3-3x^2-9x+2$ on $[-2,4]$.`,
    hints: [
      t`Closed interval method: compare $f$ at the critical points inside the interval and at the two endpoints.`,
      t`$f'(x)=3x^2-6x-9=3(x-3)(x+1)$. Evaluate $f$ at $-2$, $-1$, $3$ and $4$.`,
    ],
    a: t`Absolute maximum $7$ (at $x=-1$); absolute minimum $-25$ (at $x=3$).`,
    steps: [
      ["Critical points", t`$f'(x)=3x^2-6x-9=3(x-3)(x+1)=0$ at $x=-1$ and $x=3$, both in $[-2,4]$.`],
      ["Values", t`$f(-2)=-8-12+18+2=0$, $f(-1)=-1-3+9+2=7$, $f(3)=27-27-27+2=-25$, $f(4)=64-48-36+2=-18$.`],
      ["Compare", t`The largest value is $7$ (at $x=-1$) and the smallest is $-25$ (at $x=3$).`],
    ],
    check: [
      { kind: "derivative", expr: "x**3 - 3*x**2 - 9*x + 2", value: "3*(x - 3)*(x + 1)" },
      { kind: "value", expr: "(-2)**3 - 3*(-2)**2 - 9*(-2) + 2", value: "0" },
      { kind: "value", expr: "(-1)**3 - 3*(-1)**2 - 9*(-1) + 2", value: "7" },
      { kind: "value", expr: "3**3 - 3*3**2 - 9*3 + 2", value: "-25" },
      { kind: "value", expr: "4**3 - 3*4**2 - 9*4 + 2", value: "-18" },
    ],
  },
  {
    n: "v3", d: "C", c: ["mvt"],
    q: t`Show that $f(x)=x^3-x$ satisfies the hypotheses of the Mean Value Theorem on $[0,2]$, and find every number $c$ in $(0,2)$ that the theorem promises.`,
    hints: [
      t`Polynomials are continuous and differentiable everywhere. The theorem promises $c$ with $f'(c)=\dfrac{f(2)-f(0)}{2-0}$.`,
      t`$\dfrac{6-0}{2}=3$. Solve $3c^2-1=3$ and keep only the $c$ in $(0,2)$.`,
    ],
    a: t`$c=\dfrac{2}{\sqrt3}=\dfrac{2\sqrt3}{3}\approx1.15$`,
    steps: [
      ["Hypotheses", t`$f$ is a polynomial, so it is continuous on $[0,2]$ and differentiable on $(0,2)$.`],
      ["Average slope", t`$\dfrac{f(2)-f(0)}{2-0}=\dfrac{6-0}{2}=3$`],
      ["Solve", t`$f'(c)=3c^2-1=3$, so $c^2=\dfrac43$ and $c=\pm\dfrac{2}{\sqrt3}$.`],
      ["Keep the one inside", t`Only $c=\dfrac{2}{\sqrt3}=\dfrac{2\sqrt3}{3}\approx1.15$ is in $(0,2)$.`],
    ],
    check: [
      { kind: "value", expr: "(2**3 - 2 - 0)/2", value: "3" },
      { kind: "value", expr: "sqrt(Rational(4, 3))", value: "2*sqrt(3)/3" },
      { kind: "value", expr: "diff(x**3 - x, x).subs(x, 2*sqrt(3)/3)", value: "3" },
    ],
  },
  {
    n: "v4", d: "C", c: ["asymptotes"],
    q: t`Find all vertical and horizontal asymptotes of $f(x)=\dfrac{\sqrt{4x^2+1}}{x-3}$.`,
    hints: [
      t`Vertical: where the denominator is $0$ and the numerator isn't. Horizontal: the limits as $x\to\infty$ and as $x\to-\infty$, which can be different.`,
      t`For $x<0$, $\sqrt{x^2}=|x|=-x$. Divide the top and the bottom by $|x|$ carefully.`,
    ],
    a: t`Vertical asymptote $x=3$. Horizontal asymptotes $y=2$ (as $x\to\infty$) and $y=-2$ (as $x\to-\infty$).`,
    steps: [
      ["Vertical", t`$x-3=0$ at $x=3$, where the top is $\sqrt{37}\ne0$, so $x=3$ is a vertical asymptote.`],
      ["As x → ∞", t`For $x>0$, $\sqrt{4x^2+1}=x\sqrt{4+\frac1{x^2}}$, so $f(x)=\dfrac{\sqrt{4+\frac1{x^2}}}{1-\frac3x}\to\dfrac21=2$.`],
      ["As x → −∞", t`For $x<0$, $\sqrt{4x^2+1}=|x|\sqrt{4+\frac1{x^2}}=-x\sqrt{4+\frac1{x^2}}$, so $f(x)=\dfrac{-\sqrt{4+\frac1{x^2}}}{1-\frac3x}\to-2$.`],
    ],
    check: [
      { kind: "value", expr: "limit(sqrt(4*x**2 + 1)/(x - 3), x, oo)", value: "2" },
      { kind: "value", expr: "limit(sqrt(4*x**2 + 1)/(x - 3), x, -oo)", value: "-2" },
    ],
  },
  {
    n: "v5", d: "C", c: ["shape", "extrema"],
    q: t`For $f(x)=x^4-4x^3$, find the intervals where $f$ is increasing or decreasing, the local extrema, the intervals of concavity and the inflection points.`,
    hints: [
      t`$f'(x)=4x^3-12x^2=4x^2(x-3)$. The factor $x^2$ never changes sign.`,
      t`$f''(x)=12x^2-24x=12x(x-2)$.`,
    ],
    a: t`Decreasing on $(-\infty,3)$ and increasing on $(3,\infty)$; a local minimum $f(3)=-27$, and no extremum at $x=0$. Concave up on $(-\infty,0)$ and $(2,\infty)$, concave down on $(0,2)$; inflection points $(0,0)$ and $(2,-16)$.`,
    steps: [
      ["f′ and its sign", t`$f'(x)=4x^2(x-3)$ is negative for $x<3$ (and $0$ at $x=0$) and positive for $x>3$.`],
      ["Extrema", t`$f'$ changes from negative to positive only at $x=3$: a local minimum $f(3)=81-108=-27$. At $x=0$, $f'$ does not change sign, so there is no extremum.`],
      ["f″ and its sign", t`$f''(x)=12x(x-2)$ is positive on $(-\infty,0)$ and $(2,\infty)$ and negative on $(0,2)$.`],
      ["Inflection points", t`The concavity changes at $x=0$ and $x=2$: $(0,0)$ and $(2,16-32)=(2,-16)$.`],
    ],
    check: [
      { kind: "derivative", expr: "x**4 - 4*x**3", value: "4*x**2*(x - 3)" },
      { kind: "derivative", expr: "4*x**3 - 12*x**2", value: "12*x*(x - 2)" },
      { kind: "value", expr: "3**4 - 4*3**3", value: "-27" },
      { kind: "value", expr: "2**4 - 4*2**3", value: "-16" },
    ],
  },
  {
    n: "v6", d: "C", c: ["shape", "extrema"],
    q: t`Suppose $f'(x)=(x-1)^2(x+2)(x-4)$. Find the intervals where $f$ is increasing or decreasing, and classify each critical point as a local maximum, a local minimum or neither.`,
    hints: [
      t`The critical points are $x=-2$, $1$ and $4$. Make a sign chart for $f'$.`,
      t`$(x-1)^2\ge0$ never changes sign, so only the factors $(x+2)$ and $(x-4)$ decide the sign.`,
    ],
    a: t`Increasing on $(-\infty,-2)$ and $(4,\infty)$; decreasing on $(-2,4)$ ($f'(1)=0$, but $f$ keeps decreasing through $x=1$). A local maximum at $x=-2$, a local minimum at $x=4$, and neither at $x=1$.`,
    steps: [
      ["Critical points", t`$f'(x)=0$ at $x=-2$, $1$ and $4$.`],
      ["Sign chart", t`For $x<-2$: $(+)(-)(-)>0$. On $(-2,1)$: $(+)(+)(-)<0$. On $(1,4)$: $(+)(+)(-)<0$. For $x>4$: $(+)(+)(+)>0$.`],
      ["Classify", t`At $x=-2$, $f'$ goes from $+$ to $-$: a local maximum. At $x=4$, from $-$ to $+$: a local minimum. At $x=1$, from $-$ to $-$: neither.`],
    ],
    check: [
      { kind: "value", expr: "(-3 - 1)**2*(-3 + 2)*(-3 - 4)", value: "112" },
      { kind: "value", expr: "(0 - 1)**2*(0 + 2)*(0 - 4)", value: "-8" },
      { kind: "value", expr: "(2 - 1)**2*(2 + 2)*(2 - 4)", value: "-8" },
      { kind: "value", expr: "(5 - 1)**2*(5 + 2)*(5 - 4)", value: "112" },
    ],
  },
  {
    n: "v7", d: "Ch", c: ["sketching", "asymptotes"],
    q: t`Sketch the graph of $y=\dfrac{2x^2}{x^2-4}$. Label the intercepts, asymptotes, local extrema and inflection points, and give the intervals of increase, decrease and concavity.`,
    hints: [
      t`Asymptotes: $x^2-4=0$ at $x=\pm2$, and $y\to2$ as $x\to\pm\infty$.`,
      t`$y'=\dfrac{-16x}{\left(x^2-4\right)^2}$ and $y''=\dfrac{16\left(3x^2+4\right)}{\left(x^2-4\right)^3}$.`,
    ],
    a: t`Intercept $(0,0)$. Vertical asymptotes $x=-2$ and $x=2$; horizontal asymptote $y=2$. Increasing on $(-\infty,-2)$ and $(-2,0)$, decreasing on $(0,2)$ and $(2,\infty)$; a local maximum at $(0,0)$. Concave up on $(-\infty,-2)$ and $(2,\infty)$, concave down on $(-2,2)$; no inflection points. The graph is symmetric about the $y$-axis.`,
    steps: [
      ["Domain and intercepts", t`$x\ne\pm2$. $y=0$ only at $x=0$, so the only intercept is $(0,0)$. $y$ is even: the graph is symmetric about the $y$-axis.`],
      ["Asymptotes", t`Vertical at $x=\pm2$ (the top is $8\ne0$ there). $y=\dfrac{2}{1-4/x^2}\to2$ as $x\to\pm\infty$: horizontal asymptote $y=2$.`],
      ["First derivative", t`$y'=\dfrac{4x\left(x^2-4\right)-2x^2(2x)}{\left(x^2-4\right)^2}=\dfrac{-16x}{\left(x^2-4\right)^2}$: positive for $x<0$ and negative for $x>0$ (with $x\ne\pm2$). Local maximum at $(0,0)$.`],
      ["Second derivative", t`$y''=\dfrac{16\left(3x^2+4\right)}{\left(x^2-4\right)^3}$. The top is always positive, so $y''$ has the sign of $\left(x^2-4\right)^3$: concave up for $|x|>2$ and down for $|x|<2$. The concavity changes only at the asymptotes, so there are no inflection points.`],
    ],
    check: [
      { kind: "derivative", expr: "2*x**2/(x**2 - 4)", value: "-16*x/(x**2 - 4)**2" },
      { kind: "derivative", expr: "-16*x/(x**2 - 4)**2", value: "16*(3*x**2 + 4)/(x**2 - 4)**3" },
      { kind: "value", expr: "limit(2*x**2/(x**2 - 4), x, oo)", value: "2" },
    ],
  },
  {
    n: "v8", d: "Ch", c: ["extrema"],
    q: t`Find the absolute maximum and absolute minimum values of $f(x)=2\sin x+\cos(2x)$ on $[0,\pi]$.`,
    hints: [
      t`$f'(x)=2\cos x-2\sin(2x)=2\cos x\,(1-2\sin x)$.`,
      t`In $[0,\pi]$: $\cos x=0$ at $\dfrac\pi2$, and $\sin x=\dfrac12$ at $\dfrac\pi6$ and $\dfrac{5\pi}6$. Compare $f$ there and at $0$ and $\pi$.`,
    ],
    a: t`Absolute maximum $\dfrac32$, at $x=\dfrac\pi6$ and $x=\dfrac{5\pi}6$. Absolute minimum $1$, at $x=0$, $x=\dfrac\pi2$ and $x=\pi$.`,
    steps: [
      ["Derivative", t`$f'(x)=2\cos x-2\sin(2x)=2\cos x-4\sin x\cos x=2\cos x\,(1-2\sin x)$`],
      ["Critical points", t`$\cos x=0$: $x=\dfrac\pi2$. $\sin x=\dfrac12$: $x=\dfrac\pi6$ and $x=\dfrac{5\pi}6$.`],
      ["Values", t`$f(0)=0+1=1$, $f\left(\dfrac\pi6\right)=1+\dfrac12=\dfrac32$, $f\left(\dfrac\pi2\right)=2-1=1$, $f\left(\dfrac{5\pi}6\right)=1+\dfrac12=\dfrac32$, $f(\pi)=0+1=1$.`],
      ["Compare", t`The maximum is $\dfrac32$ (at $\dfrac\pi6$ and $\dfrac{5\pi}6$) and the minimum is $1$ (at $0$, $\dfrac\pi2$ and $\pi$).`],
    ],
    check: [
      { kind: "derivative", expr: "2*sin(x) + cos(2*x)", value: "2*cos(x)*(1 - 2*sin(x))" },
      { kind: "value", expr: "2*sin(pi/6) + cos(pi/3)", value: "3/2" },
      { kind: "value", expr: "2*sin(5*pi/6) + cos(5*pi/3)", value: "3/2" },
      { kind: "value", expr: "2*sin(pi/2) + cos(pi)", value: "1" },
    ],
  },
  {
    n: "v9", d: "C", c: ["mvt"],
    q: t`Show that $f(x)=x\sqrt{x+3}$ satisfies the hypotheses of Rolle's Theorem on $[-3,0]$, and find every number $c$ in $(-3,0)$ that the theorem promises. Be sure to state and verify each hypothesis.`,
    hints: [
      t`Rolle's Theorem needs three things: $f$ continuous on $[-3,0]$, differentiable on $(-3,0)$, and $f(-3)=f(0)$.`,
      t`$f'(x)=\sqrt{x+3}+\dfrac{x}{2\sqrt{x+3}}=\dfrac{3x+6}{2\sqrt{x+3}}$. Where is it zero?`,
    ],
    a: t`$f$ is continuous on $[-3,0]$ ($\sqrt{x+3}$ is defined and continuous for $x\ge-3$, and $x$ is continuous), $f'(x)=\dfrac{3x+6}{2\sqrt{x+3}}$ exists on $(-3,0)$, and $f(-3)=0=f(0)$. So there is a $c$ in $(-3,0)$ with $f'(c)=0$: $c=-2$.`,
    steps: [
      ["Continuous", t`$\sqrt{x+3}$ is continuous wherever $x+3\ge0$, which includes all of $[-3,0]$. A product of continuous functions is continuous, so $f$ is continuous on $[-3,0]$.`],
      ["Differentiable", t`By the product rule, $f'(x)=\sqrt{x+3}+x\cdot\dfrac1{2\sqrt{x+3}}=\dfrac{2(x+3)+x}{2\sqrt{x+3}}=\dfrac{3x+6}{2\sqrt{x+3}}$, which exists for $x>-3$, so on all of $(-3,0)$. (At $x=-3$ it doesn't exist, but Rolle's Theorem only needs the open interval.)`],
      ["Equal ends", t`$f(-3)=-3\sqrt0=0$ and $f(0)=0\cdot\sqrt3=0$.`],
      ["Find c", t`$f'(c)=0$ means $3c+6=0$, so $c=-2$, which is in $(-3,0)$.`],
    ],
    check: [
      { kind: "derivative", expr: "x*sqrt(x + 3)", value: "(3*x + 6)/(2*sqrt(x + 3))" },
      { kind: "value", expr: "-3*sqrt(-3 + 3)", value: "0" },
      { kind: "value", expr: "3*(-2) + 6", value: "0" },
    ],
  },
  {
    n: "v10", d: "C", c: ["asymptotes"],
    q: t`Evaluate the following limits.

(a) $\displaystyle\lim_{x\to-\infty}\frac{3x-1}{\sqrt{4x^2+5}}$

(b) $\displaystyle\lim_{x\to-\infty}\left(\sqrt{x^2+6x}+x\right)$`,
    hints: [
      t`For $x<0$, $\sqrt{x^2}=|x|=-x$. So divide the top and the bottom by $-x$, and move it inside the root as $\sqrt{x^2}$.`,
      t`For (b), multiply and divide by the conjugate $\sqrt{x^2+6x}-x$.`,
    ],
    a: t`(a) $-\dfrac32$ (b) $-3$`,
    steps: [
      ["(a) Divide by −x", t`For $x<0$, $-x=\sqrt{x^2}$, so $\dfrac{3x-1}{\sqrt{4x^2+5}}=\dfrac{(3x-1)/(-x)}{\sqrt{4x^2+5}/\sqrt{x^2}}=\dfrac{-3+\frac1x}{\sqrt{4+\frac5{x^2}}}\to\dfrac{-3}{2}$.`],
      ["(b) Conjugate", t`$\sqrt{x^2+6x}+x=\dfrac{\left(x^2+6x\right)-x^2}{\sqrt{x^2+6x}-x}=\dfrac{6x}{\sqrt{x^2+6x}-x}$`],
      ["(b) Divide by −x", t`Divide the top and the bottom by $-x=\sqrt{x^2}$: $\dfrac{-6}{\sqrt{1+\frac6x}+1}\to\dfrac{-6}{2}=-3$.`],
      ["A warning", t`Dividing by $x$ instead and writing $\sqrt{x^2}=x$ gives the wrong sign: for negative $x$, $\sqrt{x^2}=-x$.`],
    ],
    check: [
      { kind: "value", expr: "limit((3*x - 1)/sqrt(4*x**2 + 5), x, -oo)", value: "-3/2" },
      { kind: "value", expr: "limit(sqrt(x**2 + 6*x) + x, x, -oo)", value: "-3" },
    ],
  },
  {
    n: "v11", d: "C", c: ["asymptotes"],
    q: t`Evaluate the following limits.

(a) $\displaystyle\lim_{x\to\infty}\tan^{-1}\left(\frac{x^2+1}{1-x}\right)$

(b) $\displaystyle\lim_{x\to-\infty}\frac{2e^x+7}{e^x-1}$

(c) $\displaystyle\lim_{x\to\infty}\frac{2e^x+7}{e^x-1}$`,
    hints: [
      t`(a) First find what the inside does as $x\to\infty$, then use the graph of $\tan^{-1}$: it levels off at $\pm\dfrac\pi2$.`,
      t`(b) As $x\to-\infty$, $e^x\to0$. (c) As $x\to\infty$, divide the top and the bottom by $e^x$.`,
    ],
    a: t`(a) $-\dfrac\pi2$ (b) $-7$ (c) $2$`,
    steps: [
      ["(a) Inside", t`$\dfrac{x^2+1}{1-x}$: the top grows like $x^2$ and the bottom like $-x$, so the quotient $\to-\infty$.`],
      ["(a) Outside", t`$\tan^{-1}u\to-\dfrac\pi2$ as $u\to-\infty$, so the limit is $-\dfrac\pi2$.`],
      ["(b)", t`$e^x\to0$, so $\dfrac{2e^x+7}{e^x-1}\to\dfrac{0+7}{0-1}=-7$.`],
      ["(c)", t`$\dfrac{2e^x+7}{e^x-1}=\dfrac{2+7e^{-x}}{1-e^{-x}}\to\dfrac{2+0}{1-0}=2$.`],
    ],
    check: [
      { kind: "value", expr: "limit(atan((x**2 + 1)/(1 - x)), x, oo)", value: "-pi/2" },
      { kind: "value", expr: "limit((2*exp(x) + 7)/(exp(x) - 1), x, -oo)", value: "-7" },
      { kind: "value", expr: "limit((2*exp(x) + 7)/(exp(x) - 1), x, oo)", value: "2" },
    ],
  },
  {
    n: "v12", d: "Ch", c: ["shape", "extrema"],
    q: t`Let $f(x)=x^2e^{-x}$.

Part A: Using a calculus approach, find the intervals where $f$ is increasing or decreasing, and the local extrema. Express using exact values.

Part B: Find the intervals of concavity and the $x$-values of the inflection points. Express using exact values.`,
    hints: [
      t`Product rule: $f'(x)=2xe^{-x}-x^2e^{-x}=x(2-x)e^{-x}$. $e^{-x}$ is never zero, so only $x(2-x)$ decides the sign.`,
      t`$f''(x)=\left(x^2-4x+2\right)e^{-x}$. Solve $x^2-4x+2=0$ with the quadratic formula.`,
    ],
    a: t`Part A: decreasing on $(-\infty,0)$ and $(2,\infty)$, increasing on $(0,2)$; a local minimum $f(0)=0$ and a local maximum $f(2)=\dfrac4{e^2}$. Part B: concave up on $\left(-\infty,2-\sqrt2\right)$ and $\left(2+\sqrt2,\infty\right)$, concave down on $\left(2-\sqrt2,2+\sqrt2\right)$; inflection points at $x=2-\sqrt2$ and $x=2+\sqrt2$.`,
    steps: [
      ["f′", t`$f'(x)=2xe^{-x}-x^2e^{-x}=x(2-x)e^{-x}$. Critical numbers: $x=0$ and $x=2$.`],
      ["Signs of f′", t`For $x<0$: $x<0$ and $2-x>0$, so $f'<0$ and $f$ decreases. For $0<x<2$ both factors are positive: increasing. For $x>2$: $2-x<0$, decreasing. So $f(0)=0$ is a local minimum and $f(2)=4e^{-2}=\dfrac4{e^2}$ is a local maximum.`],
      ["f″", t`$f''(x)=(2-2x)e^{-x}-\left(2x-x^2\right)e^{-x}=\left(x^2-4x+2\right)e^{-x}$. $x^2-4x+2=0$ gives $x=\dfrac{4\pm\sqrt8}2=2\pm\sqrt2$.`],
      ["Concavity", t`$x^2-4x+2$ is an upward parabola: positive outside its roots, negative between them. So $f$ is concave up on $\left(-\infty,2-\sqrt2\right)$ and $\left(2+\sqrt2,\infty\right)$ and concave down between. $f''$ changes sign at both roots, so both are inflection points ($x\approx0.586$ and $x\approx3.414$).`],
    ],
    check: [
      { kind: "derivative", expr: "x**2*exp(-x)", value: "x*(2 - x)*exp(-x)" },
      { kind: "derivative", expr: "x*(2 - x)*exp(-x)", value: "(x**2 - 4*x + 2)*exp(-x)" },
      { kind: "value", expr: "2**2*exp(-2)", value: "4/exp(2)" },
      { kind: "value", expr: "(2 - sqrt(2))**2 - 4*(2 - sqrt(2)) + 2", value: "0" },
    ],
  },

  // ---------- Graph questions (practice finals, Part II) ----------
  {
    n: "g1", d: "C", c: ["shape"],
    q: t`Use the graph of $y=P(x)$ to decide whether each value is $>0$, $<0$ or $=0$, or does not exist.

(a) $P'(a)$ (b) $P'(b)$ (c) $P''(b)$ (d) $P''(c)$ (e) $P(d)$ (f) $P''(e)$ (g) $P'(f)$`,
    figure: G1,
    hints: [
      t`$P'$ is the slope: positive where the graph rises, $0$ at a horizontal tangent, and it does not exist at a corner.`,
      t`$P''$ is positive where the graph bends upward (concave up), negative where it bends downward, and $0$ at an inflection point.`,
    ],
    a: t`(a) $P'(a)>0$ (b) $P'(b)=0$ (c) $P''(b)<0$ (d) $P''(c)=0$ (e) $P(d)>0$ (f) $P''(e)>0$ (g) $P'(f)$ does not exist.`,
    steps: [
      ["Slopes", t`At $a$ the graph rises: $P'(a)>0$. At $b$ there is a peak with a horizontal tangent: $P'(b)=0$. At $f$ there is a sharp corner, where the slope jumps from positive to negative: $P'(f)$ does not exist.`],
      ["Concavity", t`The peak at $b$ bends downward: $P''(b)<0$. At $c$ the bending changes from downward to upward, an inflection point: $P''(c)=0$. At $e$ the graph bends upward: $P''(e)>0$.`],
      ["Value", t`$P(d)$ is the height of the low point at $d$, which is above the $x$-axis: $P(d)>0$.`],
    ],
    check: [
      { kind: "derivative", expr: "x**3/3 - 3*x**2 + 8*x - 4", value: "(x - 2)*(x - 4)" },
      { kind: "derivative", expr: "(x - 2)*(x - 4)", value: "2*x - 6" },
      { kind: "value", expr: "4**3/3 - 3*4**2 + 8*4 - 4", value: "4/3" },
      { kind: "manual", note: "The corner at f: P′ is 3 from the left (5² − 30 + 8) and −2 from the right." },
    ],
  },
  {
    n: "g2", d: "C", c: ["sketching"],
    q: t`Sketch a possible graph of a continuous function $g$ that has ALL of the following properties. Label your graph.

- The domain of $g$ is $[-4,1]$.
- $g'(x)<0$ on $(-4,-3)$, and $g'(x)>0$ on $(-3,0)$ and on $(0,1)$.
- $g'(-3)=0$ and $g'(0)=0$.
- $g''(x)>0$ on $(-4,-2)$ and on $(0,1)$; $g''(x)<0$ on $(-2,0)$.
- $g(-3)=-1$ and $g(0)=2$.`,
    hints: [
      t`Start with the points $(-3,-1)$ and $(0,2)$, both with horizontal tangents. Where does $g'$ change sign?`,
      t`$g'$ is positive on both sides of $0$, so $g(0)$ is neither a maximum nor a minimum: the graph flattens out and keeps rising. Then add the bending: up, down after $x=-2$, up again after $x=0$.`,
    ],
    a: t`A possible graph: start at $x=-4$ above $-1$ and fall, bending upward, to a local (and absolute) minimum at $(-3,-1)$ with a horizontal tangent. Rise, still bending upward, to an inflection point at $x=-2$. Keep rising while bending downward, flattening to a horizontal tangent at $(0,2)$: this is an inflection point, not an extremum, because $g$ rises on both sides. Then rise, bending upward, to $x=1$. (One function that works: $g(x)=\frac49\left(\frac{x^4}4+x^3\right)+2$.)`,
    steps: [
      ["Plot and flatten", t`Mark $(-3,-1)$ and $(0,2)$ with short horizontal tangent lines.`],
      ["Up and down", t`$g$ falls on $(-4,-3)$ and rises on $(-3,0)$ and $(0,1)$. So $(-3,-1)$ is a local minimum, and at $(0,2)$ the graph levels off for a moment without turning around.`],
      ["Bending", t`Concave up on $(-4,-2)$: the bottom at $(-3,-1)$ is a cup. Concave down on $(-2,0)$: the climb slows and flattens into $(0,2)$. Concave up on $(0,1)$: the climb speeds up again. Inflection points at $x=-2$ and $x=0$.`],
      ["Check", t`The graph is one unbroken curve on $[-4,1]$, with the two points labeled.`],
    ],
    check: [
      { kind: "derivative", expr: "4*(x**4/4 + x**3)/9 + 2", value: "4*x**2*(x + 3)/9" },
      { kind: "derivative", expr: "4*x**2*(x + 3)/9", value: "4*x*(x + 2)/3" },
      { kind: "value", expr: "4*((-3)**4/4 + (-3)**3)/9 + 2", value: "-1" },
    ],
  },
  {
    n: "g3", d: "C", c: ["shape", "extrema"],
    q: t`The graph of the derivative $f'$ of a function $f$ is shown, for $-1\le x\le5$. (It is the graph of $f'$, not of $f$.)

(a) On which intervals is $f$ increasing? Decreasing?

(b) At which $x$-values does $f$ have a local maximum? A local minimum?

(c) On which intervals is $f$ concave up? Concave down? Where are the inflection points of $f$?`,
    figure: G3,
    hints: [
      t`$f$ increases where $f'>0$: where the graph shown is above the $x$-axis.`,
      t`$f$ is concave up where $f'$ is increasing: where the graph shown rises.`,
    ],
    a: t`(a) Increasing on $(0,2)$ and $(4,5)$; decreasing on $(-1,0)$ and $(2,4)$. (b) A local maximum at $x=2$; local minima at $x=0$ and $x=4$. (c) Concave up on $(-1,1)$ and $(3,5)$; concave down on $(1,3)$; inflection points at $x=1$ and $x=3$.`,
    steps: [
      ["Signs of f′", t`$f'>0$ (above the axis) on $(0,2)$ and $(4,5)$: $f$ increases there. $f'<0$ on $(-1,0)$ and $(2,4)$: $f$ decreases.`],
      ["Extrema", t`At $x=2$, $f'$ goes from $+$ to $-$: a local maximum. At $x=0$ and $x=4$, $f'$ goes from $-$ to $+$: local minima.`],
      ["Concavity", t`$f'$ rises on $(-1,1)$ and $(3,5)$, so $f''>0$ and $f$ is concave up there. $f'$ falls on $(1,3)$: concave down. The concavity changes where $f'$ turns, at $x=1$ and $x=3$: the inflection points.`],
    ],
    check: [
      { kind: "derivative", expr: "-4*cos(pi*x/2)/pi", value: "2*sin(pi*x/2)" },
      { kind: "derivative", expr: "2*sin(pi*x/2)", value: "pi*cos(pi*x/2)" },
      { kind: "value", expr: "cos(pi*1/2) + cos(pi*3/2)", value: "0" },
    ],
  },
  {
    n: "g4", d: "C", c: ["shape"],
    q: t`The graphs of a function $f$, its derivative $f'$ and its second derivative $f''$ are drawn on the same axes and labeled A, B and C. Which curve is $f$, which is $f'$ and which is $f''$? Explain how you can tell.`,
    figure: G4,
    hints: [
      t`$f'$ is zero exactly where $f$ has a horizontal tangent. Look for a curve that crosses the $x$-axis where another curve is flat.`,
      t`Do it twice: once for the pair $f$, $f'$ and once for the pair $f'$, $f''$.`,
    ],
    a: t`$f$ is C, $f'$ is A and $f''$ is B. A crosses the $x$-axis at $x=\pm1$, exactly where C has horizontal tangents, and A is positive where C rises and negative where it falls: A is the derivative of C. B crosses the $x$-axis at $x=0$, where A has its lowest point, and B is negative where A falls and positive where it rises: B is the derivative of A.`,
    steps: [
      ["C and A", t`C has horizontal tangents at $x=-1$ and $x=1$. A is zero at exactly those places, positive where C rises ($|x|>1$) and negative where C falls ($|x|<1$). So A $=$ C$'$.`],
      ["A and B", t`A has a horizontal tangent at its lowest point, $x=0$, where B crosses the axis. B is negative for $x<0$, where A falls, and positive for $x>0$, where A rises. So B $=$ A$'$.`],
      ["Conclude", t`So C $=f$, A $=f'$ and B $=f''$: each curve is zero exactly where the one before it is flat.`],
    ],
    check: [
      { kind: "derivative", expr: "x**3/3 - x", value: "x**2 - 1" },
      { kind: "derivative", expr: "x**2 - 1", value: "2*x" },
    ],
  },

  // ---------- Conceptual questions (practice finals, Part I) ----------
  {
    n: "c1", d: "C", c: ["extrema"],
    q: t`A differentiable function $g$ has exactly one critical number, at $x=-2$. Given $g'(-3)=4$ and $g'(0)=1.5$, does $g$ have a local maximum, a local minimum, or neither at $x=-2$? Explain.`,
    hints: [t`$-2$ is the only critical number, so $g'$ can't change sign anywhere else. What are the signs of $g'$ just to the left and just to the right of $-2$?`],
    a: t`Neither. $g'$ can change sign only at a critical number, and $-2$ is the only one. So $g'$ has the sign of $g'(-3)=4$ on $(-\infty,-2)$ and the sign of $g'(0)=1.5$ on $(-2,\infty)$: positive on both sides. $g$ increases through $x=-2$, so by the First Derivative Test it is neither a maximum nor a minimum.`,
    steps: [
      ["Left of −2", t`$g'(-3)=4>0$. With no other critical number between $-3$ and $-2$, $g'>0$ on $(-3,-2)$.`],
      ["Right of −2", t`$g'(0)=1.5>0$, so $g'>0$ on $(-2,0)$.`],
      ["First Derivative Test", t`$g'$ does not change sign at $-2$ (positive, then positive): no local extremum.`],
    ],
    check: { kind: "manual", note: "First Derivative Test: g′ is positive on both sides of the only critical number." },
  },
  {
    n: "c2", d: "C", c: ["mvt"],
    q: t`The function
$$f(x)=\begin{cases}x^2, & 0\le x<1\\ 0, & x=1\end{cases}$$
is differentiable on $(0,1)$ and satisfies $f(0)=f(1)$. However, its derivative $f'(x)=2x$ is never zero on $(0,1)$. Does this contradict Rolle's Theorem? Explain.`,
    hints: [t`Rolle's Theorem has three hypotheses. Check the continuity of $f$ on the closed interval $[0,1]$, including at the endpoints.`],
    a: t`No. Rolle's Theorem requires $f$ to be continuous on the closed interval $[0,1]$, and this $f$ is not continuous at $x=1$: $\displaystyle\lim_{x\to1^-}f(x)=1$ but $f(1)=0$. A hypothesis fails, so the theorem doesn't apply.`,
    steps: [
      ["The hypotheses", t`Rolle's Theorem: if $f$ is continuous on $[a,b]$, differentiable on $(a,b)$ and $f(a)=f(b)$, then $f'(c)=0$ for some $c$ in $(a,b)$.`],
      ["Continuity at 1", t`$\displaystyle\lim_{x\to1^-}f(x)=\lim_{x\to1^-}x^2=1\ne0=f(1)$. So $f$ is not continuous on $[0,1]$.`],
      ["Conclude", t`The first hypothesis fails, so the theorem says nothing about $f$: no contradiction.`],
    ],
    check: { kind: "value", expr: "limit(x**2, x, 1, '-')", value: "1" },
  },
  {
    n: "c3", d: "C", c: ["extrema"],
    q: t`The function $g(x)=2x^3+3x^2-12x$ has critical numbers $x=-2$ and $x=1$. Use the Second Derivative Test to classify each one. What would the test tell you at a critical number where $g''=0$?`,
    hints: [t`$g''(x)=12x+6$. A negative second derivative at a critical number means the graph is a cap there.`],
    a: t`$g''(x)=12x+6$. $g''(-2)=-18<0$: a local maximum at $x=-2$. $g''(1)=18>0$: a local minimum at $x=1$. If $g''=0$ at a critical number, the test is inconclusive: it could be a maximum, a minimum or neither (use the First Derivative Test instead).`,
    steps: [
      ["Second derivative", t`$g'(x)=6x^2+6x-12$ and $g''(x)=12x+6$.`],
      ["Classify", t`$g''(-2)=-18<0$: concave down, so a local maximum. $g''(1)=18>0$: concave up, so a local minimum.`],
      ["If g″ = 0", t`The test gives no answer. For example, $x^4$, $-x^4$ and $x^3$ all have $f'(0)=f''(0)=0$, but $0$ is a minimum, a maximum and neither.`],
    ],
    check: [
      { kind: "derivative", expr: "2*x**3 + 3*x**2 - 12*x", value: "6*(x + 2)*(x - 1)" },
      { kind: "value", expr: "12*(-2) + 6", value: "-18" },
      { kind: "value", expr: "12*1 + 6", value: "18" },
    ],
  },
  {
    n: "c4", d: "C", c: ["mvt"],
    q: t`Does the Mean Value Theorem apply to $f(x)=x^{2/3}$ on $[-1,8]$? Explain.`,
    hints: [t`Check both hypotheses. Where is $f'(x)=\dfrac{2}{3x^{1/3}}$ undefined?`],
    a: t`No. $f$ is continuous on $[-1,8]$, but it is not differentiable at $x=0$, which is inside $(-1,8)$: $f'(x)=\dfrac2{3x^{1/3}}$ is undefined there (the graph has a cusp). A hypothesis fails, so the theorem doesn't apply. (In fact no $c$ works: $f'(c)=\dfrac{4-1}{9}=\dfrac13$ only at $c=8$, which is not inside the interval.)`,
    steps: [
      ["Continuous", t`$x^{2/3}=\left(\sqrt[3]x\right)^2$ is defined and continuous for every $x$, so on $[-1,8]$.`],
      ["Differentiable?", t`$f'(x)=\dfrac23x^{-1/3}=\dfrac2{3\sqrt[3]x}$, which is undefined at $x=0$. So $f$ is not differentiable on $(-1,8)$.`],
      ["Conclude", t`The theorem needs both hypotheses, so it does not apply. Its conclusion actually fails here: the average slope is $\dfrac{f(8)-f(-1)}{8-(-1)}=\dfrac{4-1}9=\dfrac13$, and $\dfrac2{3\sqrt[3]c}=\dfrac13$ only at $c=8$.`],
    ],
    check: [
      { kind: "derivative", expr: "x**(2/3)", value: "2/(3*x**(1/3))" },
      { kind: "value", expr: "(8**(2/3) - 1)/(8 - (-1))", value: "1/3" },
    ],
  },
]);
