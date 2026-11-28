import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T3: properties of definite integrals (geometry, symmetry, absolute value, the rules).
// Review sheet Problems 6 and 11 are the site's 5.2-81 and 5.3-195. Problems 5, 7 and 8 are copied
// from the review sheet (source "professor"); the v-problems are original exam-style problems.

export default sectionProblems("T3", [
  {
    n: "p5", d: "C", c: ["area-geometry"], source: "professor",
    q: t`Use a simple geometry formula to evaluate $\displaystyle\int_0^6\left(3-|x-3|\right)dx$.`,
    hints: [
      t`Sketch $y=3-|x-3|$: it is a "tent" with its peak at $x=3$.`,
      t`The graph and the $x$-axis make a triangle. What are its base and height?`,
    ],
    a: t`$9$`,
    steps: [
      ["Sketch", t`$y=3-|x-3|$ is $0$ at $x=0$ and $x=6$, and peaks at $(3,3)$. On $[0,6]$ it stays $\ge0$.`],
      ["Shape", t`The region is a triangle with base $6$ (from $0$ to $6$) and height $3$.`],
      ["Area", t`$\int_0^6\left(3-|x-3|\right)dx=\frac12\cdot6\cdot3=9$`],
    ],
    check: { kind: "definite", f: "3 - Abs(x - 3)", a: "0", b: "6", value: "9" },
  },
  {
    n: "p7", d: "C", c: ["symmetry"], source: "professor",
    q: t`Evaluate $\displaystyle\int_{-\sqrt\pi}^{\sqrt\pi}\frac{x}{1+\cos x}\,dx$.`,
    hints: [
      t`Don't look for an antiderivative. Check whether the integrand is even or odd.`,
      t`Replace $x$ by $-x$: $\cos(-x)=\cos x$, so what happens to $\frac{x}{1+\cos x}$?`,
    ],
    a: t`$0$, because the integrand is odd and the interval is symmetric about $0$.`,
    steps: [
      ["Odd function", t`$f(-x)=\frac{-x}{1+\cos(-x)}=-\frac{x}{1+\cos x}=-f(x)$, so $f$ is odd.`],
      ["Continuous on the interval", t`$\sqrt\pi\approx1.77<\pi$, so $\cos x>-1$ and $1+\cos x>0$ on $[-\sqrt\pi,\sqrt\pi]$: no division by zero.`],
      ["Symmetry rule", t`For an odd continuous $f$, $\int_{-a}^{a}f(x)\,dx=0$: the area on the left cancels the area on the right.`],
      ["Answer", t`$\int_{-\sqrt\pi}^{\sqrt\pi}\frac{x}{1+\cos x}\,dx=0$`],
    ],
    check: { kind: "definite", f: "x/(1 + cos(x))", a: "-sqrt(pi)", b: "sqrt(pi)", value: "0" },
  },
  {
    n: "p8", d: "C", c: ["integral-rules"], source: "professor",
    q: t`Suppose that $\displaystyle A=\int_{-\pi/4}^{\pi/4}\sec^2t\,dt=\pi$ and $\displaystyle B=\int_{-\pi/4}^{\pi/4}\tan^2t\,dt$. Show that $A-B=\dfrac{\pi}{2}$.`,
    hints: [
      t`Combine the two integrals into one: $A-B=\int_{-\pi/4}^{\pi/4}\left(\sec^2t-\tan^2t\right)dt$.`,
      t`Use the identity $1+\tan^2t=\sec^2t$.`,
    ],
    a: t`$A-B=\displaystyle\int_{-\pi/4}^{\pi/4}\left(\sec^2t-\tan^2t\right)dt=\int_{-\pi/4}^{\pi/4}1\,dt=\frac\pi4-\left(-\frac\pi4\right)=\frac\pi2$. (Note: the sheet's "$=\pi$" is a typo. Actually $A=\tan\frac\pi4-\tan\left(-\frac\pi4\right)=2$, and then $B=2-\frac\pi2$. The difference is $\frac\pi2$ either way.)`,
    steps: [
      ["Combine", t`Same limits, so $A-B=\int_{-\pi/4}^{\pi/4}\left(\sec^2t-\tan^2t\right)dt$.`],
      ["Identity", t`$\sec^2t-\tan^2t=1$ (from $1+\tan^2t=\sec^2t$).`],
      ["Integrate", t`$\int_{-\pi/4}^{\pi/4}1\,dt=\frac\pi4+\frac\pi4=\frac\pi2$`],
      ["About the value of A", t`$A=\left[\tan t\right]_{-\pi/4}^{\pi/4}=1-(-1)=2$, not $\pi$. The sheet's "$A=\pi$" is a typo, and the result $A-B=\frac\pi2$ doesn't depend on it.`],
    ],
    check: [
      { kind: "value", expr: "Integral(sec(t)**2 - tan(t)**2, (t, -pi/4, pi/4))", value: "pi/2" },
      { kind: "definite", f: "sec(t)**2", a: "-pi/4", b: "pi/4", value: "2", var: "t" },
      { kind: "definite", f: "tan(t)**2", a: "-pi/4", b: "pi/4", value: "2 - pi/2", var: "t" },
    ],
  },
  {
    n: "v1", d: "C", c: ["symmetry"],
    q: t`Evaluate $\displaystyle\int_{-2}^{2}\left(x^3\cos x+3\right)dx$.`,
    hints: [
      t`Split it into $\int_{-2}^{2}x^3\cos x\,dx+\int_{-2}^{2}3\,dx$.`,
      t`Is $x^3\cos x$ even or odd?`,
    ],
    a: t`$12$`,
    steps: [
      ["Split", t`$\int_{-2}^{2}\left(x^3\cos x+3\right)dx=\int_{-2}^{2}x^3\cos x\,dx+\int_{-2}^{2}3\,dx$`],
      ["Odd part", t`$(-x)^3\cos(-x)=-x^3\cos x$, so $x^3\cos x$ is odd and its integral over $[-2,2]$ is $0$.`],
      ["Constant part", t`$\int_{-2}^{2}3\,dx=3\cdot4=12$`],
      ["Answer", t`$0+12=12$`],
    ],
    check: { kind: "definite", f: "x**3*cos(x) + 3", a: "-2", b: "2", value: "12" },
  },
  {
    n: "v2", d: "Ch", c: ["absolute-value"],
    q: t`Evaluate $\displaystyle\int_{-1}^{2}\left|x^2-x\right|dx$. Express the answer in exact form.`,
    hints: [
      t`Find where $x^2-x=x(x-1)$ changes sign: at $x=0$ and $x=1$.`,
      t`It is positive on $[-1,0]$ and $[1,2]$ and negative on $[0,1]$. Split the integral there.`,
    ],
    a: t`$\dfrac{11}{6}$`,
    steps: [
      ["Signs", t`$x^2-x=x(x-1)$: positive on $(-1,0)$, negative on $(0,1)$, positive on $(1,2)$.`],
      ["Split", t`$\int_{-1}^{0}\left(x^2-x\right)dx+\int_0^1\left(x-x^2\right)dx+\int_1^2\left(x^2-x\right)dx$`],
      ["Evaluate", t`With $G(x)=\frac{x^3}3-\frac{x^2}2$: $G(0)-G(-1)=\frac56$, $-(G(1)-G(0))=\frac16$, $G(2)-G(1)=\frac23+\frac16=\frac56$.`],
      ["Add", t`$\frac56+\frac16+\frac56=\frac{11}6$`],
    ],
    check: { kind: "definite", f: "Abs(x**2 - x)", a: "-1", b: "2", value: "11/6" },
  },
  {
    n: "v3", d: "Ch", c: ["area-geometry"],
    q: t`Use geometry to evaluate $\displaystyle\int_{-2}^{4}\left(1+\sqrt{9-(x-1)^2}\right)dx$. Express the answer in exact form.`,
    hints: [
      t`Split off $\int_{-2}^{4}1\,dx$, a rectangle.`,
      t`$y=\sqrt{9-(x-1)^2}$ is the top half of a circle with center $(1,0)$ and radius $3$. Over $[-2,4]$ you get the whole half.`,
    ],
    a: t`$6+\dfrac{9\pi}{2}$`,
    steps: [
      ["Split", t`$\int_{-2}^{4}1\,dx+\int_{-2}^{4}\sqrt{9-(x-1)^2}\,dx$`],
      ["Rectangle", t`$\int_{-2}^{4}1\,dx=6$`],
      ["Semicircle", t`$y=\sqrt{9-(x-1)^2}$ is the upper half of the circle $(x-1)^2+y^2=9$, and $[-2,4]$ is its full width, so the integral is $\frac12\pi\cdot3^2=\frac{9\pi}2$.`],
      ["Answer", t`$6+\frac{9\pi}2$`],
    ],
    check: { kind: "definite", f: "1 + sqrt(9 - (x - 1)**2)", a: "-2", b: "4", value: "6 + 9*pi/2" },
  },
  {
    n: "v4", d: "C", c: ["integral-rules"],
    q: t`Suppose $\displaystyle\int_0^5f(x)\,dx=7$, $\displaystyle\int_0^2f(x)\,dx=3$ and $\displaystyle\int_2^5g(x)\,dx=-1$. Find $\displaystyle\int_2^5\left(2f(x)-3g(x)\right)dx$ and $\displaystyle\int_5^2f(x)\,dx$.`,
    hints: [
      t`$\int_0^5f=\int_0^2f+\int_2^5f$, so $\int_2^5f=7-3$.`,
      t`Swapping the limits changes the sign.`,
    ],
    a: t`$\displaystyle\int_2^5\left(2f-3g\right)dx=11$ and $\displaystyle\int_5^2f(x)\,dx=-4$.`,
    steps: [
      ["Find the piece", t`$\int_2^5f(x)\,dx=\int_0^5f(x)\,dx-\int_0^2f(x)\,dx=7-3=4$`],
      ["Linearity", t`$\int_2^5\left(2f-3g\right)dx=2(4)-3(-1)=8+3=11$`],
      ["Reverse the limits", t`$\int_5^2f(x)\,dx=-\int_2^5f(x)\,dx=-4$`],
    ],
    check: [
      { kind: "value", expr: "2*(7 - 3) - 3*(-1)", value: "11" },
      { kind: "value", expr: "-(7 - 3)", value: "-4" },
    ],
  },
  {
    n: "v5", d: "Ch", c: ["symmetry", "area-geometry"],
    q: t`Evaluate without finding an antiderivative.
$$\int_{-1}^{1}\left(\frac{x^5-x^3+2x}{1+x^4}+\sqrt{1-x^2}\right)dx$$`,
    hints: [
      t`Check the first fraction for symmetry: replace $x$ by $-x$.`,
      t`$y=\sqrt{1-x^2}$ on $[-1,1]$ is the top half of the unit circle.`,
    ],
    a: t`$\dfrac{\pi}{2}$`,
    steps: [
      ["Odd part", t`The numerator $x^5-x^3+2x$ is odd and the denominator $1+x^4$ is even, so the fraction is odd. Its integral over $[-1,1]$ is $0$.`],
      ["Semicircle", t`$\int_{-1}^{1}\sqrt{1-x^2}\,dx$ is the area of half the unit circle: $\frac12\pi(1)^2=\frac\pi2$.`],
      ["Answer", t`$0+\frac\pi2=\frac\pi2$`],
    ],
    check: { kind: "definite", f: "(x**5 - x**3 + 2*x)/(1 + x**4) + sqrt(1 - x**2)", a: "-1", b: "1", value: "pi/2" },
  },
]);
