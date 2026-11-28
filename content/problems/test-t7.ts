import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T7: area between curves (OpenStax 6.1, which the site's sections don't cover).
// Problems 22 and 23 are copied from the review sheet (source "professor"). The v-problems are
// original: v1–v4 are the easy-to-hard ladder the walk-throughs use, v5–v8 are exam-style.

export default sectionProblems("T7", [
  {
    n: "p22", d: "Ch", c: ["area-dy"], source: "professor",
    q: t`Find the area between $x=y^3+2y^2+1$ and $x=-y^2+1$. Express answer in exact form.`,
    hints: [
      t`Both curves are written as $x=$ (a function of $y$), so integrate in $y$: area $=\int(\text{right}-\text{left})\,dy$.`,
      t`Set them equal to find where they meet: $y^3+2y^2+1=-y^2+1$ gives $y^3+3y^2=0$, so $y=0$ or $y=-3$.`,
      t`Right minus left is $\left(y^3+2y^2+1\right)-\left(-y^2+1\right)=y^2(y+3)$, which is $\ge0$ on $[-3,0]$.`,
    ],
    a: t`$\dfrac{27}{4}$`,
    steps: [
      ["Intersections", t`$y^3+2y^2+1=-y^2+1\iff y^3+3y^2=0\iff y^2(y+3)=0$, so $y=-3$ and $y=0$.`],
      ["Which curve is on the right", t`$\left(y^3+2y^2+1\right)-\left(-y^2+1\right)=y^2(y+3)\ge0$ for $-3\le y\le0$, so the cubic is on the right.`],
      ["Set up", t`$A=\int_{-3}^{0}\left(y^3+3y^2\right)dy$`],
      ["Evaluate", t`$\left[\frac{y^4}4+y^3\right]_{-3}^{0}=0-\left(\frac{81}4-27\right)=\frac{27}4$`],
    ],
    check: { kind: "definite", f: "y**3 + 3*y**2", a: "-3", b: "0", value: "27/4", var: "y" },
  },
  {
    n: "p23", d: "Ch", c: ["crossing-curves", "area-dx"], source: "professor",
    q: t`Find the area bounded between $y=\cos x$ and $y=\cos^2x$ over $x\in[0,\pi]$. Express answer in exact form.`,
    hints: [
      t`$\cos x-\cos^2x=\cos x\,(1-\cos x)$. Since $1-\cos x\ge0$, the sign matches the sign of $\cos x$.`,
      t`So $\cos x$ is on top on $\left[0,\frac\pi2\right]$ and $\cos^2x$ is on top on $\left[\frac\pi2,\pi\right]$: split there.`,
      t`$\cos^2x=\frac{1+\cos2x}{2}$, so $\int\cos^2x\,dx=\frac x2+\frac{\sin2x}4+C$.`,
    ],
    a: t`$2$`,
    steps: [
      ["Which is on top", t`$\cos x-\cos^2x=\cos x(1-\cos x)$ is $\ge0$ on $\left[0,\frac\pi2\right]$ and $\le0$ on $\left[\frac\pi2,\pi\right]$.`],
      ["Split", t`$A=\int_0^{\pi/2}\left(\cos x-\cos^2x\right)dx+\int_{\pi/2}^{\pi}\left(\cos^2x-\cos x\right)dx$`],
      ["Pieces", t`$\int_0^{\pi/2}\cos x\,dx=1$, $\int_0^{\pi/2}\cos^2x\,dx=\frac\pi4$, $\int_{\pi/2}^{\pi}\cos^2x\,dx=\frac\pi4$, $\int_{\pi/2}^{\pi}\cos x\,dx=-1$.`],
      ["Add", t`$A=\left(1-\frac\pi4\right)+\left(\frac\pi4-(-1)\right)=2$`],
    ],
    check: [
      { kind: "definite", f: "Abs(cos(x) - cos(x)**2)", a: "0", b: "pi", value: "2" },
      { kind: "definite", f: "cos(x)**2", a: "0", b: "pi/2", value: "pi/4" },
    ],
  },
  {
    n: "v1", d: "F", c: ["area-dx"],
    q: t`Find the area of the region between $y=x$ and $y=x^2$ for $0\le x\le1$.`,
    hints: [
      t`Area $=\int_a^b(\text{top}-\text{bottom})\,dx$. Which graph is higher on $[0,1]$? Try $x=\frac12$.`,
    ],
    a: t`$\dfrac16$`,
    steps: [
      ["Top and bottom", t`On $[0,1]$, $x\ge x^2$ (at $x=\frac12$: $\frac12>\frac14$), so $y=x$ is on top.`],
      ["Set up", t`$A=\int_0^1\left(x-x^2\right)dx$`],
      ["Evaluate", t`$\left[\frac{x^2}2-\frac{x^3}3\right]_0^1=\frac12-\frac13=\frac16$`],
    ],
    check: { kind: "definite", f: "x - x**2", a: "0", b: "1", value: "1/6" },
  },
  {
    n: "v2", d: "F", c: ["area-dx"],
    q: t`Find the area of the region bounded by $y=4-x^2$ and the $x$-axis.`,
    hints: [
      t`The $x$-axis is $y=0$. Where does $4-x^2=0$? Those are the limits.`,
    ],
    a: t`$\dfrac{32}{3}$`,
    steps: [
      ["Limits", t`$4-x^2=0$ at $x=\pm2$, and $4-x^2\ge0$ between them.`],
      ["Set up", t`$A=\int_{-2}^{2}\left(4-x^2\right)dx$`],
      ["Evaluate", t`$\left[4x-\frac{x^3}3\right]_{-2}^{2}=\left(8-\frac83\right)-\left(-8+\frac83\right)=\frac{32}3$`],
    ],
    check: { kind: "definite", f: "4 - x**2", a: "-2", b: "2", value: "32/3" },
  },
  {
    n: "v3", d: "C", c: ["area-dx"],
    q: t`Find the area of the region bounded by $y=x^2-2x$ and $y=x$.`,
    hints: [
      t`Find the intersections: $x^2-2x=x$.`,
      t`They meet at $x=0$ and $x=3$. Test $x=1$ to see which curve is on top.`,
    ],
    a: t`$\dfrac92$`,
    steps: [
      ["Intersections", t`$x^2-2x=x\iff x^2-3x=0\iff x=0$ or $x=3$.`],
      ["Top and bottom", t`At $x=1$: $y=x$ gives $1$ and $y=x^2-2x$ gives $-1$, so $y=x$ is on top.`],
      ["Set up", t`$A=\int_0^3\left(x-\left(x^2-2x\right)\right)dx=\int_0^3\left(3x-x^2\right)dx$`],
      ["Evaluate", t`$\left[\frac{3x^2}2-\frac{x^3}3\right]_0^3=\frac{27}2-9=\frac92$`],
    ],
    check: { kind: "definite", f: "3*x - x**2", a: "0", b: "3", value: "9/2" },
  },
  {
    n: "v4", d: "C", c: ["area-dy"],
    q: t`Find the area of the region bounded by $x=y^2$ and $x=y+2$.`,
    hints: [
      t`Both are $x=$ (a function of $y$), so integrate in $y$: right minus left.`,
      t`$y^2=y+2$ at $y=-1$ and $y=2$. Test $y=0$: which $x$ is bigger?`,
    ],
    a: t`$\dfrac92$`,
    steps: [
      ["Intersections", t`$y^2=y+2\iff y^2-y-2=0\iff(y-2)(y+1)=0$, so $y=-1$ and $y=2$.`],
      ["Right and left", t`At $y=0$: $x=y+2=2$ and $x=y^2=0$, so the line is on the right.`],
      ["Set up", t`$A=\int_{-1}^{2}\left(y+2-y^2\right)dy$`],
      ["Evaluate", t`$\left[\frac{y^2}2+2y-\frac{y^3}3\right]_{-1}^{2}=\frac{10}3-\left(-\frac76\right)=\frac92$`],
    ],
    check: { kind: "definite", f: "y + 2 - y**2", a: "-1", b: "2", value: "9/2", var: "y" },
  },
  {
    n: "v5", d: "Ch", c: ["crossing-curves"],
    q: t`Find the total area between $y=\sin x$ and $y=\cos x$ on $[0,\pi]$.`,
    hints: [
      t`The curves cross where $\sin x=\cos x$, at $x=\frac\pi4$. Split the integral there.`,
      t`$\cos x$ is on top on $\left[0,\frac\pi4\right]$; $\sin x$ is on top on $\left[\frac\pi4,\pi\right]$.`,
    ],
    a: t`$2\sqrt2$`,
    steps: [
      ["Crossing", t`$\sin x=\cos x$ at $x=\frac\pi4$ in $[0,\pi]$.`],
      ["Split", t`$A=\int_0^{\pi/4}\left(\cos x-\sin x\right)dx+\int_{\pi/4}^{\pi}\left(\sin x-\cos x\right)dx$`],
      ["First piece", t`$\left[\sin x+\cos x\right]_0^{\pi/4}=\sqrt2-1$`],
      ["Second piece", t`$\left[-\cos x-\sin x\right]_{\pi/4}^{\pi}=(1-0)-\left(-\sqrt2\right)=1+\sqrt2$`],
      ["Add", t`$A=\left(\sqrt2-1\right)+\left(1+\sqrt2\right)=2\sqrt2$`],
    ],
    check: { kind: "definite", f: "Abs(sin(x) - cos(x))", a: "0", b: "pi", value: "2*sqrt(2)" },
  },
  {
    n: "v6", d: "Ch", c: ["crossing-curves"],
    q: t`Find the total area enclosed between $y=x^3$ and $y=x$.`,
    hints: [
      t`$x^3=x$ at $x=-1,0,1$: there are two separate regions.`,
      t`On $[-1,0]$ the cubic is on top; on $[0,1]$ the line is. By symmetry the two areas are equal.`,
    ],
    a: t`$\dfrac12$`,
    steps: [
      ["Intersections", t`$x^3-x=x(x-1)(x+1)=0$ at $x=-1,0,1$.`],
      ["Two regions", t`On $[-1,0]$: $x^3\ge x$. On $[0,1]$: $x\ge x^3$.`],
      ["Set up", t`$A=\int_{-1}^{0}\left(x^3-x\right)dx+\int_0^1\left(x-x^3\right)dx$`],
      ["Evaluate", t`Each piece is $\frac12-\frac14=\frac14$, so $A=\frac14+\frac14=\frac12$.`],
    ],
    check: { kind: "definite", f: "Abs(x**3 - x)", a: "-1", b: "1", value: "1/2" },
  },
  {
    n: "v7", d: "Ch", c: ["area-dy"],
    q: t`Find the area of the region bounded by $y=\sqrt x$, $y=x-2$ and the $x$-axis.`,
    hints: [
      t`In $x$ this region needs two integrals. In $y$ it needs one: write each curve as $x=$ (a function of $y$).`,
      t`$y=\sqrt x$ becomes $x=y^2$, and $y=x-2$ becomes $x=y+2$. They meet at $y=2$. The bottom edge is $y=0$.`,
    ],
    a: t`$\dfrac{10}{3}$`,
    steps: [
      ["In terms of y", t`$x=y^2$ (left) and $x=y+2$ (right), for $0\le y\le2$ (they meet at $y=2$, the point $(4,2)$).`],
      ["Set up", t`$A=\int_0^2\left(y+2-y^2\right)dy$`],
      ["Evaluate", t`$\left[\frac{y^2}2+2y-\frac{y^3}3\right]_0^2=2+4-\frac83=\frac{10}3$`],
      ["Check in x", t`In $x$: $\int_0^2\sqrt x\,dx+\int_2^4\left(\sqrt x-(x-2)\right)dx=\frac{4\sqrt2}3+\left(\frac{10}3-\frac{4\sqrt2}3\right)=\frac{10}3$.`],
    ],
    check: [
      { kind: "definite", f: "y + 2 - y**2", a: "0", b: "2", value: "10/3", var: "y" },
      { kind: "value", expr: "Integral(sqrt(x), (x, 0, 2)) + Integral(sqrt(x) - (x - 2), (x, 2, 4))", value: "10/3" },
    ],
  },
  {
    n: "v8", d: "C", c: ["area-dx"],
    q: t`Find the area of the region between $y=2$ and $y=\sec^2x$ for $-\dfrac\pi4\le x\le\dfrac\pi4$.`,
    hints: [
      t`$\sec^2x\le2$ on this interval (it equals $2$ at the ends and $1$ in the middle), so $y=2$ is on top.`,
    ],
    a: t`$\pi-2$`,
    steps: [
      ["Top and bottom", t`$\sec^2\left(\pm\frac\pi4\right)=2$ and $\sec^20=1$, so $y=2$ is on top.`],
      ["Set up", t`$A=\int_{-\pi/4}^{\pi/4}\left(2-\sec^2x\right)dx$`],
      ["Evaluate", t`$\left[2x-\tan x\right]_{-\pi/4}^{\pi/4}=\left(\frac\pi2-1\right)-\left(-\frac\pi2+1\right)=\pi-2$`],
    ],
    check: { kind: "definite", f: "2 - sec(x)**2", a: "-pi/4", b: "pi/4", value: "pi - 2" },
  },
]);
