import { ArrowRight, ClipboardCheck, Route, Timer } from "lucide-react";
import Link from "next/link";
import type { TestDef } from "@content/practice-test";
import { testFor } from "@content/tests";
import { StatusLabel } from "@/components/Badges";
import { PageTransition } from "@/components/PageTransition";
import { ProgressBar } from "@/components/Progress";
import { getDb } from "@/db/client";
import type { MockRun } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import { formatFullDate, formatMonthDay, todayISO } from "@/lib/dates";
import { itemLabel, mockBase, pointsText, runTitle, testHref, topicShort, walkHref } from "@/lib/practice-test";
import { mockShape, scoreRun } from "@/lib/mock";
import { type LostPoints, pointsLost } from "@/lib/practice-finals";
import type { Prediction, TopicEstimate } from "@/lib/predictor";
import { PREDICTOR } from "@/lib/predictor";
import { countdownTo, type Prep, routesFor } from "@/lib/prep";
import { renderPreview } from "@/lib/tex";
import type { TestSettings } from "@/lib/test-settings";
import {
  getTestSettings,
  listMocks,
  listPaperRuns,
  loadTestOverview,
  openMock,
  pickNextBest,
  practiceFinalSchedule,
  predictionFor,
  profileFor,
  type ItemRow,
} from "@/server/practice-test";
import { getExam } from "@/server/settings";
import { FinalsScheduleCard, PartBars, PointsLine, predictedParts } from "./PracticeFinals";
import { ProfileForm } from "./ProfileForm";
import { ScoreStrip } from "./ScoreStrip";
import { TopicHashOpener } from "./TopicHashOpener";

const previewCache = new Map<string, string>();
function preview(src: string): string {
  let html = previewCache.get(src);
  if (html === undefined) {
    html = renderPreview(src);
    if (previewCache.size > 500) previewCache.clear();
    previewCache.set(src, html);
  }
  return html;
}

const STATUS_WORD: Record<TopicEstimate["status"], string> = {
  untested: "Not tried yet",
  weak: "Needs work",
  shaky: "Getting there",
  solid: "Solid",
};

function minutesLeft(run: MockRun, now: Date): number {
  return Math.max(0, Math.ceil((run.deadline.getTime() - now.getTime()) / 60_000));
}

/** The topic worth the most points to improve first, then the rest from weakest to strongest. */
function topicOrder(p: Prediction): string[] {
  const out: string[] = p.gains.map((g) => g.topic);
  const rest = [...p.byTopic].sort((a, b) => a.mastery - b.mastery).map((t) => t.topic);
  for (const t of rest) if (!out.includes(t)) out.push(t);
  return out;
}

function whyNext(def: TestDef, row: ItemRow, p: Prediction): string {
  const gain = p.gains.find((g) => g.topic === row.item.topic);
  // With no answers yet, the instructor's own problems come first, where the topic has them (the
  // Final's most valuable topic, differentiation rules, has none: there the points are the reason).
  const where = p.evidenceCount === 0 && row.item.kind === "review"
    ? def.text.start
    : gain && gain.points >= 1
      ? `${topicShort(def, row.item.topic)} is where the most points are right now (about ${Math.round(gain.points)} if you master it).`
      : `Next up in ${topicShort(def, row.item.topic)}.`;
  const status =
    row.status === "new" ? "You haven't tried this one yet." : row.status === "lost" ? "Last time you rated it Lost." : row.status === "shaky" ? "Last time it was Shaky." : "";
  return `${where} ${status}`.trim();
}

function basisText(p: Prediction): string {
  const from = p.priorFrom === "past-exams" ? "your earlier exams" : "a typical class average";
  if (p.evidenceCount === 0)
    return `No answers yet, so this is a starting guess from ${from}. It sharpens as you practice and take ${p.paper ? "practice finals" : "mock exams"}.`;
  return `From ${p.evidenceCount} answer${p.evidenceCount === 1 ? "" : "s"} so far and ${from}. More practice, and ${p.paper ? "a practice final" : "a timed mock"}, narrow the range.`;
}

