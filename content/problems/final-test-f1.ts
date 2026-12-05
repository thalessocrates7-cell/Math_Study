import { sample, sampleWithin, sectionProblems, t } from "../helpers";
import type { PlotSpec } from "../types";

// Final Exam Test, F1: limits and continuity.
// e1r2–e1r11 are Problems 2–11 of the instructor's "Review Problems for Exam #1", copied word for
// word (source "professor"); hints and worked solutions are original. The v-problems are original
// exam-style problems, the g-problems read a graph or a table (for the practice finals' Part II),
// and the c-problems are short "explain" questions (Part I).

const ticks = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** g1: a jump at −1, a hole at 1 (with f(1) = 4) and a vertical asymptote at 3. */
const G1: PlotSpec = {
  xMin: -4.5,
  xMax: 5.5,
  yMin: -2,
  yMax: 6,
  curves: [
    { points: sample((x) => x + 3, -4, -1, 2) },
    { points: sample((x) => x + 1, -1, 2, 2) },
    { points: sampleWithin((x) => 2 + 1 / (3 - x), 2, 2.999, -2, 6) },
    { points: sampleWithin((x) => 2 + 1 / (x - 3), 3.001, 5, -2, 6) },
  ],
  closedDots: [
    [-4, -1],
    [-1, 0],
    [1, 4],
    [5, 2.5],
  ],
  openDots: [
    [-1, 2],
    [1, 2],
  ],
  vLines: [3],
  xTicks: ticks(-4, 5),
  yTicks: ticks(-2, 6),
  alt: "The graph of f from x = −4 to x = 5. A line rises from the filled point (−4, −1) to an open circle at (−1, 2). At x = −1 the graph jumps down to the filled point (−1, 0), then a line rises through (0, 1) to (2, 3), with an open circle at (1, 2) and a separate filled point at (1, 4). From (2, 3) the graph curves upward without bound as x approaches 3 from the left. There is a dashed vertical line at x = 3. Right of 3, the graph comes down from very high values and levels off, ending at the filled point (5, 2.5).",
};

/** g2: f → ∞ on both sides of −2; f → −∞ as x → 2⁻ and ∞ as x → 2⁺. */
const G2: PlotSpec = {
  xMin: -5,
  xMax: 5,
  yMin: -5,
  yMax: 6,
  curves: [
    { points: sampleWithin((x) => 1 / (x + 2) ** 2, -5, -2.001, -5, 6) },
    { points: sampleWithin((x) => 1 / (x + 2) ** 2 - 1 / (2 - x), -1.999, 1.999, -5, 6) },
    { points: sampleWithin((x) => 1 / (x - 2), 2.001, 5, -5, 6) },
  ],
  vLines: [-2, 2],
  xTicks: ticks(-5, 5),
  yTicks: ticks(-5, 6),
  alt: "The graph of f from x = −5 to x = 5 with dashed vertical lines at x = −2 and x = 2. Left of −2 the graph rises slowly from near 0 and shoots up without bound as x approaches −2. Just right of −2 the graph comes down from very high values, crosses the x-axis near x = −0.4, passes through (0, −0.25) and drops without bound as x approaches 2 from the left. Right of 2 the graph comes down from very high values toward the x-axis, reaching about 0.33 at x = 5.",
};

/** g3: the table's values, plotted. */
const G3_X = [1.9, 1.99, 1.999, 2.001, 2.01, 2.1];
const G3_Y = [0.256, 0.2506, 0.2501, 0.2499, 0.2494, 0.2435];
const G3: PlotSpec = {
  xMin: 1.85,
  xMax: 2.15,
  yMin: 0.24,
  yMax: 0.26,
  curves: [],
  dots: G3_X.map((x, i) => [x, G3_Y[i]] as [number, number]),
  vLines: [2],
  xTicks: [1.9, 2, 2.1],
  yTicks: [0.24, 0.25, 0.26],
  alt: "The six values from the table plotted as points: (1.9, 0.2560), (1.99, 0.2506), (1.999, 0.2501) on the left of a dashed vertical line at x = 2, and (2.001, 0.2499), (2.01, 0.2494), (2.1, 0.2435) on its right. The points close in on the same height from both sides.",
};

/** g4: a hole at x = 1 with f(1) = 1, and a jump at x = 3. */
const G4: PlotSpec = {
  xMin: -3.5,
  xMax: 4.5,
  yMin: -1.5,
  yMax: 4,
  curves: [
    { points: sample((x) => x + 2, -3, 1, 2) },
    { points: sample((x) => 4 - x, 1, 3, 2) },
    { points: sample((x) => x - 1, 3, 4, 2) },
  ],
  closedDots: [
    [-3, -1],
    [1, 1],
    [3, 2],
    [4, 3],
  ],
  openDots: [
    [1, 3],
    [3, 1],
  ],
  xTicks: ticks(-3, 4),
  yTicks: ticks(-1, 4),
  alt: "The graph of f from x = −3 to x = 4. A line rises from the filled point (−3, −1) through (−2, 0) to an open circle at (1, 3). The value at x = 1 is the separate filled point (1, 1). From the open circle at (1, 3) a line falls to an open circle at (3, 1). At x = 3 the graph is the filled point (3, 2), and a line rises from there to the filled point (4, 3).",
};

