import { sectionProblems, t } from "../helpers";
import { exam4SheetCopy } from "./exam4-sheet";

// Final Exam Test, F9: substitution, logs and exponentials, inverse trig, area between curves.
// e4r12–e4r23 are Problems 12–23 of the instructor's "Review Problems for Exam #4", copied with their
// hints and solutions (see exam4-sheet.ts). The v-problems are original exam-style problems.

/** The skill each copied sheet problem practices (tags from the F9 section). */
const SHEET_SKILLS: Record<number, string[]> = {
  12: ["substitution"],
  13: ["substitution"],
  14: ["substitution"],
  15: ["substitution"],
  16: ["substitution"],
  17: ["log-exp", "substitution"],
  18: ["log-exp", "substitution"],
  19: ["log-exp", "substitution"],
  20: ["log-exp", "substitution"],
  21: ["inverse-trig", "substitution"],
  22: ["area-between"],
  23: ["area-between"],
};

const copies = Object.entries(SHEET_SKILLS).map(([sheet, skills]) => exam4SheetCopy(Number(sheet), "F9", skills));

export default [
  ...copies,
  ...sectionProblems("F9", [
    {
      n: "v1", d: "C", c: ["substitution"],
      q: t`Evaluate the definite integral.
$$\int_0^3x\sqrt{x+1}\,dx$$`,
      hints: [
        t`Let $u=x+1$. Then $du=dx$ and $x=u-1$. Change the limits too: $x=0\to u=1$ and $x=3\to u=4$.`,
        t`$\displaystyle\int_1^4(u-1)\sqrt u\,du=\int_1^4\left(u^{3/2}-u^{1/2}\right)du$`,
      ],
      a: t`$\dfrac{116}{15}$`,
      steps: [
        ["Substitute", t`$u=x+1$, $du=dx$, $x=u-1$; the limits become $u=1$ and $u=4$.`],
        ["Rewrite", t`$\displaystyle\int_0^3x\sqrt{x+1}\,dx=\int_1^4(u-1)u^{1/2}\,du=\int_1^4\left(u^{3/2}-u^{1/2}\right)du$`],
        ["Antiderivative", t`$\left[\dfrac25u^{5/2}-\dfrac23u^{3/2}\right]_1^4$`],
        ["Evaluate", t`$\left(\dfrac25\cdot32-\dfrac23\cdot8\right)-\left(\dfrac25-\dfrac23\right)=\dfrac{112}{15}+\dfrac4{15}=\dfrac{116}{15}$`],
      ],
      check: { kind: "definite", f: "x*sqrt(x + 1)", a: "0", b: "3", value: "116/15" },
    },
    {
      n: "v2", d: "C", c: ["inverse-trig", "substitution"],
      q: t`Evaluate the definite integral.
$$\int_1^e\frac{dx}{x\left(1+(\ln x)^2\right)}$$`,
      hints: [
        t`Let $u=\ln x$, so $du=\dfrac{dx}x$. The limits become $u=0$ and $u=1$.`,
        t`$\displaystyle\int_0^1\frac{du}{1+u^2}=\Big[\tan^{-1}u\Big]_0^1$`,
      ],
      a: t`$\dfrac\pi4$`,
      steps: [
        ["Substitute", t`$u=\ln x$, $du=\dfrac{dx}x$; $x=1\to u=0$ and $x=e\to u=1$.`],
        ["Rewrite", t`$\displaystyle\int_0^1\frac{du}{1+u^2}$`],
        ["Evaluate", t`$\Big[\tan^{-1}u\Big]_0^1=\dfrac\pi4-0=\dfrac\pi4$`],
      ],
      check: { kind: "definite", f: "1/(x*(1 + log(x)**2))", a: "1", b: "E", value: "pi/4" },
    },
    {
      n: "v3", d: "C", c: ["log-exp", "substitution"],
      q: t`Evaluate the definite integral.
$$\int_0^1\frac{3x^2+2}{x^3+2x+1}\,dx$$`,
      hints: [
        t`The top is exactly the derivative of the bottom. Let $u=x^3+2x+1$.`,
        t`$\displaystyle\int\frac{du}u=\ln|u|+C$. The limits become $u=1$ and $u=4$.`,
      ],
      a: t`$\ln4$ (that is, $2\ln2$)`,
      steps: [
        ["Substitute", t`$u=x^3+2x+1$, $du=\left(3x^2+2\right)dx$; $x=0\to u=1$ and $x=1\to u=4$.`],
        ["Rewrite", t`$\displaystyle\int_1^4\frac{du}u$`],
        ["Evaluate", t`$\Big[\ln|u|\Big]_1^4=\ln4-\ln1=\ln4$`],
      ],
      check: { kind: "definite", f: "(3*x**2 + 2)/(x**3 + 2*x + 1)", a: "0", b: "1", value: "log(4)" },
    },
    {
      n: "v4", d: "C", c: ["area-between"],
      q: t`Find the area of the region enclosed by the curves $y=x^2-4x$ and $y=-x^2+2x$.`,
      hints: [
        t`Find where the curves meet: $x^2-4x=-x^2+2x$.`,
        t`They meet at $x=0$ and $x=3$. Check which curve is on top in between (try $x=1$), then integrate top minus bottom.`,
      ],
      a: t`$9$`,
      steps: [
        ["Intersections", t`$x^2-4x=-x^2+2x\iff2x^2-6x=0\iff2x(x-3)=0$, so $x=0$ and $x=3$.`],
        ["Which is on top", t`At $x=1$: $-1+2=1$ and $1-4=-3$, so $y=-x^2+2x$ is on top on $(0,3)$.`],
        ["Set up", t`$\displaystyle A=\int_0^3\left[\left(-x^2+2x\right)-\left(x^2-4x\right)\right]dx=\int_0^3\left(6x-2x^2\right)dx$`],
        ["Evaluate", t`$\left[3x^2-\dfrac23x^3\right]_0^3=27-18=9$`],
      ],
      check: { kind: "definite", f: "(-x**2 + 2*x) - (x**2 - 4*x)", a: "0", b: "3", value: "9" },
    },
    {
      n: "v5", d: "C", c: ["area-between", "log-exp"],
      q: t`Find the area of the region between the curves $y=x$ and $y=\dfrac1x$ for $1\le x\le2$.`,
      hints: [
        t`On $[1,2]$, $x\ge\dfrac1x$ (they are equal at $x=1$).`,
        t`$\displaystyle A=\int_1^2\left(x-\frac1x\right)dx$`,
      ],
      a: t`$\dfrac32-\ln2\approx0.807$`,
      steps: [
        ["Which is on top", t`For $1\le x\le2$, $x^2\ge1$, so $x\ge\dfrac1x$.`],
        ["Set up", t`$\displaystyle A=\int_1^2\left(x-\frac1x\right)dx$`],
        ["Evaluate", t`$\left[\dfrac{x^2}2-\ln x\right]_1^2=(2-\ln2)-\left(\dfrac12-0\right)=\dfrac32-\ln2$`],
      ],
      check: { kind: "definite", f: "x - 1/x", a: "1", b: "2", value: "Rational(3, 2) - log(2)" },
    },
    {
      n: "v6", d: "C", c: ["area-between"],
      q: t`The curves $y=\cos x$ and $y=x^2$ enclose a region. (Calculator allowed.)

(a) Find the $x$-coordinates of the two intersection points, rounded to six decimal places.

(b) Set up an integral for the area of the region.

(c) Find the area, rounded to four decimal places.`,
      hints: [
        t`Solve $\cos x=x^2$ with your calculator's solver or by graphing $\cos x-x^2$. Both curves are symmetric about the $y$-axis, so the two solutions are $\pm r$.`,
        t`Between the intersections, $\cos x$ is on top (check $x=0$: $\cos0=1>0$). An antiderivative of $\cos x-x^2$ is $\sin x-\frac{x^3}3$.`,
      ],
      a: t`(a) $x\approx\pm0.824132$ (b) $\displaystyle A=\int_{-0.824132}^{0.824132}\left(\cos x-x^2\right)dx$ (c) $A\approx1.0948$`,
      steps: [
        ["Intersections", t`$\cos x=x^2$ has two solutions, $x=\pm r$ with $r\approx0.824132$ (both functions are even, so the solutions are symmetric).`],
        ["Top and bottom", t`At $x=0$, $\cos0=1$ and $0^2=0$: $\cos x$ is the top curve on $[-r,r]$.`],
        ["Set up", t`$\displaystyle A=\int_{-r}^{r}\left(\cos x-x^2\right)dx=\left[\sin x-\frac{x^3}3\right]_{-r}^{r}=2\sin r-\frac{2r^3}3$`],
        ["Evaluate", t`$2\sin(0.824132)-\dfrac{2(0.824132)^3}3\approx2(0.733959)-\dfrac{2(0.559746)}3\approx1.467917-0.373164=1.0948$`],
      ],
      check: [
        { kind: "value", expr: "cos(0.8241323123025224229609567857719911081427) - 0.8241323123025224229609567857719911081427**2", value: "0" },
        {
          kind: "definite",
          f: "cos(x) - x**2",
          a: "-0.8241323123025224229609567857719911081427",
          b: "0.8241323123025224229609567857719911081427",
          value: "1.0947536086094733538",
        },
      ],
    },
  ]),
];