function HowItWorks({ def, p, s }: { def: TestDef; p: Prediction; s: TestSettings }) {
  const pace = p.pace.secondsPerProblem;
  return (
    <ul className="how-list small text-2">
      <li>
        It starts from {p.priorFrom === "past-exams" ? `your earlier exams (about ${Math.round(p.priorScore * 100)}%)` : `a typical exam score (${Math.round(PREDICTOR.priorScore * 100)}%)`} and
        updates topic by topic with every rating and {p.paper ? "practice-final" : "mock"} answer. Those count more, recent work counts more than
        old work, and help you used (hints, the answer, the worked solution) counts against a Got it.
      </li>
      <li>{def.text.harder}</li>
      <li>
        A wrong answer with good work still earns about a third of the points (partial credit), and a true/false guess is right half the
        time.
      </li>
      <li>
        {pace
          ? `Your clean solves take about ${Math.max(1, Math.round(pace / 60))} min a problem; the exam allows about ${Math.round(p.pace.budgetSeconds / 60)} min each${p.pace.finish < 1 ? `, so at this pace you'd reach about ${Math.round(p.pace.finish * 100)}% of the problems` : ""}.`
          : `Pace isn't counted yet: take ${p.paper ? "a practice final" : "a timed mock exam"} to include it (the exam allows about ${Math.round(p.pace.budgetSeconds / 60)} min a problem).`}
      </li>
      {p.checkIn !== 0 ? (
        <li>
          Your night-before check-in moves it {p.checkIn > 0 ? "up" : "down"} {Math.abs(p.checkIn)} point{Math.abs(p.checkIn) === 1 ? "" : "s"}.
        </li>
      ) : null}
      {p.paper ? (
        <li>
          The range is the middle 80% of 2,000 simulated practice finals: each one a practice final&apos;s real questions at their own points (
          {p.paper.questions} questions, 100 points, {s.minutes} minutes).
        </li>
      ) : (
        <li>
          The range is the middle 80% of 2,000 simulated exams in this format: {s.problems} problems and {s.tf} true/false in {s.minutes} minutes.
        </li>
      )}
    </ul>
  );
}

