import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T5: substitution (algebraic, trig and inverse trig).
// Review sheet Problems 12, 13, 15 and 21 are the site's 5.5-293, 5.5-297, 5.5-279 and 5.7-413.
// Problems 14 and 16 are copied from the review sheet (source "professor"); the v-problems are original.

export default sectionProblems("T5", [
  {
    n: "p14", d: "C", c: ["trig-powers"], source: "professor",
    q: t`$\displaystyle\int\cos^3\theta\,d\theta$`,
    hints: [
      t`Save one $\cos\theta$ for $du$: $\cos^3\theta=\cos^2\theta\cdot\cos\theta$.`,
      t`Write $\cos^2\theta=1-\sin^2\theta$ and let $u=\sin\theta$.`,
    ],
    a: t`$\sin\theta-\dfrac{\sin^3\theta}{3}+C$`,
    steps: [
      ["Split off one cosine", t`$\int\cos^3\theta\,d\theta=\int\left(1-\sin^2\theta\right)\cos\theta\,d\theta$`],
      ["Substitute", t`$u=\sin\theta$, $du=\cos\theta\,d\theta$: $\int\left(1-u^2\right)du=u-\frac{u^3}{3}+C$`],
      ["Back to θ", t`$\sin\theta-\frac{\sin^3\theta}{3}+C$`],
    ],
    check: { kind: "antiderivative", f: "cos(theta)**3", F: "sin(theta) - sin(theta)**3/3", var: "theta" },
  },
  {
    n: "p16", d: "Ch", c: ["usub-definite"], source: "professor",
    q: t`Evaluate $\displaystyle\int_0^1\frac{1-2x}{1+\left(x-\frac12\right)^2}\,dx$.`,
    hints: [
      t`Try $u=x-\frac12$. Then $1-2x=-2u$ and the limits become $u=-\frac12$ to $u=\frac12$.`,
      t`After substituting, is the new integrand even or odd? (Or: with $w=1+\left(x-\frac12\right)^2$, compare $w$ at the two limits.)`,
    ],
    a: t`$0$`,
    steps: [
      ["Substitute", t`$u=x-\frac12$, $du=dx$, $1-2x=-2u$. Limits: $x=0\Rightarrow u=-\frac12$, $x=1\Rightarrow u=\frac12$.`],
      ["New integral", t`$\int_{-1/2}^{1/2}\frac{-2u}{1+u^2}\,du$`],
      ["Odd integrand", t`$\frac{-2u}{1+u^2}$ is odd and the limits are symmetric, so the integral is $0$.`],
      ["Second way", t`With $w=1+u^2$, $dw=2u\,du$: $-\int\frac{dw}{w}=-\ln\left(1+u^2\right)$, and $1+u^2=\frac54$ at both limits, so the result is $0$.`],
    ],
    check: { kind: "definite", f: "(1 - 2*x)/(1 + (x - Rational(1, 2))**2)", a: "0", b: "1", value: "0" },
  },
  {
    n: "v1", d: "Ch", c: ["back-substitution"],
    q: t`Find the indefinite integral.
$$\int x^3\sqrt{x^2+1}\,dx$$`,
    hints: [
      t`Let $u=x^2+1$, so $du=2x\,dx$. Split $x^3\,dx=x^2\cdot x\,dx$.`,
      t`$x^2=u-1$, so the integral becomes $\frac12\int(u-1)\sqrt u\,du$.`,
    ],
    a: t`$\dfrac{\left(x^2+1\right)^{5/2}}{5}-\dfrac{\left(x^2+1\right)^{3/2}}{3}+C$`,
    steps: [
      ["Substitute", t`$u=x^2+1$, $du=2x\,dx$, $x^2=u-1$: $\int x^2\sqrt{x^2+1}\,x\,dx=\frac12\int(u-1)u^{1/2}\,du$`],
      ["Expand", t`$\frac12\int\left(u^{3/2}-u^{1/2}\right)du=\frac12\left(\frac25u^{5/2}-\frac23u^{3/2}\right)+C$`],
      ["Simplify and back-substitute", t`$\frac{u^{5/2}}5-\frac{u^{3/2}}3+C=\frac{\left(x^2+1\right)^{5/2}}5-\frac{\left(x^2+1\right)^{3/2}}3+C$`],
    ],
    check: { kind: "antiderivative", f: "x**3*sqrt(x**2 + 1)", F: "(x**2 + 1)**Rational(5, 2)/5 - (x**2 + 1)**Rational(3, 2)/3" },
  },
  {
    n: "v2", d: "Ch", c: ["trig-powers"],
    q: t`Find the indefinite integral.
$$\int\sin^5x\,dx$$`,
    hints: [
      t`Save one $\sin x$: $\sin^5x=\left(\sin^2x\right)^2\sin x=\left(1-\cos^2x\right)^2\sin x$.`,
      t`Let $u=\cos x$, so $du=-\sin x\,dx$.`,
    ],
    a: t`$-\cos x+\dfrac23\cos^3x-\dfrac15\cos^5x+C$`,
    steps: [
      ["Rewrite", t`$\int\sin^5x\,dx=\int\left(1-\cos^2x\right)^2\sin x\,dx$`],
      ["Substitute", t`$u=\cos x$, $du=-\sin x\,dx$: $-\int\left(1-u^2\right)^2du=-\int\left(1-2u^2+u^4\right)du$`],
      ["Integrate", t`$-\left(u-\frac23u^3+\frac15u^5\right)+C$`],
      ["Back to x", t`$-\cos x+\frac23\cos^3x-\frac15\cos^5x+C$`],
    ],
    check: { kind: "antiderivative", f: "sin(x)**5", F: "-cos(x) + 2*cos(x)**3/3 - cos(x)**5/5" },
  },
  {
    n: "v3", d: "C", c: ["usub-definite", "trig-powers"],
    q: t`Evaluate the definite integral.
$$\int_0^{\pi/3}\sec^2\theta\,\tan^2\theta\,d\theta$$`,
    hints: [
      t`Let $u=\tan\theta$, so $du=\sec^2\theta\,d\theta$.`,
      t`Change the limits: $\tan0=0$ and $\tan\frac\pi3=\sqrt3$.`,
    ],
    a: t`$\sqrt3$`,
    steps: [
      ["Substitute", t`$u=\tan\theta$, $du=\sec^2\theta\,d\theta$; limits $u=0$ to $u=\sqrt3$.`],
      ["Integrate", t`$\int_0^{\sqrt3}u^2\,du=\left[\frac{u^3}3\right]_0^{\sqrt3}=\frac{\left(\sqrt3\right)^3}{3}$`],
      ["Simplify", t`$\left(\sqrt3\right)^3=3\sqrt3$, so the value is $\frac{3\sqrt3}3=\sqrt3$.`],
    ],
    check: { kind: "definite", f: "sec(theta)**2*tan(theta)**2", a: "0", b: "pi/3", value: "sqrt(3)", var: "theta" },
  },
  {
    n: "v4", d: "Ch", c: ["inverse-trig"],
    q: t`Find the indefinite integral.
$$\int\frac{dx}{x^2+6x+13}$$`,
    hints: [
      t`Complete the square: $x^2+6x+13=(x+3)^2+4$.`,
      t`$\int\frac{du}{u^2+a^2}=\frac1a\tan^{-1}\frac ua+C$ with $u=x+3$ and $a=2$.`,
    ],
    a: t`$\dfrac12\tan^{-1}\!\left(\dfrac{x+3}{2}\right)+C$`,
    steps: [
      ["Complete the square", t`$x^2+6x+13=\left(x^2+6x+9\right)+4=(x+3)^2+4$`],
      ["Substitute", t`$u=x+3$, $du=dx$: $\int\frac{du}{u^2+2^2}$`],
      ["Arctangent form", t`$\frac12\tan^{-1}\frac u2+C=\frac12\tan^{-1}\frac{x+3}2+C$`],
    ],
    check: { kind: "antiderivative", f: "1/(x**2 + 6*x + 13)", F: "atan((x + 3)/2)/2" },
  },
  {
    n: "v5", d: "Ch", c: ["inverse-trig", "usub-definite"],
    q: t`Evaluate the definite integral.
$$\int_0^{1/2}\frac{\sin^{-1}x}{\sqrt{1-x^2}}\,dx$$`,
    hints: [
      t`Let $u=\sin^{-1}x$. What is $du$?`,
      t`$du=\frac{dx}{\sqrt{1-x^2}}$, and the limits become $u=0$ and $u=\sin^{-1}\frac12=\frac\pi6$.`,
    ],
    a: t`$\dfrac{\pi^2}{72}$`,
    steps: [
      ["Substitute", t`$u=\sin^{-1}x$, $du=\frac{dx}{\sqrt{1-x^2}}$; limits $0$ to $\frac\pi6$.`],
      ["Integrate", t`$\int_0^{\pi/6}u\,du=\left[\frac{u^2}2\right]_0^{\pi/6}=\frac12\cdot\frac{\pi^2}{36}$`],
      ["Answer", t`$\frac{\pi^2}{72}$`],
    ],
    check: { kind: "definite", f: "asin(x)/sqrt(1 - x**2)", a: "0", b: "1/2", value: "pi**2/72" },
  },
  {
    n: "v6", d: "C", c: ["usub-indefinite"],
    q: t`Find the indefinite integral.
$$\int\frac{\cos\sqrt x}{\sqrt x}\,dx$$`,
    hints: [
      t`Let $u=\sqrt x$. Then $du=\frac{1}{2\sqrt x}\,dx$.`,
      t`So $\frac{dx}{\sqrt x}=2\,du$.`,
    ],
    a: t`$2\sin\sqrt x+C$`,
    steps: [
      ["Substitute", t`$u=\sqrt x$, $du=\frac{dx}{2\sqrt x}$, so $\frac{dx}{\sqrt x}=2\,du$.`],
      ["Integrate", t`$\int\cos u\cdot2\,du=2\sin u+C$`],
      ["Back to x", t`$2\sin\sqrt x+C$`],
    ],
    check: { kind: "antiderivative", f: "cos(sqrt(x))/sqrt(x)", F: "2*sin(sqrt(x))" },
  },
  {
    n: "v7", d: "Ch", c: ["inverse-trig", "usub-indefinite"],
    q: t`Find the indefinite integral.
$$\int\frac{x}{1+x^4}\,dx$$`,
    hints: [
      t`$x^4=\left(x^2\right)^2$. Try $u=x^2$.`,
      t`With $u=x^2$, $du=2x\,dx$, so the integral becomes $\frac12\int\frac{du}{1+u^2}$.`,
    ],
    a: t`$\dfrac12\tan^{-1}\left(x^2\right)+C$`,
    steps: [
      ["Substitute", t`$u=x^2$, $du=2x\,dx$: $\int\frac{x\,dx}{1+x^4}=\frac12\int\frac{du}{1+u^2}$`],
      ["Arctangent", t`$\frac12\tan^{-1}u+C$`],
      ["Back to x", t`$\frac12\tan^{-1}\left(x^2\right)+C$`],
    ],
    check: { kind: "antiderivative", f: "x/(1 + x**4)", F: "atan(x**2)/2" },
  },
]);
