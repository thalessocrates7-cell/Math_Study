import { ArrowRight, Calculator, Timer } from "lucide-react";
import Link from "next/link";
import type { TestDef } from "@content/practice-test";
import { testFor } from "@content/tests";
import { startMockAction, startPaperAction } from "@/app/actions/practice-test";
import { PageTransition } from "@/components/PageTransition";
import { getDb } from "@/db/client";
import type { MockRun } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import { formatMinutes } from "@/lib/availability";
import { formatMonthDay, todayISO } from "@/lib/dates";
import { availableFinals, type FinalSchedule } from "@/lib/practice-finals";
import { mockBase, pointsText, runTitle } from "@/lib/practice-test";
import { type Prep, routesFor } from "@/lib/prep";
import type { TestSettings } from "@/lib/test-settings";
import { getTestSettings, listPaperRuns, openMock, practiceFinalSchedule } from "@/server/practice-test";
import { dayName, FinalsScheduleCard } from "./PracticeFinals";

/** A practice test's mock exam page: start a full or a quick mock (or return to the one running). */
export async function MockStartView({ prep }: { prep: Prep }) {
  const def = testFor(prep);
  const MOCK_BASE = mockBase(def);
  const QUICK_MOCK = def.quick;
  const student = await requireStudent();
  const db = await getDb();
  const now = new Date();
  const [settings, running] = await Promise.all([getTestSettings(db, prep), openMock(db, prep, student.id, now)]);
  if (settings.enabled && def.papers) {
    const [schedule, runs] = await Promise.all([practiceFinalSchedule(db, def, student, now), listPaperRuns(db, prep, student.id)]);
    return <PracticeFinalsPage def={def} settings={settings} running={running} schedule={schedule} runs={runs} now={now} />;
  }
  if (!settings.enabled) {
    return (
      <PageTransition>
        <div className="page page-narrow">
          <section className="card">
            <p>The {def.name} is turned off right now.</p>
          </section>
        </div>
      </PageTransition>
    );
  }
  const tfQuick = settings.tf > 0 ? QUICK_MOCK.tf : 0;

  return (
    <PageTransition>
      <div className="page page-narrow">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={def.base}>{def.name}</Link>
            </li>
            <li aria-current="page">Mock exam</li>
          </ol>
        </nav>
        <header className="page-header">
          <div>
            <h1>Mock exam</h1>
            <p className="lede">A timed run in the real exam&apos;s format, to find out what you can do without help.</p>
          </div>
        </header>

        {running ? (
          <section className="card card-raised stack" aria-labelledby="running-title">
            <h2 id="running-title" className="continue-title">
              A mock exam is already running
            </h2>
            <p className="text-2">
              {Math.max(0, Math.ceil((running.deadline.getTime() - now.getTime()) / 60_000))} min left. Finish it before starting another.
            </p>
            <Link className="btn btn-primary btn-block" href={`${MOCK_BASE}/${running.id}`}>
              Back to the mock exam
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="mock-choices">
            <section className="card card-raised mock-choice" aria-labelledby="full-title">
              <h2 id="full-title" className="continue-title">
                Full mock
              </h2>
              <p className="mock-format">
                <span className="num">{settings.minutes}</span> minutes, <span className="num">{settings.problems}</span> problems
                {settings.tf > 0 ? (
                  <>
                    {" "}
                    and <span className="num">{settings.tf}</span> true/false
                  </>
                ) : null}
              </p>
              <p className="small text-2">{def.text.fullMock}</p>
              <form action={startMockAction}>
                <input type="hidden" name="prep" value={prep} />
                <input type="hidden" name="kind" value="full" />
                <button className="btn btn-primary btn-block" type="submit">
                  <Timer size={18} aria-hidden="true" />
                  Start the full mock
                </button>
              </form>
            </section>
            <section className="card mock-choice" aria-labelledby="quick-title">
              <h2 id="quick-title" className="continue-title">
                Quick mock
              </h2>
              <p className="mock-format">
                <span className="num">{QUICK_MOCK.minutes}</span> minutes, <span className="num">{QUICK_MOCK.problems}</span> problems
                {tfQuick > 0 ? (
                  <>
                    {" "}
                    and <span className="num">{tfQuick}</span> true/false
                  </>
                ) : null}
              </p>
              <p className="small text-2">A short check between study sessions.</p>
              <form action={startMockAction}>
                <input type="hidden" name="prep" value={prep} />
                <input type="hidden" name="kind" value="quick" />
                <button className="btn btn-secondary btn-block" type="submit">
                  Start a quick mock
                </button>
              </form>
            </section>
          </div>
        )}

        <section className="card section-gap" aria-labelledby="rules-title">
          <h2 id="rules-title" className="card-title">
            How it works
          </h2>
          <ul className="how-list text-2">
            <li>Work on paper, without notes or a calculator, as on the exam.</li>
            <li>Type each final answer in calculator form (2sqrt(2)/3, pi/4, sin(x)^2/4 + C). Your answers save as you go.</li>
            <li>No hints, answers or walk-throughs until you hand it in. The clock keeps running if you leave the page.</li>
            <li>
              Afterwards you see every answer, the worked solutions and a walk-through for each one you missed. The site checks what it can;
              you mark the rest yourself (right, partly or wrong), since the real exam gives partial credit.
            </li>
          </ul>
        </section>
      </div>
    </PageTransition>
  );
}

