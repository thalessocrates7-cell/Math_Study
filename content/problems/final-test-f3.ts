import { sample, sectionProblems, t } from "../helpers";
import type { PlotSpec } from "../types";

// Final Exam Test, F3: the derivative (the limit definition, differentiability, tangent lines, rates).
// e1r12 and e1r13 are Problems 12 and 13 of the instructor's "Review Problems for Exam #1", word for
// word ([[x - 4]] is the greatest integer function). The v-problems are original; g1 reads a graph and
// the c-problems are short "explain" questions (both for the practice finals).

/** g1: f(x) = x³/3 − x²/2 − 2x + 1, with horizontal tangents at x = −1 and x = 2. */
export const F3_G1_F = (x: number) => x ** 3 / 3 - x ** 2 / 2 - 2 * x + 1;
const G1: PlotSpec = {
  xMin: -2.5,
  xMax: 3.5,
  yMin: -3,
  yMax: 3,
  curves: [{ points: sample(F3_G1_F, -2.5, 3.5, 120) }],
  closedDots: [
    [-1, 13 / 6],
    [2, -7 / 3],
  ],
  xTicks: [-2, -1, 0, 1, 2, 3],
  yTicks: [-3, -2, -1, 0, 1, 2, 3],
  alt: "The smooth graph of f from x = −2.5 to x = 3.5. It rises from about (−2.5, −2.3) to a peak at the marked point (−1, 2.17), where the tangent is horizontal, falls through (0, 1) most steeply near x = 0.5, reaches a low point at the marked point (2, −2.33), where the tangent is horizontal, and rises again to about (3.5, 2.17).",
};

