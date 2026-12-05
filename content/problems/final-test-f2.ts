import { sectionProblems, t } from "../helpers";

// Final Exam Test, F2: the precise definition of a limit (ε–δ, and ε–N for limits at infinity).
// e1r1 is Problem 1 of the instructor's "Review Problems for Exam #1", word for word. v4 is modeled
// on Problem 5 of the graded Exam 3 (same setup, new numbers chosen so the boundary comes out exact).
// The other v-problems are original.

export default sectionProblems("F2", [
  {
    n: "e1r1", d: "C", c: ["epsilon-delta"], source: "professor",
    q: t`Find the limit $L$. Then use the $\varepsilon-\delta$ definition to prove this limit.
$$\lim_{x\to2}(4x+1)$$`,
    hints: [
      t`$L=4(2)+1=9$. For the proof, simplify $|f(x)-L|$ until $|x-2|$ appears.`,
      t`$\left|(4x+1)-9\right|=4|x-2|$. How small must $|x-2|$ be to make that less than $\varepsilon$?`,
    ],
    a: t`$L=9$. Proof: let $\varepsilon>0$ and choose $\delta=\dfrac\varepsilon4$. If $0<|x-2|<\delta$, then $\left|(4x+1)-9\right|=|4x-8|=4|x-2|<4\delta=\varepsilon$. So $\displaystyle\lim_{x\to2}(4x+1)=9$.`,
    steps: [
      ["The limit", t`$4x+1$ is a line, so $L=4(2)+1=9$.`],
      ["Scratch work", t`We need $\left|(4x+1)-9\right|<\varepsilon$. Since $|4x-8|=4|x-2|$, this holds when $|x-2|<\dfrac\varepsilon4$. So try $\delta=\dfrac\varepsilon4$.`],
      ["The proof", t`Let $\varepsilon>0$ and $\delta=\dfrac\varepsilon4$. If $0<|x-2|<\delta$, then $\left|(4x+1)-9\right|=4|x-2|<4\cdot\dfrac\varepsilon4=\varepsilon$.`],
      ["Conclusion", t`Every $\varepsilon>0$ has a $\delta>0$ that works, so $\displaystyle\lim_{x\to2}(4x+1)=9$.`],
    ],
    check: [
      { kind: "value", expr: "limit(4*x + 1, x, 2)", value: "9" },
      { kind: "manual", note: "delta = epsilon/4: |(4x+1) - 9| = 4|x - 2| < 4 delta = epsilon." },
    ],
  },

  // ---------- exam-style ----------
  {
    n: "v1", d: "C", c: ["epsilon-delta"],
    q: t`Use the $\varepsilon-\delta$ definition to prove the limit.
$$\lim_{x\to-1}(3-5x)=8$$`,
    hints: [
      t`Simplify $\left|(3-5x)-8\right|$. Factor out the $-5$ and remember $|-5|=5$.`,
      t`$|-5x-5|=5|x+1|$. Choose $\delta$ so that $5\delta=\varepsilon$.`,
    ],
    a: t`Let $\varepsilon>0$ and choose $\delta=\dfrac\varepsilon5$. If $0<|x+1|<\delta$, then $\left|(3-5x)-8\right|=|-5x-5|=5|x+1|<5\delta=\varepsilon$. So $\displaystyle\lim_{x\to-1}(3-5x)=8$.`,
    steps: [
      ["Simplify", t`$\left|(3-5x)-8\right|=|-5x-5|=|-5|\,|x+1|=5\left|x-(-1)\right|$`],
      ["Choose δ", t`$5|x+1|<\varepsilon$ exactly when $|x+1|<\dfrac\varepsilon5$, so take $\delta=\dfrac\varepsilon5$.`],
      ["The proof", t`Let $\varepsilon>0$ and $\delta=\dfrac\varepsilon5$. If $0<|x+1|<\delta$, then $\left|(3-5x)-8\right|=5|x+1|<5\delta=\varepsilon$.`],
    ],
    check: [
      { kind: "value", expr: "limit(3 - 5*x, x, -1)", value: "8" },
      { kind: "manual", note: "delta = epsilon/5, since |(3 - 5x) - 8| = 5|x + 1|." },
    ],
  },
  {
    n: "v2", d: "Ch", c: ["epsilon-delta"],
    q: t`Use the $\varepsilon-\delta$ definition to prove the limit.
$$\lim_{x\to2}x^2=4$$`,
    hints: [
      t`$\left|x^2-4\right|=|x-2|\,|x+2|$. You control $|x-2|$; you also need a bound on $|x+2|$.`,
      t`If you first require $\delta\le1$, then $1<x<3$, so $|x+2|<5$. Then take $\delta=\min\left(1,\dfrac\varepsilon5\right)$.`,
    ],
    a: t`Let $\varepsilon>0$ and choose $\delta=\min\left(1,\dfrac\varepsilon5\right)$. If $0<|x-2|<\delta$, then $|x-2|<1$, so $1<x<3$ and $|x+2|<5$. Then $\left|x^2-4\right|=|x-2|\,|x+2|<5|x-2|<5\cdot\dfrac\varepsilon5=\varepsilon$.`,
    steps: [
      ["Factor", t`$\left|x^2-4\right|=|x-2|\,|x+2|$`],
      ["Bound the extra factor", t`Require $\delta\le1$. Then $|x-2|<1$ gives $1<x<3$, so $3<x+2<5$ and $|x+2|<5$.`],
      ["Choose δ", t`Then $\left|x^2-4\right|<5|x-2|$, which is less than $\varepsilon$ when $|x-2|<\dfrac\varepsilon5$. Both conditions hold with $\delta=\min\left(1,\dfrac\varepsilon5\right)$.`],
      ["The proof", t`If $0<|x-2|<\delta$, then $|x+2|<5$ and $|x-2|<\dfrac\varepsilon5$, so $\left|x^2-4\right|=|x-2|\,|x+2|<\dfrac\varepsilon5\cdot5=\varepsilon$.`],
    ],
    check: [
      { kind: "value", expr: "limit(x**2, x, 2)", value: "4" },
      { kind: "manual", note: "delta = min(1, epsilon/5): with |x - 2| < 1, |x + 2| < 5, so |x^2 - 4| < 5|x - 2| < epsilon." },
    ],
  },
  {
    n: "v3", d: "C", c: ["find-delta"],
    q: t`For $\displaystyle\lim_{x\to4}\sqrt x=2$ and $\varepsilon=0.1$, find the largest $\delta$ such that $0<|x-4|<\delta$ implies $\left|\sqrt x-2\right|<0.1$.`,
    hints: [
      t`$\left|\sqrt x-2\right|<0.1$ means $1.9<\sqrt x<2.1$. Square to find the interval of $x$.`,
      t`That interval is not centered at $4$. The largest $\delta$ is the distance from $4$ to the nearer end.`,
    ],
    a: t`$\delta=0.39$`,
    steps: [
      ["Unpack the inequality", t`$\left|\sqrt x-2\right|<0.1\iff1.9<\sqrt x<2.1\iff3.61<x<4.41$`],
      ["Distances from 4", t`$4-3.61=0.39$ and $4.41-4=0.41$.`],
      ["Largest δ", t`The interval $(4-\delta,4+\delta)$ must fit inside $(3.61,4.41)$, so $\delta$ can be at most the smaller distance: $\delta=0.39$.`],
    ],
    check: [
      { kind: "value", expr: "4 - Rational(19, 10)**2", value: "39/100" },
      { kind: "value", expr: "Rational(21, 10)**2 - 4", value: "41/100" },
    ],
  },
  {
    n: "v4", d: "Ch", c: ["epsilon-n"],
    q: t`Given that $\displaystyle\lim_{x\to\infty}\frac{1-2x}{\sqrt{x^2+11}}=-2$, find the smallest integer $N$ such that
$$\left|\frac{1-2x}{\sqrt{x^2+11}}-(-2)\right|<0.1\qquad\text{whenever } x>N.$$`,
    hints: [
      t`For large $x$ the function sits just above $-2$ (try $x=100$). So the inequality says $f(x)<-1.9$, that is $\dfrac{2x-1}{\sqrt{x^2+11}}>1.9$.`,
      t`Square both sides (both are positive for $x>\frac12$): $(2x-1)^2>3.61\left(x^2+11\right)$. Multiply by $100$ to clear the decimals, then solve the quadratic inequality.`,
    ],
    a: t`$N=17$. The boundary is where $\dfrac{1-2x}{\sqrt{x^2+11}}=-1.9$, at $x=\dfrac{49}{3}\approx16.33$. The inequality holds for every $x>\dfrac{49}3$, and the smallest integer that is at least $\dfrac{49}3$ is $17$.`,
    steps: [
      ["Which side of −2", t`For $x>0$, $f(x)+2=\dfrac{1-2x+2\sqrt{x^2+11}}{\sqrt{x^2+11}}>0$, because $2\sqrt{x^2+11}>2x$. So $|f(x)+2|<0.1$ means $f(x)<-1.9$.`],
      ["Rewrite", t`$f(x)<-1.9\iff\dfrac{2x-1}{\sqrt{x^2+11}}>1.9\iff(2x-1)^2>3.61\left(x^2+11\right)$ (for $x>\frac12$, where both sides are positive).`],
      ["Solve the quadratic", t`$4x^2-4x+1>3.61x^2+39.71\iff0.39x^2-4x-38.71>0\iff39x^2-400x-3871>0\iff(3x-49)(13x+79)>0$`],
      ["Read off x", t`For $x>0$ this holds exactly when $x>\dfrac{49}3\approx16.33$. Check: at $x=\dfrac{49}3$, $\sqrt{x^2+11}=\sqrt{\dfrac{2500}9}=\dfrac{50}3$ and $f(x)=\dfrac{1-\frac{98}3}{\frac{50}3}=-\dfrac{95}{50}=-1.9$.`],
      ["Smallest integer", t`$x>N$ must guarantee $x>\dfrac{49}3$, so $N\ge\dfrac{49}3$ and the smallest integer is $N=17$. ($N=16$ fails: at $x=16.1$, $f(x)\approx-1.898$, which is not within $0.1$ of $-2$.)`],
    ],
    check: [
      { kind: "value", expr: "limit((1 - 2*x)/sqrt(x**2 + 11), x, oo)", value: "-2" },
      { kind: "value", expr: "(1 - 2*Rational(49, 3))/sqrt(Rational(49, 3)**2 + 11)", value: "-19/10" },
      { kind: "value", expr: "39*x**2 - 400*x - 3871", value: "(3*x - 49)*(13*x + 79)" },
      { kind: "value", expr: "(400 + sqrt(400**2 + 4*39*3871))/78", value: "49/3" },
      { kind: "value", expr: "ceiling(Rational(49, 3))", value: "17" },
    ],
  },
  {
    n: "v5", d: "C", c: ["epsilon-n"],
    q: t`Given that $\displaystyle\lim_{x\to\infty}\frac{6x+1}{2x-3}=3$, find the smallest integer $N$ such that $\left|\dfrac{6x+1}{2x-3}-3\right|<0.1$ whenever $x>N$.`,
    hints: [
      t`Make one fraction: $\dfrac{6x+1}{2x-3}-3=\dfrac{6x+1-3(2x-3)}{2x-3}$.`,
      t`You get $\dfrac{10}{2x-3}$, which is positive for $x>\frac32$. Solve $\dfrac{10}{2x-3}<0.1$.`,
    ],
    a: t`$N=52$ (the inequality holds exactly when $x>51.5$).`,
    steps: [
      ["One fraction", t`$\dfrac{6x+1}{2x-3}-3=\dfrac{6x+1-6x+9}{2x-3}=\dfrac{10}{2x-3}$`],
      ["Solve", t`For $x>\frac32$: $\dfrac{10}{2x-3}<0.1\iff2x-3>100\iff x>51.5$.`],
      ["Smallest integer", t`Every $x>N$ must satisfy $x>51.5$, so $N\ge51.5$. The smallest integer is $52$.`],
    ],
    check: [
      { kind: "value", expr: "(6*x + 1)/(2*x - 3) - 3", value: "10/(2*x - 3)" },
      { kind: "value", expr: "(6*Rational(103, 2) + 1)/(2*Rational(103, 2) - 3) - 3", value: "1/10" },
      { kind: "value", expr: "ceiling(Rational(103, 2))", value: "52" },
    ],
  },
]);
