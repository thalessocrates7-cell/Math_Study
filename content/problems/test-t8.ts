import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T8: true or false. Exam 4 has a true/false section (circle T or F, no reason
// needed), so practice is: pick T or F, then read why. Each answer starts with "True." or "False."
// and the steps give the reason, with a counterexample for false statements. Whether a statement is
// true is recorded in content/exam-4-test.ts (the key), and a test checks the two agree.

const TF = t`True or false?`;

export default sectionProblems("T8", [
  // ---------- antiderivatives ----------
  {
    n: "tf1", d: "C", c: ["tf-antiderivatives"],
    q: TF + t`

If $F'(x)=G'(x)$ for all $x$, then $F(x)=G(x)$.`,
    hints: [t`Try $F(x)=x^2$ and $G(x)=x^2+1$.`],
    a: t`False. Functions with the same derivative can differ by a constant: $F(x)=x^2$ and $G(x)=x^2+1$ both have derivative $2x$, but $F\ne G$.`,
    steps: [
      ["Counterexample", t`$F(x)=x^2$ and $G(x)=x^2+1$ have $F'(x)=G'(x)=2x$.`],
      ["Conclusion", t`$F(x)-G(x)=-1\ne0$. The right statement is $F(x)=G(x)+C$ for some constant $C$, which is why every antiderivative gets a $+C$.`],
    ],
    check: { kind: "value", expr: "diff(x**2, x) - diff(x**2 + 1, x)", value: "0" },
  },
  {
    n: "tf2", d: "C", c: ["tf-antiderivatives"],
    q: TF + t`

$\displaystyle\int\frac1x\,dx=\ln x+C$ for every $x\ne0$.`,
    hints: [t`Is $\ln x$ defined when $x<0$?`],
    a: t`False. $\ln x$ is undefined for $x<0$. The antiderivative that works for every $x\ne0$ is $\ln|x|+C$.`,
    steps: [
      ["The problem", t`$\ln x$ only exists for $x>0$, but $\frac1x$ is defined for $x<0$ too.`],
      ["The fix", t`For $x<0$, $\frac{d}{dx}\ln(-x)=\frac{-1}{-x}=\frac1x$. Both cases together: $\int\frac{dx}x=\ln|x|+C$.`],
    ],
    check: { kind: "antiderivative", f: "1/x", F: "log(Abs(x))" },
  },
  {
    n: "tf3", d: "C", c: ["tf-antiderivatives", "tf-ftc"],
    q: TF + t`

Every continuous function has an antiderivative.`,
    hints: [t`FTC Part 1 builds one: $F(x)=\int_a^xf(t)\,dt$.`],
    a: t`True. If $f$ is continuous, $F(x)=\int_a^xf(t)\,dt$ satisfies $F'(x)=f(x)$ (FTC Part 1), even when there is no formula for $F$, as with $\int_0^xe^{-t^2}\,dt$.`,
    steps: [
      ["Build one", t`Define $F(x)=\int_a^xf(t)\,dt$.`],
      ["FTC Part 1", t`For continuous $f$, $F'(x)=f(x)$, so $F$ is an antiderivative. For example $\frac{d}{dx}\int_0^xe^{-t^2}\,dt=e^{-x^2}$.`],
    ],
    check: { kind: "derivative", expr: "Integral(exp(-t**2), (t, 0, x))", value: "exp(-x**2)" },
  },
  {
    n: "tf4", d: "C", c: ["tf-antiderivatives"],
    q: TF + t`

$\displaystyle\int f(x)g(x)\,dx=\left(\int f(x)\,dx\right)\left(\int g(x)\,dx\right)$`,
    hints: [t`Try $f(x)=g(x)=x$ and compare the two sides.`],
    a: t`False. With $f(x)=g(x)=x$: $\int x^2\,dx=\frac{x^3}3+C$, but $\left(\frac{x^2}2\right)\left(\frac{x^2}2\right)=\frac{x^4}4$. There is no product rule for integrals like this.`,
    steps: [
      ["Left side", t`$\int x\cdot x\,dx=\int x^2\,dx=\frac{x^3}{3}+C$`],
      ["Right side", t`$\left(\int x\,dx\right)\left(\int x\,dx\right)=\frac{x^2}2\cdot\frac{x^2}2=\frac{x^4}4$ (plus constants)`],
      ["Compare", t`The derivative of $\frac{x^4}4$ is $x^3$, not $x^2$, so the two sides are not equal.`],
    ],
    check: [
      { kind: "antiderivative", f: "x**2", F: "x**3/3" },
      { kind: "value", expr: "diff((x**2/2)**2, x)", value: "x**3" },
    ],
  },
  {
    n: "tf5", d: "F", c: ["tf-antiderivatives"],
    q: TF + t`

If $f'(x)=2x$ and $f(0)=3$, then $f(x)=x^2+3$.`,
    hints: [t`Find the general antiderivative, then use $f(0)=3$.`],
    a: t`True. $f(x)=x^2+C$, and $f(0)=C=3$, so $f(x)=x^2+3$.`,
    steps: [
      ["Antiderivative", t`$f(x)=\int2x\,dx=x^2+C$`],
      ["Initial value", t`$f(0)=0+C=3$, so $C=3$ and $f(x)=x^2+3$.`],
    ],
    check: { kind: "ivp", df: "2*x", F: "x**2 + 3", x0: "0", y0: "3" },
  },
  // ---------- sums ----------
  {
    n: "tf6", d: "C", c: ["tf-sums"],
    q: TF + t`

If $f$ is increasing on $[a,b]$, the left-endpoint sum $L_n$ underestimates $\displaystyle\int_a^bf(x)\,dx$.`,
    hints: [t`On each subinterval of an increasing function, where is $f$ smallest?`],
    a: t`True. On each subinterval an increasing $f$ is smallest at the left end, so each left rectangle lies under the curve and $L_n\le\int_a^bf(x)\,dx$.`,
    steps: [
      ["Each subinterval", t`$f$ increasing means $f(x_{i-1})\le f(x)$ for $x$ in $[x_{i-1},x_i]$.`],
      ["Each rectangle", t`So the rectangle of height $f(x_{i-1})$ fits under the graph on that subinterval.`],
      ["Conclusion", t`Adding up, $L_n\le\int_a^bf(x)\,dx$: the left sum underestimates (and the right sum overestimates).`],
    ],
    check: { kind: "manual", note: "Monotonicity: for increasing f, f(x_{i-1}) <= f(x) on each subinterval, so L_n <= integral." },
  },
  {
    n: "tf7", d: "C", c: ["tf-sums"],
    q: TF + t`

$\displaystyle\sum_{i=1}^{n}a_ib_i=\left(\sum_{i=1}^{n}a_i\right)\left(\sum_{i=1}^{n}b_i\right)$`,
    hints: [t`Try $n=2$ with every $a_i=b_i=1$.`],
    a: t`False. With $n=2$ and all $a_i=b_i=1$: $\sum a_ib_i=1+1=2$, but $\left(\sum a_i\right)\left(\sum b_i\right)=2\cdot2=4$.`,
    steps: [
      ["Left side", t`$a_1b_1+a_2b_2=1+1=2$`],
      ["Right side", t`$(a_1+a_2)(b_1+b_2)=2\cdot2=4$`],
      ["Conclusion", t`$2\ne4$. Sums split over $+$ and pull out constants, but not over products.`],
    ],
    check: [
      { kind: "value", expr: "1*1 + 1*1", value: "2" },
      { kind: "value", expr: "(1 + 1)*(1 + 1)", value: "4" },
    ],
  },
  {
    n: "tf8", d: "F", c: ["tf-sums"],
    q: TF + t`

$\displaystyle\sum_{i=1}^{n}c=cn$ for any constant $c$.`,
    hints: [t`Write out the sum: how many terms are there, and what is each one?`],
    a: t`True. The sum has $n$ terms and each is $c$, so it is $c+c+\dots+c=cn$.`,
    steps: [
      ["Write it out", t`$\sum_{i=1}^nc=\underbrace{c+c+\cdots+c}_{n\text{ terms}}$`],
      ["Conclusion", t`That is $cn$. (A common slip is to write just $c$.)`],
    ],
    check: { kind: "value", expr: "Sum(5, (i, 1, n)).doit()", value: "5*n" },
  },
  {
    n: "tf9", d: "C", c: ["tf-sums"],
    q: TF + t`

With $n$ equal subintervals, $R_n-L_n=\dfrac{(b-a)\left(f(b)-f(a)\right)}{n}$.`,
    hints: [t`Write $R_n-L_n=\Delta x\sum\left[f(x_i)-f(x_{i-1})\right]$. Most of the terms cancel.`],
    a: t`True. $R_n-L_n=\Delta x\sum_{i=1}^n\left[f(x_i)-f(x_{i-1})\right]=\Delta x\left[f(b)-f(a)\right]$, a telescoping sum, and $\Delta x=\frac{b-a}{n}$.`,
    steps: [
      ["Subtract", t`$R_n-L_n=\Delta x\left[f(x_1)+\cdots+f(x_n)\right]-\Delta x\left[f(x_0)+\cdots+f(x_{n-1})\right]$`],
      ["Telescope", t`Everything cancels except $f(x_n)-f(x_0)=f(b)-f(a)$.`],
      ["Conclusion", t`$R_n-L_n=\frac{b-a}n\left(f(b)-f(a)\right)$`],
    ],
    check: { kind: "value", expr: "(1/4)*(sin(1/4) + sin(1/2) + sin(3/4) + sin(1)) - (1/4)*(sin(0) + sin(1/4) + sin(1/2) + sin(3/4))", value: "(1 - 0)*(sin(1) - sin(0))/4" },
  },
  {
    n: "tf10", d: "F", c: ["tf-sums", "tf-integrals"],
    q: TF + t`

If $f$ is continuous on $[a,b]$, the right-endpoint sums $R_n$ approach $\displaystyle\int_a^bf(x)\,dx$ as $n\to\infty$.`,
    hints: [t`That is how the definite integral is defined.`],
    a: t`True. For a continuous $f$, every Riemann sum (left, right or midpoint) approaches $\int_a^bf(x)\,dx$ as $n\to\infty$. For example, for $f(x)=x^2$ on $[0,2]$, $R_n=\frac{4(n+1)(2n+1)}{3n^2}\to\frac83$.`,
    steps: [
      ["Definition", t`$\int_a^bf(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^nf(x_i^*)\,\Delta x$, and continuous functions are integrable.`],
      ["Example", t`For $x^2$ on $[0,2]$: $R_n=\frac{4(n+1)(2n+1)}{3n^2}\to\frac83=\int_0^2x^2\,dx$.`],
    ],
    check: { kind: "value", expr: "limit(Sum((2/n)*(2*i/n)**2, (i, 1, n)).doit(), n, oo)", value: "8/3" },
  },
  // ---------- definite integrals ----------
  {
    n: "tf11", d: "C", c: ["tf-integrals"],
    q: TF + t`

If $f$ is continuous and $\displaystyle\int_a^bf(x)\,dx=0$, then $f(x)=0$ for every $x$ in $[a,b]$.`,
    hints: [t`Try $f(x)=x$ on $[-1,1]$.`],
    a: t`False. $\int_{-1}^1x\,dx=0$, but $f(x)=x$ is not zero everywhere: the area above the axis cancels the area below.`,
    steps: [
      ["Counterexample", t`$f(x)=x$ on $[-1,1]$: $\int_{-1}^1x\,dx=\left[\frac{x^2}2\right]_{-1}^1=0$.`],
      ["Conclusion", t`Yet $f(1)=1\ne0$. A zero integral only says the signed areas cancel.`],
    ],
    check: { kind: "definite", f: "x", a: "-1", b: "1", value: "0" },
  },
  {
    n: "tf12", d: "F", c: ["tf-integrals"],
    q: TF + t`

If $f$ is odd and continuous, then $\displaystyle\int_{-a}^{a}f(x)\,dx=0$.`,
    hints: [t`Odd means $f(-x)=-f(x)$: the graph is symmetric about the origin.`],
    a: t`True. For an odd function the area on $[-a,0]$ is the negative of the area on $[0,a]$, so they cancel. For example $\int_{-2}^2x^3\,dx=0$.`,
    steps: [
      ["Symmetry", t`$f(-x)=-f(x)$, so $\int_{-a}^0f(x)\,dx=-\int_0^af(x)\,dx$ (substitute $x=-u$).`],
      ["Conclusion", t`$\int_{-a}^af=\int_{-a}^0f+\int_0^af=0$. Example: $\int_{-2}^2x^3\,dx=0$.`],
    ],
    check: { kind: "definite", f: "x**3", a: "-2", b: "2", value: "0" },
  },
  {
    n: "tf13", d: "F", c: ["tf-integrals"],
    q: TF + t`

If $f$ is even and continuous, then $\displaystyle\int_{-a}^{a}f(x)\,dx=2\int_0^af(x)\,dx$.`,
    hints: [t`Even means $f(-x)=f(x)$: the graph is symmetric about the $y$-axis.`],
    a: t`True. The two halves have the same area, so the whole is twice one half. For example $\int_{-1}^1x^2\,dx=\frac23=2\cdot\frac13$.`,
    steps: [
      ["Symmetry", t`$f(-x)=f(x)$ gives $\int_{-a}^0f(x)\,dx=\int_0^af(x)\,dx$.`],
      ["Conclusion", t`So $\int_{-a}^af=2\int_0^af$. Example: $\int_{-1}^1x^2\,dx=\frac23$ and $2\int_0^1x^2\,dx=\frac23$.`],
    ],
    check: [
      { kind: "definite", f: "x**2", a: "-1", b: "1", value: "2/3" },
      { kind: "definite", f: "x**2", a: "0", b: "1", value: "1/3" },
    ],
  },
  {
    n: "tf14", d: "C", c: ["tf-integrals"],
    q: TF + t`

If $\displaystyle\int_a^bf(x)\,dx\ge0$, then $f(x)\ge0$ for every $x$ in $[a,b]$.`,
    hints: [t`Try $f(x)=x$ on $[-1,2]$.`],
    a: t`False. $\int_{-1}^2x\,dx=\frac32>0$, but $f(-1)=-1<0$. A positive integral only says there is more area above the axis than below.`,
    steps: [
      ["Counterexample", t`$f(x)=x$ on $[-1,2]$: $\int_{-1}^2x\,dx=\frac{4}{2}-\frac12=\frac32\ge0$.`],
      ["Conclusion", t`But $f(-1)=-1<0$. (The converse is true: if $f\ge0$ on $[a,b]$, then $\int_a^bf\ge0$.)`],
    ],
    check: { kind: "definite", f: "x", a: "-1", b: "2", value: "3/2" },
  },
  {
    n: "tf15", d: "F", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_a^bf(x)\,dx=-\int_b^af(x)\,dx$`,
    hints: [t`What happens to $F(b)-F(a)$ when you swap $a$ and $b$?`],
    a: t`True. Swapping the limits changes the sign: $\int_b^af=F(a)-F(b)=-\left(F(b)-F(a)\right)$. For example $\int_0^1x^2\,dx=\frac13$ and $\int_1^0x^2\,dx=-\frac13$.`,
    steps: [
      ["FTC Part 2", t`$\int_a^bf=F(b)-F(a)$ and $\int_b^af=F(a)-F(b)$.`],
      ["Conclusion", t`These are negatives of each other. Example: $\int_0^1x^2\,dx=\frac13$, $\int_1^0x^2\,dx=-\frac13$.`],
    ],
    check: [
      { kind: "definite", f: "x**2", a: "0", b: "1", value: "1/3" },
      { kind: "definite", f: "x**2", a: "1", b: "0", value: "-1/3" },
    ],
  },
  {
    n: "tf16", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_a^b\left[f(x)\right]^2dx=\left(\int_a^bf(x)\,dx\right)^2$`,
    hints: [t`Test $f(x)=x$ on $[0,1]$.`],
    a: t`False. For $f(x)=x$ on $[0,1]$: $\int_0^1x^2\,dx=\frac13$, but $\left(\int_0^1x\,dx\right)^2=\frac14$.`,
    steps: [
      ["Left side", t`$\int_0^1x^2\,dx=\frac13$`],
      ["Right side", t`$\left(\int_0^1x\,dx\right)^2=\left(\frac12\right)^2=\frac14$`],
      ["Conclusion", t`$\frac13\ne\frac14$: the integral of a square is not the square of the integral.`],
    ],
    check: [
      { kind: "definite", f: "x**2", a: "0", b: "1", value: "1/3" },
      { kind: "value", expr: "Integral(x, (x, 0, 1))**2", value: "1/4" },
    ],
  },
  {
    n: "tf17", d: "Ch", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_{-1}^{1}\frac{1}{x^2}\,dx=\left[-\frac1x\right]_{-1}^{1}=-2$`,
    hints: [t`Can the integral of a positive function be negative? What happens to $\frac1{x^2}$ at $x=0$?`],
    a: t`False. $\frac{1}{x^2}$ is not continuous on $[-1,1]$ (it blows up at $x=0$), so FTC Part 2 does not apply. The integral does not exist as a number (the area is infinite). A positive integrand can never give $-2$.`,
    steps: [
      ["Red flag", t`$\frac1{x^2}>0$ everywhere it is defined, so its integral cannot be negative.`],
      ["What went wrong", t`FTC Part 2 needs $f$ continuous on $[a,b]$, and $\frac1{x^2}$ has a vertical asymptote at $x=0$, inside $[-1,1]$.`],
      ["Conclusion", t`The statement is false: the integral diverges. Always check for asymptotes inside the interval before using FTC.`],
    ],
    check: { kind: "manual", note: "1/x^2 is unbounded at 0 inside [-1, 1]; FTC 2 does not apply and the improper integral diverges to +infinity." },
  },
  {
    n: "tf18", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_0^{2\pi}\left|\sin x\right|dx=\left|\int_0^{2\pi}\sin x\,dx\right|$`,
    hints: [t`Compute both sides. The right side lets areas cancel; the left side doesn't.`],
    a: t`False. $\int_0^{2\pi}|\sin x|\,dx=4$, but $\int_0^{2\pi}\sin x\,dx=0$, so the right side is $0$.`,
    steps: [
      ["Left side", t`$|\sin x|$ has two humps of area $2$ each: $\int_0^{2\pi}|\sin x|\,dx=4$.`],
      ["Right side", t`$\int_0^{2\pi}\sin x\,dx=\left[-\cos x\right]_0^{2\pi}=0$, so $|0|=0$.`],
      ["Conclusion", t`$4\ne0$. In general $\left|\int f\right|\le\int|f|$, with equality only when $f$ doesn't change sign.`],
    ],
    check: [
      { kind: "definite", f: "Abs(sin(x))", a: "0", b: "2*pi", value: "4" },
      { kind: "definite", f: "sin(x)", a: "0", b: "2*pi", value: "0" },
    ],
  },
  // ---------- FTC and average value ----------
  {
    n: "tf19", d: "C", c: ["tf-ftc"],
    q: TF + t`

$\displaystyle\frac{d}{dx}\int_a^bf(t)\,dt=f(x)$, where $a$ and $b$ are constants.`,
    hints: [t`With constant limits, is $\int_a^bf(t)\,dt$ a function of $x$ at all?`],
    a: t`False. With constant limits the integral is just a number, so its derivative is $0$. FTC Part 1 needs the variable $x$ in a limit: $\frac{d}{dx}\int_a^xf(t)\,dt=f(x)$.`,
    steps: [
      ["A number", t`$\int_a^bf(t)\,dt$ is a constant (for example $\int_0^1t^2\,dt=\frac13$).`],
      ["Derivative", t`The derivative of a constant is $0$, not $f(x)$.`],
    ],
    check: { kind: "derivative", expr: "Integral(t**2, (t, 0, 1))", value: "0" },
  },
  {
    n: "tf20", d: "C", c: ["tf-ftc"],
    q: TF + t`

$\displaystyle\frac{d}{dx}\int_1^{x^2}f(t)\,dt=f\left(x^2\right)$ for continuous $f$.`,
    hints: [t`The upper limit is $x^2$. What does the chain rule add?`],
    a: t`False. By FTC Part 1 and the chain rule, $\frac{d}{dx}\int_1^{x^2}f(t)\,dt=f\left(x^2\right)\cdot2x$. For example, with $f(t)=\cos t$ the derivative is $2x\cos\left(x^2\right)$.`,
    steps: [
      ["Chain rule", t`If $G(u)=\int_1^uf(t)\,dt$, then $\frac{d}{dx}G\left(x^2\right)=G'\left(x^2\right)\cdot2x=f\left(x^2\right)\cdot2x$.`],
      ["Conclusion", t`The factor $2x$ is missing, so the statement is false (unless $2x=1$ by luck).`],
    ],
    check: { kind: "derivative", expr: "Integral(cos(t), (t, 1, x**2))", value: "2*x*cos(x**2)" },
  },
  {
    n: "tf21", d: "F", c: ["tf-ftc"],
    q: TF + t`

If $f$ is continuous and $\displaystyle F(x)=\int_0^xf(t)\,dt$, then $F'(x)=f(x)$.`,
    hints: [t`This is a theorem. Which one?`],
    a: t`True. This is the Fundamental Theorem of Calculus, Part 1. For example, $\frac{d}{dx}\int_0^x\sin^2t\,dt=\sin^2x$.`,
    steps: [
      ["FTC Part 1", t`If $f$ is continuous on an interval containing $0$, then $F(x)=\int_0^xf(t)\,dt$ is differentiable and $F'(x)=f(x)$.`],
      ["Example", t`$\frac{d}{dx}\int_0^x\sin^2t\,dt=\sin^2x$`],
    ],
    check: { kind: "derivative", expr: "Integral(sin(t)**2, (t, 0, x))", value: "sin(x)**2" },
  },
  {
    n: "tf22", d: "C", c: ["tf-ftc"],
    q: TF + t`

The average value of $f$ on $[a,b]$ is $\dfrac{f(a)+f(b)}{2}$.`,
    hints: [t`Try $f(x)=x^2$ on $[0,1]$.`],
    a: t`False. The average value is $\frac1{b-a}\int_a^bf(x)\,dx$. For $f(x)=x^2$ on $[0,1]$ it is $\frac13$, but $\frac{f(0)+f(1)}2=\frac12$.`,
    steps: [
      ["Definition", t`$f_{\text{ave}}=\frac1{b-a}\int_a^bf(x)\,dx$`],
      ["Counterexample", t`$f(x)=x^2$ on $[0,1]$: $f_{\text{ave}}=\int_0^1x^2\,dx=\frac13$, while $\frac{0+1}2=\frac12$.`],
    ],
    check: { kind: "definite", f: "x**2", a: "0", b: "1", value: "1/3" },
  },
  {
    n: "tf23", d: "C", c: ["tf-ftc"],
    q: TF + t`

If $f$ is continuous on $[a,b]$, there is a number $c$ in $[a,b]$ with $f(c)\,(b-a)=\displaystyle\int_a^bf(x)\,dx$.`,
    hints: [t`This is the Mean Value Theorem for Integrals.`],
    a: t`True. This is the Mean Value Theorem for Integrals: a continuous $f$ takes its average value somewhere on $[a,b]$. For example $x^2$ on $[0,1]$ has average $\frac13$ at $c=\frac1{\sqrt3}$.`,
    steps: [
      ["Theorem", t`The Mean Value Theorem for Integrals: $f(c)=\frac1{b-a}\int_a^bf(x)\,dx$ for some $c$ in $[a,b]$.`],
      ["Example", t`$f(x)=x^2$ on $[0,1]$: average $\frac13$, and $c^2=\frac13$ at $c=\frac1{\sqrt3}\approx0.577$.`],
    ],
    check: { kind: "value", expr: "(1/sqrt(3))**2*(1 - 0)", value: "1/3" },
  },
  // ---------- substitution ----------
  {
    n: "tf24", d: "F", c: ["tf-substitution"],
    q: TF + t`

In a definite integral, after the substitution $u=g(x)$ you must either change the limits to $g(a)$ and $g(b)$ or substitute back to $x$ before evaluating.`,
    hints: [t`The old limits are $x$-values. What are the new ones?`],
    a: t`True. $\int_a^bf\left(g(x)\right)g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$. Using the old $x$-limits with the new $u$-integral is a common mistake.`,
    steps: [
      ["Rule", t`$\int_a^bf\left(g(x)\right)g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du$`],
      ["Example", t`$\int_0^1x\sqrt{1-x^2}\,dx$ with $u=1-x^2$ runs from $u=1$ to $u=0$: $\frac12\int_0^1\sqrt u\,du=\frac13$.`],
    ],
    check: { kind: "definite", f: "x*sqrt(1 - x**2)", a: "0", b: "1", value: "1/3" },
  },
  {
    n: "tf25", d: "F", c: ["tf-substitution"],
    q: TF + t`

$\displaystyle\int\sin(2x)\,dx=-\cos(2x)+C$`,
    hints: [t`Differentiate $-\cos(2x)$. Do you get $\sin(2x)$?`],
    a: t`False. $\frac{d}{dx}\left(-\cos2x\right)=2\sin2x$. The correct antiderivative is $-\frac12\cos(2x)+C$ (with $u=2x$, $dx=\frac{du}2$).`,
    steps: [
      ["Check by differentiating", t`$\frac{d}{dx}\left(-\cos2x\right)=\sin(2x)\cdot2=2\sin2x\ne\sin2x$`],
      ["Fix", t`$u=2x$, $du=2\,dx$: $\int\sin2x\,dx=\frac12\int\sin u\,du=-\frac12\cos2x+C$.`],
    ],
    check: [
      { kind: "antiderivative", f: "sin(2*x)", F: "-cos(2*x)/2" },
      { kind: "value", expr: "diff(-cos(2*x), x)", value: "2*sin(2*x)" },
    ],
  },
  {
    n: "tf26", d: "F", c: ["tf-substitution"],
    q: TF + t`

$\displaystyle\int\frac{dx}{1+x^2}=\tan^{-1}x+C$`,
    hints: [t`What is the derivative of $\tan^{-1}x$?`],
    a: t`True. $\frac{d}{dx}\tan^{-1}x=\frac1{1+x^2}$, so $\int\frac{dx}{1+x^2}=\tan^{-1}x+C$.`,
    steps: [
      ["Derivative", t`$\frac{d}{dx}\tan^{-1}x=\frac{1}{1+x^2}$`],
      ["Conclusion", t`So $\tan^{-1}x+C$ is the antiderivative. (Also written $\arctan x+C$.)`],
    ],
    check: { kind: "antiderivative", f: "1/(1 + x**2)", F: "atan(x)" },
  },
  {
    n: "tf27", d: "C", c: ["tf-substitution"],
    q: TF + t`

$\displaystyle\int e^{x^2}\,dx=\frac{e^{x^2}}{2x}+C$`,
    hints: [t`Differentiate $\frac{e^{x^2}}{2x}$ with the quotient rule. Do you get back $e^{x^2}$?`],
    a: t`False. $\frac{d}{dx}\frac{e^{x^2}}{2x}=e^{x^2}-\frac{e^{x^2}}{2x^2}\ne e^{x^2}$. You can't divide by the inside's derivative unless it is a constant. ($e^{x^2}$ has no elementary antiderivative.)`,
    steps: [
      ["Differentiate the claim", t`Quotient rule: $\frac{d}{dx}\frac{e^{x^2}}{2x}=\frac{2xe^{x^2}\cdot2x-2e^{x^2}}{4x^2}=e^{x^2}-\frac{e^{x^2}}{2x^2}$`],
      ["Conclusion", t`That isn't $e^{x^2}$, so the statement is false. Substitution $u=x^2$ only works when $x\,dx$ is present, as in $\int xe^{x^2}dx=\frac12e^{x^2}+C$.`],
    ],
    check: { kind: "value", expr: "diff(exp(x**2)/(2*x), x)", value: "exp(x**2) - exp(x**2)/(2*x**2)" },
  },
  // ---------- logarithms and exponentials ----------
  {
    n: "tf28", d: "C", c: ["tf-logs"],
    q: TF + t`

$\displaystyle\int\tan x\,dx=\ln\left|\sec x\right|+C$`,
    hints: [t`Write $\tan x=\frac{\sin x}{\cos x}$ and let $u=\cos x$.`],
    a: t`True. With $u=\cos x$: $\int\frac{\sin x}{\cos x}\,dx=-\ln|\cos x|+C=\ln|\sec x|+C$.`,
    steps: [
      ["Substitute", t`$u=\cos x$, $du=-\sin x\,dx$: $\int\tan x\,dx=-\int\frac{du}u=-\ln|\cos x|+C$`],
      ["Log rule", t`$-\ln|\cos x|=\ln\left|\frac1{\cos x}\right|=\ln|\sec x|$`],
    ],
    check: { kind: "antiderivative", f: "tan(x)", F: "log(Abs(sec(x)))" },
  },
  {
    n: "tf29", d: "F", c: ["tf-logs"],
    q: TF + t`

$\displaystyle\int_1^e\frac{\ln x}{x}\,dx=\frac12$`,
    hints: [t`Let $u=\ln x$. What are the new limits?`],
    a: t`True. With $u=\ln x$: $\int_0^1u\,du=\frac12$.`,
    steps: [
      ["Substitute", t`$u=\ln x$, $du=\frac{dx}x$; limits $\ln1=0$ to $\ln e=1$.`],
      ["Integrate", t`$\int_0^1u\,du=\frac12$`],
    ],
    check: { kind: "definite", f: "log(x)/x", a: "1", b: "E", value: "1/2" },
  },
  {
    n: "tf30", d: "F", c: ["tf-logs"],
    q: TF + t`

$\displaystyle\int2^x\,dx=2^x+C$`,
    hints: [t`What is $\frac{d}{dx}2^x$?`],
    a: t`False. $\frac{d}{dx}2^x=2^x\ln2$, so $\int2^x\,dx=\frac{2^x}{\ln2}+C$. Only $e^x$ is its own antiderivative.`,
    steps: [
      ["Derivative", t`$\frac{d}{dx}2^x=2^x\ln2\ne2^x$`],
      ["Fix", t`$\int2^x\,dx=\frac{2^x}{\ln2}+C$`],
    ],
    check: { kind: "antiderivative", f: "2**x", F: "2**x/log(2)" },
  },
  // ---------- area between curves ----------
  {
    n: "tf31", d: "C", c: ["tf-area"],
    q: TF + t`

The area between $y=f(x)$ and $y=g(x)$ on $[a,b]$ is always $\displaystyle\int_a^b\left(f(x)-g(x)\right)dx$.`,
    hints: [t`What if the curves cross inside $[a,b]$? Try $\sin x$ and $\cos x$ on $[0,\pi]$.`],
    a: t`False. If the curves cross, parts of the integral cancel. The area is $\int_a^b|f(x)-g(x)|\,dx$: split at the crossings. For $\sin x$ and $\cos x$ on $[0,\pi]$, $\int_0^\pi(\sin x-\cos x)\,dx=2$, but the area is $2\sqrt2$.`,
    steps: [
      ["Counterexample", t`$\int_0^\pi\left(\sin x-\cos x\right)dx=\left[-\cos x-\sin x\right]_0^\pi=1-(-1)=2$`],
      ["The real area", t`They cross at $\frac\pi4$. Splitting there gives $\left(\sqrt2-1\right)+\left(1+\sqrt2\right)=2\sqrt2\ne2$.`],
      ["Rule", t`Area $=\int_a^b|f-g|\,dx$: always top minus bottom, split where the curves cross.`],
    ],
    check: [
      { kind: "definite", f: "sin(x) - cos(x)", a: "0", b: "pi", value: "2" },
      { kind: "definite", f: "Abs(sin(x) - cos(x))", a: "0", b: "pi", value: "2*sqrt(2)" },
    ],
  },
  {
    n: "tf32", d: "F", c: ["tf-area"],
    q: TF + t`

To find the area between $x=f(y)$ and $x=g(y)$, integrate (right curve) $-$ (left curve) with respect to $y$.`,
    hints: [t`For curves written as $x=$ (a function of $y$), thin horizontal strips run from the left curve to the right one.`],
    a: t`True. A horizontal strip at height $y$ has length (right $x$) $-$ (left $x$) and thickness $dy$. For example, between $x=y^2$ and $x=y+2$ the area is $\int_{-1}^{2}\left(y+2-y^2\right)dy=\frac92$.`,
    steps: [
      ["Strips", t`Each horizontal strip has length $x_{\text{right}}-x_{\text{left}}$ and width $dy$.`],
      ["Example", t`Between $x=y^2$ (left) and $x=y+2$ (right): $\int_{-1}^{2}\left(y+2-y^2\right)dy=\frac92$.`],
    ],
    check: { kind: "definite", f: "y + 2 - y**2", a: "-1", b: "2", value: "9/2", var: "y" },
  },
]);
