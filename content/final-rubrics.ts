import { sample, sampleWithin, t } from "./helpers";
import type { RubricLine } from "./practice-test";
import type { PlotSpec } from "./types";

/**
 * How each question on the practice finals is marked: a rubric (the checklist of points a student
 * ticks after comparing with the worked solution) and, for a sketch, a model graph to compare with.
 *
 * A rubric's points add up to the question's points on its practice final (content/final-blueprint.ts
 * gives the slot's points; tests/practice-finals.test.ts checks the sums). Lines are in the order the
 * work is done, and each says what earns the points, the way an instructor's key would. True/false
 * statements have no rubric: they are worth their half point or nothing.
 *
 * Text uses the content markup ($...$ for math), written with the t tag.
 */

export type ItemMarking = { rubric?: readonly RubricLine[]; modelGraph?: PlotSpec };

const r = (...lines: RubricLine[]): readonly RubricLine[] => lines;

/** F3-g1's model answer: the graph of f′(x) = x² − x − 2, with f dashed for comparison. */
const F3_G1_MODEL: PlotSpec = {
  xMin: -2.5,
  xMax: 3.5,
  yMin: -3,
  yMax: 7,
  curves: [
    { points: sample((x) => x * x - x - 2, -2.5, 3.5, 120), label: "y = f′(x)" },
    { points: sample((x) => x ** 3 / 3 - x ** 2 / 2 - 2 * x + 1, -2.5, 3.5, 120), label: "y = f(x)", dashed: true },
  ],
  closedDots: [
    [-1, 0],
    [2, 0],
    [0.5, -2.25],
  ],
  labels: [
    { x: 3.4, y: 6.2, text: "y = f′(x)", anchor: "end" },
    { x: 3.4, y: 2.9, text: "y = f(x)", anchor: "end" },
  ],
  xTicks: [-2, -1, 0, 1, 2, 3],
  yTicks: [-2, 0, 2, 4, 6],
  alt: "Model answer. The graph of f′ (solid) is a U-shaped curve: about 6.75 at x = −2.5, falling to cross the x-axis at x = −1, lowest at (0.5, −2.25), rising to cross the x-axis at x = 2, and about 6.75 again at x = 3.5. The given graph of f is drawn dashed for comparison: f′ crosses zero exactly where f has its peak and its low point.",
};

/** F6-g2's model answer: g(x) = (4/9)(x⁴/4 + x³) + 2 on [−4, 1]. */
const F6_G2 = (x: number) => (4 / 9) * (x ** 4 / 4 + x ** 3) + 2;
const F6_G2_MODEL: PlotSpec = {
  xMin: -4.5,
  xMax: 1.5,
  yMin: -1.5,
  yMax: 3.5,
  curves: [{ points: sample(F6_G2, -4, 1, 150) }],
  closedDots: [
    [-4, 2],
    [-3, -1],
    [-2, 2 / 9],
    [0, 2],
    [1, Math.round(F6_G2(1) * 1e4) / 1e4],
  ],
  labels: [
    { x: -3, y: -1.35, text: "(−3, −1)", anchor: "middle" },
    { x: 0, y: 2.35, text: "(0, 2)", anchor: "end" },
    { x: -1.9, y: 0.05, text: "inflection", anchor: "start" },
  ],
  xTicks: [-4, -3, -2, -1, 0, 1],
  yTicks: [-1, 0, 1, 2, 3],
  alt: "Model answer: one possible graph. It starts at (−4, 2), falls while bending upward to a low point with a horizontal tangent at (−3, −1), rises still bending upward to an inflection point at x = −2, keeps rising while bending downward and flattens to a horizontal tangent at (0, 2), which is not a peak, then rises again, bending upward, to about (1, 2.56).",
};

/** F6-v7's model answer: y = 2x²/(x² − 4), with its asymptotes dashed. */
const F6_V7 = (x: number) => (2 * x * x) / (x * x - 4);
const F6_V7_MODEL: PlotSpec = {
  xMin: -6,
  xMax: 6,
  yMin: -8,
  yMax: 8,
  curves: [
    { points: sampleWithin(F6_V7, -6, -2.001, -8, 8) },
    { points: sampleWithin(F6_V7, -1.999, 1.999, -8, 8) },
    { points: sampleWithin(F6_V7, 2.001, 6, -8, 8) },
  ],
  vLines: [-2, 2],
  hLines: [2],
  closedDots: [[0, 0]],
  labels: [
    { x: 5.8, y: 2.6, text: "y = 2", anchor: "end" },
    { x: 0.3, y: 0.6, text: "(0, 0) local max", anchor: "start" },
  ],
  xTicks: [-6, -4, -2, 0, 2, 4, 6],
  yTicks: [-8, -4, 0, 2, 4, 8],
  alt: "Model answer: the graph of y = 2x²/(x² − 4). Dashed vertical asymptotes at x = −2 and x = 2 and a dashed horizontal asymptote y = 2. Left of −2 the graph rises from just above y = 2 at the far left and shoots up toward infinity as x approaches −2, concave up. Between −2 and 2 it comes up from minus infinity, reaches a local maximum at (0, 0) and falls back to minus infinity, concave down. Right of 2 it comes down from infinity toward y = 2, concave up. The graph is symmetric about the y-axis.",
};

