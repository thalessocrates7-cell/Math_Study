import { sectionProblems, t } from "../helpers";

// Final Exam Test, F3: the derivative (the limit definition, differentiability, tangent lines, rates).
// e1r12 and e1r13 are Problems 12 and 13 of the instructor's "Review Problems for Exam #1", word for
// word ([[x - 4]] is the greatest integer function). The v-problems are original.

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
]);
