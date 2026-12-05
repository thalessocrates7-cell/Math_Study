import { sectionProblems, t } from "../helpers";

// Final Exam Test, F10: true or false over Chapters 2–5, ten statements per chapter. As on the Exam 4
// Test: pick T or F, then read why. Each answer starts with "True." or "False." and the steps give the
// reason, with a counterexample for a false statement. Whether a statement is true is recorded in
// content/final-test.ts (the key), and a test checks the two agree. None repeats a true/false question
// from the Final Exam's chapter review (2-208 … 5-442) or from the Exam 4 Test.

const TF = t`True or false?`;

export default sectionProblems("F10", [
  // ---------- Chapter 2: limits ----------
  {
    n: "tf1", d: "C", c: ["tf-limits"],
    q: TF + t`

If $\displaystyle\lim_{x\to a}f(x)=L$, then $f(a)=L$.`,
    hints: [t`A limit describes what happens near $a$, not at $a$. Try $f(x)=\dfrac{x^2-1}{x-1}$ at $a=1$.`],
    a: t`False. The limit ignores the value at $a$ itself. For $f(x)=\dfrac{x^2-1}{x-1}$, $\displaystyle\lim_{x\to1}f(x)=2$, but $f(1)$ is not even defined.`,
    steps: [
      ["Counterexample", t`$f(x)=\dfrac{x^2-1}{x-1}=x+1$ for $x\ne1$, so $\displaystyle\lim_{x\to1}f(x)=2$.`],
      ["At the point", t`$f(1)$ is $\frac00$: undefined. (Redefine $f(1)=5$ and the limit is still $2$.) The statement is true only when $f$ is continuous at $a$.`],
    ],
    check: { kind: "value", expr: "limit((x**2 - 1)/(x - 1), x, 1)", value: "2" },
  },
  {
    n: "tf2", d: "C", c: ["tf-limits"],
    q: TF + t`

If $f$ is continuous at $x=a$, then $\displaystyle\lim_{x\to a}f(x)=f(a)$.`,
    hints: [t`What is the definition of "continuous at $a$"?`],
    a: t`True. That is the definition of continuity at $a$: $f(a)$ is defined, the limit exists, and the two are equal.`,
    steps: [
      ["Definition", t`$f$ is continuous at $a$ when (1) $f(a)$ is defined, (2) $\displaystyle\lim_{x\to a}f(x)$ exists, and (3) $\displaystyle\lim_{x\to a}f(x)=f(a)$.`],
      ["Conclusion", t`Condition (3) is the statement. This is why you can find the limit of a continuous function by plugging in.`],
    ],
    check: { kind: "manual", note: "The definition of continuity at a point." },
  },
  {
    n: "tf3", d: "C", c: ["tf-limits"],
    q: TF + t`

$\displaystyle\lim_{x\to0}\frac{\sin(3x)}{x}=3$`,
    hints: [t`Multiply and divide by $3$: $\dfrac{\sin(3x)}{x}=3\cdot\dfrac{\sin(3x)}{3x}$.`],
    a: t`True. $\dfrac{\sin(3x)}{x}=3\cdot\dfrac{\sin(3x)}{3x}$, and $\dfrac{\sin\theta}{\theta}\to1$ as $\theta=3x\to0$, so the limit is $3$.`,
    steps: [
      ["Rewrite", t`$\dfrac{\sin(3x)}{x}=3\cdot\dfrac{\sin(3x)}{3x}$`],
      ["Special limit", t`With $\theta=3x$, $\theta\to0$ as $x\to0$, and $\displaystyle\lim_{\theta\to0}\frac{\sin\theta}{\theta}=1$. So the limit is $3\cdot1=3$.`],
    ],
    check: { kind: "value", expr: "limit(sin(3*x)/x, x, 0)", value: "3" },
  },
  {
    n: "tf4", d: "C", c: ["tf-limits"],
    q: TF + t`

If $\displaystyle\lim_{x\to a^-}f(x)$ and $\displaystyle\lim_{x\to a^+}f(x)$ both exist, then $\displaystyle\lim_{x\to a}f(x)$ exists.`,
    hints: [t`Both one-sided limits must also be equal. Try $f(x)=\dfrac{|x|}{x}$ at $0$.`],
    a: t`False. The one-sided limits must also agree. For $f(x)=\dfrac{|x|}{x}$, the left limit at $0$ is $-1$ and the right limit is $1$, so $\displaystyle\lim_{x\to0}f(x)$ does not exist.`,
    steps: [
      ["Counterexample", t`$f(x)=\dfrac{|x|}{x}$ is $-1$ for $x<0$ and $1$ for $x>0$.`],
      ["One-sided limits", t`$\displaystyle\lim_{x\to0^-}f(x)=-1$ and $\displaystyle\lim_{x\to0^+}f(x)=1$: both exist, but they differ (a jump), so the two-sided limit does not exist.`],
    ],
    check: [
      { kind: "value", expr: "limit(Abs(x)/x, x, 0, '-')", value: "-1" },
      { kind: "value", expr: "limit(Abs(x)/x, x, 0, '+')", value: "1" },
    ],
  },
  {
    n: "tf5", d: "C", c: ["tf-limits"],
    q: TF + t`

If $g(x)\le f(x)\le h(x)$ for all $x$ near $a$ (except possibly at $a$), and $\displaystyle\lim_{x\to a}g(x)=\lim_{x\to a}h(x)=L$, then $\displaystyle\lim_{x\to a}f(x)=L$.`,
    hints: [t`This is a theorem you used in Problem 4 of the Exam 1 review.`],
    a: t`True. This is the Squeeze Theorem: $f$ is trapped between two functions that approach the same limit, so it must approach that limit too.`,
    steps: [
      ["The theorem", t`This is the Squeeze (Sandwich) Theorem.`],
      ["An example", t`$-x^2\le x^2\sin\dfrac1x\le x^2$ and $\pm x^2\to0$, so $\displaystyle\lim_{x\to0}x^2\sin\frac1x=0$.`],
    ],
    check: { kind: "manual", note: "The Squeeze Theorem." },
  },
  {
    n: "tf6", d: "C", c: ["tf-limits"],
    q: TF + t`

If $f$ is continuous on $[a,b]$ and $f(a)<0<f(b)$, then $f$ has exactly one zero in $(a,b)$.`,
    hints: [t`The Intermediate Value Theorem promises at least one zero. Try $f(x)=x^3-x$ on $[-2,2]$.`],
    a: t`False. The Intermediate Value Theorem guarantees at least one zero, not exactly one. $f(x)=x^3-x$ on $[-2,2]$ has $f(-2)=-6<0<6=f(2)$ and three zeros: $-1$, $0$ and $1$.`,
    steps: [
      ["What the IVT says", t`There is at least one $c$ in $(a,b)$ with $f(c)=0$. It says nothing about how many.`],
      ["Counterexample", t`$f(x)=x^3-x=x(x-1)(x+1)$ is continuous, $f(-2)=-6$ and $f(2)=6$, and it has three zeros in $(-2,2)$.`],
    ],
    check: [
      { kind: "value", expr: "x**3 - x", value: "x*(x - 1)*(x + 1)" },
      { kind: "value", expr: "(-2)**3 - (-2)", value: "-6" },
      { kind: "value", expr: "2**3 - 2", value: "6" },
    ],
  },
  {
    n: "tf7", d: "C", c: ["tf-limits"],
    q: TF + t`

$f(x)=\dfrac{x^2-9}{x-3}$ has a removable discontinuity at $x=3$.`,
    hints: [t`Is $f(3)$ defined? Does $\displaystyle\lim_{x\to3}f(x)$ exist?`],
    a: t`True. $f(3)$ is undefined, but $f(x)=x+3$ for $x\ne3$, so the limit at $3$ exists (it is $6$). Defining $f(3)=6$ removes the discontinuity.`,
    steps: [
      ["Not continuous", t`$f(3)=\frac00$ is undefined, so $f$ is discontinuous at $3$.`],
      ["The limit exists", t`$\dfrac{x^2-9}{x-3}=\dfrac{(x-3)(x+3)}{x-3}=x+3$ for $x\ne3$, so $\displaystyle\lim_{x\to3}f(x)=6$.`],
      ["Removable", t`A discontinuity where the limit exists is removable: the graph is the line $y=x+3$ with a hole at $(3,6)$.`],
    ],
    check: { kind: "value", expr: "limit((x**2 - 9)/(x - 3), x, 3)", value: "6" },
  },
  {
    n: "tf8", d: "C", c: ["tf-limits"],
    q: TF + t`

If plugging $x=a$ into $\dfrac{f(x)}{g(x)}$ gives $\dfrac00$, then $\displaystyle\lim_{x\to a}\frac{f(x)}{g(x)}$ does not exist.`,
    hints: [t`$\frac00$ is called indeterminate. Try $\displaystyle\lim_{x\to2}\frac{x^2-4}{x-2}$.`],
    a: t`False. $\frac00$ only means more work is needed (factor, use a conjugate, ...). For example $\displaystyle\lim_{x\to2}\frac{x^2-4}{x-2}=\lim_{x\to2}(x+2)=4$.`,
    steps: [
      ["Indeterminate", t`$\frac00$ does not decide the limit: it can be any number, or the limit can fail to exist.`],
      ["Counterexample", t`$\dfrac{x^2-4}{x-2}$ gives $\frac00$ at $x=2$, but it equals $x+2$ for $x\ne2$, so the limit is $4$.`],
    ],
    check: { kind: "value", expr: "limit((x**2 - 4)/(x - 2), x, 2)", value: "4" },
  },
  {
    n: "tf9", d: "C", c: ["tf-limits"],
    q: TF + t`

In an $\varepsilon-\delta$ proof that $\displaystyle\lim_{x\to a}f(x)=L$, if $\delta=0.1$ works for $\varepsilon=0.5$, then $\delta=0.05$ also works for $\varepsilon=0.5$.`,
    hints: [t`"$\delta$ works" means: every $x$ with $0<|x-a|<\delta$ has $|f(x)-L|<\varepsilon$. Which $x$ satisfy $0<|x-a|<0.05$?`],
    a: t`True. Every $x$ with $0<|x-a|<0.05$ also has $0<|x-a|<0.1$, so $|f(x)-L|<0.5$ for it. Any smaller positive $\delta$ works too.`,
    steps: [
      ["What works means", t`$\delta=0.1$ works: $0<|x-a|<0.1\implies|f(x)-L|<0.5$.`],
      ["Shrink δ", t`If $0<|x-a|<0.05$, then $0<|x-a|<0.1$ as well, so $|f(x)-L|<0.5$. So $\delta=0.05$ works, and so does any $\delta$ between $0$ and $0.1$.`],
    ],
    check: { kind: "manual", note: "A smaller delta selects fewer x, all of which already satisfy the inequality." },
  },
  {
    n: "tf10", d: "C", c: ["tf-limits"],
    q: TF + t`

$\displaystyle\lim_{x\to0}\frac1x=\infty$`,
    hints: [t`Look at each side separately. What does $\dfrac1x$ do for small negative $x$?`],
    a: t`False. From the right $\dfrac1x\to+\infty$, but from the left $\dfrac1x\to-\infty$. The two sides disagree, so the limit does not exist, not even as $\infty$. (It is true that $\displaystyle\lim_{x\to0^+}\frac1x=\infty$.)`,
    steps: [
      ["From the right", t`For small $x>0$, $\dfrac1x$ is large and positive: $\displaystyle\lim_{x\to0^+}\frac1x=+\infty$.`],
      ["From the left", t`For small $x<0$, $\dfrac1x$ is large and negative: $\displaystyle\lim_{x\to0^-}\frac1x=-\infty$.`],
      ["Conclusion", t`$\displaystyle\lim_{x\to a}f(x)=\infty$ means $f$ grows without bound from both sides. Here the sides disagree, so the limit does not exist. Compare $\displaystyle\lim_{x\to0}\frac1{x^2}=\infty$, which is true.`],
    ],
    check: { kind: "manual", note: "1/x goes to +infinity from the right and -infinity from the left, so the two-sided limit does not exist." },
  },

  // ---------- Chapter 3: derivatives ----------
  {
    n: "tf11", d: "C", c: ["tf-derivatives"],
    q: TF + t`

If $f(x)=|x-2|$, then $f'(2)$ does not exist.`,
    hints: [t`Compare the slopes just left and just right of $x=2$.`],
    a: t`True. The graph has a corner at $x=2$: the slope is $-1$ to the left and $1$ to the right, so $\displaystyle\lim_{x\to2}\frac{f(x)-f(2)}{x-2}=\lim_{x\to2}\frac{|x-2|}{x-2}$ does not exist.`,
    steps: [
      ["Difference quotient", t`$\dfrac{f(x)-f(2)}{x-2}=\dfrac{|x-2|}{x-2}$, which is $-1$ for $x<2$ and $1$ for $x>2$.`],
      ["Conclusion", t`The one-sided limits are $-1$ and $1$, so the derivative does not exist at $2$, even though $f$ is continuous there.`],
    ],
    check: [
      { kind: "value", expr: "limit(Abs(x - 2)/(x - 2), x, 2, '-')", value: "-1" },
      { kind: "value", expr: "limit(Abs(x - 2)/(x - 2), x, 2, '+')", value: "1" },
    ],
  },
  {
    n: "tf12", d: "C", c: ["tf-derivatives"],
    q: TF + t`

If $f$ is not continuous at $x=a$, then $f$ is not differentiable at $x=a$.`,
    hints: [t`You know that differentiable implies continuous. What does that say when $f$ is not continuous?`],
    a: t`True. This is the contrapositive of "if $f$ is differentiable at $a$, then $f$ is continuous at $a$", so it is true as well.`,
    steps: [
      ["The theorem", t`Differentiable at $a$ $\implies$ continuous at $a$.`],
      ["Contrapositive", t`A statement and its contrapositive are both true or both false. "Not continuous $\implies$ not differentiable" is the contrapositive, so it is true. (The converse, "continuous $\implies$ differentiable", is false: $|x|$ at $0$.)`],
    ],
    check: { kind: "manual", note: "Contrapositive of: differentiable implies continuous." },
  },
  {
    n: "tf13", d: "C", c: ["tf-derivatives"],
    q: TF + t`

$\dfrac{d}{dx}\ln(5x)=\dfrac5x$`,
    hints: [t`Use the chain rule, or first write $\ln(5x)=\ln5+\ln x$.`],
    a: t`False. $\dfrac{d}{dx}\ln(5x)=\dfrac{1}{5x}\cdot5=\dfrac1x$. (Also: $\ln(5x)=\ln5+\ln x$, and $\ln5$ is a constant.)`,
    steps: [
      ["Chain rule", t`$\dfrac{d}{dx}\ln(5x)=\dfrac{1}{5x}\cdot5=\dfrac1x$`],
      ["Another way", t`$\ln(5x)=\ln5+\ln x$, whose derivative is $0+\dfrac1x$.`],
    ],
    check: { kind: "derivative", expr: "log(5*x)", value: "1/x" },
  },
  {
    n: "tf14", d: "C", c: ["tf-derivatives"],
    q: TF + t`

$\dfrac{d}{dx}\sin\left(x^2\right)=\cos\left(x^2\right)$`,
    hints: [t`The inside function is $x^2$. What does the chain rule add?`],
    a: t`False. By the chain rule, $\dfrac{d}{dx}\sin\left(x^2\right)=\cos\left(x^2\right)\cdot2x$.`,
    steps: [
      ["Chain rule", t`Outside: $\sin u$, with derivative $\cos u$. Inside: $u=x^2$, with derivative $2x$.`],
      ["Answer", t`$\dfrac{d}{dx}\sin\left(x^2\right)=2x\cos\left(x^2\right)$. The statement forgets the factor $2x$.`],
    ],
    check: { kind: "derivative", expr: "sin(x**2)", value: "2*x*cos(x**2)" },
  },
  {
    n: "tf15", d: "C", c: ["tf-derivatives"],
    q: TF + t`

If $f$ and $g$ are differentiable, then $\left(f(x)g(x)\right)'=f'(x)\,g'(x)$.`,
    hints: [t`Try $f(x)=g(x)=x$.`],
    a: t`False. The product rule is $(fg)'=f'g+fg'$. With $f(x)=g(x)=x$: $(x\cdot x)'=2x$, but $f'g'=1\cdot1=1$.`,
    steps: [
      ["Counterexample", t`$f(x)=g(x)=x$: $(fg)'=\left(x^2\right)'=2x$, while $f'(x)g'(x)=1$.`],
      ["The right rule", t`$(fg)'=f'g+fg'$, the product rule.`],
    ],
    check: { kind: "value", expr: "diff(x*sin(x), x)", value: "sin(x) + x*cos(x)" },
  },
  {
    n: "tf16", d: "C", c: ["tf-derivatives"],
    q: TF + t`

$\dfrac{d}{dx}\tan^{-1}x=\dfrac{1}{1+x^2}$`,
    hints: [t`Differentiate $\tan y=x$ implicitly, then use $\sec^2y=1+\tan^2y$.`],
    a: t`True. If $y=\tan^{-1}x$, then $\tan y=x$, so $\sec^2y\cdot y'=1$ and $y'=\dfrac{1}{\sec^2y}=\dfrac{1}{1+\tan^2y}=\dfrac{1}{1+x^2}$.`,
    steps: [
      ["Implicit", t`$y=\tan^{-1}x$ means $\tan y=x$. Differentiate: $\sec^2y\cdot y'=1$.`],
      ["Simplify", t`$y'=\dfrac{1}{\sec^2y}=\dfrac{1}{1+\tan^2y}=\dfrac{1}{1+x^2}$`],
    ],
    check: { kind: "derivative", expr: "atan(x)", value: "1/(1 + x**2)" },
  },
  {
    n: "tf17", d: "C", c: ["tf-derivatives"],
    q: TF + t`

The tangent line to $y=x^3$ at $x=1$ is $y=3x-2$.`,
    hints: [t`Find the point and the slope $y'(1)$, then use point-slope form.`],
    a: t`True. The point is $(1,1)$ and the slope is $3(1)^2=3$, so the tangent line is $y-1=3(x-1)$, that is $y=3x-2$.`,
    steps: [
      ["Point and slope", t`$y(1)=1$ and $y'=3x^2$, so $y'(1)=3$.`],
      ["The line", t`$y-1=3(x-1)$, so $y=3x-2$.`],
    ],
    check: [
      { kind: "value", expr: "diff(x**3, x).subs(x, 1)", value: "3" },
      { kind: "ivp", df: "3", F: "3*x - 2", x0: "1", y0: "1" },
    ],
  },
  {
    n: "tf18", d: "C", c: ["tf-derivatives"],
    q: TF + t`

$\dfrac{d}{dx}2^x=x\cdot2^{x-1}$`,
    hints: [t`The power rule is for $x^n$ (variable base, constant exponent). $2^x$ has a constant base and a variable exponent.`],
    a: t`False. $2^x$ is an exponential function: $\dfrac{d}{dx}2^x=2^x\ln2$. The formula $nx^{n-1}$ is for powers $x^n$.`,
    steps: [
      ["Which rule", t`The variable is in the exponent, so use $\dfrac{d}{dx}a^x=a^x\ln a$.`],
      ["Answer", t`$\dfrac{d}{dx}2^x=2^x\ln2$. (At $x=0$: $\ln2\approx0.69$, while $x\cdot2^{x-1}$ gives $0$.)`],
    ],
    check: { kind: "derivative", expr: "2**x", value: "2**x*log(2)" },
  },
  {
    n: "tf19", d: "C", c: ["tf-derivatives"],
    q: TF + t`

If $x^2+y^2=25$, then $\dfrac{dy}{dx}=-\dfrac xy$.`,
    hints: [t`Differentiate both sides with respect to $x$, treating $y$ as a function of $x$.`],
    a: t`True. $2x+2y\,\dfrac{dy}{dx}=0$, so $\dfrac{dy}{dx}=-\dfrac xy$ (wherever $y\ne0$).`,
    steps: [
      ["Differentiate", t`$\dfrac{d}{dx}\left(x^2+y^2\right)=2x+2y\,y'$ and $\dfrac{d}{dx}25=0$.`],
      ["Solve", t`$2x+2yy'=0$, so $y'=-\dfrac xy$ for $y\ne0$.`],
    ],
    check: { kind: "value", expr: "-diff(x**2 + y**2, x)/diff(x**2 + y**2, y)", value: "-x/y" },
  },
  {
    n: "tf20", d: "C", c: ["tf-derivatives"],
    q: TF + t`

$\dfrac{d}{dx}\cos^{-1}x=\dfrac{1}{\sqrt{1-x^2}}$`,
    hints: [t`$\cos^{-1}x$ decreases on $[-1,1]$. What sign must its derivative have?`],
    a: t`False. $\dfrac{d}{dx}\cos^{-1}x=-\dfrac{1}{\sqrt{1-x^2}}$. The formula without the minus sign is the derivative of $\sin^{-1}x$.`,
    steps: [
      ["Implicit", t`$y=\cos^{-1}x$ means $\cos y=x$ with $0\le y\le\pi$. Differentiate: $-\sin y\cdot y'=1$, so $y'=-\dfrac{1}{\sin y}$.`],
      ["Simplify", t`On $[0,\pi]$, $\sin y\ge0$, so $\sin y=\sqrt{1-\cos^2y}=\sqrt{1-x^2}$ and $y'=-\dfrac{1}{\sqrt{1-x^2}}$. (It must be negative: $\cos^{-1}x$ is decreasing.)`],
    ],
    check: { kind: "derivative", expr: "acos(x)", value: "-1/sqrt(1 - x**2)" },
  },

  // ---------- Chapter 4: applications of derivatives ----------
  {
    n: "tf21", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f$ is continuous at $c$ and $f'$ changes from positive to negative at $c$, then $f$ has a local maximum at $c$.`,
    hints: [t`What does the First Derivative Test say?`],
    a: t`True. This is the First Derivative Test: $f$ increases up to $c$ and decreases after it, so $f(c)$ is a local maximum.`,
    steps: [
      ["Increasing, then decreasing", t`$f'>0$ just left of $c$: $f$ is rising. $f'<0$ just right of $c$: $f$ is falling.`],
      ["Conclusion", t`So $f(c)$ is at least every nearby value: a local maximum. This works even if $f'(c)$ doesn't exist, as for $f(x)=-|x|$ at $0$.`],
    ],
    check: { kind: "manual", note: "The First Derivative Test." },
  },
  {
    n: "tf22", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f''(c)=0$, then $f$ has an inflection point at $x=c$.`,
    hints: [t`An inflection point needs the concavity to change. Try $f(x)=x^4$ at $c=0$.`],
    a: t`False. The concavity must change at $c$. For $f(x)=x^4$, $f''(0)=0$, but $f''(x)=12x^2\ge0$ on both sides, so the graph is concave up on both sides and there is no inflection point.`,
    steps: [
      ["Counterexample", t`$f(x)=x^4$: $f''(x)=12x^2$, so $f''(0)=0$.`],
      ["No change", t`$f''>0$ for $x<0$ and for $x>0$: concave up on both sides, so $(0,0)$ is not an inflection point (it is the minimum).`],
    ],
    check: [
      { kind: "value", expr: "diff(x**4, x, 2).subs(x, 0)", value: "0" },
      { kind: "derivative", expr: "diff(x**4, x)", value: "12*x**2" },
    ],
  },
  {
    n: "tf23", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f$ is continuous on a closed interval $[a,b]$, then $f$ has both an absolute maximum and an absolute minimum on $[a,b]$.`,
    hints: [t`Which theorem is this?`],
    a: t`True. This is the Extreme Value Theorem. It is why the closed interval method (check the critical points and the endpoints) always finds the absolute extrema.`,
    steps: [
      ["The theorem", t`The Extreme Value Theorem: continuous on a closed, bounded interval $\implies$ an absolute maximum and an absolute minimum are attained.`],
      ["Both hypotheses matter", t`On an open interval it can fail ($f(x)=x$ on $(0,1)$ has neither), and so it can for a discontinuous $f$.`],
    ],
    check: { kind: "manual", note: "The Extreme Value Theorem." },
  },
  {
    n: "tf24", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f$ is continuous on $[a,b]$, differentiable on $(a,b)$, and $f(a)=f(b)$, then $f'(c)=0$ for some $c$ in $(a,b)$.`,
    hints: [t`This is a named theorem, a special case of the Mean Value Theorem.`],
    a: t`True. This is Rolle's Theorem: the average slope $\dfrac{f(b)-f(a)}{b-a}$ is $0$, so the Mean Value Theorem gives a $c$ with $f'(c)=0$.`,
    steps: [
      ["Rolle's Theorem", t`The hypotheses are exactly those of Rolle's Theorem, so there is a $c$ in $(a,b)$ with $f'(c)=0$.`],
      ["Through the MVT", t`The Mean Value Theorem gives $f'(c)=\dfrac{f(b)-f(a)}{b-a}=\dfrac{0}{b-a}=0$.`],
    ],
    check: { kind: "manual", note: "Rolle's Theorem." },
  },
  {
    n: "tf25", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f$ is increasing on an interval, then $f'(x)>0$ for every $x$ in that interval.`,
    hints: [t`Try $f(x)=x^3$ at $x=0$.`],
    a: t`False. $f(x)=x^3$ is increasing on $(-\infty,\infty)$, but $f'(0)=0$. (The true direction is the other one: $f'>0$ on an interval $\implies$ $f$ is increasing there.)`,
    steps: [
      ["Counterexample", t`$f(x)=x^3$ is increasing everywhere: $a<b\implies a^3<b^3$.`],
      ["The derivative", t`$f'(x)=3x^2$, so $f'(0)=0$, not $>0$.`],
    ],
    check: { kind: "value", expr: "diff(x**3, x).subs(x, 0)", value: "0" },
  },
  {
    n: "tf26", d: "C", c: ["tf-applications"],
    q: TF + t`

The linear approximation of $\sqrt x$ at $x=4$ gives an overestimate of $\sqrt{4.1}$.`,
    hints: [t`Is $\sqrt x$ concave up or concave down? Where does the tangent line lie relative to the graph?`],
    a: t`True. $\sqrt x$ is concave down ($f''(x)=-\frac14x^{-3/2}<0$), so its tangent lines lie above the graph. $L(4.1)=2+\frac14(0.1)=2.025$, while $\sqrt{4.1}\approx2.0248$.`,
    steps: [
      ["The tangent line", t`$f(4)=2$ and $f'(4)=\dfrac{1}{2\sqrt4}=\dfrac14$, so $L(x)=2+\dfrac14(x-4)$ and $L(4.1)=2.025$.`],
      ["Concavity", t`$f''(x)=-\dfrac14x^{-3/2}<0$: concave down, so the tangent line is above the curve and $L$ overestimates. Indeed $\sqrt{4.1}\approx2.0248<2.025$.`],
    ],
    check: [
      { kind: "value", expr: "diff(sqrt(x), x, 2).subs(x, 4)", value: "-1/32" },
      { kind: "value", expr: "2 + diff(sqrt(x), x).subs(x, 4)*Rational(1, 10)", value: "81/40" },
    ],
  },
  {
    n: "tf27", d: "C", c: ["tf-applications"],
    q: TF + t`

Newton's method always converges to a root as long as $f'(x_0)\ne0$.`,
    hints: [t`Try $f(x)=x^3-2x+2$ with $x_0=0$ and compute $x_1$ and $x_2$.`],
    a: t`False. For $f(x)=x^3-2x+2$ and $x_0=0$: $x_1=1$ and $x_2=0$, so the iterates bounce between $0$ and $1$ forever and never approach the root (near $-1.77$).`,
    steps: [
      ["The formula", t`$x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}$ with $f'(x)=3x^2-2$.`],
      ["Iterate", t`$x_1=0-\dfrac{2}{-2}=1$ and $x_2=1-\dfrac{1}{1}=0$. Then $x_3=1$, $x_4=0$, ...: a cycle, even though $f'\ne0$ at every iterate.`],
    ],
    check: [
      { kind: "value", expr: "0 - (0**3 - 2*0 + 2)/(3*0**2 - 2)", value: "1" },
      { kind: "value", expr: "1 - (1**3 - 2*1 + 2)/(3*1**2 - 2)", value: "0" },
    ],
  },
  {
    n: "tf28", d: "C", c: ["tf-applications"],
    q: TF + t`

$\displaystyle\lim_{x\to\infty}\frac{3x^2+1}{x^2-5x}=3$`,
    hints: [t`Divide the top and the bottom by $x^2$, the highest power in the denominator.`],
    a: t`True. $\dfrac{3x^2+1}{x^2-5x}=\dfrac{3+\frac1{x^2}}{1-\frac5x}\to\dfrac31=3$. Equal degrees: the limit is the ratio of the leading coefficients.`,
    steps: [
      ["Divide by x²", t`$\dfrac{3x^2+1}{x^2-5x}=\dfrac{3+\frac1{x^2}}{1-\frac5x}$`],
      ["Limit", t`$\dfrac1{x^2}\to0$ and $\dfrac5x\to0$, so the limit is $\dfrac31=3$.`],
    ],
    check: { kind: "value", expr: "limit((3*x**2 + 1)/(x**2 - 5*x), x, oo)", value: "3" },
  },
  {
    n: "tf29", d: "C", c: ["tf-applications"],
    q: TF + t`

Every function that is continuous on $(-\infty,\infty)$ has an absolute maximum.`,
    hints: [t`The Extreme Value Theorem needs a closed, bounded interval. Try $f(x)=x$.`],
    a: t`False. $f(x)=x$ is continuous everywhere but has no largest value. The Extreme Value Theorem only applies on a closed, bounded interval $[a,b]$.`,
    steps: [
      ["Counterexample", t`$f(x)=x$ is continuous on $(-\infty,\infty)$, and for any value $f(c)=c$, $f(c+1)$ is bigger.`],
      ["Why the EVT doesn't apply", t`$(-\infty,\infty)$ is not a closed, bounded interval. (Even a bounded function can fail: $\tan^{-1}x$ approaches $\frac\pi2$ but never reaches it.)`],
    ],
    check: { kind: "manual", note: "f(x) = x is unbounded above; the EVT needs a closed bounded interval." },
  },
  {
    n: "tf30", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f$ is continuous and has a local maximum at $x=c$, then $f'(c)=0$.`,
    hints: [t`What if the graph has a corner at $c$? Try $f(x)=-|x|$.`],
    a: t`False. $f'(c)$ might not exist. $f(x)=-|x|$ has a maximum at $0$, but $f'(0)$ does not exist (a corner). Fermat's Theorem needs $f'(c)$ to exist: local extrema happen at critical points, where $f'(c)=0$ or $f'(c)$ does not exist.`,
    steps: [
      ["Counterexample", t`$f(x)=-|x|$ is continuous, and $f(0)=0\ge f(x)$ for every $x$: a maximum at $0$.`],
      ["No derivative", t`The slope is $1$ to the left of $0$ and $-1$ to the right, so $f'(0)$ does not exist; in particular it isn't $0$.`],
      ["The true statement", t`Fermat's Theorem: if $f$ has a local extremum at $c$ and $f'(c)$ exists, then $f'(c)=0$. That is why you check both kinds of critical points.`],
    ],
    check: [
      { kind: "value", expr: "limit(-Abs(x)/x, x, 0, '-')", value: "1" },
      { kind: "value", expr: "limit(-Abs(x)/x, x, 0, '+')", value: "-1" },
    ],
  },
  {
    // Added with the practice finals (concavity), so it is numbered after the Chapter 5 statements.
    n: "tf41", d: "C", c: ["tf-applications"],
    q: TF + t`

If $f''(x)>0$ for every $x$ in $(a,b)$, then $f'$ is increasing on $(a,b)$.`,
    hints: [t`$f''$ is the derivative of $f'$. What does a positive derivative say about a function?`],
    a: t`True. $f''$ is the derivative of $f'$, and a function with a positive derivative on an interval is increasing there. So $f'$ is increasing on $(a,b)$: the slopes of $f$ keep growing, which is what concave up means.`,
    steps: [
      ["Apply the test to f′", t`The increasing test: if $g'(x)>0$ on an interval, then $g$ is increasing there. Use it with $g=f'$, whose derivative is $g'=f''>0$.`],
      ["Meaning", t`The slope of $f$ increases from left to right, so the graph of $f$ bends upward: concave up. For example, $f(x)=x^2$ has $f''=2>0$ and $f'(x)=2x$ increasing.`],
    ],
    check: [
      { kind: "derivative", expr: "x**2", value: "2*x" },
      { kind: "derivative", expr: "2*x", value: "2" },
    ],
  },

  // ---------- Chapter 5: integrals ----------
  {
    n: "tf31", d: "C", c: ["tf-integrals"],
    q: TF + t`

If $m\le f(x)\le M$ for every $x$ in $[a,b]$, then $\displaystyle m(b-a)\le\int_a^bf(x)\,dx\le M(b-a)$.`,
    hints: [t`Integrate each part of $m\le f(x)\le M$ over $[a,b]$. What is $\int_a^bm\,dx$?`],
    a: t`True. Integrals preserve inequalities, and $\displaystyle\int_a^bm\,dx=m(b-a)$, $\displaystyle\int_a^bM\,dx=M(b-a)$. In pictures: the area under $f$ lies between the rectangles of heights $m$ and $M$.`,
    steps: [
      ["Compare integrals", t`If $g\le h$ on $[a,b]$, then $\int_a^bg\le\int_a^bh$. Apply it to $m\le f\le M$.`],
      ["Constants", t`$\displaystyle\int_a^bm\,dx=m(b-a)$ and $\displaystyle\int_a^bM\,dx=M(b-a)$, which gives the statement.`],
    ],
    check: { kind: "manual", note: "Comparison property of definite integrals." },
  },
  {
    n: "tf32", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_0^\pi\sin x\,dx=0$`,
    hints: [t`Is $\sin x$ ever negative on $[0,\pi]$?`],
    a: t`False. $\sin x\ge0$ on $[0,\pi]$, so the integral is a positive area: $\Big[-\cos x\Big]_0^\pi=1+1=2$.`,
    steps: [
      ["Sign", t`$\sin x\ge0$ on $[0,\pi]$ (and positive inside), so no area cancels.`],
      ["Evaluate", t`$\displaystyle\int_0^\pi\sin x\,dx=\Big[-\cos x\Big]_0^\pi=-\cos\pi+\cos0=2$. (It is $\displaystyle\int_0^{2\pi}\sin x\,dx$ that is $0$.)`],
    ],
    check: { kind: "definite", f: "sin(x)", a: "0", b: "pi", value: "2" },
  },
  {
    n: "tf33", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_{-2}^{2}\left(x^3+1\right)dx=4$`,
    hints: [t`$x^3$ is odd, so its integral over $[-2,2]$ is $0$.`],
    a: t`True. $\displaystyle\int_{-2}^2x^3\,dx=0$ because $x^3$ is odd, and $\displaystyle\int_{-2}^21\,dx=4$.`,
    steps: [
      ["Split", t`$\displaystyle\int_{-2}^2\left(x^3+1\right)dx=\int_{-2}^2x^3\,dx+\int_{-2}^21\,dx$`],
      ["Evaluate", t`$\displaystyle\int_{-2}^2x^3\,dx=\left[\frac{x^4}4\right]_{-2}^2=4-4=0$ and $\displaystyle\int_{-2}^21\,dx=4$. Total: $4$.`],
    ],
    check: { kind: "definite", f: "x**3 + 1", a: "-2", b: "2", value: "4" },
  },
  {
    n: "tf34", d: "C", c: ["tf-integrals"],
    q: TF + t`

If $f$ is continuous on $[a,b]$ and $F'=f$, then $\displaystyle\int_a^bf(x)\,dx=F(a)-F(b)$.`,
    hints: [t`Check it on $\displaystyle\int_0^3x^2\,dx$ with $F(x)=\dfrac{x^3}3$.`],
    a: t`False. The Fundamental Theorem of Calculus says $\displaystyle\int_a^bf(x)\,dx=F(b)-F(a)$: top limit minus bottom limit. For $\displaystyle\int_0^3x^2\,dx$, $F(3)-F(0)=9$, but $F(0)-F(3)=-9$.`,
    steps: [
      ["The theorem", t`FTC Part 2: $\displaystyle\int_a^bf(x)\,dx=F(b)-F(a)$.`],
      ["Counterexample", t`$\displaystyle\int_0^3x^2\,dx=\left[\frac{x^3}3\right]_0^3=9-0=9$, while $F(0)-F(3)=-9$. The statement has the order backwards.`],
    ],
    check: { kind: "definite", f: "x**2", a: "0", b: "3", value: "9" },
  },
  {
    n: "tf35", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\frac{d}{dx}\int_x^3e^{t^2}\,dt=e^{x^2}$`,
    hints: [t`Here $x$ is the lower limit. Flip the limits first: $\displaystyle\int_x^3=-\int_3^x$.`],
    a: t`False. $\displaystyle\int_x^3e^{t^2}\,dt=-\int_3^xe^{t^2}\,dt$, so by FTC Part 1 its derivative is $-e^{x^2}$.`,
    steps: [
      ["Flip the limits", t`$\displaystyle\int_x^3e^{t^2}\,dt=-\int_3^xe^{t^2}\,dt$`],
      ["FTC Part 1", t`$\displaystyle\frac{d}{dx}\left[-\int_3^xe^{t^2}\,dt\right]=-e^{x^2}$. The sign is wrong in the statement.`],
    ],
    check: { kind: "value", expr: "diff(Integral(exp(t**2), (t, x, 3)), x)", value: "-exp(x**2)" },
  },
  {
    n: "tf36", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_1^4\frac{dx}{\sqrt x}=2$`,
    hints: [t`$\dfrac{1}{\sqrt x}=x^{-1/2}$. Use the power rule.`],
    a: t`True. $\displaystyle\int_1^4x^{-1/2}\,dx=\Big[2\sqrt x\Big]_1^4=4-2=2$.`,
    steps: [
      ["Antiderivative", t`$\displaystyle\int x^{-1/2}\,dx=\frac{x^{1/2}}{1/2}+C=2\sqrt x+C$`],
      ["Evaluate", t`$2\sqrt4-2\sqrt1=4-2=2$`],
    ],
    check: { kind: "definite", f: "1/sqrt(x)", a: "1", b: "4", value: "2" },
  },
  {
    n: "tf37", d: "C", c: ["tf-integrals"],
    q: TF + t`

For $f(x)=x^2$ on $[0,2]$, the right-endpoint sum with $n=4$ is $R_4=\dfrac{15}4$.`,
    hints: [t`$\Delta x=\dfrac{2-0}4=\dfrac12$. The right endpoints are $\dfrac12$, $1$, $\dfrac32$ and $2$.`],
    a: t`True. $R_4=\dfrac12\left[\left(\dfrac12\right)^2+1^2+\left(\dfrac32\right)^2+2^2\right]=\dfrac12\cdot\dfrac{15}2=\dfrac{15}4$.`,
    steps: [
      ["Pieces", t`$\Delta x=\dfrac12$; right endpoints $x_i=\dfrac12,1,\dfrac32,2$.`],
      ["Sum", t`$R_4=\dfrac12\left(\dfrac14+1+\dfrac94+4\right)=\dfrac12\cdot\dfrac{15}2=\dfrac{15}4=3.75$. (It overestimates $\displaystyle\int_0^2x^2\,dx=\frac83$, since $x^2$ is increasing there.)`],
    ],
    check: { kind: "value", expr: "Rational(1, 2)*(Rational(1, 2)**2 + 1**2 + Rational(3, 2)**2 + 2**2)", value: "15/4" },
  },
  {
    n: "tf38", d: "C", c: ["tf-integrals"],
    q: TF + t`

If $v(t)$ is the velocity of an object, then $\displaystyle\int_a^bv(t)\,dt$ is the total distance it travels from $t=a$ to $t=b$.`,
    hints: [t`What happens to the integral when the object moves backward? Try $v(t)=t-1$ on $[0,2]$.`],
    a: t`False. $\displaystyle\int_a^bv(t)\,dt$ is the displacement (net change in position); backward motion counts as negative. The total distance is $\displaystyle\int_a^b|v(t)|\,dt$. For $v(t)=t-1$ on $[0,2]$, the displacement is $0$ but the distance is $1$.`,
    steps: [
      ["Displacement", t`$\displaystyle\int_0^2(t-1)\,dt=\left[\frac{t^2}2-t\right]_0^2=0$: the object ends where it started.`],
      ["Distance", t`It moved backward $\frac12$ on $[0,1]$ and forward $\frac12$ on $[1,2]$, so the distance is $\displaystyle\int_0^2|t-1|\,dt=1$.`],
    ],
    check: [
      { kind: "definite", f: "t - 1", a: "0", b: "2", value: "0", var: "t" },
      { kind: "definite", f: "Abs(t - 1)", a: "0", b: "2", value: "1", var: "t" },
    ],
  },
  {
    n: "tf39", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int xe^{x^2}\,dx=\frac12e^{x^2}+C$`,
    hints: [t`Let $u=x^2$, or differentiate the right side and compare.`],
    a: t`True. With $u=x^2$, $du=2x\,dx$: $\displaystyle\int xe^{x^2}\,dx=\frac12\int e^u\,du=\frac12e^{x^2}+C$. (Check: $\dfrac{d}{dx}\dfrac12e^{x^2}=\dfrac12e^{x^2}\cdot2x=xe^{x^2}$.)`,
    steps: [
      ["Substitute", t`$u=x^2$, $du=2x\,dx$, so $x\,dx=\dfrac12du$.`],
      ["Integrate", t`$\displaystyle\frac12\int e^u\,du=\frac12e^u+C=\frac12e^{x^2}+C$`],
    ],
    check: { kind: "antiderivative", f: "x*exp(x**2)", F: "exp(x**2)/2" },
  },
  {
    n: "tf40", d: "C", c: ["tf-integrals"],
    q: TF + t`

$\displaystyle\int_0^1e^{2x}\,dx=e^2-1$`,
    hints: [t`Differentiate $e^{2x}$: you get $2e^{2x}$. So what is an antiderivative of $e^{2x}$?`],
    a: t`False. An antiderivative of $e^{2x}$ is $\dfrac12e^{2x}$ (differentiating brings out a $2$ by the chain rule), so $\displaystyle\int_0^1e^{2x}\,dx=\left[\frac12e^{2x}\right]_0^1=\frac{e^2-1}2$.`,
    steps: [
      ["Antiderivative", t`$\dfrac{d}{dx}\left(\dfrac12e^{2x}\right)=\dfrac12\cdot2e^{2x}=e^{2x}$, so use $\dfrac12e^{2x}$ (or substitute $u=2x$, $du=2\,dx$).`],
      ["Evaluate", t`$\left[\dfrac12e^{2x}\right]_0^1=\dfrac12e^2-\dfrac12=\dfrac{e^2-1}2\approx3.19$: half of $e^2-1$.`],
    ],
    check: { kind: "definite", f: "exp(2*x)", a: "0", b: "1", value: "(exp(2) - 1)/2" },
  },
]);
