import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T4: the Fundamental Theorem of Calculus and average value.
// Problems 9 and 10 are copied from the review sheet (source "professor"), Problem 10 exactly as
// printed (its integrand is (1 - x) dt; see the note in its solution). The v-problems are original.

export default sectionProblems("T4", [
  {
    n: "p9", d: "C", c: ["ftc1-chain"], source: "professor",
    q: t`Find $\displaystyle\frac{d}{dx}\left[\int_1^{x^2}e^{\cos t}\,dt\right]$.`,
    hints: [
      t`FTC Part 1 says $\frac{d}{du}\int_1^{u}e^{\cos t}\,dt=e^{\cos u}$. Here the upper limit is $u=x^2$, not $x$.`,
      t`Chain rule: multiply by $\frac{du}{dx}=2x$.`,
    ],
    a: t`$2x\,e^{\cos\left(x^2\right)}$`,
    steps: [
      ["Name the inside", t`Let $u=x^2$ and $G(u)=\int_1^{u}e^{\cos t}\,dt$, so the expression is $G\left(x^2\right)$.`],
      ["FTC Part 1", t`$G'(u)=e^{\cos u}$`],
      ["Chain rule", t`$\frac{d}{dx}G\left(x^2\right)=G'\left(x^2\right)\cdot2x=2x\,e^{\cos\left(x^2\right)}$`],
    ],
    check: { kind: "derivative", expr: "Integral(exp(cos(t)), (t, 1, x**2))", value: "2*x*exp(cos(x**2))" },
  },
  {
    n: "p10", d: "Ch", c: ["average-value", "ftc1-chain"], source: "professor",
    q: t`Find the continuous average of $F'(x)$ over $[1,2]$ where $\displaystyle F(x)=\int_1^x(1-x)\,dt$.`,
    hints: [
      t`The average of $F'$ over $[1,2]$ is $\frac{1}{2-1}\int_1^2F'(x)\,dx=F(2)-F(1)$.`,
      t`Look closely at the integrand. The sheet copies OpenStax Exercise 147, where it is $(1-t)$. With $(1-t)$, FTC Part 1 gives $F'(x)=1-x$.`,
    ],
    a: t`$-\dfrac12$, reading the integrand as $1-t$ (as in OpenStax Exercise 147, which this problem copies). Read exactly as printed, $1-x$ is a constant in $t$, so $F(x)=(1-x)(x-1)=-(x-1)^2$ and the average of $F'$ is $-1$. On the exam, check which letter is inside the integral.`,
    steps: [
      ["Average value", t`The average of $F'$ over $[1,2]$ is $\frac{1}{2-1}\int_1^2F'(x)\,dx=F(2)-F(1)$.`],
      ["With 1 − t (the intended problem)", t`FTC Part 1: $F'(x)=1-x$. Average $=\int_1^2(1-x)\,dx=\left[x-\frac{x^2}2\right]_1^2=0-\frac12=-\frac12$.`],
      ["Exactly as printed, 1 − x", t`Inside the integral $x$ doesn't change, so $F(x)=(1-x)\int_1^x dt=(1-x)(x-1)=-(x-1)^2$. Then $F(2)-F(1)=-1-0=-1$.`],
      ["Which to write", t`The review sheet copies OpenStax 5.3 Exercise 147, whose integrand is $(1-t)$, so $-\frac12$ is almost certainly the intended answer. If an exam prints $(1-x)\,dt$ again, show the work for the version that's printed.`],
    ],
    check: [
      { kind: "derivative", expr: "Integral(1 - t, (t, 1, x))", value: "1 - x" },
      { kind: "definite", f: "1 - x", a: "1", b: "2", value: "-1/2" },
      { kind: "definite", f: "2 - 2*x", a: "1", b: "2", value: "-1" },
    ],
  },
  {
    n: "v1", d: "Ch", c: ["ftc1-chain"],
    q: t`Find the derivative.
$$\frac{d}{dx}\int_{\sin x}^{x^3}\sqrt{1+t^2}\,dt$$`,
    hints: [
      t`Split at a constant: $\int_{\sin x}^{x^3}=\int_0^{x^3}-\int_0^{\sin x}$.`,
      t`Each piece needs FTC Part 1 and the chain rule: upper limit $x^3$ brings $3x^2$; upper limit $\sin x$ brings $\cos x$.`,
    ],
    a: t`$3x^2\sqrt{1+x^6}-\cos x\sqrt{1+\sin^2x}$`,
    steps: [
      ["Split", t`$\int_{\sin x}^{x^3}\sqrt{1+t^2}\,dt=\int_0^{x^3}\sqrt{1+t^2}\,dt-\int_0^{\sin x}\sqrt{1+t^2}\,dt$`],
      ["First piece", t`$\frac{d}{dx}\int_0^{x^3}\sqrt{1+t^2}\,dt=\sqrt{1+\left(x^3\right)^2}\cdot3x^2=3x^2\sqrt{1+x^6}$`],
      ["Second piece", t`$\frac{d}{dx}\int_0^{\sin x}\sqrt{1+t^2}\,dt=\sqrt{1+\sin^2x}\cdot\cos x$`],
      ["Answer", t`$3x^2\sqrt{1+x^6}-\cos x\sqrt{1+\sin^2x}$`],
    ],
    check: { kind: "derivative", expr: "Integral(sqrt(1 + t**2), (t, sin(x), x**3))", value: "3*x**2*sqrt(1 + x**6) - cos(x)*sqrt(1 + sin(x)**2)" },
  },
  {
    n: "v2", d: "C", c: ["ftc1-chain"],
    q: t`Find the derivative.
$$\frac{d}{dx}\int_{3x}^{5}\cos\left(t^2\right)dt$$`,
    hints: [
      t`Flip the limits so the variable is on top: $\int_{3x}^{5}=-\int_5^{3x}$.`,
      t`Then use FTC Part 1 with the chain rule (the inside is $3x$).`,
    ],
    a: t`$-3\cos\left(9x^2\right)$`,
    steps: [
      ["Flip the limits", t`$\int_{3x}^{5}\cos\left(t^2\right)dt=-\int_5^{3x}\cos\left(t^2\right)dt$`],
      ["FTC with the chain rule", t`$\frac{d}{dx}\left[-\int_5^{3x}\cos\left(t^2\right)dt\right]=-\cos\left((3x)^2\right)\cdot3$`],
      ["Answer", t`$-3\cos\left(9x^2\right)$`],
    ],
    check: { kind: "derivative", expr: "Integral(cos(t**2), (t, 3*x, 5))", value: "-3*cos(9*x**2)" },
  },
  {
    n: "v3", d: "C", c: ["average-value"],
    q: t`Find the average value of $f(x)=\sin x+\cos x$ on $\left[0,\dfrac\pi2\right]$.`,
    hints: [
      t`$f_{\text{ave}}=\frac{1}{b-a}\int_a^bf(x)\,dx$ with $b-a=\frac\pi2$.`,
      t`$\int_0^{\pi/2}\sin x\,dx=1$ and $\int_0^{\pi/2}\cos x\,dx=1$.`,
    ],
    a: t`$f_{\text{ave}}=\dfrac{4}{\pi}$`,
    steps: [
      ["Formula", t`$f_{\text{ave}}=\frac{1}{\pi/2}\int_0^{\pi/2}\left(\sin x+\cos x\right)dx=\frac2\pi\int_0^{\pi/2}\left(\sin x+\cos x\right)dx$`],
      ["Integrate", t`$\left[-\cos x+\sin x\right]_0^{\pi/2}=(0+1)-(-1+0)=2$`],
      ["Answer", t`$\frac2\pi\cdot2=\frac4\pi\approx1.27$`],
    ],
    check: [
      { kind: "definite", f: "sin(x) + cos(x)", a: "0", b: "pi/2", value: "2" },
      { kind: "value", expr: "(2/pi)*2", value: "4/pi" },
    ],
  },
  {
    n: "v4", d: "Ch", c: ["ftc1-chain"],
    q: t`Let $\displaystyle F(x)=\int_0^x\left(t^2-4t+3\right)dt$. On which interval is $F$ decreasing? Find $F''(x)$.`,
    hints: [
      t`FTC Part 1: $F'(x)=x^2-4x+3$. $F$ decreases where $F'(x)<0$.`,
      t`$x^2-4x+3=(x-1)(x-3)$`,
    ],
    a: t`$F$ is decreasing on $(1,3)$, and $F''(x)=2x-4$.`,
    steps: [
      ["FTC Part 1", t`$F'(x)=x^2-4x+3=(x-1)(x-3)$`],
      ["Sign of F′", t`$(x-1)(x-3)<0$ exactly when $1<x<3$, so $F$ decreases on $(1,3)$ (and increases on $(-\infty,1)$ and $(3,\infty)$).`],
      ["Second derivative", t`$F''(x)=\frac{d}{dx}\left(x^2-4x+3\right)=2x-4$`],
    ],
    check: [
      { kind: "derivative", expr: "Integral(t**2 - 4*t + 3, (t, 0, x))", value: "x**2 - 4*x + 3" },
      { kind: "derivative", expr: "x**2 - 4*x + 3", value: "2*x - 4" },
    ],
  },
  {
    n: "v5", d: "Ch", c: ["average-value", "ftc2"],
    q: t`Let $\displaystyle g(x)=\int_0^x2t\,dt$. Find the average value of $g$ over $[0,3]$.`,
    hints: [
      t`First find a formula for $g(x)$ with FTC Part 2.`,
      t`$g(x)=x^2$. Then $g_{\text{ave}}=\frac13\int_0^3g(x)\,dx$.`,
    ],
    a: t`$3$`,
    steps: [
      ["Formula for g", t`$g(x)=\left[t^2\right]_0^x=x^2$`],
      ["Average value", t`$g_{\text{ave}}=\frac{1}{3-0}\int_0^3x^2\,dx=\frac13\cdot\left[\frac{x^3}3\right]_0^3=\frac13\cdot9=3$`],
    ],
    check: [
      { kind: "derivative", expr: "Integral(2*t, (t, 0, x))", value: "2*x" },
      { kind: "definite", f: "x**2", a: "0", b: "3", value: "9" },
      { kind: "value", expr: "Integral(x**2, (x, 0, 3))/(3 - 0)", value: "3" },
    ],
  },
  {
    n: "v6", d: "C", c: ["ftc2"],
    q: t`Evaluate the definite integral.
$$\int_{\pi/6}^{\pi/3}\left(\csc x\cot x+\sec^2x\right)dx$$`,
    hints: [
      t`$\frac{d}{dx}(-\csc x)=\csc x\cot x$ and $\frac{d}{dx}\tan x=\sec^2x$.`,
      t`$\csc\frac\pi3=\frac2{\sqrt3}$, $\csc\frac\pi6=2$, $\tan\frac\pi3=\sqrt3$, $\tan\frac\pi6=\frac1{\sqrt3}$.`,
    ],
    a: t`$2$`,
    steps: [
      ["Antiderivative", t`$\int\left(\csc x\cot x+\sec^2x\right)dx=-\csc x+\tan x+C$`],
      ["Upper limit", t`$-\csc\frac\pi3+\tan\frac\pi3=-\frac{2}{\sqrt3}+\sqrt3=\frac{1}{\sqrt3}$`],
      ["Lower limit", t`$-\csc\frac\pi6+\tan\frac\pi6=-2+\frac1{\sqrt3}$`],
      ["Subtract", t`$\frac1{\sqrt3}-\left(-2+\frac1{\sqrt3}\right)=2$`],
    ],
    check: { kind: "definite", f: "csc(x)*cot(x) + sec(x)**2", a: "pi/6", b: "pi/3", value: "2" },
  },
]);