export default sectionProblems("F1", [
  {
    n: "e1r2", d: "C", c: ["limit-laws"], source: "professor",
    q: t`Find the following limits:

(a) $\displaystyle\lim_{t\to-2}\frac{t+2}{t^2-4}$

(b) $\displaystyle\lim_{x\to0}\frac{[1/(x+1)]-1}{x}$

(c) $\displaystyle\lim_{x\to0}\frac{1-\cos x}{\sin x}$

(d) $\displaystyle\lim_{x\to1}e^{x-1}\sin\frac{\pi x}{2}$

(e) $\displaystyle\lim_{x\to2}\frac{\ln\left((x-1)^2\right)}{\ln(x-1)}$

(f) $\displaystyle\lim_{x\to0}\frac{\tan(2x)}{x}$`,
    hints: [
      t`Plugging in gives $\frac00$ in (a), (b), (c), (e) and (f). Factor and cancel in (a), make one fraction on top in (b), multiply by $1+\cos x$ in (c), and use $\ln\left(a^2\right)=2\ln a$ in (e).`,
      t`(d) is continuous at $x=1$, so plug in. In (f), write $\tan(2x)=\dfrac{\sin(2x)}{\cos(2x)}$ and use $\displaystyle\lim_{\theta\to0}\frac{\sin\theta}{\theta}=1$.`,
    ],
    a: t`(a) $-\dfrac14$ (b) $-1$ (c) $0$ (d) $1$ (e) $2$ (f) $2$`,
    steps: [
      ["(a) Factor", t`$t^2-4=(t-2)(t+2)$, so $\dfrac{t+2}{t^2-4}=\dfrac{1}{t-2}$ for $t\ne-2$. The limit is $\dfrac{1}{-2-2}=-\dfrac14$.`],
      ["(b) One fraction on top", t`$\dfrac{1}{x+1}-1=\dfrac{1-(x+1)}{x+1}=\dfrac{-x}{x+1}$. Dividing by $x$ gives $\dfrac{-1}{x+1}$ for $x\ne0$, which goes to $-1$.`],
      ["(c) Conjugate", t`$\dfrac{1-\cos x}{\sin x}\cdot\dfrac{1+\cos x}{1+\cos x}=\dfrac{\sin^2x}{\sin x\,(1+\cos x)}=\dfrac{\sin x}{1+\cos x}\to\dfrac02=0$.`],
      ["(d) Plug in", t`$e^{x-1}\sin\dfrac{\pi x}{2}$ is continuous, so the limit is $e^0\sin\dfrac\pi2=1$.`],
      ["(e) Log rule", t`Near $x=2$, $x-1>0$, so $\ln\left((x-1)^2\right)=2\ln(x-1)$ and the quotient is $2$ whenever $x\ne2$. The limit is $2$.`],
      ["(f) Special limit", t`$\dfrac{\tan(2x)}{x}=2\cdot\dfrac{\sin(2x)}{2x}\cdot\dfrac{1}{\cos(2x)}\to2\cdot1\cdot1=2$.`],
    ],
    check: [
      { kind: "value", expr: "limit((t + 2)/(t**2 - 4), t, -2)", value: "-1/4" },
      { kind: "value", expr: "limit((1/(x + 1) - 1)/x, x, 0)", value: "-1" },
      { kind: "value", expr: "limit((1 - cos(x))/sin(x), x, 0)", value: "0" },
      { kind: "value", expr: "limit(exp(x - 1)*sin(pi*x/2), x, 1)", value: "1" },
      { kind: "value", expr: "limit(log((x - 1)**2)/log(x - 1), x, 2)", value: "2" },
      { kind: "value", expr: "limit(tan(2*x)/x, x, 0)", value: "2" },
    ],
  },
  {
    n: "e1r3", d: "F", c: ["limit-laws"], source: "professor",
    q: t`Given that $\displaystyle\lim_{x\to c}f(x)=-\frac34$ and $\displaystyle\lim_{x\to c}g(x)=\frac23$, find $\displaystyle\lim_{x\to c}\left[f(x)g(x)\right]$.`,
    hints: [t`When both limits exist, the limit of a product is the product of the limits.`],
    a: t`$-\dfrac12$`,
    steps: [
      ["Product law", t`Both limits exist, so $\displaystyle\lim_{x\to c}\left[f(x)g(x)\right]=\left(\lim_{x\to c}f(x)\right)\left(\lim_{x\to c}g(x)\right)$.`],
      ["Multiply", t`$\left(-\dfrac34\right)\left(\dfrac23\right)=-\dfrac{6}{12}=-\dfrac12$.`],
    ],
    check: { kind: "value", expr: "Rational(-3, 4)*Rational(2, 3)", value: "-1/2" },
  },
  {
    n: "e1r4", d: "C", c: ["squeeze"], source: "professor",
    q: t`Use the squeeze theorem to evaluate the following limit
$$\lim_{x\to0}\left(x\cos(0.5x)\right)$$`,
    hints: [
      t`$-1\le\cos(0.5x)\le1$ for every $x$. Multiply by $|x|$ (not by $x$, which can be negative).`,
      t`That gives $-|x|\le x\cos(0.5x)\le|x|$. What do $-|x|$ and $|x|$ approach as $x\to0$?`,
    ],
    a: t`$0$`,
    steps: [
      ["Bound the cosine", t`$-1\le\cos(0.5x)\le1$ for all $x$, so $\left|\cos(0.5x)\right|\le1$.`],
      ["Bound the product", t`$\left|x\cos(0.5x)\right|=|x|\left|\cos(0.5x)\right|\le|x|$, that is $-|x|\le x\cos(0.5x)\le|x|$.`],
      ["Squeeze", t`$\displaystyle\lim_{x\to0}\left(-|x|\right)=0$ and $\displaystyle\lim_{x\to0}|x|=0$, so by the squeeze theorem $\displaystyle\lim_{x\to0}x\cos(0.5x)=0$.`],
    ],
    check: { kind: "value", expr: "limit(x*cos(x/2), x, 0)", value: "0" },
  },
  {
    n: "e1r5", d: "C", c: ["limit-laws"], source: "professor",
    q: t`Find the following limit and verify using a table of values.
$$\lim_{x\to1}f(x),\ \text{ where } f(x)=\frac{\sqrt{2x+1}-\sqrt3}{x-1}.$$`,
    hints: [
      t`Plugging in gives $\frac00$. Multiply the top and the bottom by the conjugate $\sqrt{2x+1}+\sqrt3$.`,
      t`$\left(\sqrt{2x+1}-\sqrt3\right)\left(\sqrt{2x+1}+\sqrt3\right)=(2x+1)-3=2(x-1)$. Cancel $x-1$.`,
    ],
    a: t`$\dfrac{1}{\sqrt3}=\dfrac{\sqrt3}{3}\approx0.5774$. A table agrees: $f(0.9)\approx0.5873$, $f(0.99)\approx0.5783$, $f(0.999)\approx0.5774$, $f(1.001)\approx0.5773$, $f(1.01)\approx0.5764$, $f(1.1)\approx0.5680$.`,
    steps: [
      ["Conjugate", t`$f(x)=\dfrac{\sqrt{2x+1}-\sqrt3}{x-1}\cdot\dfrac{\sqrt{2x+1}+\sqrt3}{\sqrt{2x+1}+\sqrt3}=\dfrac{(2x+1)-3}{(x-1)\left(\sqrt{2x+1}+\sqrt3\right)}$`],
      ["Cancel", t`$(2x+1)-3=2(x-1)$, so $f(x)=\dfrac{2}{\sqrt{2x+1}+\sqrt3}$ for $x\ne1$.`],
      ["Plug in", t`$\displaystyle\lim_{x\to1}f(x)=\frac{2}{\sqrt3+\sqrt3}=\frac{1}{\sqrt3}=\frac{\sqrt3}{3}\approx0.5774$`],
      ["Table of values", t`From both sides the values close in on $0.5774$:

| $x$ | 0.9 | 0.99 | 0.999 | 1.001 | 1.01 | 1.1 |
| $f(x)$ | 0.5873 | 0.5783 | 0.5774 | 0.5773 | 0.5764 | 0.5680 |`],
    ],
    check: { kind: "value", expr: "limit((sqrt(2*x + 1) - sqrt(3))/(x - 1), x, 1)", value: "sqrt(3)/3" },
  },
  {
    n: "e1r6", d: "F", c: ["one-sided"], source: "professor",
    q: t`Find the limit if it exists.
$$\lim_{x\to1^+}g(x)\ \text{ where }\ g(x)=\begin{cases}\sqrt{1-x}, & x\le1\\ x+1, & x>1\end{cases}$$`,
    hints: [t`$x\to1^+$ means $x$ is a little bigger than $1$. Which piece of $g$ is used there?`],
    a: t`$2$`,
    steps: [
      ["Pick the piece", t`For $x>1$, $g(x)=x+1$.`],
      ["Evaluate", t`$\displaystyle\lim_{x\to1^+}(x+1)=2$.`],
      ["A note", t`From the left the limit is $\sqrt{1-1}=0$, so the two-sided limit at $1$ does not exist. The question asks only for the right-hand limit, which is $2$.`],
    ],
    check: [
      { kind: "value", expr: "limit(x + 1, x, 1, '+')", value: "2" },
      { kind: "value", expr: "limit(sqrt(1 - x), x, 1, '-')", value: "0" },
    ],
  },
  {
    n: "e1r7", d: "C", c: ["one-sided"], source: "professor",
    q: t`Find the limit if it exists.
$$\lim_{s\to-2}f(s)\ \text{ where }\ f(s)=\begin{cases}-s^2-4s-2, & s\le-2\\ s^2+4s+6, & s>-2\end{cases}$$`,
    hints: [t`A two-sided limit at the break point needs both one-sided limits, and they must agree. Use the top piece from the left and the bottom piece from the right.`],
    a: t`$2$`,
    steps: [
      ["From the left", t`$\displaystyle\lim_{s\to-2^-}\left(-s^2-4s-2\right)=-4+8-2=2$`],
      ["From the right", t`$\displaystyle\lim_{s\to-2^+}\left(s^2+4s+6\right)=4-8+6=2$`],
      ["Compare", t`Both one-sided limits are $2$, so $\displaystyle\lim_{s\to-2}f(s)=2$.`],
    ],
    check: [
      { kind: "value", expr: "limit(-s**2 - 4*s - 2, s, -2, '-')", value: "2" },
      { kind: "value", expr: "limit(s**2 + 4*s + 6, s, -2, '+')", value: "2" },
    ],
  },
  {
    n: "e1r8", d: "C", c: ["continuity"], source: "professor",
    q: t`Determine the intervals on which the function is continuous:

(a) $f(x)=\begin{cases}5-x, & x\le2\\ 2x-3, & x>2\end{cases}$

(b) $f(x)=\dfrac{x+1}{2x+2}$`,
    hints: [
      t`Each piece of (a) is a line, so the only possible break is at $x=2$. Compare the limits from the left and from the right there.`,
      t`(b) is a rational function: it is continuous wherever its denominator isn't $0$.`,
    ],
    a: t`(a) Continuous on $(-\infty,2]$ and on $(2,\infty)$: everywhere except $x=2$, where the graph jumps (the left limit is $3$, the right limit is $1$). (b) Continuous on $(-\infty,-1)\cup(-1,\infty)$. At $x=-1$ it is undefined, a removable discontinuity, since $f(x)=\frac12$ for every $x\ne-1$.`,
    steps: [
      ["(a) From the left of 2", t`$\displaystyle\lim_{x\to2^-}(5-x)=3=f(2)$.`],
      ["(a) From the right of 2", t`$\displaystyle\lim_{x\to2^+}(2x-3)=1\ne3$, so $\displaystyle\lim_{x\to2}f(x)$ does not exist: a jump. $f$ is continuous on $(-\infty,2]$ (from the left at $2$) and on $(2,\infty)$.`],
      ["(b) The denominator", t`$2x+2=0$ at $x=-1$, so $f(-1)$ is undefined. For $x\ne-1$, $f(x)=\dfrac{x+1}{2(x+1)}=\dfrac12$.`],
      ["(b) Intervals", t`$f$ is continuous on $(-\infty,-1)\cup(-1,\infty)$. The discontinuity at $-1$ is removable: $\displaystyle\lim_{x\to-1}f(x)=\frac12$.`],
    ],
    check: [
      { kind: "value", expr: "limit(5 - x, x, 2, '-')", value: "3" },
      { kind: "value", expr: "limit(2*x - 3, x, 2, '+')", value: "1" },
      { kind: "value", expr: "limit((x + 1)/(2*x + 2), x, -1)", value: "1/2" },
    ],
  },
  {
    n: "e1r9", d: "C", c: ["continuity"], source: "professor",
    q: t`Determine the value of $c$ such that the function on the entire real number line is continuous.
$$f(x)=\begin{cases}x+3, & x\le2\\ cx+6, & x>2\end{cases}$$`,
    hints: [t`Both pieces are lines, so the only place to check is $x=2$. Make the two pieces give the same value there.`],
    a: t`$c=-\dfrac12$`,
    steps: [
      ["From the left", t`$f(2)=2+3=5$, and $\displaystyle\lim_{x\to2^-}f(x)=5$.`],
      ["From the right", t`$\displaystyle\lim_{x\to2^+}(cx+6)=2c+6$.`],
      ["Solve", t`$2c+6=5$, so $c=-\dfrac12$. Then $f(x)=-\dfrac x2+6$ for $x>2$, which also gives $5$ at $x=2$, so the graph has no break.`],
    ],
    check: { kind: "value", expr: "(limit(x + 3, x, 2) - 6)/2", value: "-1/2" },
  },
  {
    n: "e1r10", d: "C", c: ["ivt"], source: "professor",
    q: t`Use the Intermediate Value Theorem to show that $f(x)=2x^3-3$ has a zero in the interval $[1,2]$.`,
    hints: [t`The Intermediate Value Theorem needs $f$ continuous on $[1,2]$ and $f(1)$, $f(2)$ on opposite sides of $0$.`],
    a: t`$f$ is a polynomial, so it is continuous on $[1,2]$. $f(1)=-1<0$ and $f(2)=13>0$, so $0$ lies between $f(1)$ and $f(2)$, and by the Intermediate Value Theorem there is a $c$ in $(1,2)$ with $f(c)=0$. (In fact $c=\sqrt[3]{3/2}\approx1.145$.)`,
    steps: [
      ["Continuity", t`$f(x)=2x^3-3$ is a polynomial, so it is continuous on $[1,2]$.`],
      ["The endpoints", t`$f(1)=2-3=-1<0$ and $f(2)=16-3=13>0$.`],
      ["Conclude", t`$0$ is between $-1$ and $13$, so by the Intermediate Value Theorem there is a $c$ in $(1,2)$ with $f(c)=0$.`],
    ],
    check: [
      { kind: "value", expr: "2*1**3 - 3", value: "-1" },
      { kind: "value", expr: "2*2**3 - 3", value: "13" },
      { kind: "value", expr: "2*(Rational(3, 2)**Rational(1, 3))**3 - 3", value: "0" },
    ],
  },
  {
    n: "e1r11", d: "C", c: ["one-sided"], source: "professor",
    q: t`Find the following one-sided limits:

(a) $\displaystyle\lim_{x\to-2^-}\frac{2x^2+x+1}{x+2}$

(b) $\displaystyle\lim_{x\to0^+}\frac{\sin(4x)}{5x}$`,
    hints: [
      t`(a) The top goes to $2(4)-2+1=7$ and the bottom goes to $0$. What sign does $x+2$ have when $x$ is a little less than $-2$?`,
      t`(b) Write $\dfrac{\sin(4x)}{5x}=\dfrac45\cdot\dfrac{\sin(4x)}{4x}$.`,
    ],
    a: t`(a) $-\infty$ (b) $\dfrac45$`,
    steps: [
      ["(a) Top and bottom", t`The numerator goes to $2(-2)^2+(-2)+1=7$, and $x+2\to0$.`],
      ["(a) The sign", t`For $x<-2$, $x+2<0$, so the quotient is $7$ divided by a small negative number: the limit is $-\infty$ (there is no finite limit).`],
      ["(b) Special limit", t`$\dfrac{\sin(4x)}{5x}=\dfrac45\cdot\dfrac{\sin(4x)}{4x}\to\dfrac45\cdot1=\dfrac45$.`],
    ],
    check: [
      { kind: "value", expr: "limit(sin(4*x)/(5*x), x, 0, '+')", value: "4/5" },
      { kind: "value", expr: "limit(2*x**2 + x + 1, x, -2)", value: "7" },
      { kind: "manual", note: "(a): the numerator goes to 7 and the denominator to 0 through negative values, so the left-hand limit is -infinity." },
    ],
  },

  // ---------- exam-style ----------
  {
    n: "v1", d: "C", c: ["limit-laws"],
    q: t`Find the limit.
$$\lim_{x\to3}\frac{\sqrt{x+6}-3}{x^2-9}$$`,
    hints: [
      t`Plugging in gives $\frac00$. Multiply the top and the bottom by $\sqrt{x+6}+3$.`,
      t`The top becomes $(x+6)-9=x-3$. Factor $x^2-9$ too.`,
    ],
    a: t`$\dfrac{1}{36}$`,
    steps: [
      ["Conjugate", t`$\dfrac{\sqrt{x+6}-3}{x^2-9}\cdot\dfrac{\sqrt{x+6}+3}{\sqrt{x+6}+3}=\dfrac{x-3}{\left(x^2-9\right)\left(\sqrt{x+6}+3\right)}$`],
      ["Cancel", t`$x^2-9=(x-3)(x+3)$, so for $x\ne3$ the expression is $\dfrac{1}{(x+3)\left(\sqrt{x+6}+3\right)}$.`],
      ["Plug in", t`$\dfrac{1}{(6)(3+3)}=\dfrac{1}{36}$`],
    ],
    check: { kind: "value", expr: "limit((sqrt(x + 6) - 3)/(x**2 - 9), x, 3)", value: "1/36" },
  },
  {
    n: "v2", d: "Ch", c: ["continuity"],
    q: t`Find the values of $a$ and $b$ that make $f$ continuous on the entire real number line.
$$f(x)=\begin{cases}ax+1, & x<1\\ x^2+b, & 1\le x\le3\\ 5x-a, & x>3\end{cases}$$`,
    hints: [
      t`Each piece is a polynomial, so only $x=1$ and $x=3$ can break. Write one equation for each.`,
      t`At $x=1$: $a+1=1+b$. At $x=3$: $9+b=15-a$.`,
    ],
    a: t`$a=3$ and $b=3$`,
    steps: [
      ["At x = 1", t`$\displaystyle\lim_{x\to1^-}(ax+1)=a+1$ and $f(1)=1+b$, so $a+1=1+b$, that is $a=b$.`],
      ["At x = 3", t`$f(3)=9+b$ and $\displaystyle\lim_{x\to3^+}(5x-a)=15-a$, so $9+b=15-a$, that is $a+b=6$.`],
      ["Solve", t`$a=b$ and $a+b=6$ give $a=b=3$.`],
      ["Check", t`The pieces are $3x+1$, $x^2+3$ and $5x-3$. At $x=1$ both sides give $4$; at $x=3$ both give $12$.`],
    ],
    check: [
      { kind: "value", expr: "limit(3*x + 1, x, 1, '-')", value: "limit(x**2 + 3, x, 1, '+')" },
      { kind: "value", expr: "limit(x**2 + 3, x, 3, '-')", value: "limit(5*x - 3, x, 3, '+')" },
    ],
  },
  {
    n: "v3", d: "C", c: ["limit-laws"],
    q: t`Find the limit.
$$\lim_{\theta\to0}\frac{1-\cos\theta}{\theta\sin\theta}$$`,
    hints: [
      t`Multiply the top and the bottom by $1+\cos\theta$, as in Problem 2(c) of the Exam 1 review.`,
      t`$1-\cos^2\theta=\sin^2\theta$. Then use $\displaystyle\lim_{\theta\to0}\frac{\sin\theta}{\theta}=1$.`,
    ],
    a: t`$\dfrac12$`,
    steps: [
      ["Conjugate", t`$\dfrac{1-\cos\theta}{\theta\sin\theta}\cdot\dfrac{1+\cos\theta}{1+\cos\theta}=\dfrac{\sin^2\theta}{\theta\sin\theta\,(1+\cos\theta)}$`],
      ["Cancel", t`$=\dfrac{\sin\theta}{\theta\,(1+\cos\theta)}=\dfrac{\sin\theta}{\theta}\cdot\dfrac{1}{1+\cos\theta}$`],
      ["Limit", t`$\to1\cdot\dfrac12=\dfrac12$`],
    ],
    check: { kind: "value", expr: "limit((1 - cos(theta))/(theta*sin(theta)), theta, 0)", value: "1/2" },
  },
  {
    n: "v4", d: "Ch", c: ["ivt"],
    q: t`Use the Intermediate Value Theorem to show that the equation $x^5-3x+1=0$ has at least three real solutions.`,
    hints: [
      t`Let $f(x)=x^5-3x+1$, a polynomial, so it is continuous everywhere. Look for three separate intervals where $f$ changes sign.`,
      t`Try $x=-2$, $0$, $1$ and $2$.`,
    ],
    a: t`$f(x)=x^5-3x+1$ is continuous. $f(-2)=-25<0$, $f(0)=1>0$, $f(1)=-1<0$ and $f(2)=27>0$. By the Intermediate Value Theorem, $f$ has a zero in each of $(-2,0)$, $(0,1)$ and $(1,2)$. These intervals don't overlap, so the equation has at least three real solutions.`,
    steps: [
      ["Continuity", t`$f(x)=x^5-3x+1$ is a polynomial, so it is continuous on every interval.`],
      ["Values", t`$f(-2)=-32+6+1=-25$, $f(0)=1$, $f(1)=1-3+1=-1$, $f(2)=32-6+1=27$.`],
      ["Sign changes", t`$f$ changes sign on $[-2,0]$, on $[0,1]$ and on $[1,2]$.`],
      ["Conclude", t`By the Intermediate Value Theorem there is a zero in each of $(-2,0)$, $(0,1)$ and $(1,2)$. They are three different numbers, so there are at least three solutions.`],
    ],
    check: [
      { kind: "value", expr: "(-2)**5 - 3*(-2) + 1", value: "-25" },
      { kind: "value", expr: "1**5 - 3*1 + 1", value: "-1" },
      { kind: "value", expr: "2**5 - 3*2 + 1", value: "27" },
    ],
  },
  {
    n: "v5", d: "C", c: ["limit-laws"],
    q: t`Find the limit.
$$\lim_{x\to2}\frac{\dfrac{1}{x+2}-\dfrac14}{x^2-4}$$`,
    hints: [
      t`Plugging in gives $\frac00$. Combine the two fractions on top over the common denominator $4(x+2)$.`,
      t`Factor $x^2-4=(x-2)(x+2)$ and notice that $2-x=-(x-2)$.`,
    ],
    a: t`$-\dfrac1{64}$`,
    steps: [
      ["Combine the top", t`$\dfrac1{x+2}-\dfrac14=\dfrac{4-(x+2)}{4(x+2)}=\dfrac{2-x}{4(x+2)}$`],
      ["Divide", t`$\dfrac{2-x}{4(x+2)}\cdot\dfrac1{(x-2)(x+2)}=\dfrac{-(x-2)}{4(x+2)^2(x-2)}=\dfrac{-1}{4(x+2)^2}$ for $x\ne2$.`],
      ["Limit", t`$\displaystyle\lim_{x\to2}\frac{-1}{4(x+2)^2}=\frac{-1}{4\cdot16}=-\frac1{64}$`],
    ],
    check: { kind: "value", expr: "limit((1/(x + 2) - 1/4)/(x**2 - 4), x, 2)", value: "-1/64" },
  },

  // ---------- Graphs and tables (practice finals, Part II) ----------
  {
    n: "g1", d: "C", c: ["graphs", "continuity"],
    q: t`The graph of $f$ is shown.

(a) At which numbers in $(-4,5)$ is $f$ discontinuous?

(b) For each one, say which condition in the definition of continuity fails, and whether the discontinuity is a jump, removable or infinite.`,
    figure: G1,
    hints: [
      t`Look for breaks: a jump, a hole, or a place where the graph shoots off to infinity.`,
      t`$f$ is continuous at $a$ when $f(a)$ is defined, $\displaystyle\lim_{x\to a}f(x)$ exists, and the two are equal. At each break, find the first condition that fails.`,
    ],
    a: t`$f$ is discontinuous at $x=-1$, $x=1$ and $x=3$.
At $x=-1$: a jump. The left-hand limit is $2$ and the right-hand limit is $0$, so $\displaystyle\lim_{x\to-1}f(x)$ doesn't exist.
At $x=1$: removable. $\displaystyle\lim_{x\to1}f(x)=2$ but $f(1)=4$, so the limit and the value differ.
At $x=3$: infinite. $f(3)$ is not defined, and $f(x)\to\infty$ as $x\to3$.`,
    steps: [
      ["Find the breaks", t`Reading left to right, the graph breaks at $x=-1$ (it jumps), at $x=1$ (a hole, with the point drawn above it) and at $x=3$ (the dashed asymptote). At $x=2$ the two pieces meet at $(2,3)$, so there is no break there.`],
      ["x = −1", t`$\displaystyle\lim_{x\to-1^-}f(x)=2$ (the open circle) and $\displaystyle\lim_{x\to-1^+}f(x)=0=f(-1)$. The one-sided limits differ, so the limit doesn't exist: a jump discontinuity.`],
      ["x = 1", t`From both sides $f(x)\to2$, so $\displaystyle\lim_{x\to1}f(x)=2$. But the filled point says $f(1)=4\ne2$. The third condition fails: a removable discontinuity (redefining $f(1)=2$ would fix it).`],
      ["x = 3", t`$f(3)$ is not defined (the first condition fails), and $f(x)\to\infty$ from both sides: an infinite discontinuity, with vertical asymptote $x=3$.`],
    ],
    check: [
      { kind: "manual", note: "Read from the drawn graph: pieces x + 3 on [−4, −1), x + 1 on [−1, 2] with f(1) = 4, 2 + 1/|3 − x| on [2, 3) ∪ (3, 5]." },
      { kind: "value", expr: "-1 + 3", value: "2" },
      { kind: "value", expr: "2 + 1/(3 - 2)", value: "2 + 1" },
    ],
  },
  {
    n: "g2", d: "C", c: ["graphs", "one-sided"],
    q: t`The graph of $f$ is shown. Find each limit. Write $\infty$ or $-\infty$ where that applies, or explain why the limit does not exist.

(a) $\displaystyle\lim_{x\to-2^-}f(x)$ (b) $\displaystyle\lim_{x\to-2^+}f(x)$ (c) $\displaystyle\lim_{x\to-2}f(x)$

(d) $\displaystyle\lim_{x\to2^-}f(x)$ (e) $\displaystyle\lim_{x\to2^+}f(x)$ (f) $\displaystyle\lim_{x\to2}f(x)$

(g) Give the equations of the vertical asymptotes of $f$.`,
    figure: G2,
    hints: [
      t`Near each dashed line, follow the graph from the left and then from the right: does it go up ($\infty$) or down ($-\infty$)?`,
      t`A two-sided limit is $\infty$ only when both sides go to $\infty$.`,
    ],
    a: t`(a) $\infty$ (b) $\infty$ (c) $\infty$ (d) $-\infty$ (e) $\infty$ (f) Does not exist: $f\to-\infty$ from the left and $f\to\infty$ from the right. (g) $x=-2$ and $x=2$.`,
    steps: [
      ["At x = −2", t`On both sides the graph shoots up. So $\displaystyle\lim_{x\to-2^-}f(x)=\infty$, $\displaystyle\lim_{x\to-2^+}f(x)=\infty$, and since the two sides agree, $\displaystyle\lim_{x\to-2}f(x)=\infty$.`],
      ["At x = 2", t`From the left the graph drops: $\displaystyle\lim_{x\to2^-}f(x)=-\infty$. From the right it shoots up: $\displaystyle\lim_{x\to2^+}f(x)=\infty$. The sides disagree, so $\displaystyle\lim_{x\to2}f(x)$ does not exist (it is not $\infty$ and not $-\infty$).`],
      ["Asymptotes", t`$x=a$ is a vertical asymptote when $f\to\pm\infty$ from at least one side. Both $x=-2$ and $x=2$ qualify.`],
    ],
    check: [
      { kind: "manual", note: "Read from the drawn graph: 1/(x + 2)² left of −2, 1/(x + 2)² − 1/(2 − x) on (−2, 2), 1/(x − 2) right of 2." },
      { kind: "value", expr: "1/(0 + 2)**2 - 1/(2 - 0)", value: "-1/4" },
    ],
  },
  {
    n: "g3", d: "C", c: ["graphs", "limit-laws"],
    q: t`The table gives values of $f(x)=\dfrac{\sin(x-2)}{x^2-4}$, rounded to four decimal places. The graph shows the same values.

| $x$ | $1.9$ | $1.99$ | $1.999$ | $2.001$ | $2.01$ | $2.1$ |
| $f(x)$ | $0.2560$ | $0.2506$ | $0.2501$ | $0.2499$ | $0.2494$ | $0.2435$ |

(a) Use the table to estimate $\displaystyle\lim_{x\to2}f(x)$.

(b) Find the limit exactly, and explain why the table agrees with it.`,
    figure: G3,
    hints: [
      t`Read the values as $x$ gets close to $2$ from each side. What number are both sides closing in on?`,
      t`For (b): $x^2-4=(x-2)(x+2)$. Split off $\dfrac{\sin(x-2)}{x-2}$ and use $\displaystyle\lim_{\theta\to0}\frac{\sin\theta}{\theta}=1$ with $\theta=x-2$.`,
    ],
    a: t`(a) About $0.25$: from both sides the values close in on $0.25$. (b) $\dfrac14$. $\dfrac{\sin(x-2)}{x^2-4}=\dfrac{\sin(x-2)}{x-2}\cdot\dfrac1{x+2}\to1\cdot\dfrac14$, and $\dfrac14=0.25$ is the number the table approaches.`,
    steps: [
      ["Read the table", t`From the left: $0.2560$, $0.2506$, $0.2501$. From the right: $0.2499$, $0.2494$, $0.2435$. Both sides approach $0.25$, so the limit is about $0.25$.`],
      ["Factor", t`$\dfrac{\sin(x-2)}{x^2-4}=\dfrac{\sin(x-2)}{(x-2)(x+2)}=\dfrac{\sin(x-2)}{x-2}\cdot\dfrac1{x+2}$`],
      ["Limit", t`As $x\to2$, $\theta=x-2\to0$, so $\dfrac{\sin(x-2)}{x-2}\to1$, and $\dfrac1{x+2}\to\dfrac14$. The limit is $1\cdot\dfrac14=\dfrac14=0.25$, which is what the table shows.`],
    ],
    check: { kind: "value", expr: "limit(sin(x - 2)/(x**2 - 4), x, 2)", value: "1/4" },
  },
  {
    n: "g4", d: "C", c: ["graphs", "one-sided"],
    q: t`The graph of $f$ is shown. Find each value, or explain why it does not exist.

(a) $\displaystyle\lim_{x\to1^-}f(x)$ (b) $\displaystyle\lim_{x\to1^+}f(x)$ (c) $\displaystyle\lim_{x\to1}f(x)$ (d) $f(1)$

(e) $\displaystyle\lim_{x\to3^-}f(x)$ (f) $\displaystyle\lim_{x\to3^+}f(x)$ (g) $\displaystyle\lim_{x\to3}f(x)$`,
    figure: G4,
    hints: [
      t`A limit is the height the graph approaches, which can be an open circle. The value $f(a)$ is the filled point.`,
      t`The two-sided limit exists only when the left- and right-hand limits are equal.`,
    ],
    a: t`(a) $3$ (b) $3$ (c) $3$ (d) $1$ (e) $1$ (f) $2$ (g) Does not exist: the left-hand limit $1$ and the right-hand limit $2$ differ.`,
    steps: [
      ["At x = 1", t`From both sides the graph heads to the open circle at $(1,3)$, so both one-sided limits are $3$ and $\displaystyle\lim_{x\to1}f(x)=3$. The filled point is lower: $f(1)=1$. The limit doesn't care about $f(1)$.`],
      ["At x = 3", t`From the left the falling line heads to the open circle at $(3,1)$: the left-hand limit is $1$. From the right the graph starts at the filled point $(3,2)$: the right-hand limit is $2$.`],
      ["Conclusion", t`$1\ne2$, so $\displaystyle\lim_{x\to3}f(x)$ does not exist.`],
    ],
    check: [
      { kind: "manual", note: "Read from the drawn graph: x + 2 on [−3, 1), f(1) = 1, 4 − x on (1, 3), x − 1 on [3, 4]." },
      { kind: "value", expr: "1 + 2", value: "4 - 1" },
    ],
  },

  // ---------- Conceptual questions (practice finals, Part I) ----------
  {
    n: "c1", d: "C", c: ["ivt"],
    q: t`Let $f(x)=\dfrac1{x-1}$. Then $f(0)=-1<0$ and $f(2)=1>0$, but there is no number $c$ in $(0,2)$ with $f(c)=0$. Does this contradict the Intermediate Value Theorem? Explain.`,
    hints: [t`What does the Intermediate Value Theorem assume about $f$ on $[0,2]$? Check that assumption at every point of the interval.`],
    a: t`No. The Intermediate Value Theorem only applies when $f$ is continuous on the whole closed interval $[0,2]$. This $f$ is not defined at $x=1$ (it has a vertical asymptote there), so it is not continuous on $[0,2]$, and the theorem promises nothing.`,
    steps: [
      ["The hypothesis", t`The Intermediate Value Theorem: if $f$ is continuous on $[a,b]$ and $N$ is between $f(a)$ and $f(b)$, then $f(c)=N$ for some $c$ in $(a,b)$.`],
      ["Check it", t`$f(x)=\dfrac1{x-1}$ is undefined at $x=1$, which is inside $[0,2]$. So $f$ is not continuous on $[0,2]$.`],
      ["Conclude", t`The hypothesis fails, so the theorem says nothing about this $f$: no contradiction. (The graph jumps from $-\infty$ to $\infty$ at $x=1$ without crossing $0$.)`],
    ],
    check: [
      { kind: "manual", note: "The hypothesis of the IVT (continuity on [0, 2]) fails at x = 1." },
      { kind: "value", expr: "1/(0 - 1)", value: "-1" },
      { kind: "value", expr: "1/(2 - 1)", value: "1" },
    ],
  },
  {
    n: "c2", d: "C", c: ["continuity"],
    q: t`Let
$$f(x)=\begin{cases}\dfrac{x^2-9}{x-3}, & x\ne3\\[4pt] 5, & x=3.\end{cases}$$
$f$ is not continuous at $x=3$. Which condition in the definition of continuity fails? Explain.`,
    hints: [t`Check the three conditions in order: is $f(3)$ defined? Does $\displaystyle\lim_{x\to3}f(x)$ exist? Are they equal?`],
    a: t`The third condition. $f(3)=5$ is defined, and $\displaystyle\lim_{x\to3}\frac{x^2-9}{x-3}=\lim_{x\to3}(x+3)=6$ exists, but $6\ne5$: the limit does not equal the value. (It is a removable discontinuity.)`,
    steps: [
      ["Condition 1", t`$f(3)=5$: defined.`],
      ["Condition 2", t`For $x\ne3$, $\dfrac{x^2-9}{x-3}=\dfrac{(x-3)(x+3)}{x-3}=x+3$, so $\displaystyle\lim_{x\to3}f(x)=6$: the limit exists.`],
      ["Condition 3", t`$\displaystyle\lim_{x\to3}f(x)=6\ne5=f(3)$. This is the condition that fails.`],
    ],
    check: { kind: "value", expr: "limit((x**2 - 9)/(x - 3), x, 3)", value: "6" },
  },
  {
    n: "c3", d: "C", c: ["one-sided"],
    q: t`Explain why $\displaystyle\lim_{x\to2}\frac{|x-2|}{x-2}$ does not exist.`,
    hints: [t`Simplify $|x-2|$ separately for $x>2$ and for $x<2$.`],
    a: t`For $x>2$, $|x-2|=x-2$, so the quotient is $1$; for $x<2$, $|x-2|=-(x-2)$, so the quotient is $-1$. The right-hand limit is $1$ and the left-hand limit is $-1$. They differ, so the limit does not exist. (It is a jump, not an infinite limit.)`,
    steps: [
      ["Right side", t`$x>2$: $\dfrac{|x-2|}{x-2}=\dfrac{x-2}{x-2}=1$, so $\displaystyle\lim_{x\to2^+}=1$.`],
      ["Left side", t`$x<2$: $\dfrac{|x-2|}{x-2}=\dfrac{-(x-2)}{x-2}=-1$, so $\displaystyle\lim_{x\to2^-}=-1$.`],
      ["Conclude", t`A two-sided limit exists only when the one-sided limits agree. $1\ne-1$, so it does not exist.`],
    ],
    check: [
      { kind: "value", expr: "limit(Abs(x - 2)/(x - 2), x, 2, '+')", value: "1" },
      { kind: "value", expr: "limit(Abs(x - 2)/(x - 2), x, 2, '-')", value: "-1" },
    ],
  },
  {
    n: "c4", d: "C", c: ["one-sided"],
    q: t`Is the line $x=-2$ a vertical asymptote of $f(x)=\dfrac{x^2+5x+6}{x^2-4}$? Explain.`,
    hints: [t`A zero in the denominator is not enough. Factor the top and the bottom, and find $\displaystyle\lim_{x\to-2}f(x)$.`],
    a: t`No. $f(x)=\dfrac{(x+2)(x+3)}{(x+2)(x-2)}=\dfrac{x+3}{x-2}$ for $x\ne-2$, so $\displaystyle\lim_{x\to-2}f(x)=\dfrac{1}{-4}=-\dfrac14$, a finite number. The graph has a hole at $\left(-2,-\frac14\right)$, not an asymptote. (The vertical asymptote is $x=2$.)`,
    steps: [
      ["Factor", t`$x^2+5x+6=(x+2)(x+3)$ and $x^2-4=(x+2)(x-2)$.`],
      ["Limit", t`For $x\ne-2$, $f(x)=\dfrac{x+3}{x-2}$, so $\displaystyle\lim_{x\to-2}f(x)=\frac{-2+3}{-2-2}=-\frac14$.`],
      ["Conclude", t`$x=a$ is a vertical asymptote only if $f\to\pm\infty$ from at least one side. Here $f\to-\frac14$, so $x=-2$ is not one: it is a hole.`],
    ],
    check: { kind: "value", expr: "limit((x**2 + 5*x + 6)/(x**2 - 4), x, -2)", value: "-1/4" },
  },
]);
