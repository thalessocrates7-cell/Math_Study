import { sectionProblems, t } from "../helpers";

// Final Exam Test, F4: differentiation rules (chain rule, trig and inverse trig, exponentials and
// logs, implicit and logarithmic differentiation, inverse functions, higher derivatives).
// The instructor's review sheets have no problems on this topic, so every problem here is original.

export default sectionProblems("F4", [
  {
    n: "v1", d: "C", c: ["chain-rule", "trig-derivatives"],
    q: t`Find $\dfrac{dy}{dx}$.
$$y=\sin^3\left(4x^2+1\right)$$`,
    hints: [
      t`$y=\left[\sin\left(4x^2+1\right)\right]^3$ has three layers. From the outside in: the cube, the sine, then $4x^2+1$.`,
      t`Chain rule: $3\sin^2(\cdot)\cdot\cos(\cdot)\cdot8x$.`,
    ],
    a: t`$\dfrac{dy}{dx}=24x\sin^2\left(4x^2+1\right)\cos\left(4x^2+1\right)$`,
    steps: [
      ["The layers", t`$y=u^3$ with $u=\sin v$ and $v=4x^2+1$.`],
      ["Each derivative", t`$\dfrac{dy}{du}=3u^2$, $\dfrac{du}{dv}=\cos v$, $\dfrac{dv}{dx}=8x$.`],
      ["Multiply", t`$\dfrac{dy}{dx}=3\sin^2\left(4x^2+1\right)\cdot\cos\left(4x^2+1\right)\cdot8x=24x\sin^2\left(4x^2+1\right)\cos\left(4x^2+1\right)$`],
    ],
    check: { kind: "derivative", expr: "sin(4*x**2 + 1)**3", value: "24*x*sin(4*x**2 + 1)**2*cos(4*x**2 + 1)" },
  },
  {
    n: "v2", d: "C", c: ["exp-log", "chain-rule"],
    q: t`Find $\dfrac{dy}{dx}$. Simplify with the laws of logarithms first.
$$y=\ln\left(\frac{x^2+1}{\sqrt{2x-1}}\right)$$`,
    hints: [
      t`$\ln\dfrac AB=\ln A-\ln B$ and $\ln\sqrt B=\dfrac12\ln B$.`,
      t`So $y=\ln\left(x^2+1\right)-\dfrac12\ln(2x-1)$. Differentiate each term with $\dfrac{d}{dx}\ln u=\dfrac{u'}{u}$.`,
    ],
    a: t`$\dfrac{dy}{dx}=\dfrac{2x}{x^2+1}-\dfrac{1}{2x-1}$`,
    steps: [
      ["Expand", t`$y=\ln\left(x^2+1\right)-\dfrac12\ln(2x-1)$, for $x>\frac12$.`],
      ["Differentiate", t`$\dfrac{d}{dx}\ln\left(x^2+1\right)=\dfrac{2x}{x^2+1}$ and $\dfrac{d}{dx}\left[\dfrac12\ln(2x-1)\right]=\dfrac12\cdot\dfrac{2}{2x-1}=\dfrac{1}{2x-1}$.`],
      ["Answer", t`$\dfrac{dy}{dx}=\dfrac{2x}{x^2+1}-\dfrac{1}{2x-1}$`],
    ],
    check: { kind: "derivative", expr: "log((x**2 + 1)/sqrt(2*x - 1))", value: "2*x/(x**2 + 1) - 1/(2*x - 1)" },
  },
  {
    n: "v3", d: "C", c: ["trig-derivatives", "chain-rule"],
    q: t`Find $\dfrac{dy}{dx}$ and simplify.
$$y=x\sin^{-1}x+\sqrt{1-x^2}$$`,
    hints: [
      t`Product rule on $x\sin^{-1}x$, using $\dfrac{d}{dx}\sin^{-1}x=\dfrac{1}{\sqrt{1-x^2}}$.`,
      t`$\dfrac{d}{dx}\sqrt{1-x^2}=\dfrac{-x}{\sqrt{1-x^2}}$. Two terms cancel.`,
    ],
    a: t`$\dfrac{dy}{dx}=\sin^{-1}x$`,
    steps: [
      ["Product rule", t`$\dfrac{d}{dx}\left[x\sin^{-1}x\right]=\sin^{-1}x+\dfrac{x}{\sqrt{1-x^2}}$`],
      ["Chain rule", t`$\dfrac{d}{dx}\sqrt{1-x^2}=\dfrac{-2x}{2\sqrt{1-x^2}}=-\dfrac{x}{\sqrt{1-x^2}}$`],
      ["Add", t`$\dfrac{dy}{dx}=\sin^{-1}x+\dfrac{x}{\sqrt{1-x^2}}-\dfrac{x}{\sqrt{1-x^2}}=\sin^{-1}x$`],
    ],
    check: { kind: "derivative", expr: "x*asin(x) + sqrt(1 - x**2)", value: "asin(x)" },
  },
  {
    n: "v4", d: "C", c: ["implicit"],
    q: t`Find the equation of the tangent line to the curve $x^2+xy+y^2=7$ at the point $(1,2)$.`,
    hints: [
      t`Differentiate both sides with respect to $x$, treating $y$ as a function of $x$: $\dfrac{d}{dx}(xy)=y+xy'$.`,
      t`$2x+y+xy'+2yy'=0$. Solve for $y'$, then plug in $(1,2)$.`,
    ],
    a: t`$y=-\dfrac45x+\dfrac{14}5$ (that is, $y-2=-\dfrac45(x-1)$)`,
    steps: [
      ["Check the point", t`$1+2+4=7$, so $(1,2)$ is on the curve.`],
      ["Differentiate", t`$2x+\left(y+xy'\right)+2yy'=0$`],
      ["Solve for y′", t`$y'(x+2y)=-(2x+y)$, so $y'=-\dfrac{2x+y}{x+2y}$.`],
      ["Slope at (1, 2)", t`$y'=-\dfrac{2+2}{1+4}=-\dfrac45$`],
      ["The line", t`$y-2=-\dfrac45(x-1)$, so $y=-\dfrac45x+\dfrac{14}5$.`],
    ],
    check: [
      { kind: "value", expr: "-diff(x**2 + x*y + y**2, x)/diff(x**2 + x*y + y**2, y)", value: "-(2*x + y)/(x + 2*y)" },
      { kind: "ivp", df: "-4/5", F: "-4*x/5 + 14/5", x0: "1", y0: "2" },
    ],
  },
  {
    n: "v5", d: "Ch", c: ["log-diff"],
    q: t`Use logarithmic differentiation to find $\dfrac{dy}{dx}$ for $x>0$.
$$y=x^{\sqrt x}$$`,
    hints: [
      t`Neither the power rule nor the exponential rule applies: both the base and the exponent change. Take $\ln$ of both sides: $\ln y=\sqrt x\,\ln x$.`,
      t`Differentiate: $\dfrac{y'}{y}=\dfrac{\ln x}{2\sqrt x}+\dfrac{\sqrt x}{x}$. Then multiply by $y=x^{\sqrt x}$.`,
    ],
    a: t`$\dfrac{dy}{dx}=x^{\sqrt x}\left(\dfrac{\ln x}{2\sqrt x}+\dfrac{1}{\sqrt x}\right)=x^{\sqrt x}\,\dfrac{\ln x+2}{2\sqrt x}$`,
    steps: [
      ["Take logs", t`$\ln y=\ln\left(x^{\sqrt x}\right)=\sqrt x\,\ln x$`],
      ["Differentiate", t`$\dfrac1y\,y'=\dfrac{1}{2\sqrt x}\ln x+\sqrt x\cdot\dfrac1x=\dfrac{\ln x}{2\sqrt x}+\dfrac{1}{\sqrt x}$`],
      ["Solve for y′", t`$y'=x^{\sqrt x}\,\dfrac{\ln x+2}{2\sqrt x}$`],
    ],
    check: { kind: "derivative", expr: "x**sqrt(x)", value: "x**sqrt(x)*(log(x) + 2)/(2*sqrt(x))" },
  },
  {
    n: "v6", d: "C", c: ["inverse-functions"],
    q: t`Let $f(x)=x^3+2x+1$. Find $\left(f^{-1}\right)'(4)$.`,
    hints: [
      t`$\left(f^{-1}\right)'(b)=\dfrac{1}{f'(a)}$, where $f(a)=b$. First find the $a$ with $f(a)=4$.`,
      t`Try small integers: $f(1)=4$.`,
    ],
    a: t`$\left(f^{-1}\right)'(4)=\dfrac15$`,
    steps: [
      ["Find a", t`$f(1)=1+2+1=4$, so $f^{-1}(4)=1$.`],
      ["Derivative of f", t`$f'(x)=3x^2+2$, so $f'(1)=5$.`],
      ["Inverse function rule", t`$\left(f^{-1}\right)'(4)=\dfrac{1}{f'\left(f^{-1}(4)\right)}=\dfrac{1}{f'(1)}=\dfrac15$`],
    ],
    check: [
      { kind: "value", expr: "1**3 + 2*1 + 1", value: "4" },
      { kind: "value", expr: "1/diff(x**3 + 2*x + 1, x).subs(x, 1)", value: "1/5" },
    ],
  },
  {
    n: "v7", d: "C", c: ["higher-order", "exp-log"],
    q: t`Find the second derivative.
$$y=xe^{2x}$$`,
    hints: [
      t`Use the product rule twice. First: $y'=e^{2x}+2xe^{2x}=(1+2x)e^{2x}$.`,
      t`Differentiate $(1+2x)e^{2x}$ with the product rule again.`,
    ],
    a: t`$y''=4(x+1)e^{2x}$`,
    steps: [
      ["First derivative", t`$y'=e^{2x}+x\cdot2e^{2x}=(1+2x)e^{2x}$`],
      ["Second derivative", t`$y''=2e^{2x}+(1+2x)\cdot2e^{2x}=(2+2+4x)e^{2x}=4(x+1)e^{2x}$`],
    ],
    check: { kind: "derivative", expr: "diff(x*exp(2*x), x)", value: "4*(x + 1)*exp(2*x)" },
  },
  {
    n: "v8", d: "C", c: ["chain-rule"],
    q: t`Use the table to find each derivative.

| $x$ | $f(x)$ | $f'(x)$ | $g(x)$ | $g'(x)$ |
| 1 | 3 | 2 | 2 | 5 |
| 2 | 1 | 4 | 3 | −2 |
| 3 | 2 | −3 | 1 | 6 |

(a) $h'(1)$, where $h(x)=f(g(x))$

(b) $k'(2)$, where $k(x)=f(x)\,[g(x)]^2$

(c) $q'(3)$, where $q(x)=\dfrac{g(f(x))}{x}$`,
    hints: [
      t`(a) Chain rule: $h'(1)=f'(g(1))\cdot g'(1)$. Read $g(1)$ from the table first, then look up $f'$ at that value.`,
      t`(b) Product and chain rules: $k'=f'g^2+f\cdot2g\,g'$. (c) Quotient rule, with the chain rule on top: $q'(x)=\dfrac{g'(f(x))\,f'(x)\cdot x-g(f(x))}{x^2}$.`,
    ],
    a: t`(a) $20$ (b) $24$ (c) $\dfrac53$`,
    steps: [
      ["(a)", t`$h'(1)=f'(g(1))\,g'(1)=f'(2)\cdot5=4\cdot5=20$`],
      ["(b)", t`$k'(x)=f'(x)[g(x)]^2+f(x)\cdot2g(x)g'(x)$, so $k'(2)=4\cdot3^2+1\cdot2\cdot3\cdot(-2)=36-12=24$.`],
      ["(c) The pieces", t`$f(3)=2$, $f'(3)=-3$, $g(f(3))=g(2)=3$ and $g'(f(3))=g'(2)=-2$.`],
      ["(c) Quotient rule", t`$q'(3)=\dfrac{g'(f(3))\,f'(3)\cdot3-g(f(3))}{3^2}=\dfrac{(-2)(-3)(3)-3}{9}=\dfrac{15}{9}=\dfrac53$`],
    ],
    check: [
      { kind: "value", expr: "4*5", value: "20" },
      { kind: "value", expr: "4*3**2 + 1*2*3*(-2)", value: "24" },
      { kind: "value", expr: "((-2)*(-3)*3 - 3)/Rational(9)", value: "5/3" },
    ],
  },
  {
    n: "v9", d: "Ch", c: ["implicit", "higher-order"],
    q: t`Find $\dfrac{d^2y}{dx^2}$ at the point $(3,4)$ on the circle $x^2+y^2=25$.`,
    hints: [
      t`First $y'=-\dfrac xy$ (differentiate implicitly). Then differentiate $-\dfrac xy$ again with the quotient rule, remembering that $y$ is a function of $x$.`,
      t`$y''=-\dfrac{y-xy'}{y^2}$. Plug in $x=3$, $y=4$ and $y'=-\dfrac34$.`,
    ],
    a: t`$\dfrac{d^2y}{dx^2}=-\dfrac{25}{64}$ (on this circle, $y''=-\dfrac{25}{y^3}$ everywhere).`,
    steps: [
      ["First derivative", t`$2x+2yy'=0$, so $y'=-\dfrac xy$. At $(3,4)$: $y'=-\dfrac34$.`],
      ["Second derivative", t`Quotient rule on $-\dfrac xy$, with $y'$ for the derivative of $y$: $y''=-\dfrac{(1)\,y-x\,y'}{y^2}=-\dfrac{y-xy'}{y^2}$.`],
      ["At (3, 4)", t`$y''=-\dfrac{4-3\left(-\frac34\right)}{16}=-\dfrac{25/4}{16}=-\dfrac{25}{64}$`],
      ["In general", t`Substituting $y'=-\dfrac xy$: $y''=-\dfrac{y+\frac{x^2}y}{y^2}=-\dfrac{x^2+y^2}{y^3}=-\dfrac{25}{y^3}$, which is $-\dfrac{25}{64}$ at $y=4$.`],
    ],
    check: [
      { kind: "value", expr: "(diff(-x/y, x) + diff(-x/y, y)*(-x/y)).subs({x: 3, y: 4})", value: "-25/64" },
      { kind: "value", expr: "diff(-x/y, x) + diff(-x/y, y)*(-x/y)", value: "-(x**2 + y**2)/y**3" },
    ],
  },
  {
    n: "v10", d: "C", c: ["trig-derivatives"],
    q: t`Find $f'(x)$ and simplify.
$$f(x)=\frac{\sec x}{1+\tan x}$$`,
    hints: [
      t`Quotient rule, with $\dfrac{d}{dx}\sec x=\sec x\tan x$ and $\dfrac{d}{dx}\tan x=\sec^2x$.`,
      t`Factor $\sec x$ out of the numerator and use $\tan^2x-\sec^2x=-1$.`,
    ],
    a: t`$f'(x)=\dfrac{\sec x\,(\tan x-1)}{(1+\tan x)^2}$`,
    steps: [
      ["Quotient rule", t`$f'(x)=\dfrac{\sec x\tan x\,(1+\tan x)-\sec x\cdot\sec^2x}{(1+\tan x)^2}$`],
      ["Factor", t`The numerator is $\sec x\left(\tan x+\tan^2x-\sec^2x\right)$.`],
      ["Identity", t`$\tan^2x-\sec^2x=-1$, so the numerator is $\sec x\,(\tan x-1)$ and $f'(x)=\dfrac{\sec x\,(\tan x-1)}{(1+\tan x)^2}$.`],
    ],
    check: { kind: "derivative", expr: "sec(x)/(1 + tan(x))", value: "sec(x)*(tan(x) - 1)/(1 + tan(x))**2" },
  },

  // ---------- Conceptual question (practice finals, Part I) ----------
  {
    n: "c1", d: "C", c: ["product-quotient"],
    q: t`A student wrote
$$\frac{d}{dx}\left[x^2\sin x\right]=2x\cos x.$$
Explain the mistake and give the correct derivative.`,
    hints: [t`Is the derivative of a product the product of the derivatives? Which rule applies to $x^2\cdot\sin x$?`],
    a: t`The student multiplied the two derivatives, but the derivative of a product is not the product of the derivatives. By the product rule, $\dfrac{d}{dx}\left[x^2\sin x\right]=2x\sin x+x^2\cos x$.`,
    steps: [
      ["The mistake", t`$2x\cos x$ is $\left(x^2\right)'\cdot(\sin x)'$. That is not a rule: $(fg)'\ne f'g'$.`],
      ["Product rule", t`$(fg)'=f'g+fg'$ with $f=x^2$, $g=\sin x$: $2x\sin x+x^2\cos x$.`],
    ],
    check: { kind: "derivative", expr: "x**2*sin(x)", value: "2*x*sin(x) + x**2*cos(x)" },
  },
]);