export default sectionProblems("F3", [
  {
    n: "e1r12", d: "C", c: ["limit-definition"], source: "professor",
    q: t`Use the limit definition of the derivative to find the derivative of $f(x)=\sqrt{x+2}$.`,
    hints: [
      t`$f'(x)=\displaystyle\lim_{h\to0}\frac{\sqrt{x+h+2}-\sqrt{x+2}}{h}$. Plugging in $h=0$ gives $\frac00$.`,
      t`Multiply the top and the bottom by $\sqrt{x+h+2}+\sqrt{x+2}$.`,
    ],
    a: t`$f'(x)=\dfrac{1}{2\sqrt{x+2}}$`,
    steps: [
      ["Set up", t`$f'(x)=\displaystyle\lim_{h\to0}\frac{\sqrt{x+h+2}-\sqrt{x+2}}{h}$`],
      ["Conjugate", t`Multiply by $\dfrac{\sqrt{x+h+2}+\sqrt{x+2}}{\sqrt{x+h+2}+\sqrt{x+2}}$: the top becomes $(x+h+2)-(x+2)=h$.`],
      ["Cancel h", t`$f'(x)=\displaystyle\lim_{h\to0}\frac{h}{h\left(\sqrt{x+h+2}+\sqrt{x+2}\right)}=\lim_{h\to0}\frac{1}{\sqrt{x+h+2}+\sqrt{x+2}}$`],
      ["The limit", t`$f'(x)=\dfrac{1}{2\sqrt{x+2}}$`],
    ],
    check: { kind: "derivative", expr: "sqrt(x + 2)", value: "1/(2*sqrt(x + 2))" },
  },
  {
    n: "e1r13", d: "C", c: ["differentiability"], source: "professor",
    q: t`Use the alternative form of the definition of the derivative: $\displaystyle\lim_{x\to c}\frac{f(x)-f(c)}{x-c}$ to show that $f(x)=[\![x-4]\!]$ is not differentiable at $x=6$`,
    hints: [
      t`$[\![x-4]\!]$ is the greatest integer less than or equal to $x-4$, so $f(6)=[\![2]\!]=2$. Look at $x$ a little less than $6$ and a little more than $6$ separately.`,
      t`For $5<x<6$, $f(x)=1$. For $6<x<7$, $f(x)=2$.`,
    ],
    a: t`$f(6)=[\![2]\!]=2$. From the right ($6<x<7$): $\dfrac{f(x)-f(6)}{x-6}=\dfrac{2-2}{x-6}=0\to0$. From the left ($5<x<6$): $\dfrac{f(x)-f(6)}{x-6}=\dfrac{1-2}{x-6}=\dfrac{-1}{x-6}\to+\infty$. The one-sided limits differ (one is infinite), so $\displaystyle\lim_{x\to6}\frac{f(x)-f(6)}{x-6}$ does not exist, and $f$ is not differentiable at $x=6$.`,
    steps: [
      ["The value at 6", t`$[\![x-4]\!]$ is the greatest integer less than or equal to $x-4$, so $f(6)=[\![2]\!]=2$.`],
      ["From the right", t`For $6<x<7$, $2<x-4<3$, so $f(x)=2$ and $\dfrac{f(x)-f(6)}{x-6}=\dfrac{0}{x-6}=0$. The right-hand limit is $0$.`],
      ["From the left", t`For $5<x<6$, $1<x-4<2$, so $f(x)=1$ and $\dfrac{f(x)-f(6)}{x-6}=\dfrac{-1}{x-6}$. As $x\to6^-$, $x-6\to0^-$, so $\dfrac{-1}{x-6}\to+\infty$.`],
      ["Conclusion", t`The two one-sided limits don't agree (one is infinite), so the limit does not exist: $f$ is not differentiable at $6$. ($f$ also jumps at $6$, so it isn't even continuous there.)`],
    ],
    check: { kind: "manual", note: "Greatest integer function at x = 6: the right quotient is 0, the left quotient is -1/(x - 6), which goes to +infinity." },
  },

  // ---------- exam-style ----------
  {
    n: "v1", d: "C", c: ["limit-definition"],
    q: t`Use the limit definition of the derivative to find $f'(x)$ for $f(x)=\dfrac{x}{x+1}$.`,
    hints: [
      t`$f'(x)=\displaystyle\lim_{h\to0}\frac1h\left[\frac{x+h}{x+h+1}-\frac{x}{x+1}\right]$. Combine the two fractions over a common denominator.`,
      t`The new numerator is $(x+h)(x+1)-x(x+h+1)$, which simplifies to $h$.`,
    ],
    a: t`$f'(x)=\dfrac{1}{(x+1)^2}$`,
    steps: [
      ["Set up", t`$f'(x)=\displaystyle\lim_{h\to0}\frac1h\left[\frac{x+h}{x+h+1}-\frac{x}{x+1}\right]$`],
      ["Common denominator", t`$\dfrac{x+h}{x+h+1}-\dfrac{x}{x+1}=\dfrac{(x+h)(x+1)-x(x+h+1)}{(x+h+1)(x+1)}$`],
      ["Simplify the top", t`$\left(x^2+x+hx+h\right)-\left(x^2+hx+x\right)=h$`],
      ["Cancel and finish", t`$f'(x)=\displaystyle\lim_{h\to0}\frac{h}{h(x+h+1)(x+1)}=\lim_{h\to0}\frac{1}{(x+h+1)(x+1)}=\frac{1}{(x+1)^2}$`],
    ],
    check: { kind: "derivative", expr: "x/(x + 1)", value: "1/(x + 1)**2" },
  },
  {
    n: "v2", d: "C", c: ["limit-definition", "tangent-lines"],
    q: t`Let $f(x)=x^3-2x$. Use the alternative form $\displaystyle f'(c)=\lim_{x\to c}\frac{f(x)-f(c)}{x-c}$ to find $f'(3)$. Then write the equation of the tangent line to the graph of $f$ at $x=3$.`,
    hints: [
      t`$f(3)=27-6=21$, so you need $\displaystyle\lim_{x\to3}\frac{x^3-2x-21}{x-3}$. Since $x=3$ makes the top $0$, $x-3$ is a factor.`,
      t`$x^3-2x-21=(x-3)\left(x^2+3x+7\right)$.`,
    ],
    a: t`$f'(3)=25$, and the tangent line is $y=25x-54$ (that is, $y-21=25(x-3)$).`,
    steps: [
      ["The point", t`$f(3)=27-6=21$.`],
      ["Factor", t`$f(x)-f(3)=x^3-2x-21=(x-3)\left(x^2+3x+7\right)$ (by long division, or check by expanding).`],
      ["The limit", t`$f'(3)=\displaystyle\lim_{x\to3}\left(x^2+3x+7\right)=9+9+7=25$`],
      ["Tangent line", t`$y-21=25(x-3)$, so $y=25x-54$.`],
    ],
    check: [
      { kind: "value", expr: "limit((x**3 - 2*x - 21)/(x - 3), x, 3)", value: "25" },
      { kind: "ivp", df: "25", F: "25*x - 54", x0: "3", y0: "21" },
    ],
  },
  {
    n: "v3", d: "Ch", c: ["differentiability"],
    q: t`Find the values of $a$ and $b$ that make $f$ differentiable at $x=1$.
$$f(x)=\begin{cases}x^2, & x\le1\\ ax+b, & x>1\end{cases}$$`,
    hints: [
      t`Differentiable at $1$ needs two things: $f$ is continuous at $1$ (the pieces meet), and the slopes from the two sides agree.`,
      t`Slopes: $2x\to2$ from the left and $a$ from the right. Meeting: $1=a+b$.`,
    ],
    a: t`$a=2$ and $b=-1$`,
    steps: [
      ["Continuity", t`The pieces must meet at $x=1$: $1^2=a(1)+b$, so $a+b=1$.`],
      ["Equal slopes", t`From the left the derivative is $2x\to2$. From the right it is $a$. So $a=2$.`],
      ["Solve", t`$b=1-a=-1$. Then $f(x)=2x-1$ for $x>1$, the tangent line to $y=x^2$ at $(1,1)$, so the graph has no corner.`],
    ],
    check: [
      { kind: "value", expr: "limit(x**2, x, 1)", value: "2*1 - 1" },
      { kind: "value", expr: "diff(x**2, x).subs(x, 1)", value: "2" },
    ],
  },
  {
    n: "v4", d: "Ch", c: ["rates"],
    q: t`A particle moves along a line with position $s(t)=t^3-6t^2+9t$ meters at time $t$ seconds, $t\ge0$.

(a) Find the velocity and the acceleration.

(b) When is the particle at rest?

(c) When is it speeding up?

(d) Find the total distance it travels during the first 4 seconds.`,
    hints: [
      t`$v=s'$ and $a=v'$. "At rest" means $v=0$.`,
      t`Speeding up means $v$ and $a$ have the same sign. For the total distance, add the length of each leg between the times the particle stops.`,
    ],
    a: t`(a) $v(t)=3t^2-12t+9=3(t-1)(t-3)$ m/s and $a(t)=6t-12$ m/s². (b) At $t=1$ and $t=3$ seconds. (c) On $(1,2)$ and $(3,\infty)$. (d) $12$ meters.`,
    steps: [
      ["(a)", t`$v(t)=s'(t)=3t^2-12t+9=3(t-1)(t-3)$ and $a(t)=v'(t)=6t-12$.`],
      ["(b)", t`$v=0$ at $t=1$ and $t=3$.`],
      ["(c) Signs", t`$v>0$ on $[0,1)$ and $(3,\infty)$, $v<0$ on $(1,3)$. $a<0$ for $t<2$ and $a>0$ for $t>2$.`],
      ["(c) Same sign", t`Both are negative on $(1,2)$ and both are positive on $(3,\infty)$: the particle speeds up there.`],
      ["(d) Distance", t`$s(0)=0$, $s(1)=4$, $s(3)=0$, $s(4)=4$. Distance $=|4-0|+|0-4|+|4-0|=12$ m.`],
    ],
    check: [
      { kind: "derivative", expr: "t**3 - 6*t**2 + 9*t", value: "3*t**2 - 12*t + 9", var: "t" },
      { kind: "derivative", expr: "3*t**2 - 12*t + 9", value: "6*t - 12", var: "t" },
      { kind: "definite", f: "Abs(3*t**2 - 12*t + 9)", a: "0", b: "4", value: "12", var: "t" },
    ],
  },
  {
    n: "v5", d: "Ch", c: ["tangent-lines"],
    q: t`Find the equations of both lines that pass through the point $(1,-3)$ and are tangent to the parabola $y=x^2$.`,
    hints: [
      t`$(1,-3)$ is not on the parabola. Call the point of tangency $\left(a,a^2\right)$; the tangent there has slope $2a$.`,
      t`The tangent line $y=a^2+2a(x-a)$ must pass through $(1,-3)$. That gives an equation for $a$.`,
    ],
    a: t`$y=6x-9$ (tangent at $(3,9)$) and $y=-2x-1$ (tangent at $(-1,1)$).`,
    steps: [
      ["A general tangent", t`At $\left(a,a^2\right)$ the slope is $2a$, so the tangent line is $y=a^2+2a(x-a)=2ax-a^2$.`],
      ["Through (1, −3)", t`$-3=2a(1)-a^2$, so $a^2-2a-3=0$, that is $(a-3)(a+1)=0$.`],
      ["a = 3", t`Slope $6$: $y=6x-9$. Check: $6(1)-9=-3$.`],
      ["a = −1", t`Slope $-2$: $y=-2x-1$. Check: $-2(1)-1=-3$.`],
    ],
    check: [
      { kind: "ivp", df: "6", F: "6*x - 9", x0: "3", y0: "9" },
      { kind: "ivp", df: "-2", F: "-2*x - 1", x0: "-1", y0: "1" },
      { kind: "value", expr: "6*1 - 9", value: "-2*1 - 1" },
    ],
  },
  {
    n: "v6", d: "C", c: ["rates"],
    q: t`A company's cost of producing $x$ units is $C(x)=0.02x^2+12x+500$ dollars, and its revenue from selling them is $R(x)=40x-0.03x^2$ dollars.

(a) Find the marginal cost $C'(x)$ and the marginal profit $P'(x)$, where $P=R-C$.

(b) Find $C'(200)$ and explain what it means, with units.

(c) Find the actual cost of producing the 201st unit, $C(201)-C(200)$, and compare it with $C'(200)$.

(d) At what production level is the marginal profit zero?`,
    hints: [
      t`Marginal cost is the derivative of the cost: $C'(x)$ is the approximate cost of one more unit when $x$ units are being made.`,
      t`Profit is revenue minus cost: $P(x)=R(x)-C(x)$. Simplify before differentiating.`,
    ],
    a: t`(a) $C'(x)=0.04x+12$; $P(x)=28x-0.05x^2-500$, so $P'(x)=28-0.1x$. (b) $C'(200)=20$: when 200 units are being made, the cost is rising at about \$20 per additional unit, so the 201st unit costs about \$20. (c) $C(201)-C(200)=\$20.02$, very close to $C'(200)=\$20$. (d) $P'(x)=0$ at $x=280$ units.`,
    steps: [
      ["Marginal cost", t`$C'(x)=0.04x+12$`],
      ["Marginal profit", t`$P(x)=\left(40x-0.03x^2\right)-\left(0.02x^2+12x+500\right)=28x-0.05x^2-500$, so $P'(x)=28-0.1x$.`],
      ["C′(200)", t`$C'(200)=0.04(200)+12=20$ dollars per unit. At a production level of 200 units, each extra unit adds about \$20 to the cost.`],
      ["The 201st unit", t`$C(201)-C(200)=0.02\left(201^2-200^2\right)+12=0.02(401)+12=20.02$ dollars. The derivative is a very good estimate.`],
      ["Zero marginal profit", t`$28-0.1x=0$ gives $x=280$ units. (Below 280 an extra unit adds profit; above 280 it lowers profit.)`],
    ],
    check: [
      { kind: "derivative", expr: "x**2/50 + 12*x + 500", value: "x/25 + 12" },
      { kind: "derivative", expr: "(40*x - 3*x**2/100) - (x**2/50 + 12*x + 500)", value: "28 - x/10" },
      { kind: "value", expr: "(201**2/50 + 12*201 + 500) - (200**2/50 + 12*200 + 500)", value: "2002/100" },
      { kind: "value", expr: "28 - 280/10", value: "0" },
    ],
  },
  {
    n: "v7", d: "C", c: ["rates"],
    q: t`A pond is stocked with fish. After $t$ months the number of fish is
$$P(t)=\frac{2000}{1+9e^{-t/2}}.$$
(a) How many fish were put in the pond?

(b) Find $P'(t)$.

(c) Find $P'(2)$ and $P'(8)$, rounded to two decimal places, and say what each means, with units.

(d) What happens to $P(t)$ as $t\to\infty$? What does that say about $P'(t)$ in the long run?`,
    hints: [
      t`Write $P(t)=2000\left(1+9e^{-t/2}\right)^{-1}$ and use the chain rule. The derivative of $e^{-t/2}$ is $-\frac12e^{-t/2}$.`,
      t`As $t\to\infty$, $e^{-t/2}\to0$.`,
    ],
    a: t`(a) $P(0)=\dfrac{2000}{10}=200$ fish. (b) $P'(t)=\dfrac{9000e^{-t/2}}{\left(1+9e^{-t/2}\right)^2}$. (c) $P'(2)\approx178.16$ fish per month: after 2 months the population is growing by about 178 fish a month. $P'(8)\approx121.49$ fish per month: after 8 months it is still growing, but more slowly. (d) $P(t)\to2000$: the pond levels off at 2000 fish, so $P'(t)\to0$.`,
    steps: [
      ["Start", t`$P(0)=\dfrac{2000}{1+9}=200$ fish.`],
      ["Chain rule", t`$P'(t)=-2000\left(1+9e^{-t/2}\right)^{-2}\cdot9e^{-t/2}\cdot\left(-\tfrac12\right)=\dfrac{9000e^{-t/2}}{\left(1+9e^{-t/2}\right)^2}$`],
      ["Rates", t`$P'(2)=\dfrac{9000e^{-1}}{\left(1+9e^{-1}\right)^2}\approx178.16$ and $P'(8)=\dfrac{9000e^{-4}}{\left(1+9e^{-4}\right)^2}\approx121.49$, both in fish per month.`],
      ["Long run", t`$e^{-t/2}\to0$, so $P(t)\to\dfrac{2000}{1}=2000$ fish. The population levels off, and its growth rate $P'(t)\to0$.`],
    ],
    check: [
      { kind: "value", expr: "2000/(1 + 9*exp(0))", value: "200" },
      { kind: "derivative", expr: "2000/(1 + 9*exp(-t/2))", value: "9000*exp(-t/2)/(1 + 9*exp(-t/2))**2", var: "t" },
      { kind: "value", expr: "9000*exp(-1)/(1 + 9*exp(-1))**2", value: "178.159552801198" },
      { kind: "value", expr: "9000*exp(-4)/(1 + 9*exp(-4))**2", value: "121.487465339751" },
      { kind: "value", expr: "limit(2000/(1 + 9*exp(-t/2)), t, oo)", value: "2000" },
    ],
  },
  {
    n: "v8", d: "C", c: ["rates"],
    q: t`A ball is thrown straight up from the top of a building 160 feet tall. Its height after $t$ seconds is $s(t)=-16t^2+48t+160$ feet.

(a) Find the velocity at $t=1$ and at $t=4$. Is the ball rising or falling at each time?

(b) When does the ball reach its maximum height, and what is that height?

(c) When does the ball hit the ground?

(d) With what velocity does it hit the ground?`,
    hints: [
      t`The velocity is $v(t)=s'(t)$. Positive velocity means rising.`,
      t`At the top, $v(t)=0$. The ball hits the ground when $s(t)=0$; divide by $-16$ and factor.`,
    ],
    a: t`(a) $v(t)=-32t+48$: $v(1)=16$ ft/s (rising) and $v(4)=-80$ ft/s (falling). (b) At $t=1.5$ s, at a height of $196$ ft. (c) At $t=5$ s. (d) $v(5)=-112$ ft/s: $112$ ft/s downward.`,
    steps: [
      ["Velocity", t`$v(t)=s'(t)=-32t+48$. $v(1)=16>0$: rising. $v(4)=-80<0$: falling.`],
      ["Top", t`$v(t)=0$ when $t=\dfrac{48}{32}=1.5$ s. $s(1.5)=-16(2.25)+48(1.5)+160=-36+72+160=196$ ft.`],
      ["Ground", t`$-16t^2+48t+160=0$ gives $t^2-3t-10=0$, so $(t-5)(t+2)=0$. Time is positive: $t=5$ s.`],
      ["Impact", t`$v(5)=-32(5)+48=-112$ ft/s. The minus sign means downward; the speed is $112$ ft/s.`],
    ],
    check: [
      { kind: "derivative", expr: "-16*t**2 + 48*t + 160", value: "-32*t + 48", var: "t" },
      { kind: "value", expr: "-16*(3/2)**2 + 48*(3/2) + 160", value: "196" },
      { kind: "value", expr: "-16*5**2 + 48*5 + 160", value: "0" },
      { kind: "value", expr: "-32*5 + 48", value: "-112" },
    ],
  },

  // ---------- Graph and conceptual questions (practice finals) ----------
  {
    n: "g1", d: "C", c: ["derivative-graphs"],
    q: t`The graph of $f$ is shown. Sketch the graph of $f'$. Show where $f'(x)=0$, where $f'$ is positive and negative, and where $f'$ is smallest.`,
    figure: G1,
    hints: [
      t`$f'(x)$ is the slope of $f$ at $x$. Where is the tangent horizontal? There $f'=0$.`,
      t`Where $f$ rises, $f'>0$; where it falls, $f'<0$. $f'$ is most negative where $f$ falls most steeply.`,
    ],
    a: t`$f'(x)=0$ at $x=-1$ and $x=2$ (the peak and the low point). $f'>0$ for $x<-1$ and $x>2$, where $f$ rises, and $f'<0$ on $(-1,2)$, where $f$ falls. $f'$ is smallest at $x\approx0.5$, where $f$ falls most steeply (its inflection point). So $f'$ is a U-shaped curve: large and positive at both ends, crossing the $x$-axis at $-1$ and $2$, lowest at $x\approx0.5$. (This $f$ is $\frac{x^3}3-\frac{x^2}2-2x+1$, so $f'(x)=x^2-x-2$.)`,
    steps: [
      ["Zeros of f′", t`The tangent is horizontal at the peak $(-1,2.17)$ and the low point $(2,-2.33)$, so $f'(-1)=0$ and $f'(2)=0$: $f'$ crosses the $x$-axis there.`],
      ["Signs", t`$f$ rises on $(-2.5,-1)$ and $(2,3.5)$: $f'>0$ there. $f$ falls on $(-1,2)$: $f'<0$, so the graph of $f'$ is below the axis between $-1$ and $2$.`],
      ["Lowest point", t`$f$ falls most steeply halfway down, near $x=0.5$ (where its bending changes): $f'$ has its minimum there.`],
      ["Ends", t`At both ends $f$ climbs steeply, so $f'$ is large and positive. Together: a U-shaped curve, like the parabola $f'(x)=x^2-x-2$.`],
    ],
    check: [
      { kind: "derivative", expr: "x**3/3 - x**2/2 - 2*x + 1", value: "x**2 - x - 2" },
      { kind: "value", expr: "(-1)**3/3 - (-1)**2/2 - 2*(-1) + 1", value: "13/6" },
      { kind: "value", expr: "2**3/3 - 2**2/2 - 2*2 + 1", value: "-7/3" },
    ],
  },
  {
    n: "c1", d: "C", c: ["rates"],
    q: t`$T(t)$ is the temperature of a cup of coffee, in °F, $t$ minutes after it is poured. What does $T'(10)=-2.5$ mean? Include units.`,
    hints: [t`$T'(10)$ is a rate: the units are the units of $T$ per unit of $t$. The sign says whether $T$ is rising or falling.`],
    a: t`Ten minutes after it is poured, the coffee's temperature is falling at $2.5$ °F per minute. Over the next minute it cools by about $2.5$ °F.`,
    steps: [
      ["Units", t`$T'$ is measured in (units of $T$) per (unit of $t$): °F per minute.`],
      ["Sign", t`$T'(10)<0$: at $t=10$ the temperature is decreasing.`],
      ["Meaning", t`At 10 minutes the coffee is cooling at $2.5$ °F per minute, so $T(11)\approx T(10)-2.5$.`],
    ],
    check: { kind: "manual", note: "Interpretation of a derivative with units." },
  },
  {
    n: "c2", d: "C", c: ["differentiability"],
    q: t`Give an example of a function that is continuous at $x=0$ but not differentiable at $x=0$. Explain why it is continuous there and why the derivative does not exist.`,
    hints: [t`Think of a graph with a sharp corner at the origin. Compute the difference quotient from each side.`],
    a: t`$f(x)=|x|$. It is continuous at $0$: $\displaystyle\lim_{x\to0}|x|=0=f(0)$. It is not differentiable at $0$: $\dfrac{f(0+h)-f(0)}{h}=\dfrac{|h|}{h}$ is $1$ for $h>0$ and $-1$ for $h<0$, so the one-sided limits differ and $f'(0)$ does not exist (the graph has a corner).`,
    steps: [
      ["Continuous", t`$f(0)=0$ and $\displaystyle\lim_{x\to0}|x|=0$, so $\displaystyle\lim_{x\to0}f(x)=f(0)$.`],
      ["Difference quotient", t`$\dfrac{f(h)-f(0)}{h}=\dfrac{|h|}{h}$: this is $1$ when $h>0$ and $-1$ when $h<0$.`],
      ["Not differentiable", t`The limit from the right is $1$ and from the left is $-1$, so $\displaystyle\lim_{h\to0}\frac{|h|}{h}$ does not exist: no derivative at $0$. Continuity does not imply differentiability.`],
    ],
    check: [
      { kind: "value", expr: "limit(Abs(x)/x, x, 0, '+')", value: "1" },
      { kind: "value", expr: "limit(Abs(x)/x, x, 0, '-')", value: "-1" },
    ],
  },
  {
    n: "c3", d: "C", c: ["rates"],
    q: t`A car's position is $s(t)$ miles after $t$ hours. At $t=2$, $s'(2)=50$ and $s''(2)=-8$. Is the car speeding up or slowing down at $t=2$? Explain, with units.`,
    hints: [t`$s'$ is the velocity and $s''$ is the acceleration. Compare their signs.`],
    a: t`Slowing down. The velocity $s'(2)=50$ mi/h is positive, but the acceleration $s''(2)=-8$ mi/h² is negative. When the velocity and acceleration have opposite signs, the speed decreases: at $t=2$ the speed is dropping by about $8$ mi/h each hour.`,
    steps: [
      ["Meaning", t`$s'(2)=50$ mi/h: the car moves forward at 50 mi/h. $s''(2)=-8$ mi/h²: the velocity is decreasing at 8 mi/h per hour.`],
      ["Signs", t`Velocity positive and acceleration negative: opposite signs.`],
      ["Conclude", t`The velocity is positive and shrinking, so the speed $|v|$ is decreasing: the car is slowing down.`],
    ],
    check: { kind: "manual", note: "Velocity > 0 and acceleration < 0 means slowing down." },
  },
]);