/** A practice test's page (the Exam 4 Test, or the Final Exam Test): next problem, predictor, topics and mock exams. */
export async function TestHubView({ prep }: { prep: Prep }) {
  const def = testFor(prep);
  const MOCK_BASE = mockBase(def);
  const student = await requireStudent();
  const db = await getDb();
  const now = new Date();
  const today = todayISO(now);
  const [settings, overview, prediction, mocks, running, exam, schedule, paperRuns] = await Promise.all([
    getTestSettings(db, prep),
    loadTestOverview(db, def, student.id),
    predictionFor(db, def, student, now),
    listMocks(db, prep, student.id),
    openMock(db, prep, student.id, now),
    getExam(db, prep),
    def.papers ? practiceFinalSchedule(db, def, student, now) : Promise.resolve(null),
    def.papers ? listPaperRuns(db, prep, student.id) : Promise.resolve([]),
  ]);

  if (!settings.enabled) {
    return (
      <PageTransition>
        <div className="page page-narrow">
          <header className="page-header">
            <div>
              <h1>{def.name}</h1>
            </div>
          </header>
          <section className="card">
            <p>The {def.name} is turned off right now.</p>
            <p className="small text-2" style={{ marginTop: 8 }}>
              <Link href={routesFor(prep).dashboard}>Back to the Dashboard</Link>
            </p>
          </section>
        </div>
      </PageTransition>
    );
  }

  const examDate = (prep === "final" ? student.finalExamDateOverride : student.examDateOverride) ?? exam.classDate;
  const c = countdownTo(today, examDate);
  const when =
    c.kind === "days" ? `${c.days} days from now` : c.kind === "tomorrow" ? "tomorrow" : c.kind === "today" ? "today" : "already past";
  const next = pickNextBest(overview.rows, topicOrder(prediction));
  const estimate = new Map(prediction.byTopic.map((t) => [t.topic, t]));
  const done = overview.rows.filter((r) => r.status !== "new").length;
  const finished = mocks.filter((m) => m.submittedAt);
  const profile = profileFor(def, student);
  const lost = def.papers ? pointsLost(paperRuns) : [];
  const todays = schedule?.today && !schedule.today.done && schedule.today.paper ? schedule.today : null;

  return (
    <PageTransition>
      <div className="page">
        <header className="page-header">
          <div>
            <h1>{def.name}</h1>
            <p className="lede">
              {exam.name} is {formatFullDate(examDate)}, {when}. {def.text.intro}
            </p>
          </div>
        </header>

        <div className="hub-top">
          {running ? (
            <section className="card card-raised hub-next" aria-labelledby="next-title">
              <h2 id="next-title" className="continue-title">
                {running.kind === "paper" ? `${runTitle(running)} is still running` : "Your mock exam is still running"}
              </h2>
              <p className="text-2">
                {minutesLeft(running, now)} min left. The clock kept going while you were away, as it would on the exam.
              </p>
              <Link className="btn btn-primary btn-block" href={`${MOCK_BASE}/${running.id}`}>
                {running.kind === "paper" ? `Back to ${runTitle(running)}` : "Back to the mock exam"}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </section>
          ) : next ? (
            <section className="card card-raised hub-next" aria-labelledby="next-title">
              <p className="small text-2">Next best problem</p>
              <h2 id="next-title" className="continue-title">
                {itemLabel(next.item)}
                <span className="sr-only">, {topicShort(def, next.item.topic)}</span>
              </h2>
              <p className="small hub-next-topic">{topicShort(def, next.item.topic)}</p>
              <div className="hub-next-preview rich" dangerouslySetInnerHTML={{ __html: preview(next.problem.statement) }} />
              <p className="small text-2">{whyNext(def, next, prediction)}</p>
              <Link className="btn btn-primary btn-block" href={testHref(def, next.item.id)}>
                {next.status === "new" ? "Start this problem" : "Try it again"}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary btn-block" href={MOCK_BASE}>
                <Timer size={18} aria-hidden="true" />
                {def.papers ? (todays ? `Today's practice final: ${todays.kind === "retake" ? "retake " : ""}Practice Final ${todays.paper}` : "Practice finals") : "Take a timed mock exam"}
              </Link>
            </section>
          ) : (
            <section className="card card-raised hub-next" aria-labelledby="next-title">
              <h2 id="next-title" className="continue-title">
                Every problem is mastered
              </h2>
              <p className="text-2">
                {def.papers ? "Check your timing and nerves with a practice final in the real format." : "Check your timing and nerves with a full mock exam in the real format."}
              </p>
              <Link className="btn btn-primary btn-block" href={MOCK_BASE}>
                <Timer size={18} aria-hidden="true" />
                {def.papers ? "Practice finals" : "Take a timed mock exam"}
              </Link>
            </section>
          )}

          <section className="card predict-card" aria-labelledby="predict-title">
            <div className="card-head">
              <h2 id="predict-title" className="card-title">
                Score predictor
              </h2>
              <span className="pill pill-neutral">For fun</span>
            </div>
            {prediction.paper ? (
              <PointsLine p={prediction} />
            ) : (
              <p className="predict-line">
                <strong className="predict-num num">{prediction.median}%</strong>
                <span className="text-2">
                  likely <span className="num">{prediction.low}</span>–<span className="num">{prediction.high}%</span>
                </span>
              </p>
            )}
            <ScoreStrip low={prediction.low} high={prediction.high} median={prediction.median} points={Boolean(prediction.paper)} />
            <p className="small text-2">{basisText(prediction)}</p>
            {prediction.paper ? <PartBars label="Expected points by part" rows={predictedParts(def, prediction)} /> : null}
            {prediction.gains.length > 0 ? (
              <div className="gains">
                <h3 className="small gains-title">Where your next points are</h3>
                <ul className="gains-list">
                  {prediction.gains.slice(0, 3).map((g) => (
                    <li key={g.topic}>
                      <a href={`#topic-${g.topic}`}>{topicShort(def, g.topic)}</a>
                      <span className="num text-2">
                        up to +{Math.round(g.points)}
                        {prediction.paper ? " points" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <details className="predict-details">
              <summary>Tune the prediction</summary>
              <ProfileForm
                prep={prep}
                exam={def.examInSentence}
                past={Array.from({ length: def.pastExams }, (_, i) => profile.pastScores?.[i] ?? null)}
                sleep={profile.sleepHours ?? null}
                stress={profile.stress ?? null}
              />
            </details>
            <details className="predict-details">
              <summary>How it works</summary>
              <HowItWorks def={def} p={prediction} s={settings} />
            </details>
          </section>
        </div>

        {schedule ? (
          <div className="section-gap">
            <FinalsScheduleCard schedule={schedule} today={today} minutes={settings.minutes} mockHref={MOCK_BASE} scheduleHref={routesFor(prep).schedule} limit={5} />
          </div>
        ) : null}

        {def.papers ? <LostCard def={def} lost={lost} mockHref={MOCK_BASE} /> : null}

        <section className="section-gap" aria-labelledby="topics-title">
          <div className="card-head">
            <h2 id="topics-title" className="card-title">
              Topics
            </h2>
            <span className="small text-2 num">
              {done} of {overview.rows.length} tried
            </span>
          </div>
          <TopicHashOpener />
          <div className="topic-stack">
            {def.topics.map((t) => {
              const rows = overview.rows.filter((r) => r.item.topic === t.id);
              const counts = overview.byTopic[t.id];
              const est = estimate.get(t.id);
              const noun = t.id === def.tfTopic ? "statements" : "problems";
              return (
                <section key={t.id} id={`topic-${t.id}`} className="card test-topic" aria-labelledby={`topic-title-${t.id}`}>
                  <div className="topic-head">
                    <div>
                      <h3 id={`topic-title-${t.id}`} className="topic-title">
                        {t.title}
                      </h3>
                      <p className="xsmall text-2">
                        {t.note ? `${t.note} ` : ""}
                        {counts.done} of {counts.total} tried
                        {counts.weak > 0 ? `, ${counts.weak} to look at again` : ""}.
                      </p>
                    </div>
                    {est ? <span className={`topic-status tstatus-${est.status}`}>{STATUS_WORD[est.status]}</span> : null}
                  </div>
                  <ProgressBar value={counts.done} max={counts.total} label={`${t.title}: problems tried`} />
                  <details className="topic-problems">
                    <summary>
                      <span className="when-closed">
                        Show the {rows.length} {noun}
                      </span>
                      <span className="when-open">Hide the {noun}</span>
                    </summary>
                    <ul className="list test-list">
                      {rows.map((r) => (
                        <li key={r.item.id}>
                          <Link className="row-link test-row" href={testHref(def, r.item.id)}>
                            <span className="row-main">
                              <span className="row-title small">{itemLabel(r.item)}</span>
                              <span className="row-sub test-preview" dangerouslySetInnerHTML={{ __html: preview(r.problem.statement) }} />
                            </span>
                            <StatusLabel status={r.status} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </section>
              );
            })}
          </div>
        </section>

        <section className="card section-gap" aria-labelledby="mocks-title">
          <div className="card-head">
            <h2 id="mocks-title" className="card-title">
              {def.papers ? "Your runs" : "Mock exams"}
            </h2>
            <Link className="card-link" href={MOCK_BASE}>
              <ClipboardCheck size={14} aria-hidden="true" />
              Start one
            </Link>
          </div>
          {finished.length === 0 ? (
            <p className="small text-2">
              {def.papers
                ? `None yet. A practice final matches the real Final: ${def.papers.slots.length} questions and 100 points in ${settings.minutes} minutes. A quick mock takes ${def.quick.minutes} minutes.`
                : `None yet. A full mock matches the real exam: ${settings.problems} problems and ${settings.tf} true/false in ${settings.minutes} minutes. A quick one takes ${def.quick.minutes} minutes.`}
            </p>
          ) : (
            <ul className="list">
              {finished.map((m) => {
                const s = scoreRun(m.itemIds, m.results ?? {}, mockShape(def, m.kind, settings), m.kind);
                return (
                  <li key={m.id}>
                    <Link className="row-link" href={`${MOCK_BASE}/${m.id}`}>
                      <span className="row-main">
                        <span className="row-title small">
                          {runTitle(m)}, {formatMonthDay(todayISO(m.submittedAt!))}
                        </span>
                        <span className="row-sub">
                          {m.kind === "paper"
                            ? `${s.pending > 0 ? `${s.pending} still to mark` : "All marked"}`
                            : `${s.right} of ${s.total} right${s.pending > 0 ? `, ${s.pending} still to check` : ""}`}
                        </span>
                      </span>
                      <span className="num" style={{ fontWeight: 700 }}>
                        {m.kind === "paper" ? `${pointsText(s.earned)} / 100` : `${Math.round(m.score ?? s.score)}%`}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </PageTransition>
  );
}

/** The questions on practice finals that lost points (by their latest mark), with a way back into each. */
function LostCard({ def, lost, mockHref }: { def: TestDef; lost: LostPoints[]; mockHref: string }) {
  const shown = lost.slice(0, 12);
  const total = lost.reduce((m, l) => m + l.lost, 0);
  return (
    <section id="lost" className="card section-gap" aria-labelledby="lost-title">
      <div className="card-head">
        <h2 id="lost-title" className="card-title">
          Points you lost in practice finals
        </h2>
        {lost.length > 0 ? <span className="small text-2 num">{pointsText(total)} points in all</span> : null}
      </div>
      {lost.length === 0 ? (
        <p className="small text-2">
          Nothing yet. After you mark a practice final, every question that missed points shows up here, biggest loss first, so the review day can
          go straight to them. <Link href={mockHref}>Practice finals</Link>
        </p>
      ) : (
        <ul className="list lost-list">
          {shown.map((l) => {
            const it = def.items.find((i) => i.id === l.itemId);
            const walk = it && it.walk.length > 0 ? walkHref(def, it.id, 0) : null;
            return (
              <li key={l.itemId} className="lost-row">
                <span className="row-main">
                  <span className="row-title small">
                    {it ? `${topicShort(def, it.topic)}, ${itemLabel(it)}` : l.itemId}
                  </span>
                  <span className="row-sub">
                    Lost {pointsText(l.lost)} of {pointsText(l.possible)} {l.possible === 1 ? "point" : "points"} · <Link href={`${mockHref}/${l.runId}#q-${encodeURIComponent(l.itemId)}`}>Practice Final {l.paper}</Link>
                  </span>
                </span>
                <span className="cluster">
                  {walk ? (
                    <Link className="btn btn-sm btn-secondary" href={walk} aria-label={`Walk through ${it ? itemLabel(it) : l.itemId}`}>
                      <Route size={16} aria-hidden="true" />
                      Walk through
                    </Link>
                  ) : null}
                  <Link className="btn btn-sm btn-ghost" href={testHref(def, l.itemId)} aria-label={`Practice ${it ? itemLabel(it) : l.itemId}`}>
                    Practice
                  </Link>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {lost.length > shown.length ? <p className="small text-2">And {lost.length - shown.length} more with smaller losses.</p> : null}
    </section>
  );
}
