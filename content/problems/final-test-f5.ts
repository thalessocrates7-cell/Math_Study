import { sectionProblems, t } from "../helpers";

// Final Exam Test, F5: related rates, linear approximation and differentials, Newton's method.
// Every problem here is original; numbers are chosen to work without a calculator.

export default sectionProblems("F5", [
  {
    n: "v1", d: "C", c: ["related-rates"],
    q: t`A 13-foot ladder leans against a vertical wall. The bottom of the ladder slides away from the wall at 2 ft/s. How fast is the top of the ladder sliding down the wall when the bottom is 5 feet from the wall?`,
    hints: [
      t`Let $x$ be the distance from the wall to the bottom of the ladder and $y$ the height of the top: $x^2+y^2=169$.`,
      t`Differentiate with respect to $t$: $2x\dfrac{dx}{dt}+2y\dfrac{dy}{dt}=0$. When $x=5$, $y=12$.`,
    ],
    a: t`$\dfrac{dy}{dt}=-\dfrac56$ ft/s: the top slides down at $\dfrac56$ ft/s.`,
    steps: [
      ["The equation", t`$x^2+y^2=13^2=169$`],
      ["Differentiate", t`$2x\dfrac{dx}{dt}+2y\dfrac{dy}{dt}=0$, so $\dfrac{dy}{dt}=-\dfrac xy\cdot\dfrac{dx}{dt}$.`],
      ["At that moment", t`$x=5$, so $y=\sqrt{169-25}=12$, and $\dfrac{dx}{dt}=2$.`],
      ["Answer", t`$\dfrac{dy}{dt}=-\dfrac{5}{12}\cdot2=-\dfrac56$ ft/s. The top slides down at $\dfrac56$ ft/s.`],
    ],
    check: [
      { kind: "value", expr: "-(5/sqrt(169 - 5**2))*2", value: "-5/6" },
      { kind: "value", expr: "(5/sqrt(169 - 5**2))*2", value: "5/6" },
    ],
  },
  {
    n: "v2", d: "Ch", c: ["related-rates"],
    q: t`Water drains from a conical tank, vertex down, that is 12 ft tall with a top radius of 4 ft. Water leaves the tank at 3 ft³/min. How fast is the water level falling when the water is 6 ft deep?`,
    hints: [
      t`Similar triangles: $\dfrac rh=\dfrac4{12}$, so $r=\dfrac h3$. Write the volume of the water in terms of $h$ alone.`,
      t`$V=\dfrac13\pi r^2h=\dfrac{\pi h^3}{27}$. Differentiate: $\dfrac{dV}{dt}=\dfrac{\pi h^2}{9}\cdot\dfrac{dh}{dt}$, with $\dfrac{dV}{dt}=-3$.`,
    ],
    a: t`$\dfrac{dh}{dt}=-\dfrac{3}{4\pi}$ ft/min: the level falls at $\dfrac{3}{4\pi}\approx0.24$ ft/min.`,
    steps: [
      ["One variable", t`$\dfrac rh=\dfrac4{12}$, so $r=\dfrac h3$ and $V=\dfrac13\pi\left(\dfrac h3\right)^2h=\dfrac{\pi h^3}{27}$.`],
      ["Differentiate", t`$\dfrac{dV}{dt}=\dfrac{3\pi h^2}{27}\cdot\dfrac{dh}{dt}=\dfrac{\pi h^2}{9}\cdot\dfrac{dh}{dt}$`],
      ["Plug in", t`$-3=\dfrac{\pi\cdot36}{9}\cdot\dfrac{dh}{dt}=4\pi\dfrac{dh}{dt}$`],
      ["Answer", t`$\dfrac{dh}{dt}=-\dfrac{3}{4\pi}\approx-0.24$ ft/min.`],
    ],
    check: [
      { kind: "value", expr: "-3/(diff(pi*x**3/27, x).subs(x, 6))", value: "-3/(4*pi)" },
      { kind: "value", expr: "3/(diff(pi*x**3/27, x).subs(x, 6))", value: "3/(4*pi)" },
    ],
  },
  {
    n: "v3", d: "Ch", c: ["related-rates"],
    q: t`A plane flies horizontally at an altitude of 6 km toward an observer on the ground, at 600 km/h. How fast is the angle of elevation from the observer to the plane increasing when the horizontal distance between them is 8 km?`,
    hints: [
      t`Let $x$ be the horizontal distance and $\theta$ the angle of elevation: $\tan\theta=\dfrac6x$. Here $\dfrac{dx}{dt}=-600$ (the distance shrinks).`,
      t`Differentiate: $\sec^2\theta\cdot\dfrac{d\theta}{dt}=-\dfrac{6}{x^2}\cdot\dfrac{dx}{dt}$. When $x=8$ the hypotenuse is $10$, so $\sec\theta=\dfrac{10}8$.`,
    ],
    a: t`$\dfrac{d\theta}{dt}=36$ radians per hour (about $0.01$ rad/s).`,
    steps: [
      ["The equation", t`$\tan\theta=\dfrac6x$`],
      ["Differentiate", t`$\sec^2\theta\cdot\dfrac{d\theta}{dt}=-\dfrac{6}{x^2}\cdot\dfrac{dx}{dt}$`],
      ["At that moment", t`$x=8$, the hypotenuse is $\sqrt{36+64}=10$, so $\sec^2\theta=\left(\dfrac{10}8\right)^2=\dfrac{25}{16}$; $\dfrac{dx}{dt}=-600$.`],
      ["Solve", t`$\dfrac{25}{16}\cdot\dfrac{d\theta}{dt}=-\dfrac{6}{64}(-600)=\dfrac{225}4$, so $\dfrac{d\theta}{dt}=\dfrac{225}4\cdot\dfrac{16}{25}=36$ rad/h.`],
    ],
    check: { kind: "value", expr: "diff(atan(6/x), x).subs(x, 8)*(-600)", value: "36" },
  },
  {
    n: "v4", d: "C", c: ["linear-approx"],
    q: t`Use a linear approximation (the tangent line at a convenient point) to estimate $(1.97)^5$.`,
    hints: [
      t`Use $f(x)=x^5$ near $a=2$: $f(2)=32$ and $f'(2)=5\cdot2^4=80$.`,
      t`$L(x)=32+80(x-2)$. Plug in $x=1.97$.`,
    ],
    a: t`$(1.97)^5\approx29.6$`,
    steps: [
      ["Tangent line", t`$f(x)=x^5$, $f(2)=32$, $f'(x)=5x^4$, $f'(2)=80$, so $L(x)=32+80(x-2)$.`],
      ["Estimate", t`$L(1.97)=32+80(-0.03)=32-2.4=29.6$`],
      ["How good is it", t`The true value is about $29.67$. Since $f''(x)=20x^3>0$ near $2$, $f$ is concave up and its tangent line lies below the graph, so $29.6$ is a slight underestimate.`],
    ],
    check: { kind: "value", expr: "2**5 + diff(x**5, x).subs(x, 2)*(Rational(197, 100) - 2)", value: "148/5" },
  },
  {
    n: "v5", d: "C", c: ["linear-approx"],
    q: t`The radius of a sphere is measured as $10$ cm, with a possible error of $\pm0.05$ cm. Use differentials to estimate

(a) the maximum error in the computed volume, and

(b) the relative error.`,
    hints: [
      t`$V=\dfrac43\pi r^3$, so $dV=4\pi r^2\,dr$. Use $r=10$ and $dr=0.05$.`,
      t`The relative error is $\dfrac{dV}V$; it simplifies to $3\dfrac{dr}r$.`,
    ],
    a: t`(a) $dV=20\pi\approx62.8$ cm³ (b) $\dfrac{dV}{V}=0.015$, about $1.5\%$.`,
    steps: [
      ["The differential", t`$V=\dfrac43\pi r^3$, so $dV=4\pi r^2\,dr$.`],
      ["(a)", t`$dV=4\pi(10)^2(0.05)=20\pi\approx62.8$ cm³.`],
      ["(b)", t`$V=\dfrac43\pi(1000)=\dfrac{4000\pi}3$, so $\dfrac{dV}V=\dfrac{20\pi}{4000\pi/3}=\dfrac{60}{4000}=0.015=1.5\%$. (In general $\dfrac{dV}V=3\dfrac{dr}r=3(0.005)$.)`],
    ],
    check: [
      { kind: "value", expr: "diff(4*pi*x**3/3, x).subs(x, 10)*Rational(1, 20)", value: "20*pi" },
      { kind: "value", expr: "20*pi/(4*pi*10**3/3)", value: "3/200" },
    ],
  },
  {
    n: "v6", d: "C", c: ["newton"],
    q: t`Use Newton's method with $f(x)=x^2-5$ and $x_0=2$ to find $x_1$ and $x_2$. Give $x_2$ as an exact fraction and compare it with $\sqrt5$.`,
    hints: [
      t`$x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}$, with $f'(x)=2x$.`,
      t`$x_1=2-\dfrac{-1}{4}=\dfrac94$. Repeat with $x_1=\dfrac94$.`,
    ],
    a: t`$x_1=\dfrac94=2.25$ and $x_2=\dfrac{161}{72}\approx2.23611$, very close to $\sqrt5\approx2.23607$.`,
    steps: [
      ["The formula", t`$x_{n+1}=x_n-\dfrac{x_n^2-5}{2x_n}$`],
      ["x₁", t`$x_1=2-\dfrac{4-5}{4}=2+\dfrac14=\dfrac94$`],
      ["x₂", t`$x_2=\dfrac94-\dfrac{\frac{81}{16}-5}{\frac92}=\dfrac94-\dfrac1{16}\cdot\dfrac29=\dfrac94-\dfrac1{72}=\dfrac{161}{72}$`],
      ["Compare", t`$\dfrac{161}{72}\approx2.23611$ and $\sqrt5\approx2.23607$: already correct to four decimal places.`],
    ],
    check: [
      { kind: "value", expr: "2 - (2**2 - 5)/(2*2)", value: "9/4" },
      { kind: "value", expr: "Rational(9, 4) - (Rational(9, 4)**2 - 5)/(2*Rational(9, 4))", value: "161/72" },
    ],
  },
  {
    n: "v7", d: "C", c: ["related-rates"],
    q: t`Two cars leave an intersection at the same time. One drives north at 60 mi/h and the other drives east at 25 mi/h. How fast is the distance between them increasing 2 hours later?`,
    hints: [
      t`Let $x$ and $y$ be the distances driven east and north. The distance $z$ between the cars satisfies $z^2=x^2+y^2$.`,
      t`Differentiate: $z\dfrac{dz}{dt}=x\dfrac{dx}{dt}+y\dfrac{dy}{dt}$. After 2 hours, $x=50$ and $y=120$.`,
    ],
    a: t`$\dfrac{dz}{dt}=65$ mi/h`,
    steps: [
      ["The equation", t`$z^2=x^2+y^2$, so $2z\dfrac{dz}{dt}=2x\dfrac{dx}{dt}+2y\dfrac{dy}{dt}$.`],
      ["After 2 hours", t`$x=25\cdot2=50$, $y=60\cdot2=120$, $z=\sqrt{2500+14400}=130$.`],
      ["Solve", t`$130\dfrac{dz}{dt}=50\cdot25+120\cdot60=1250+7200=8450$, so $\dfrac{dz}{dt}=65$ mi/h.`],
      ["A check", t`Here $z=t\sqrt{25^2+60^2}=65t$ exactly, so the distance grows at $65$ mi/h at every moment.`],
    ],
    check: { kind: "value", expr: "(50*25 + 120*60)/sqrt(50**2 + 120**2)", value: "65" },
  },
  {
    n: "v8", d: "C", c: ["newton"],
    q: t`Complete two iterations of Newton's method to solve $e^{-x}=x$, using the initial guess $x_1=1$. Use 6 decimal places. (Calculator allowed.)`,
    hints: [
      t`Newton's method finds a zero. Move everything to one side: $f(x)=e^{-x}-x$.`,
      t`$f'(x)=-e^{-x}-1$, and $x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}$. Keep all the digits on your calculator until the end.`,
    ],
    a: t`$x_2\approx0.537883$ and $x_3\approx0.566987$. (The solution is $x\approx0.567143$.)`,
    steps: [
      ["Set up", t`Solve $f(x)=e^{-x}-x=0$, with $f'(x)=-e^{-x}-1$, so $x_{n+1}=x_n-\dfrac{e^{-x_n}-x_n}{-e^{-x_n}-1}$.`],
      ["x₂", t`$x_2=1-\dfrac{e^{-1}-1}{-e^{-1}-1}=1-\dfrac{-0.632121}{-1.367879}=1-0.462117=0.537883$`],
      ["x₃", t`$e^{-0.537883}\approx0.583983$, so $x_3=0.537883-\dfrac{0.583983-0.537883}{-1.583983}=0.537883+0.029104=0.566987$`],
      ["Check", t`$e^{-0.566987}\approx0.567232$, close to $0.566987$: the iterations are closing in on the solution $x\approx0.567143$.`],
    ],
    check: [
      { kind: "derivative", expr: "exp(-x) - x", value: "-exp(-x) - 1" },
      { kind: "value", expr: "1 - (exp(-1) - 1)/(-exp(-1) - 1)", value: "0.537882842739990" },
      {
        kind: "value",
        expr: "(1 - (exp(-1) - 1)/(-exp(-1) - 1)) - (exp(-(1 - (exp(-1) - 1)/(-exp(-1) - 1))) - (1 - (exp(-1) - 1)/(-exp(-1) - 1)))/(-exp(-(1 - (exp(-1) - 1)/(-exp(-1) - 1))) - 1)",
        value: "0.566986991405413",
      },
    ],
  },
]);
