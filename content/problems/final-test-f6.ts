import { sectionProblems, t } from "../helpers";

// Final Exam Test, F6: extrema, the Mean Value Theorem, increasing/decreasing and concavity,
// asymptotes, curve sketching. v1 is modeled on Problem 4 of the graded Exam 3 (same setup, new
// numbers); the other problems are original.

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
]);
