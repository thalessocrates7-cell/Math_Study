import { sectionProblems, t } from "../helpers";

// Final Exam Test, F7: optimization. v1 is modeled on Problem 3 of the graded Exam 3 (same setup, new
// numbers, chosen so the answer is exact); the other problems are original.

export default sectionProblems("F7", [
  {
    n: "v1", d: "Ch", c: ["setup", "optimize"],
    q: t`A cylindrical container with an open top (one circular base and no lid) must hold $216\pi$ cm³.

Part A: Write the primary equation (the material to minimize) and the secondary equation (the volume).

Part B: Using a calculus approach, find the radius and height that use the least material. Express using exact values.`,
    hints: [
      t`Material: $S=\pi r^2$ (the base) $+\ 2\pi rh$ (the side). Volume: $\pi r^2h=216\pi$.`,
      t`From the volume, $h=\dfrac{216}{r^2}$. Then $S(r)=\pi r^2+\dfrac{432\pi}{r}$. Set $S'(r)=0$.`,
    ],
    a: t`Primary: $S=\pi r^2+2\pi rh$. Secondary: $\pi r^2h=216\pi$. The least material is at $r=6$ cm and $h=6$ cm (using $108\pi$ cm² of material).`,
    steps: [
      ["The equations", t`Primary: $S=\pi r^2+2\pi rh$. Secondary: $\pi r^2h=216\pi$, so $h=\dfrac{216}{r^2}$.`],
      ["One variable", t`$S(r)=\pi r^2+2\pi r\cdot\dfrac{216}{r^2}=\pi r^2+\dfrac{432\pi}{r}$, for $r>0$.`],
      ["Critical point", t`$S'(r)=2\pi r-\dfrac{432\pi}{r^2}=0\iff r^3=216\iff r=6$.`],
      ["It is a minimum", t`$S''(r)=2\pi+\dfrac{864\pi}{r^3}>0$ for $r>0$, so the only critical point, $r=6$, gives the minimum.`],
      ["Dimensions", t`$h=\dfrac{216}{36}=6$ cm, and $S=36\pi+72\pi=108\pi$ cm².`],
    ],
    check: [
      { kind: "value", expr: "diff(pi*x**2 + 432*pi/x, x).subs(x, 6)", value: "0" },
      { kind: "value", expr: "diff(pi*x**2 + 432*pi/x, x, 2).subs(x, 6)", value: "6*pi" },
      { kind: "value", expr: "pi*6**2 + 432*pi/6", value: "108*pi" },
    ],
  },
  {
    n: "v2", d: "C", c: ["setup", "optimize"],
    q: t`A farmer has $600$ m of fencing to enclose a rectangular field along a straight river. No fence is needed along the river. What is the largest area the farmer can enclose?`,
    hints: [
      t`Let $x$ be each of the two sides perpendicular to the river and $y$ the side parallel to it: $2x+y=600$.`,
      t`$A=xy=x(600-2x)$. Maximize on $0<x<300$.`,
    ],
    a: t`$45{,}000$ m², with the two sides perpendicular to the river $150$ m long and the side parallel to it $300$ m long.`,
    steps: [
      ["The equations", t`Fence: $2x+y=600$, so $y=600-2x$. Area: $A=xy$.`],
      ["One variable", t`$A(x)=x(600-2x)=600x-2x^2$, for $0<x<300$.`],
      ["Critical point", t`$A'(x)=600-4x=0$ at $x=150$, and $A''(x)=-4<0$, so it is the maximum.`],
      ["Answer", t`$y=300$ and $A=150\cdot300=45{,}000$ m².`],
    ],
    check: [
      { kind: "value", expr: "diff(600*x - 2*x**2, x).subs(x, 150)", value: "0" },
      { kind: "value", expr: "150*(600 - 2*150)", value: "45000" },
    ],
  },
  {
    n: "v3", d: "C", c: ["optimize"],
    q: t`An open box is made from a $12$-inch by $12$-inch square of cardboard by cutting equal squares from the four corners and folding up the sides. What is the largest possible volume of the box?`,
    hints: [
      t`If the squares have side $x$, the base is $(12-2x)$ by $(12-2x)$ and the height is $x$.`,
      t`$V(x)=x(12-2x)^2$ for $0<x<6$. Factor $V'(x)$.`,
    ],
    a: t`$128$ in³ (cut $2$-inch squares; the box is $8\times8\times2$).`,
    steps: [
      ["Volume", t`$V(x)=x(12-2x)^2$, for $0<x<6$.`],
      ["Derivative", t`$V'(x)=(12-2x)^2+x\cdot2(12-2x)(-2)=(12-2x)(12-2x-4x)=(12-2x)(12-6x)$`],
      ["Critical points", t`$x=6$ (volume $0$, not allowed) or $x=2$. $V'>0$ on $(0,2)$ and $V'<0$ on $(2,6)$, so $x=2$ gives the maximum.`],
      ["Answer", t`$V(2)=2\cdot8^2=128$ in³.`],
    ],
    check: [
      { kind: "value", expr: "diff(x*(12 - 2*x)**2, x).subs(x, 2)", value: "0" },
      { kind: "value", expr: "2*(12 - 2*2)**2", value: "128" },
    ],
  },
  {
    n: "v4", d: "C", c: ["setup", "optimize"],
    q: t`Find the point on the curve $y=\sqrt x$ that is closest to the point $(3,0)$. What is the shortest distance?`,
    hints: [
      t`Minimize the square of the distance instead (it has its minimum at the same point): $D=(x-3)^2+\left(\sqrt x-0\right)^2=(x-3)^2+x$.`,
      t`$D'(x)=2(x-3)+1=0$.`,
    ],
    a: t`The closest point is $\left(\dfrac52,\sqrt{\dfrac52}\right)$, and the shortest distance is $\dfrac{\sqrt{11}}2\approx1.66$.`,
    steps: [
      ["Distance squared", t`For the point $\left(x,\sqrt x\right)$: $D(x)=(x-3)^2+x$, $x\ge0$. Minimizing $D$ also minimizes the distance $\sqrt D$.`],
      ["Critical point", t`$D'(x)=2(x-3)+1=2x-5=0$ at $x=\dfrac52$, and $D''=2>0$: a minimum.`],
      ["The point", t`$\left(\dfrac52,\sqrt{\dfrac52}\right)=\left(2.5,\dfrac{\sqrt{10}}2\right)$`],
      ["The distance", t`$D\left(\dfrac52\right)=\dfrac14+\dfrac52=\dfrac{11}4$, so the distance is $\dfrac{\sqrt{11}}2$.`],
    ],
    check: [
      { kind: "value", expr: "diff((x - 3)**2 + x, x).subs(x, Rational(5, 2))", value: "0" },
      { kind: "value", expr: "sqrt((Rational(5, 2) - 3)**2 + Rational(5, 2))", value: "sqrt(11)/2" },
    ],
  },
  {
    n: "v5", d: "C", c: ["setup", "optimize"],
    q: t`A theater sells $400$ tickets per show at \$20 each. A survey shows that for each \$1 decrease in price, $25$ more tickets would sell. What ticket price maximizes revenue?`,
    hints: [
      t`Let $x$ be the number of \$1 decreases. Then the price is $20-x$ and the number of tickets is $400+25x$.`,
      t`$R(x)=(20-x)(400+25x)$. Set $R'(x)=0$.`,
    ],
    a: t`\$18 per ticket (revenue \$8,100).`,
    steps: [
      ["Revenue", t`$R(x)=(20-x)(400+25x)=8000+100x-25x^2$`],
      ["Critical point", t`$R'(x)=100-50x=0$ at $x=2$, and $R''=-50<0$: a maximum.`],
      ["Answer", t`The price is $20-2=18$ dollars, $450$ tickets sell, and the revenue is $18\cdot450=8100$ dollars.`],
    ],
    check: [
      { kind: "value", expr: "diff((20 - x)*(400 + 25*x), x).subs(x, 2)", value: "0" },
      { kind: "value", expr: "20 - 2", value: "18" },
    ],
  },
  {
    n: "v6", d: "C", c: ["optimize"],
    q: t`A rectangle has its base on the $x$-axis and its two upper corners on the parabola $y=12-x^2$. What is the largest possible area of the rectangle?`,
    hints: [
      t`By symmetry the upper corners are at $\left(\pm x,12-x^2\right)$: the width is $2x$ and the height is $12-x^2$.`,
      t`$A(x)=2x\left(12-x^2\right)=24x-2x^3$ for $0<x<\sqrt{12}$.`,
    ],
    a: t`$32$ (the rectangle is $4$ wide and $8$ tall).`,
    steps: [
      ["Area", t`$A(x)=2x\left(12-x^2\right)=24x-2x^3$, for $0<x<2\sqrt3$.`],
      ["Critical point", t`$A'(x)=24-6x^2=0$ at $x=2$, and $A''(2)=-24<0$: a maximum.`],
      ["Answer", t`The width is $4$, the height is $12-4=8$, and the area is $32$.`],
    ],
    check: [
      { kind: "value", expr: "diff(24*x - 2*x**3, x).subs(x, 2)", value: "0" },
      { kind: "value", expr: "2*2*(12 - 2**2)", value: "32" },
    ],
  },
]);
