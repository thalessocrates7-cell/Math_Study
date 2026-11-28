import { sectionProblems, t } from "../helpers";

// Exam 4 Test, T6: logarithms and exponentials by substitution.
// Review sheet Problem 20 is the site's 5.6-355. Problems 17–19 are copied from the review sheet
// (source "professor"); the v-problems are original exam-style problems.

export default sectionProblems("T6", [
  {
    n: "p17", d: "C", c: ["log-usub"], source: "professor",
    q: t`$\displaystyle\int\frac{dx}{x\left(\ln x\right)^2}$`,
    hints: [
      t`The derivative of $\ln x$ is $\frac1x$, and $\frac1x$ is sitting in the integrand.`,
      t`Let $u=\ln x$: the integral becomes $\int u^{-2}\,du$.`,
    ],
    a: t`$-\dfrac{1}{\ln x}+C$`,
    steps: [
      ["Substitute", t`$u=\ln x$, $du=\frac{dx}{x}$: $\int\frac{dx}{x(\ln x)^2}=\int\frac{du}{u^2}$`],
      ["Power rule", t`$\int u^{-2}\,du=-u^{-1}+C=-\frac1u+C$`],
      ["Back to x", t`$-\frac{1}{\ln x}+C$`],
    ],
    check: { kind: "antiderivative", f: "1/(x*log(x)**2)", F: "-1/log(x)" },
  },
  {
    n: "p18", d: "C", c: ["log-usub"], source: "professor",
    q: t`$\displaystyle\int\frac{dx}{x\ln x\,\ln\left(\ln x\right)}$`,
    hints: [
      t`Let $u=\ln(\ln x)$. Use the chain rule to find $du$.`,
      t`$du=\frac{1}{\ln x}\cdot\frac1x\,dx$, so the integral becomes $\int\frac{du}{u}$.`,
    ],
    a: t`$\ln\left|\ln\left(\ln x\right)\right|+C$`,
    steps: [
      ["Substitute", t`$u=\ln(\ln x)$, $du=\frac{1}{\ln x}\cdot\frac1x\,dx=\frac{dx}{x\ln x}$`],
      ["New integral", t`$\int\frac{dx}{x\ln x\,\ln(\ln x)}=\int\frac{du}{u}=\ln|u|+C$`],
      ["Back to x", t`$\ln\left|\ln(\ln x)\right|+C$ (defined for $x>1$, $x\ne e$)`],
    ],
    check: { kind: "antiderivative", f: "1/(x*log(x)*log(log(x)))", F: "log(Abs(log(log(x))))" },
  },
  {
    n: "p19", d: "C", c: ["log-usub"], source: "professor",
    q: t`$\displaystyle\int\frac{\ln\left(\sin x\right)}{\tan x}\,dx$`,
    hints: [
      t`Rewrite $\frac{1}{\tan x}=\frac{\cos x}{\sin x}$.`,
      t`Let $u=\ln(\sin x)$. Then $du=\frac{\cos x}{\sin x}\,dx$.`,
    ],
    a: t`$\dfrac{\left(\ln\left(\sin x\right)\right)^2}{2}+C$`,
    steps: [
      ["Rewrite", t`$\int\frac{\ln(\sin x)}{\tan x}\,dx=\int\ln(\sin x)\cdot\frac{\cos x}{\sin x}\,dx$`],
      ["Substitute", t`$u=\ln(\sin x)$, $du=\frac{\cos x}{\sin x}\,dx$: $\int u\,du=\frac{u^2}2+C$`],
      ["Back to x", t`$\frac{\left(\ln(\sin x)\right)^2}{2}+C$`],
    ],
    check: { kind: "antiderivative", f: "log(sin(x))/tan(x)", F: "log(sin(x))**2/2" },
  },
  {
    n: "v1", d: "Ch", c: ["log-usub", "explog-definite"],
    q: t`Evaluate the definite integral.
$$\int_1^{e^{\pi/4}}\frac{\sec^2\left(\ln x\right)}{x}\,dx$$`,
    hints: [
      t`Let $u=\ln x$, so $du=\frac{dx}{x}$.`,
      t`New limits: $\ln1=0$ and $\ln e^{\pi/4}=\frac\pi4$.`,
    ],
    a: t`$1$`,
    steps: [
      ["Substitute", t`$u=\ln x$, $du=\frac{dx}x$; limits $0$ to $\frac\pi4$.`],
      ["Integrate", t`$\int_0^{\pi/4}\sec^2u\,du=\left[\tan u\right]_0^{\pi/4}$`],
      ["Evaluate", t`$\tan\frac\pi4-\tan0=1$`],
    ],
    check: { kind: "definite", f: "sec(log(x))**2/x", a: "1", b: "exp(pi/4)", value: "1" },
  },
  {
    n: "v2", d: "C", c: ["log-usub"],
    q: t`Find the indefinite integral.
$$\int\frac{e^x+1}{e^x+x}\,dx$$`,
    hints: [
      t`Look for "derivative over function": what is $\frac{d}{dx}\left(e^x+x\right)$?`,
      t`$\int\frac{u'}{u}\,dx=\ln|u|+C$`,
    ],
    a: t`$\ln\left|e^x+x\right|+C$`,
    steps: [
      ["Spot the pattern", t`$\frac{d}{dx}\left(e^x+x\right)=e^x+1$, which is the numerator.`],
      ["Substitute", t`$u=e^x+x$, $du=\left(e^x+1\right)dx$: $\int\frac{du}u=\ln|u|+C$`],
      ["Answer", t`$\ln\left|e^x+x\right|+C$`],
    ],
    check: { kind: "antiderivative", f: "(exp(x) + 1)/(exp(x) + x)", F: "log(Abs(exp(x) + x))" },
  },
  {
    n: "v3", d: "C", c: ["log-usub", "explog-definite"],
    q: t`Evaluate the definite integral.
$$\int_e^{e^2}\frac{dx}{x\ln x}$$`,
    hints: [
      t`Let $u=\ln x$, so $du=\frac{dx}x$.`,
      t`New limits: $\ln e=1$ and $\ln e^2=2$.`,
    ],
    a: t`$\ln2$`,
    steps: [
      ["Substitute", t`$u=\ln x$, $du=\frac{dx}x$; limits $1$ to $2$.`],
      ["Integrate", t`$\int_1^2\frac{du}u=\left[\ln u\right]_1^2$`],
      ["Evaluate", t`$\ln2-\ln1=\ln2$`],
    ],
    check: { kind: "definite", f: "1/(x*log(x))", a: "E", b: "E**2", value: "log(2)" },
  },
  {
    n: "v4", d: "C", c: ["exp-usub"],
    q: t`Find the indefinite integral.
$$\int\frac{e^{1/x}}{x^2}\,dx$$`,
    hints: [
      t`Let $u=\frac1x$. Then $du=-\frac{1}{x^2}\,dx$.`,
      t`So $\frac{dx}{x^2}=-du$.`,
    ],
    a: t`$-e^{1/x}+C$`,
    steps: [
      ["Substitute", t`$u=\frac1x$, $du=-\frac{dx}{x^2}$: $\int\frac{e^{1/x}}{x^2}\,dx=-\int e^u\,du$`],
      ["Integrate", t`$-e^u+C$`],
      ["Back to x", t`$-e^{1/x}+C$`],
    ],
    check: { kind: "antiderivative", f: "exp(1/x)/x**2", F: "-exp(1/x)" },
  },
  {
    n: "v5", d: "C", c: ["log-usub", "explog-definite"],
    q: t`Evaluate the definite integral.
$$\int_1^e\frac{\left(\ln x\right)^3}{x}\,dx$$`,
    hints: [
      t`Let $u=\ln x$, so $du=\frac{dx}x$.`,
      t`New limits: $\ln1=0$ and $\ln e=1$.`,
    ],
    a: t`$\dfrac14$`,
    steps: [
      ["Substitute", t`$u=\ln x$, $du=\frac{dx}x$; limits $0$ to $1$.`],
      ["Integrate", t`$\int_0^1u^3\,du=\left[\frac{u^4}4\right]_0^1=\frac14$`],
    ],
    check: { kind: "definite", f: "log(x)**3/x", a: "1", b: "E", value: "1/4" },
  },
  {
    n: "v6", d: "Ch", c: ["log-usub"],
    q: t`Find the indefinite integral.
$$\int\tan x\,\ln\left(\cos x\right)dx$$`,
    hints: [
      t`Let $u=\ln(\cos x)$ and find $du$ with the chain rule.`,
      t`$du=\frac{-\sin x}{\cos x}\,dx=-\tan x\,dx$`,
    ],
    a: t`$-\dfrac{\left(\ln\left(\cos x\right)\right)^2}{2}+C$`,
    steps: [
      ["Substitute", t`$u=\ln(\cos x)$, $du=-\tan x\,dx$: $\int\tan x\ln(\cos x)\,dx=-\int u\,du$`],
      ["Integrate", t`$-\frac{u^2}2+C$`],
      ["Back to x", t`$-\frac{\left(\ln(\cos x)\right)^2}{2}+C$`],
    ],
    check: { kind: "antiderivative", f: "tan(x)*log(cos(x))", F: "-log(cos(x))**2/2" },
  },
  {
    n: "v7", d: "C", c: ["exp-usub", "explog-definite"],
    q: t`Evaluate the definite integral.
$$\int_0^{\ln2}\frac{e^x}{1+e^x}\,dx$$`,
    hints: [
      t`Let $u=1+e^x$, so $du=e^x\,dx$.`,
      t`New limits: $1+e^0=2$ and $1+e^{\ln2}=3$.`,
    ],
    a: t`$\ln\dfrac32$`,
    steps: [
      ["Substitute", t`$u=1+e^x$, $du=e^x\,dx$; limits $2$ to $3$.`],
      ["Integrate", t`$\int_2^3\frac{du}u=\left[\ln u\right]_2^3$`],
      ["Evaluate", t`$\ln3-\ln2=\ln\frac32$`],
    ],
    check: { kind: "definite", f: "exp(x)/(1 + exp(x))", a: "0", b: "log(2)", value: "log(3/2)" },
  },
]);