/** The parts of a practice final in words: "8 true/false at ½ point and 4 conceptual at 1 point". */
function partFormat(def: TestDef, part: string): string {
  const slots = def.papers?.slots.filter((s) => s.part === part) ?? [];
  const tf = slots.filter((s) => s.kind === "tf");
  const concept = slots.filter((s) => s.kind === "concept");
  const free = slots.filter((s) => s.kind === "free");
  const bits: string[] = [];
  if (tf.length) bits.push(`${tf.length} true/false at ${pointsText(tf[0].points)} point`);
  if (concept.length) bits.push(`${concept.length} conceptual at ${pointsText(concept[0].points)} point`);
  if (free.length) {
    const lo = Math.min(...free.map((s) => s.points));
    const hi = Math.max(...free.map((s) => s.points));
    bits.push(`${free.length} questions at ${lo === hi ? lo : `${lo}–${hi}`} points`);
  }
  return bits.join(" and ");
}

/** The Final Exam Test's practice finals: what's next, each final's best score, the schedule and the quick mock. */
function PracticeFinalsPage({
  def,
  settings,
  running,
  schedule,
  runs,
  now,
}: {
  def: TestDef;
  settings: TestSettings;
  running: MockRun | null;
  schedule: FinalSchedule | null;
  runs: MockRun[];
  now: Date;
}) {
  const MOCK_BASE = mockBase(def);
  const routes = routesFor(def.prep);
  const today = todayISO(now);
  const finals = availableFinals(def);
  const handedIn = runs.filter((r) => r.submittedAt && r.paper !== null);
  const best = schedule?.best ?? {};
  const latest = (n: number) => handedIn.find((r) => r.paper === n) ?? null;
  const scheduledOn = (n: number) => schedule?.days.find((d) => d.paper === n && !d.done && d.kind === "final")?.day ?? null;
  // The next one to take: the schedule's, else the first not taken, else the lowest score.
  const untaken = finals.filter((n) => best[n] === undefined);
  const lowest = [...finals].sort((a, b) => (best[a] ?? 0) - (best[b] ?? 0))[0];
  const nextDay = schedule?.next && schedule.next.kind !== "review" && schedule.next.paper ? schedule.next : null;
  const nextPaper = nextDay?.paper ?? untaken[0] ?? lowest;
  const questions = def.papers?.slots.length ?? 0;
  const points = def.papers?.parts.reduce((m, p) => m + p.points, 0) ?? 100;

  return (
    <PageTransition>
      <div className="page page-narrow">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={def.base}>{def.name}</Link>
            </li>
            <li aria-current="page">Practice finals</li>
          </ol>
        </nav>
        <header className="page-header">
          <div>
            <h1>Practice finals</h1>
            <p className="lede">
              {finals.length} timed finals in the real format: {points} points in {questions} questions, {formatMinutes(settings.minutes)}. Take one each
              study day; the last day before the Final is for going over the points you lost.
            </p>
          </div>
        </header>

        {running ? (
          <section className="card card-raised stack" aria-labelledby="running-title">
            <h2 id="running-title" className="continue-title">
              {runTitle(running)} is running
            </h2>
            <p className="text-2">
              {Math.max(0, Math.ceil((running.deadline.getTime() - now.getTime()) / 60_000))} min left. Finish it before starting another.
            </p>
            <Link className="btn btn-primary btn-block" href={`${MOCK_BASE}/${running.id}`}>
              Back to {runTitle(running)}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>
        ) : nextPaper ? (
          <section className="card card-raised stack" aria-labelledby="next-title">
            <p className="small text-2">{nextDay ? `Scheduled ${nextDay.day === today ? "for today" : dayName(nextDay.day, today)}` : "Next up"}</p>
            <h2 id="next-title" className="continue-title">
              {best[nextPaper] !== undefined ? "Retake " : ""}Practice Final {nextPaper}
            </h2>
            <p className="text-2">
              {formatMinutes(settings.minutes)} on the clock, which keeps running if you leave the page. Have paper, a pencil and a calculator
              for Part III.
            </p>
            <form action={startPaperAction}>
              <input type="hidden" name="prep" value={def.prep} />
              <input type="hidden" name="paper" value={nextPaper} />
              <button className="btn btn-primary btn-block" type="submit">
                <Timer size={18} aria-hidden="true" />
                Start Practice Final {nextPaper}
              </button>
            </form>
          </section>
        ) : null}

        <section className="card section-gap" aria-labelledby="finals-title">
          <h2 id="finals-title" className="card-title">
            Your practice finals
          </h2>
          <ul className="paper-list">
            {finals.map((n) => {
              const last = latest(n);
              const on = scheduledOn(n);
              return (
                <li key={n} className="paper-row">
                  <div>
                    <p className="paper-name">Practice Final {n}</p>
                    <p className="small text-2">
                      {best[n] !== undefined ? (
                        <>
                          Best <span className="num">{pointsText(best[n])}</span> / 100
                          {last ? `, last taken ${formatMonthDay(todayISO(last.submittedAt!))}` : ""}
                        </>
                      ) : on ? (
                        `Not taken yet · scheduled ${on === today ? "today" : dayName(on, today)}`
                      ) : (
                        "Not taken yet"
                      )}
                    </p>
                  </div>
                  <div className="paper-actions">
                    {last ? (
                      <Link className="btn btn-sm btn-ghost" href={`${MOCK_BASE}/${last.id}`}>
                        Results
                      </Link>
                    ) : null}
                    {!running ? (
                      <form action={startPaperAction}>
                        <input type="hidden" name="prep" value={def.prep} />
                        <input type="hidden" name="paper" value={n} />
                        <button className="btn btn-sm btn-secondary" type="submit" aria-label={`${last ? "Retake" : "Start"} Practice Final ${n}`}>
                          {last ? "Retake" : "Start"}
                        </button>
                      </form>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card section-gap" aria-labelledby="format-title">
          <h2 id="format-title" className="card-title">
            What&apos;s on each one
          </h2>
          <ul className="paper-format">
            {(def.papers?.parts ?? []).map((part) => (
              <li key={part.id}>
                <strong>Part {part.id}</strong>
                <span>
                  {part.title}: {partFormat(def, part.id)}. <span className="num">{part.points}</span> points
                  {part.calculator ? (
                    <span className="text-2">
                      {" "}
                      · <Calculator size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> calculator allowed
                    </span>
                  ) : (
                    <span className="text-2"> · no calculator</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {schedule ? (
          <div className="section-gap">
            <FinalsScheduleCard schedule={schedule} today={today} minutes={settings.minutes} mockHref={MOCK_BASE} scheduleHref={routes.schedule} />
          </div>
        ) : null}

        {!running ? (
          <section className="card section-gap mock-choice" aria-labelledby="quick-title">
            <h2 id="quick-title" className="continue-title">
              Quick mock
            </h2>
            <p className="mock-format">
              <span className="num">{def.quick.minutes}</span> minutes, <span className="num">{def.quick.problems}</span> problems and{" "}
              <span className="num">{def.quick.tf}</span> true/false
            </p>
            <p className="small text-2">A short check between study sessions, drawn at random, never two questions on one concept.</p>
            <form action={startMockAction}>
              <input type="hidden" name="prep" value={def.prep} />
              <input type="hidden" name="kind" value="quick" />
              <button className="btn btn-secondary btn-block" type="submit">
                Start a quick mock
              </button>
            </form>
          </section>
        ) : null}

        <section className="card section-gap" aria-labelledby="rules-title">
          <h2 id="rules-title" className="card-title">
            How it works
          </h2>
          <ul className="how-list text-2">
            <li>Work on paper as on the exam: no notes, and a calculator only in Part III. Every question shows its points.</li>
            <li>
              Type the final answer where there is a box (2sqrt(2)/3, pi/4). Conceptual questions take a few sentences; sketch questions are drawn
              on paper. Your answers save as you go.
            </li>
            <li>No hints, answers or walk-throughs until you hand it in. The clock keeps running if you leave the page.</li>
            <li>
              Afterwards, mark each question with the grader&apos;s checklist: tick the steps your work shows and you get their points. Answers the
              site confirms start fully ticked; untick what your work left out.
            </li>
          </ul>
        </section>
      </div>
    </PageTransition>
  );
}
