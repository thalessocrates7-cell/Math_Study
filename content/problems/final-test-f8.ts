import { sample, sectionProblems, t } from "../helpers";
import type { PlotSpec } from "../types";
import { exam4SheetCopy } from "./exam4-sheet";

// Final Exam Test, F8: antiderivatives, Riemann sums, definite integrals and the Fundamental Theorem.
// e4r1–e4r11 are Problems 1–11 of the instructor's "Review Problems for Exam #4", copied with their
// hints and solutions (see exam4-sheet.ts). The v-problems are original exam-style problems; g1 reads
// integrals off a graph and the c-problems are short "explain" questions (both for the practice finals).

/** g1: a line from (0, 2) to (2, 0), a lower semicircle of radius 2 on [2, 6], a line from (6, 0) to (8, 3). */
const G1_F = (x: number) => (x <= 2 ? 2 - x : x <= 6 ? -Math.sqrt(Math.max(0, 4 - (x - 4) ** 2)) : (3 * (x - 6)) / 2);
const G1: PlotSpec = {
  xMin: -0.5,
  xMax: 8.5,
  yMin: -2.5,
  yMax: 3.5,
  aspect: "equal",
  curves: [
    { points: sample(G1_F, 0, 2, 2) },
    { points: sample(G1_F, 2, 6, 120) },
    { points: sample(G1_F, 6, 8, 2) },
  ],
  closedDots: [
    [0, 2],
    [8, 3],
  ],
  labels: [{ x: 7.2, y: 0.6, text: "y = f(x)", anchor: "end" }],
  xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  yTicks: [-2, -1, 0, 1, 2, 3],
  alt: "The graph of y = f(x) from x = 0 to x = 8. A straight line falls from (0, 2) to (2, 0). From x = 2 to x = 6 the graph is the lower half of a circle of radius 2 centered at (4, 0), dipping to (4, −2). Then a straight line rises from (6, 0) to (8, 3).",
};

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
    {
      n: "v5", d: "C", c: ["riemann-sums"],
      q: t`A car starts from rest, and its velocity is recorded every 2 seconds.

| $t$ (seconds) | $0$ | $2$ | $4$ | $6$ | $8$ | $10$ |
| $v(t)$ (ft/s) | $0$ | $14$ | $26$ | $34$ | $40$ | $44$ |

(a) Estimate the distance the car travels in these 10 seconds with a left-endpoint sum $L_5$.

(b) Estimate it with a right-endpoint sum $R_5$.

(c) The velocity increases the whole time. Which estimate is too low and which is too high? Explain.

(d) Average your two estimates.`,
      hints: [
        t`Distance is $\displaystyle\int_0^{10}v(t)\,dt$. Each rectangle is $\Delta t=2$ seconds wide; its height is a velocity from the table.`,
        t`$L_5$ uses the first five velocities ($t=0,\dots,8$); $R_5$ uses the last five ($t=2,\dots,10$).`,
      ],
      a: t`(a) $L_5=2(0+14+26+34+40)=228$ ft. (b) $R_5=2(14+26+34+40+44)=316$ ft. (c) $L_5$ is too low and $R_5$ is too high: since $v$ is increasing, the left end of each interval has the smallest velocity on it and the right end the largest. So $228\le\text{distance}\le316$. (d) $\dfrac{228+316}2=272$ ft.`,
      steps: [
        ["Width", t`Five intervals of width $\Delta t=2$ s cover $[0,10]$.`],
        ["Left sum", t`$L_5=2\,[v(0)+v(2)+v(4)+v(6)+v(8)]=2(0+14+26+34+40)=2(114)=228$ ft.`],
        ["Right sum", t`$R_5=2\,[v(2)+v(4)+v(6)+v(8)+v(10)]=2(14+26+34+40+44)=2(158)=316$ ft.`],
        ["Under or over", t`$v$ increases, so on each interval the left-endpoint height is the lowest and the right-endpoint height the highest. Left rectangles sit under the graph (too low) and right rectangles reach over it (too high).`],
        ["Average", t`$\dfrac{228+316}2=272$ ft, a better estimate than either.`],
      ],
      check: [
        { kind: "value", expr: "2*(0 + 14 + 26 + 34 + 40)", value: "228" },
        { kind: "value", expr: "2*(14 + 26 + 34 + 40 + 44)", value: "316" },
        { kind: "value", expr: "(228 + 316)/2", value: "272" },
      ],
    },
    {
      n: "v6", d: "C", c: ["ftc"],
      q: t`The temperature in a greenhouse $t$ hours after 6 AM is $T(t)=60+12\sin\left(\dfrac{\pi t}{12}\right)$ °F, for $0\le t\le12$.

(a) Find the average temperature from 6 AM to 6 PM. Give the exact value and a decimal rounded to two places.

(b) At what times is the temperature equal to its average? Round to two decimal places of an hour. (Calculator allowed.)`,
      hints: [
        t`The average value of $T$ on $[0,12]$ is $\dfrac1{12}\displaystyle\int_0^{12}T(t)\,dt$. An antiderivative of $\sin\left(\frac{\pi t}{12}\right)$ is $-\frac{12}\pi\cos\left(\frac{\pi t}{12}\right)$.`,
        t`Set $T(t)$ equal to the average: you get $\sin\left(\frac{\pi t}{12}\right)=\frac2\pi$. There are two solutions in $[0,12]$.`,
      ],
      a: t`(a) $60+\dfrac{24}\pi\approx67.64$ °F. (b) $\sin\left(\frac{\pi t}{12}\right)=\frac2\pi$ at $t=\frac{12}\pi\sin^{-1}\left(\frac2\pi\right)\approx2.64$ hours and $t\approx12-2.64=9.36$ hours: about 8:38 AM and 3:22 PM.`,
      steps: [
        ["Set up", t`$T_{\text{avg}}=\dfrac1{12-0}\displaystyle\int_0^{12}\left(60+12\sin\frac{\pi t}{12}\right)dt$`],
        ["Integrate", t`$\displaystyle\int_0^{12}\left(60+12\sin\frac{\pi t}{12}\right)dt=\left[60t-\frac{144}\pi\cos\frac{\pi t}{12}\right]_0^{12}=720-\frac{144}\pi(-1-1)=720+\frac{288}\pi$`],
        ["Average", t`$T_{\text{avg}}=\dfrac1{12}\left(720+\dfrac{288}\pi\right)=60+\dfrac{24}\pi\approx67.64$ °F.`],
        ["When", t`$60+12\sin\frac{\pi t}{12}=60+\frac{24}\pi$ gives $\sin\frac{\pi t}{12}=\frac2\pi\approx0.6366$. So $\frac{\pi t}{12}=\sin^{-1}(0.6366)\approx0.6901$, $t\approx2.64$, or $\frac{\pi t}{12}=\pi-0.6901$, $t\approx9.36$.`],
        ["Clock times", t`$2.64$ hours after 6 AM is about 8:38 AM; $9.36$ hours after is about 3:22 PM.`],
      ],
      check: [
        { kind: "definite", f: "60 + 12*sin(pi*t/12)", a: "0", b: "12", value: "720 + 288/pi", var: "t" },
        { kind: "value", expr: "12*asin(2/pi)/pi", value: "2.63601491652068" },
        { kind: "value", expr: "60 + 12*sin(pi*(12 - 12*asin(2/pi)/pi)/12)", value: "60 + 24/pi" },
      ],
    },
    {
      n: "v7", d: "C", c: ["antiderivatives"],
      q: t`A particle moves along a line with acceleration $a(t)=6t-8$ m/s². Its initial velocity is $v(0)=5$ m/s and its initial position is $s(0)=2$ m.

(a) Find the velocity $v(t)$.

(b) Find the position $s(t)$.

(c) When is the particle at rest?

(d) Where is the particle at $t=3$?`,
      hints: [
        t`$v$ is an antiderivative of $a$, and $s$ is an antiderivative of $v$. Use each initial condition right after its antiderivative.`,
        t`At rest means $v(t)=0$. Factor $3t^2-8t+5$.`,
      ],
      a: t`(a) $v(t)=3t^2-8t+5$ m/s (b) $s(t)=t^3-4t^2+5t+2$ m (c) At $t=1$ s and $t=\frac53$ s. (d) $s(3)=8$ m.`,
      steps: [
        ["Velocity", t`$v(t)=3t^2-8t+C$, and $v(0)=C=5$, so $v(t)=3t^2-8t+5$.`],
        ["Position", t`$s(t)=t^3-4t^2+5t+D$, and $s(0)=D=2$, so $s(t)=t^3-4t^2+5t+2$.`],
        ["At rest", t`$3t^2-8t+5=(3t-5)(t-1)=0$: $t=1$ s and $t=\frac53$ s.`],
        ["At t = 3", t`$s(3)=27-36+15+2=8$ m.`],
      ],
      check: [
        { kind: "ivp", df: "6*t - 8", F: "3*t**2 - 8*t + 5", x0: "0", y0: "5", var: "t" },
        { kind: "ivp", df: "3*t**2 - 8*t + 5", F: "t**3 - 4*t**2 + 5*t + 2", x0: "0", y0: "2", var: "t" },
        { kind: "value", expr: "3*(5/3)**2 - 8*(5/3) + 5", value: "0" },
        { kind: "value", expr: "3**3 - 4*3**2 + 5*3 + 2", value: "8" },
      ],
    },
    {
      n: "v8", d: "C", c: ["antiderivatives"],
      q: t`(a) Find the most general antiderivative of $g(x)=3\sqrt x+\dfrac4{x^3}-2e^x$.

(b) Find $f$ if $f'(x)=8x^3-\dfrac1{x^2}$ for $x>0$ and $f(1)=4$.`,
      hints: [
        t`Write the powers first: $\sqrt x=x^{1/2}$ and $\dfrac4{x^3}=4x^{-3}$. Then $\displaystyle\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ for $n\ne-1$.`,
        t`In (b), find the general antiderivative, then use $f(1)=4$ to find the constant.`,
      ],
      a: t`(a) $G(x)=2x^{3/2}-\dfrac2{x^2}-2e^x+C$ (b) $f(x)=2x^4+\dfrac1x+1$`,
      steps: [
        ["Powers", t`$g(x)=3x^{1/2}+4x^{-3}-2e^x$.`],
        ["Antidifferentiate", t`$3\cdot\dfrac{x^{3/2}}{3/2}+4\cdot\dfrac{x^{-2}}{-2}-2e^x+C=2x^{3/2}-\dfrac2{x^2}-2e^x+C$`],
        ["(b) General", t`$f(x)=8\cdot\dfrac{x^4}4-\dfrac{x^{-1}}{-1}+C=2x^4+\dfrac1x+C$`],
        ["(b) Condition", t`$f(1)=2+1+C=4$, so $C=1$ and $f(x)=2x^4+\dfrac1x+1$.`],
      ],
      check: [
        { kind: "antiderivative", f: "3*sqrt(x) + 4/x**3 - 2*exp(x)", F: "2*x**(3/2) - 2/x**2 - 2*exp(x)" },
        { kind: "ivp", df: "8*x**3 - 1/x**2", F: "2*x**4 + 1/x + 1", x0: "1", y0: "4" },
      ],
    },

    // ---------- Graph and conceptual questions (practice finals) ----------
    {
      n: "g1", d: "C", c: ["definite-integrals"],
      q: t`The graph of $f$ is shown: two straight lines and a semicircle. Use areas to evaluate each integral.

(a) $\displaystyle\int_0^2f(x)\,dx$ (b) $\displaystyle\int_2^6f(x)\,dx$ (c) $\displaystyle\int_0^8f(x)\,dx$ (d) $\displaystyle\int_0^8\left|f(x)\right|dx$`,
      figure: G1,
      hints: [
        t`An integral counts area above the $x$-axis as positive and area below it as negative.`,
        t`The semicircle has radius $2$, so its area is $\frac12\pi(2)^2=2\pi$. With $|f|$, every piece of area counts as positive.`,
      ],
      a: t`(a) $2$ (b) $-2\pi$ (c) $5-2\pi$ (d) $5+2\pi$`,
      steps: [
        ["(a) Triangle", t`On $[0,2]$ the region is a triangle above the axis with base $2$ and height $2$: area $\frac12(2)(2)=2$.`],
        ["(b) Semicircle", t`On $[2,6]$ it is half of a circle of radius $2$, below the axis: $-\frac12\pi(2)^2=-2\pi$.`],
        ["(c) Add", t`On $[6,8]$ a triangle above the axis with base $2$ and height $3$: $3$. Total: $2-2\pi+3=5-2\pi\approx-1.28$.`],
        ["(d) Absolute value", t`$|f|$ flips the semicircle above the axis: $2+2\pi+3=5+2\pi$.`],
      ],
      check: [
        { kind: "definite", f: "2 - x", a: "0", b: "2", value: "2" },
        { kind: "definite", f: "-sqrt(4 - (x - 4)**2)", a: "2", b: "6", value: "-2*pi" },
        { kind: "definite", f: "3*(x - 6)/2", a: "6", b: "8", value: "3" },
      ],
    },
    {
      n: "c1", d: "C", c: ["definite-integrals"],
      q: t`Water flows into a tank at a rate of $r(t)$ liters per minute, $t$ minutes after noon. What does $\displaystyle\int_0^{30}r(t)\,dt=450$ mean? Include units.`,
      hints: [t`The integral of a rate is the total change in the quantity. The units are (liters per minute) times minutes.`],
      a: t`From noon to 12:30 PM, 450 liters of water flowed into the tank: the amount of water in it increased by 450 liters over those 30 minutes.`,
      steps: [
        ["A rate", t`$r(t)$ is in liters per minute, and $dt$ is in minutes, so the integral is in liters.`],
        ["Net change", t`By the Net Change Theorem, $\displaystyle\int_0^{30}r(t)\,dt=W(30)-W(0)$, where $W$ is the amount of water: the change in the amount from $t=0$ (noon) to $t=30$ (12:30).`],
      ],
      check: { kind: "manual", note: "Interpretation of an integral of a rate (Net Change Theorem), with units." },
    },
    {
      n: "c2", d: "C", c: ["riemann-sums"],
      q: t`A function $f$ is increasing on $[0,4]$. Is the left-endpoint sum $L_4$ an overestimate or an underestimate of $\displaystyle\int_0^4f(x)\,dx$? Explain.`,
      hints: [t`On each subinterval, where is an increasing function smallest: at the left end or the right end?`],
      a: t`An underestimate. On each subinterval an increasing $f$ is smallest at the left endpoint, so each left-endpoint rectangle lies below the graph and $L_4\le\displaystyle\int_0^4f(x)\,dx$. (For example, $f(x)=x^2$: $L_4=0+1+4+9=14<\frac{64}3$.)`,
      steps: [
        ["Heights", t`On $[x_{i-1},x_i]$, an increasing $f$ has $f(x_{i-1})\le f(x)$ for every $x$ in the interval.`],
        ["Rectangles", t`So the rectangle of height $f(x_{i-1})$ fits under the graph on that interval. Adding them up, $L_4$ is at most the integral.`],
        ["An example", t`$f(x)=x^2$ with $\Delta x=1$: $L_4=0+1+4+9=14$, while $\displaystyle\int_0^4x^2\,dx=\frac{64}3\approx21.3$.`],
      ],
      check: [
        { kind: "value", expr: "0**2 + 1**2 + 2**2 + 3**2", value: "14" },
        { kind: "definite", f: "x**2", a: "0", b: "4", value: "64/3" },
      ],
    },
    {
      n: "c3", d: "C", c: ["ftc"],
      q: t`A particle moves along a line with velocity $v(t)$ m/s, and $\displaystyle\int_0^6v(t)\,dt=0$. Does that mean the particle did not move? Explain the difference between $\displaystyle\int_0^6v(t)\,dt$ and $\displaystyle\int_0^6|v(t)|\,dt$.`,
      hints: [t`One integral is the net change in position; the other adds up distance in both directions. Try $v(t)=t-3$.`],
      a: t`No. $\displaystyle\int_0^6v(t)\,dt$ is the displacement: the particle ended where it started. It could have moved forward and then back the same distance. $\displaystyle\int_0^6|v(t)|\,dt$ is the total distance traveled, which is positive unless the particle never moved. For example, $v(t)=t-3$ gives displacement $0$ but total distance $9$ m.`,
      steps: [
        ["Displacement", t`$\displaystyle\int_0^6v(t)\,dt=s(6)-s(0)$, the net change in position. Motion to the left counts as negative.`],
        ["Distance", t`$\displaystyle\int_0^6|v(t)|\,dt$ counts motion in both directions as positive: the total distance traveled.`],
        ["An example", t`$v(t)=t-3$: $\displaystyle\int_0^6(t-3)\,dt=0$, but $\displaystyle\int_0^6|t-3|\,dt=\frac92+\frac92=9$ m. It moved 4.5 m left, then 4.5 m back.`],
      ],
      check: [
        { kind: "definite", f: "t - 3", a: "0", b: "6", value: "0", var: "t" },
        { kind: "definite", f: "Abs(t - 3)", a: "0", b: "6", value: "9", var: "t" },
      ],
    },
    {
      n: "c4", d: "C", c: ["ftc"],
      q: t`Let $F(x)=\displaystyle\int_0^x\left(t^2-4\right)dt$. On which intervals is $F$ increasing? Explain.`,
      hints: [t`By the Fundamental Theorem, Part 1, $F'(x)$ is the integrand evaluated at $x$.`],
      a: t`By the Fundamental Theorem, Part 1, $F'(x)=x^2-4$. $F$ increases where $F'(x)>0$, that is where $x^2>4$: on $(-\infty,-2)$ and $(2,\infty)$. (It decreases on $(-2,2)$.)`,
      steps: [
        ["FTC 1", t`$F'(x)=\dfrac{d}{dx}\displaystyle\int_0^x\left(t^2-4\right)dt=x^2-4$.`],
        ["Sign", t`$x^2-4=(x-2)(x+2)>0$ when $x<-2$ or $x>2$.`],
        ["Conclude", t`$F$ is increasing on $(-\infty,-2)$ and $(2,\infty)$: there the integrand is positive, so area keeps being added.`],
      ],
      check: { kind: "derivative", expr: "Integral(t**2 - 4, (t, 0, x))", value: "x**2 - 4" },
    },
  ]),
];