export const FINAL_RUBRICS: Readonly<Record<string, ItemMarking>> = {
  // ---------- Part I: conceptual questions (1 point) ----------
  "F1-c1": { rubric: r([0.5, t`No, it doesn't contradict the theorem.`], [0.5, t`Because $f$ is not continuous on $[0,2]$: it is undefined at $x=1$, so the theorem doesn't apply.`]) },
  "F1-c2": { rubric: r([0.5, t`The third condition fails: the limit doesn't equal $f(3)$.`], [0.5, t`Shows the limit is $6$ (by factoring) while $f(3)=5$.`]) },
  "F1-c3": { rubric: r([0.5, t`The one-sided limits are $1$ from the right and $-1$ from the left.`], [0.5, t`They differ, so the limit doesn't exist.`]) },
  "F1-c4": { rubric: r([0.5, t`No, $x=-2$ is not a vertical asymptote.`], [0.5, t`Because $\displaystyle\lim_{x\to-2}f(x)=-\frac14$ is finite: the factor $x+2$ cancels, leaving a hole.`]) },
  "F3-c1": { rubric: r([0.5, t`At 10 minutes the temperature is falling at $2.5$ °F per minute.`], [0.5, t`Gives the units (°F per minute) and reads the minus sign as cooling.`]) },
  "F3-c2": { rubric: r([0.5, t`A valid example, such as $f(x)=|x|$, with a reason it is continuous at $0$.`], [0.5, t`Shows $f'(0)$ doesn't exist: the one-sided difference quotients ($1$ and $-1$) differ.`]) },
  "F3-c3": { rubric: r([0.5, t`Slowing down.`], [0.5, t`Because the velocity ($50$ mi/h) and the acceleration ($-8$ mi/h²) have opposite signs.`]) },
  "F4-c1": { rubric: r([0.5, t`The mistake: the derivative of a product is not the product of the derivatives.`], [0.5, t`The correct derivative, by the product rule: $2x\sin x+x^2\cos x$.`]) },
  "F6-c1": { rubric: r([0.5, t`Neither a maximum nor a minimum.`], [0.5, t`$g'$ is positive on both sides of $-2$ (it can change sign only at a critical number).`]) },
  "F6-c2": { rubric: r([0.5, t`No contradiction.`], [0.5, t`$f$ is not continuous at $x=1$ ($\lim_{x\to1^-}f(x)=1\ne f(1)$), so a hypothesis fails.`]) },
  "F6-c3": { rubric: r([0.5, t`$g''(-2)=-18<0$: a local maximum; $g''(1)=18>0$: a local minimum.`], [0.5, t`When $g''=0$ the test is inconclusive.`]) },
  "F6-c4": { rubric: r([0.5, t`No, the theorem doesn't apply.`], [0.5, t`$f$ is not differentiable at $x=0$, which is inside $(-1,8)$.`]) },
  "F8-c1": { rubric: r([0.5, t`450 liters of water flowed into the tank: the change in the amount of water.`], [0.5, t`Over the 30 minutes from noon to 12:30, in liters.`]) },
  "F8-c2": { rubric: r([0.5, t`An underestimate.`], [0.5, t`An increasing $f$ is smallest at each left endpoint, so the rectangles lie under the graph.`]) },
  "F8-c3": { rubric: r([0.5, t`No: $\int_0^6v\,dt=0$ is the displacement; it only says the particle ended where it started.`], [0.5, t`$\int_0^6|v|\,dt$ is the total distance traveled, which is positive if it moved.`]) },
  "F8-c4": { rubric: r([0.5, t`$F'(x)=x^2-4$, by the Fundamental Theorem, Part 1.`], [0.5, t`Increasing on $(-\infty,-2)$ and $(2,\infty)$.`]) },

  // ---------- Part II: S1, a graph or table on limits (3 points) ----------
  "F1-g1": { rubric: r([1, t`$x=-1$: a jump; the one-sided limits ($2$ and $0$) differ, so the limit doesn't exist.`], [1, t`$x=1$: removable; the limit is $2$ but $f(1)=4$.`], [1, t`$x=3$: infinite; $f(3)$ is undefined and $f\to\infty$.`]) },
  "F1-g2": { rubric: r([1, t`(a)–(c): $\infty$, $\infty$, $\infty$.`], [1, t`(d)–(f): $-\infty$, $\infty$, and the limit does not exist.`], [1, t`(g) $x=-2$ and $x=2$.`]) },
  "F1-g3": { rubric: r([1, t`(a) About $0.25$, read from both sides of the table.`], [1, t`(b) Factors $x^2-4$ and uses $\dfrac{\sin(x-2)}{x-2}\to1$.`], [1, t`(b) The limit is $\frac14=0.25$, matching the table.`]) },
  "F1-g4": { rubric: r([1, t`(a)–(c): $3$, $3$, $3$.`], [1, t`(d) $f(1)=1$: the value, not the limit.`], [1, t`(e)–(g): $1$, $2$, and the limit does not exist.`]) },

  // ---------- S2: limits (4 points) ----------
  "F1-e1r11": { rubric: r([1, t`(a) The top goes to $7$ and the bottom to $0$.`], [1, t`(a) For $x<-2$ the bottom is negative, so the limit is $-\infty$.`], [1, t`(b) Rewrites as $\frac45\cdot\dfrac{\sin4x}{4x}$.`], [1, t`(b) $\frac45$.`]) },
  "F1-v5": { rubric: r([1, t`Combines the top: $\dfrac{2-x}{4(x+2)}$.`], [1, t`Factors $x^2-4=(x-2)(x+2)$.`], [1, t`Cancels $x-2$, using $2-x=-(x-2)$.`], [1, t`$-\frac1{64}$.`]) },
  "F1-v1": { rubric: r([1, t`Multiplies by the conjugate $\sqrt{x+6}+3$.`], [1, t`Simplifies the top to $x-3$.`], [1, t`Factors $x^2-9$ and cancels $x-3$.`], [1, t`$\frac1{36}$.`]) },
  "F1-v3": { rubric: r([1, t`Multiplies by $1+\cos\theta$.`], [1, t`Uses $1-\cos^2\theta=\sin^2\theta$ and cancels.`], [1, t`Uses $\dfrac{\sin\theta}\theta\to1$.`], [1, t`$\frac12$.`]) },

  // ---------- S3: the precise definition, continuity, the IVT (4 points) ----------
  "F2-e1r1": { rubric: r([1, t`$L=9$.`], [1, t`Scratch work: $|(4x+1)-9|=4|x-2|$, so $\delta=\frac\varepsilon4$.`], [1, t`The proof starts from $0<|x-2|<\delta$ and reaches $|(4x+1)-9|<\varepsilon$.`], [1, t`Concludes that every $\varepsilon>0$ has such a $\delta$.`]) },
  "F2-v3": { rubric: r([1, t`$\left|\sqrt x-2\right|<0.1$ means $1.9<\sqrt x<2.1$.`], [1, t`So $3.61<x<4.41$.`], [1, t`The distances from $4$: $0.39$ and $0.41$.`], [1, t`$\delta=0.39$, the smaller one.`]) },
  "F1-e1r9": { rubric: r([1, t`The left piece gives $5$ at $x=2$.`], [1, t`The right-hand limit is $2c+6$.`], [1, t`Sets them equal: $2c+6=5$.`], [1, t`$c=-\frac12$.`]) },
  "F1-e1r10": { rubric: r([1, t`$f$ is continuous on $[1,2]$ (a polynomial).`], [1, t`$f(1)=-1<0$.`], [1, t`$f(2)=13>0$.`], [1, t`By the Intermediate Value Theorem there is a $c$ in $(1,2)$ with $f(c)=0$.`]) },

  // ---------- S4: the derivative (4 points) ----------
  "F3-e1r12": { rubric: r([1, t`Sets up $\displaystyle\lim_{h\to0}\frac{\sqrt{x+h+2}-\sqrt{x+2}}h$.`], [1, t`Multiplies by the conjugate.`], [1, t`Cancels $h$.`], [1, t`$f'(x)=\dfrac1{2\sqrt{x+2}}$.`]) },
  "F4-v7": { rubric: r([1, t`Product rule for $y'$.`], [1, t`$y'=(1+2x)e^{2x}$.`], [1, t`Product rule again for $y''$.`], [1, t`$y''=4(x+1)e^{2x}$.`]) },
  "F3-g1": { rubric: r([1, t`$f'=0$ at $x=-1$ and $x=2$, where $f$ has horizontal tangents.`], [1, t`$f'>0$ for $x<-1$ and $x>2$; $f'<0$ on $(-1,2)$.`], [1, t`$f'$ is lowest near $x=0.5$, where $f$ falls most steeply.`], [1, t`A smooth U shape, large and positive at both ends.`]), modelGraph: F3_G1_MODEL },
  "F3-v3": { rubric: r([1, t`Continuity at $x=1$: $a+b=1$.`], [1, t`Equal slopes: the left slope is $2$ and the right slope is $a$.`], [1, t`$a=2$.`], [1, t`$b=-1$.`]) },

  // ---------- S5: differentiation rules (4 points) ----------
  "F4-v10": { rubric: r([1, t`Sets up the quotient rule correctly.`], [1, t`Uses the derivatives $\sec x\tan x$ and $\sec^2x$.`], [1, t`Uses $\tan^2x-\sec^2x=-1$.`], [1, t`$\dfrac{\sec x(\tan x-1)}{(1+\tan x)^2}$.`]) },
  "F4-v1": { rubric: r([1, t`Power rule on the outside: $3\sin^2(4x^2+1)$.`], [1, t`Derivative of sine: $\cos(4x^2+1)$.`], [1, t`Derivative of the inside: $8x$.`], [1, t`$24x\sin^2(4x^2+1)\cos(4x^2+1)$.`]) },
  "F4-v2": { rubric: r([1, t`Expands: $\ln(x^2+1)-\frac12\ln(2x-1)$.`], [1, t`$\dfrac{2x}{x^2+1}$.`], [1, t`$\frac12\cdot\dfrac2{2x-1}=\dfrac1{2x-1}$.`], [1, t`$\dfrac{2x}{x^2+1}-\dfrac1{2x-1}$.`]) },
  "F4-v5": { rubric: r([1, t`Takes logs: $\ln y=\sqrt x\ln x$.`], [1, t`Differentiates the left side: $\dfrac{y'}y$.`], [1, t`Product rule on the right: $\dfrac{\ln x}{2\sqrt x}+\dfrac1{\sqrt x}$.`], [1, t`Multiplies by $y=x^{\sqrt x}$.`]) },

  // ---------- S6: implicit, inverse and inverse trig derivatives (4 points) ----------
  "F4-v4": { rubric: r([1, t`Differentiates implicitly: $2x+y+xy'+2yy'=0$.`], [1, t`$y'=-\dfrac{2x+y}{x+2y}$.`], [1, t`The slope at $(1,2)$ is $-\frac45$.`], [1, t`$y-2=-\frac45(x-1)$.`]) },
  "F4-v6": { rubric: r([1, t`$f(1)=4$, so $f^{-1}(4)=1$.`], [1, t`$f'(x)=3x^2+2$.`], [1, t`Uses $\left(f^{-1}\right)'(4)=\dfrac1{f'\left(f^{-1}(4)\right)}$.`], [1, t`$\frac15$.`]) },
  "F4-v9": { rubric: r([1, t`$y'=-\dfrac xy$.`], [1, t`$y'=-\frac34$ at $(3,4)$.`], [1, t`Quotient rule for $y''$, with $y'$ as the derivative of $y$.`], [1, t`$y''=-\frac{25}{64}$.`]) },
  "F4-v3": { rubric: r([1, t`Product rule: $\sin^{-1}x+\dfrac x{\sqrt{1-x^2}}$.`], [1, t`Chain rule: $-\dfrac x{\sqrt{1-x^2}}$.`], [1, t`Adds the two parts.`], [1, t`$\sin^{-1}x$.`]) },

  // ---------- S7: the Mean Value Theorem and extrema (4 points) ----------
  "F6-v3": { rubric: r([1, t`States and checks the hypotheses: continuous on $[0,2]$, differentiable on $(0,2)$.`], [1, t`The average slope is $3$.`], [1, t`$3c^2-1=3$.`], [1, t`$c=\frac2{\sqrt3}$ only (the negative root is outside).`]) },
  "F6-v2": { rubric: r([1, t`$f'(x)=3(x-3)(x+1)$: critical numbers $-1$ and $3$.`], [1, t`Evaluates $f$ at the critical numbers and at the endpoints.`], [1, t`Absolute maximum $7$, at $x=-1$.`], [1, t`Absolute minimum $-25$, at $x=3$.`]) },
  "F6-v9": { rubric: r([1, t`Continuous on $[-3,0]$.`], [1, t`Differentiable on $(-3,0)$: $f'(x)=\dfrac{3x+6}{2\sqrt{x+3}}$.`], [1, t`$f(-3)=f(0)=0$.`], [1, t`$c=-2$.`]) },
  "F6-v8": { rubric: r([1, t`$f'(x)=2\cos x(1-2\sin x)$.`], [1, t`Critical numbers $\frac\pi6$, $\frac\pi2$ and $\frac{5\pi}6$.`], [1, t`Absolute maximum $\frac32$, at $\frac\pi6$ and $\frac{5\pi}6$.`], [1, t`Absolute minimum $1$, at $0$, $\frac\pi2$ and $\pi$.`]) },

  // ---------- S8: limits at infinity (4 points) ----------
  "F2-v4": { rubric: r([1, t`Rewrites $|f(x)+2|<0.1$ as $f(x)<-1.9$ (for $x>0$).`], [1, t`Squares and gets a quadratic inequality.`], [1, t`The boundary is $x=\frac{49}3\approx16.33$.`], [1, t`$N=17$.`]) },
  "F6-v4": { rubric: r([1, t`Vertical asymptote $x=3$.`], [1, t`Divides by $|x|=\sqrt{x^2}$ inside the root.`], [1, t`$y=2$ as $x\to\infty$.`], [1, t`$y=-2$ as $x\to-\infty$.`]) },
  "F6-v10": { rubric: r([1, t`(a) Divides by $-x=\sqrt{x^2}$, since $x<0$.`], [1, t`(a) $-\frac32$.`], [1, t`(b) Multiplies by the conjugate $\sqrt{x^2+6x}-x$.`], [1, t`(b) $-3$.`]) },
  "F6-v11": { rubric: r([1, t`(a) The inside goes to $-\infty$.`], [1, t`(a) $-\frac\pi2$.`], [1, t`(b) $-7$, since $e^x\to0$.`], [1, t`(c) $2$, dividing by $e^x$.`]) },

  // ---------- S9: graph shape, read or drawn (3 points) ----------
  "F6-g1": { rubric: r([1, t`(a)–(c): $P'(a)>0$, $P'(b)=0$, $P''(b)<0$.`], [1, t`(d)–(f): $P''(c)=0$, $P(d)>0$, $P''(e)>0$.`], [1, t`(g) $P'(f)$ does not exist: a corner.`]) },
  "F6-g2": { rubric: r([1, t`Decreasing to a local minimum at $(-3,-1)$, then increasing.`], [1, t`A horizontal tangent at $(0,2)$ that is not a maximum or minimum: the graph keeps rising.`], [1, t`Concave up, then down after $x=-2$, then up after $x=0$; one unbroken, labeled curve.`]), modelGraph: F6_G2_MODEL },
  "F6-g3": { rubric: r([1, t`(a) Increasing on $(0,2)$ and $(4,5)$; decreasing on $(-1,0)$ and $(2,4)$.`], [1, t`(b) A local maximum at $x=2$; local minima at $x=0$ and $x=4$.`], [1, t`(c) Concave up on $(-1,1)$ and $(3,5)$, down on $(1,3)$; inflection points at $x=1$ and $x=3$.`]) },
  "F6-g4": { rubric: r([1, t`$f$ is C, $f'$ is A, $f''$ is B.`], [1, t`A is zero exactly where C has horizontal tangents ($x=\pm1$).`], [1, t`B is zero where A has its lowest point ($x=0$).`]) },

  // ---------- S10: definite integrals and the FTC (4 points) ----------
  "F8-g1": { rubric: r([1, t`(a) $2$.`], [1, t`(b) $-2\pi$.`], [1, t`(c) $5-2\pi$.`], [1, t`(d) $5+2\pi$.`]) },
  "F8-e4r9": { rubric: r([1, t`Names the upper limit: $u=x^2$.`], [1, t`Fundamental Theorem, Part 1: $e^{\cos u}$.`], [1, t`Chain rule: times $2x$.`], [1, t`$2xe^{\cos(x^2)}$.`]) },
  "F8-e4r7": { rubric: r([1, t`The integrand is odd.`], [1, t`It is continuous on the interval ($1+\cos x>0$ there).`], [1, t`The interval is symmetric about $0$.`], [1, t`The integral is $0$.`]) },
  "F8-e4r11": { rubric: r([1, t`Roots $t=-1$ and $t=3$, and the sign of $t^2-2t-3$ on each piece.`], [1, t`Splits the integral at $-1$ and $3$, flipping the sign where it is negative.`], [1, t`The pieces are $\frac73$, $\frac{32}3$ and $\frac73$.`], [1, t`$\frac{46}3$.`]) },

  // ---------- S11: substitution (4 points) ----------
  "F9-v3": { rubric: r([1, t`$u=x^3+2x+1$, $du=(3x^2+2)\,dx$.`], [1, t`New limits $1$ and $4$.`], [1, t`$\int\dfrac{du}u=\ln|u|$.`], [1, t`$\ln4$.`]) },
  "F9-v1": { rubric: r([1, t`$u=x+1$, so $x=u-1$; limits $1$ and $4$.`], [1, t`$\int_1^4\left(u^{3/2}-u^{1/2}\right)du$.`], [1, t`Antiderivative $\frac25u^{5/2}-\frac23u^{3/2}$.`], [1, t`$\frac{116}{15}$.`]) },
  "F9-v2": { rubric: r([1, t`$u=\ln x$, $du=\dfrac{dx}x$.`], [1, t`New limits $0$ and $1$.`], [1, t`$\int\dfrac{du}{1+u^2}=\tan^{-1}u$.`], [1, t`$\frac\pi4$.`]) },
  "F9-e4r15": { rubric: r([1, t`$u=\sin(t^2)$.`], [1, t`$du=2t\cos(t^2)\,dt$.`], [1, t`$\frac12\int u\,du$.`], [1, t`$\dfrac{\sin^2(t^2)}4+C$.`]) },

  // ---------- Part III: T1, related rates (6 points) ----------
  "F5-v1": { rubric: r([1, t`Variables: $x$ along the ground, $y$ up the wall.`], [1, t`$x^2+y^2=169$.`], [1, t`Differentiates: $2x\frac{dx}{dt}+2y\frac{dy}{dt}=0$.`], [1, t`At that moment $x=5$ and $y=12$.`], [1, t`$\frac{dy}{dt}=-\frac56$.`], [1, t`Answers with units and direction: down at $\frac56$ ft/s.`]) },
  "F5-v2": { rubric: r([1, t`Similar triangles: $r=\frac h3$.`], [1, t`$V=\dfrac{\pi h^3}{27}$.`], [1, t`$\frac{dV}{dt}=\dfrac{\pi h^2}9\frac{dh}{dt}$.`], [1, t`Uses $\frac{dV}{dt}=-3$ and $h=6$.`], [1, t`$\frac{dh}{dt}=-\dfrac3{4\pi}$.`], [1, t`With units: falling at about $0.24$ ft/min.`]) },
  "F5-v7": { rubric: r([1, t`$z^2=x^2+y^2$.`], [1, t`Differentiates: $z\frac{dz}{dt}=x\frac{dx}{dt}+y\frac{dy}{dt}$.`], [1, t`After 2 hours: $x=50$ and $y=120$.`], [1, t`$z=130$.`], [1, t`$\frac{dz}{dt}=65$.`], [1, t`Units: mi/h.`]) },
  "F5-v3": { rubric: r([1, t`$\tan\theta=\frac6x$.`], [1, t`Differentiates: $\sec^2\theta\,\frac{d\theta}{dt}=-\frac6{x^2}\frac{dx}{dt}$.`], [1, t`$\frac{dx}{dt}=-600$ (the distance is shrinking).`], [1, t`At $x=8$: $\sec^2\theta=\frac{25}{16}$.`], [1, t`$\frac{d\theta}{dt}=36$.`], [1, t`Units: radians per hour.`]) },

  // ---------- T2: optimization (7 points) ----------
  "F7-v1": { rubric: r([1, t`Primary: $S=\pi r^2+2\pi rh$ (one base).`], [1, t`Secondary: $\pi r^2h=216\pi$.`], [1, t`$S(r)=\pi r^2+\dfrac{432\pi}r$.`], [1, t`$S'(r)=2\pi r-\dfrac{432\pi}{r^2}$.`], [1, t`$r=6$.`], [1, t`Justifies the minimum ($S''>0$, or a sign chart).`], [1, t`$h=6$ cm.`]) },
  "F7-v2": { rubric: r([1, t`Fence: $2x+y=600$.`], [1, t`Area: $A=xy$.`], [1, t`$A(x)=600x-2x^2$ on $0<x<300$.`], [1, t`$A'(x)=600-4x$.`], [1, t`$x=150$.`], [1, t`Justifies the maximum.`], [1, t`$45{,}000$ m² (150 m by 300 m).`]) },
  "F7-v4": { rubric: r([1, t`The distance from $(x,\sqrt x)$ to $(3,0)$.`], [1, t`Minimizes the square: $D=(x-3)^2+x$.`], [1, t`$D'(x)=2x-5$.`], [1, t`$x=\frac52$.`], [1, t`Justifies the minimum.`], [1, t`The point $\left(\frac52,\sqrt{\frac52}\right)$.`], [1, t`The distance $\dfrac{\sqrt{11}}2$.`]) },
  "F7-v5": { rubric: r([1, t`The price after $x$ one-dollar cuts: $20-x$.`], [1, t`Tickets sold: $400+25x$.`], [1, t`$R(x)=(20-x)(400+25x)$.`], [1, t`$R'(x)=100-50x$.`], [1, t`$x=2$.`], [1, t`Justifies the maximum.`], [1, t`\$18 per ticket.`]) },

  // ---------- T3: extrema and graph shape (7 points) ----------
  "F6-v1": { rubric: r([1, t`$f'(x)=\dfrac{4(1-2\ln x)}{x^3}$.`], [1, t`Critical number $x=\sqrt e$.`], [1, t`$f'$ changes from $+$ to $-$ there.`], [1, t`Local maximum $\left(\sqrt e,\frac2e\right)$.`], [1, t`$f''(x)=\dfrac{4(6\ln x-5)}{x^4}$.`], [1, t`$x=e^{5/6}$, where $f''$ changes sign.`], [1, t`Inflection point $\left(e^{5/6},\dfrac{10}{3e^{5/3}}\right)$.`]) },
  "F6-v5": { rubric: r([1, t`$f'(x)=4x^2(x-3)$.`], [1, t`Decreasing on $(-\infty,3)$, increasing on $(3,\infty)$.`], [1, t`Local minimum $f(3)=-27$.`], [1, t`No extremum at $x=0$: $f'$ keeps its sign.`], [1, t`$f''(x)=12x(x-2)$.`], [1, t`Concave up on $(-\infty,0)$ and $(2,\infty)$, down on $(0,2)$.`], [1, t`Inflection points $(0,0)$ and $(2,-16)$.`]) },
  "F6-v7": { rubric: r([1, t`The intercept $(0,0)$ and the symmetry about the $y$-axis.`], [1, t`Vertical asymptotes $x=\pm2$.`], [1, t`Horizontal asymptote $y=2$.`], [1, t`$y'=\dfrac{-16x}{(x^2-4)^2}$: increasing for $x<0$, decreasing for $x>0$.`], [1, t`Local maximum $(0,0)$.`], [1, t`Concave up for $|x|>2$, down for $|x|<2$; no inflection points.`], [1, t`A sketch that shows all of this.`]), modelGraph: F6_V7_MODEL },
  "F6-v12": { rubric: r([1, t`$f'(x)=(2x-x^2)e^{-x}$.`], [1, t`Critical numbers $0$ and $2$.`], [1, t`Decreasing on $(-\infty,0)$ and $(2,\infty)$, increasing on $(0,2)$.`], [1, t`Local minimum $f(0)=0$ and local maximum $f(2)=\frac4{e^2}$.`], [1, t`$f''(x)=(x^2-4x+2)e^{-x}$.`], [1, t`$x=2\pm\sqrt2$.`], [1, t`The concavity intervals, with both points inflection points because $f''$ changes sign.`]) },

  // ---------- T4: Newton's method and linear approximation (5 points) ----------
  "F5-v8": { rubric: r([1, t`$f(x)=e^{-x}-x$.`], [1, t`$f'(x)=-e^{-x}-1$.`], [1, t`Newton's formula $x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}$.`], [1, t`$x_2\approx0.537883$.`], [1, t`$x_3\approx0.566987$.`]) },
  "F5-v4": { rubric: r([1, t`Chooses $f(x)=x^5$ and $a=2$.`], [1, t`$f(2)=32$.`], [1, t`$f'(x)=5x^4$, so $f'(2)=80$.`], [1, t`$L(x)=32+80(x-2)$.`], [1, t`$L(1.97)=29.6$.`]) },
  "F5-v5": { rubric: r([1, t`$V=\frac43\pi r^3$.`], [1, t`$dV=4\pi r^2\,dr$.`], [1, t`(a) $dV=20\pi\approx62.8$ cm³.`], [1, t`$V=\dfrac{4000\pi}3$.`], [1, t`(b) The relative error is $0.015$, about $1.5\%$.`]) },
  "F5-v6": { rubric: r([1, t`Newton's formula for $x^2-5$: $x_{n+1}=x_n-\dfrac{x_n^2-5}{2x_n}$.`], [1, t`$x_1=\frac94$.`], [1, t`Works out $x_2$ with fractions.`], [1, t`$x_2=\frac{161}{72}$.`], [1, t`Compares with $\sqrt5\approx2.23607$.`]) },

  // ---------- T5: rates of change in context (6 points) ----------
  "F3-v4": { rubric: r([1, t`$v(t)=3t^2-12t+9$.`], [1, t`$a(t)=6t-12$.`], [1, t`At rest at $t=1$ and $t=3$.`], [1, t`Speeding up on $(1,2)$ and $(3,\infty)$, where $v$ and $a$ have the same sign.`], [1, t`Splits the distance at the turning points.`], [1, t`Total distance $12$ m.`]) },
  "F3-v6": { rubric: r([1, t`$C'(x)=0.04x+12$.`], [1, t`$P(x)=28x-0.05x^2-500$ and $P'(x)=28-0.1x$.`], [1, t`$C'(200)=20$.`], [1, t`The meaning: at 200 units each extra unit costs about \$20.`], [1, t`$C(201)-C(200)=\$20.02$, close to $C'(200)$.`], [1, t`$x=280$ units.`]) },
  "F3-v7": { rubric: r([1, t`$P(0)=200$ fish.`], [1, t`Writes $P=2000\left(1+9e^{-t/2}\right)^{-1}$ and uses the chain rule.`], [1, t`$P'(t)=\dfrac{9000e^{-t/2}}{\left(1+9e^{-t/2}\right)^2}$.`], [1, t`$P'(2)\approx178.16$ fish per month.`], [1, t`$P'(8)\approx121.49$ fish per month: still growing, but more slowly.`], [1, t`$P\to2000$ as $t\to\infty$, so $P'\to0$.`]) },
  "F3-v8": { rubric: r([1, t`$v(t)=-32t+48$.`], [1, t`$v(1)=16$ ft/s (rising) and $v(4)=-80$ ft/s (falling).`], [1, t`The top is when $v=0$: $t=1.5$ s.`], [1, t`The maximum height is $196$ ft.`], [1, t`It hits the ground at $t=5$ s (rejecting $t=-2$).`], [1, t`$v(5)=-112$ ft/s: $112$ ft/s downward.`]) },

  // ---------- T6: Riemann sums, net change, average value (6 points) ----------
  "F8-e4r2": { rubric: r([1, t`$\Delta x=\frac14$.`], [1, t`Right endpoints $\frac14,\frac12,\frac34,1$.`], [1, t`Heights $\frac{\sqrt2}2,0,-\frac{\sqrt2}2,-1$.`], [1, t`Adds them: the $\pm\frac{\sqrt2}2$ cancel, leaving $-1$.`], [1, t`Multiplies by the width.`], [1, t`$R_4=-\frac14$.`]) },
  "F8-v4": { rubric: r([1, t`Antiderivative $\frac{t^3}3-t^2-3t$.`], [1, t`(a) Displacement $\frac53$ m.`], [1, t`(b) $v=(t-3)(t+1)$ changes sign at $t=3$.`], [1, t`$\int_0^3v\,dt=-9$.`], [1, t`$\int_3^5v\,dt=\frac{32}3$.`], [1, t`Total distance $\frac{59}3$ m.`]) },
  "F8-v5": { rubric: r([1, t`$\Delta t=2$.`], [1, t`$L_5$ uses the velocities at $t=0,2,4,6,8$.`], [1, t`$L_5=228$ ft.`], [1, t`$R_5=316$ ft.`], [1, t`$L_5$ is too low and $R_5$ too high, because $v$ increases.`], [1, t`The average is $272$ ft.`]) },
  "F8-v6": { rubric: r([1, t`Average value $\dfrac1{12}\displaystyle\int_0^{12}T(t)\,dt$.`], [1, t`Antiderivative $60t-\dfrac{144}\pi\cos\dfrac{\pi t}{12}$.`], [1, t`The average is $60+\dfrac{24}\pi$.`], [1, t`About $67.64$ °F.`], [1, t`Sets $T(t)$ equal to the average: $\sin\dfrac{\pi t}{12}=\dfrac2\pi$.`], [1, t`$t\approx2.64$ and $t\approx9.36$ hours (about 8:38 AM and 3:22 PM).`]) },

  // ---------- T7: area between curves (7 points) ----------
  "F9-v4": { rubric: r([1, t`Intersections $x=0$ and $x=3$.`], [1, t`The top curve on $(0,3)$ is $y=-x^2+2x$.`], [1, t`$A=\int_0^3\left[\left(-x^2+2x\right)-\left(x^2-4x\right)\right]dx$.`], [1, t`Simplifies to $\int_0^3\left(6x-2x^2\right)dx$.`], [1, t`Antiderivative $3x^2-\frac23x^3$.`], [1, t`Evaluates at the limits.`], [1, t`$A=9$.`]) },
  "F9-e4r23": { rubric: r([1, t`$\cos x-\cos^2x=\cos x(1-\cos x)$.`], [1, t`$\cos x$ is on top on $\left[0,\frac\pi2\right]$, $\cos^2x$ on $\left[\frac\pi2,\pi\right]$.`], [1, t`Splits the integral at $\frac\pi2$.`], [1, t`Integrates $\cos^2x$ with the half-angle identity.`], [1, t`The first piece is $1-\frac\pi4$.`], [1, t`The second piece is $\frac\pi4+1$.`], [1, t`$A=2$.`]) },
  "F9-e4r22": { rubric: r([1, t`Intersections: $y^2(y+3)=0$, so $y=-3$ and $y=0$.`], [1, t`Integrates in $y$: right curve minus left curve.`], [1, t`The cubic is on the right.`], [1, t`$A=\int_{-3}^0\left(y^3+3y^2\right)dy$.`], [1, t`Antiderivative $\frac{y^4}4+y^3$.`], [1, t`Evaluates at the limits.`], [1, t`$A=\frac{27}4$.`]) },
  "F9-v6": { rubric: r([1, t`The intersections solve $\cos x=x^2$.`], [1, t`$x\approx\pm0.824132$.`], [1, t`$\cos x$ is the top curve between them.`], [1, t`$A=\int_{-0.824132}^{0.824132}\left(\cos x-x^2\right)dx$.`], [1, t`Antiderivative $\sin x-\frac{x^3}3$.`], [1, t`$A=2\sin r-\frac{2r^3}3$ with $r\approx0.824132$ (or the calculator's integral).`], [1, t`$A\approx1.0948$.`]) },

  // ---------- T8: antiderivatives and initial-value problems (6 points) ----------
  "F8-e4r1": { rubric: r([1, t`The antiderivative of $\cos x$ is $\sin x$.`], [1, t`The antiderivative of $\sec^2x$ is $\tan x$.`], [1, t`Adds $+C$.`], [1, t`Substitutes $x=\frac\pi4$.`], [1, t`$C=1$.`], [1, t`$f(x)=\sin x+\tan x+1$.`]) },
  "F8-v1": { rubric: r([1, t`$f'(x)=4x^3+2\sin(2x)+C$.`], [1, t`$C=3$, from $f'(0)=3$.`], [1, t`$f(x)=x^4-\cos(2x)+3x+D$.`], [1, t`The chain-rule factors are right: $2\sin2x$ and $-\cos2x$.`], [1, t`$D=1$, from $f(0)=0$.`], [1, t`$f(x)=x^4-\cos(2x)+3x+1$.`]) },
  "F8-v7": { rubric: r([1, t`$v(t)=3t^2-8t+C$.`], [1, t`$C=5$, from $v(0)=5$.`], [1, t`$s(t)=t^3-4t^2+5t+D$.`], [1, t`$D=2$, from $s(0)=2$.`], [1, t`At rest at $t=1$ s and $t=\frac53$ s.`], [1, t`$s(3)=8$ m.`]) },
  "F8-v8": { rubric: r([1, t`(a) $\int3\sqrt x\,dx=2x^{3/2}$.`], [1, t`(a) $\int4x^{-3}\,dx=-\dfrac2{x^2}$.`], [1, t`(a) $-2e^x$, and $+C$.`], [1, t`(b) $f(x)=2x^4+\dfrac1x+C$.`], [1, t`(b) $C=1$, from $f(1)=4$.`], [1, t`(b) $f(x)=2x^4+\dfrac1x+1$.`]) },
};
