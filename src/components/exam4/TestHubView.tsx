import { ArrowRight, ClipboardCheck, Timer } from "lucide-react";
import Link from "next/link";
import { TEST_TOPICS, type TestTopicId } from "@content/exam-4-test";
import { StatusLabel } from "@/components/Badges";
import { PageTransition } from "@/components/PageTransition";
import { ProgressBar } from "@/components/Progress";
import { getDb } from "@/db/client";
import type { MockRun } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import { formatFullDate, formatMonthDay, todayISO } from "@/lib/dates";
import { itemLabel, MOCK_BASE, testHref, topicShort } from "@/lib/exam4-test";
import { mockShape, scoreRun } from "@/lib/mock";
import type { Prediction, TopicEstimate } from "@/lib/predictor";
import { PREDICTOR } from "@/lib/predictor";
import { countdownTo } from "@/lib/prep";
import { renderPreview } from "@/lib/tex";
import type { TestSettings } from "@/lib/test-settings";
import { getTestSettings, listMocks, loadTestOverview, openMock, pickNextBest, predictionFor, type ItemRow } from "@/server/exam4-test";
import { getExam } from "@/server/settings";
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
function topicOrder(p: Prediction): TestTopicId[] {
  const out: TestTopicId[] = p.gains.map((g) => g.topic);
  const rest = [...p.byTopic].sort((a, b) => a.mastery - b.mastery).map((t) => t.topic);
  for (const t of rest) if (!out.includes(t)) out.push(t);
  return out;
}

function whyNext(row: ItemRow, p: Prediction): string {
  const gain = p.gains.find((g) => g.topic === row.item.topic);
  const where = p.evidenceCount === 0
    ? "Start with your instructor's own review sheet."
    : gain && gain.points >= 1
      ? `${topicShort(row.item.topic)} is where the most points are right now (about ${Math.round(gain.points)} if you master it).`
      : `Next up in ${topicShort(row.item.topic)}.`;
  const status =
    row.status === "new" ? "You haven't tried this one yet." : row.status === "lost" ? "Last time you rated it Lost." : row.status === "shaky" ? "Last time it was Shaky." : "";
  return `${where} ${status}`.trim();
}

function basisText(p: Prediction): string {
  const from = p.priorFrom === "past-exams" ? "your earlier exams" : "a typical class average";
  if (p.evidenceCount === 0) return `No answers yet, so this is a starting guess from ${from}. It sharpens as you practice and take mock exams.`;
  return `From ${p.evidenceCount} answer${p.evidenceCount === 1 ? "" : "s"} so far and ${from}. More practice, and a timed mock, narrow the range.`;
}

function HowItWorks({ p, s }: { p: Prediction; s: TestSettings }) {
  const pace = p.pace.secondsPerProblem;
  return (
    <ul className="how-list small text-2">
      <li>
        It starts from {p.priorFrom === "past-exams" ? `your earlier exams (about ${Math.round(p.priorScore * 100)}%)` : `a typical exam score (${Math.round(PREDICTOR.priorScore * 100)}%)`} and
        updates topic by topic with every rating and mock answer. Mock answers count more, recent work counts more than old work, and help
        you used (hints, the answer, the worked solution) counts against a Got it.
      </li>
      <li>
        Exam 4 is harder than the review sheet, so a Got it on a review-sheet or Study Plan problem counts for a little less than one on an
        exam-style problem or in a mock exam.
      </li>
      <li>
        A wrong answer with good work still earns about a third of the points (partial credit), and a true/false guess is right half the
        time.
      </li>
      <li>
        {pace
          ? `Your clean solves take about ${Math.max(1, Math.round(pace / 60))} min a problem; the exam allows about ${Math.round(p.pace.budgetSeconds / 60)} min each${p.pace.finish < 1 ? `, so at this pace you'd reach about ${Math.round(p.pace.finish * 100)}% of the problems` : ""}.`
          : `Pace isn't counted yet: take a timed mock exam to include it (the exam allows about ${Math.round(p.pace.budgetSeconds / 60)} min a problem).`}
      </li>
      {p.checkIn !== 0 ? (
        <li>
          Your night-before check-in moves it {p.checkIn > 0 ? "up" : "down"} {Math.abs(p.checkIn)} point{Math.abs(p.checkIn) === 1 ? "" : "s"}.
        </li>
      ) : null}
      <li>
        The range is the middle 80% of 2,000 simulated exams in this format: {s.problems} problems and {s.tf} true/false in {s.minutes} minutes.
      </li>
    </ul>
  );
}

export async function TestHubView() {
  const student = await requireStudent();
  const db = await getDb();
  const now = new Date();
  const today = todayISO(now);
  const [settings, overview, prediction, mocks, running, exam] = await Promise.all([
    getTestSettings(db),
    loadTestOverview(db, student.id),
    predictionFor(db, student, now),
    listMocks(db, student.id),
    openMock(db, student.id, now),
    getExam(db, "exam4"),
  ]);

  if (!settings.enabled) {
    return (
      <PageTransition>
        <div className="page page-narrow">
          <header className="page-header">
            <div>
              <h1>Exam 4 Test</h1>
            </div>
          </header>
          <section className="card">
            <p>The Exam 4 Test is turned off right now.</p>
            <p className="small text-2" style={{ marginTop: 8 }}>
              <Link href="/dashboard">Back to the Dashboard</Link>
            </p>
          </section>
        </div>
      </PageTransition>
    );
  }

  const examDate = student.examDateOverride ?? exam.classDate;
  const c = countdownTo(today, examDate);
  const when =
    c.kind === "days" ? `${c.days} days from now` : c.kind === "tomorrow" ? "tomorrow" : c.kind === "today" ? "today" : "already past";
  const next = pickNextBest(overview.rows, topicOrder(prediction));
  const estimate = new Map(prediction.byTopic.map((t) => [t.topic, t]));
  const done = overview.rows.filter((r) => r.status !== "new").length;
  const finished = mocks.filter((m) => m.submittedAt);

  return (
    <PageTransition>
      <div className="page">
        <header className="page-header">
          <div>
            <h1>Exam 4 Test</h1>
            <p className="lede">
              {exam.name} is {formatFullDate(examDate)}, {when}. Here are your instructor&apos;s review sheet, harder exam-style problems and a
              true/false section, each with a walk-through for when you&apos;re stuck.
            </p>
          </div>
        </header>

        <div className="hub-top">
          {running ? (
            <section className="card card-raised hub-next" aria-labelledby="next-title">
              <h2 id="next-title" className="continue-title">
                Your mock exam is still running
              </h2>
              <p className="text-2">
                {minutesLeft(running, now)} min left. The clock kept going while you were away, as it would on the exam.
              </p>
              <Link className="btn btn-primary btn-block" href={`${MOCK_BASE}/${running.id}`}>
                Back to the mock exam
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </section>
          ) : next ? (
            <section className="card card-raised hub-next" aria-labelledby="next-title">
              <p className="small text-2">Next best problem</p>
              <h2 id="next-title" className="continue-title">
                {itemLabel(next.item)}
                <span className="sr-only">, {topicShort(next.item.topic)}</span>
              </h2>
              <p className="small hub-next-topic">{topicShort(next.item.topic)}</p>
              <div className="hub-next-preview rich" dangerouslySetInnerHTML={{ __html: preview(next.problem.statement) }} />
              <p className="small text-2">{whyNext(next, prediction)}</p>
              <Link className="btn btn-primary btn-block" href={testHref(next.item.id)}>
                {next.status === "new" ? "Start this problem" : "Try it again"}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary btn-block" href={MOCK_BASE}>
                <Timer size={18} aria-hidden="true" />
                Take a timed mock exam
              </Link>
            </section>
          ) : (
            <section className="card card-raised hub-next" aria-labelledby="next-title">
              <h2 id="next-title" className="continue-title">
                Every problem is mastered
              </h2>
              <p className="text-2">Check your timing and nerves with a full mock exam in the real format.</p>
              <Link className="btn btn-primary btn-block" href={MOCK_BASE}>
                <Timer size={18} aria-hidden="true" />
                Take a timed mock exam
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
            <p className="predict-line">
              <strong className="predict-num num">{prediction.median}%</strong>
              <span className="text-2">
                likely <span className="num">{prediction.low}</span>–<span className="num">{prediction.high}%</span>
              </span>
            </p>
            <ScoreStrip low={prediction.low} high={prediction.high} median={prediction.median} />
            <p className="small text-2">{basisText(prediction)}</p>
            {prediction.gains.length > 0 ? (
              <div className="gains">
                <h3 className="small gains-title">Where your next points are</h3>
                <ul className="gains-list">
                  {prediction.gains.slice(0, 3).map((g) => (
                    <li key={g.topic}>
                      <a href={`#topic-${g.topic}`}>{topicShort(g.topic)}</a>
                      <span className="num text-2">up to +{Math.round(g.points)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <details className="predict-details">
              <summary>Tune the prediction</summary>
              <ProfileForm
                past={[0, 1, 2].map((i) => student.testProfile?.pastScores?.[i] ?? null)}
                sleep={student.testProfile?.sleepHours ?? null}
                stress={student.testProfile?.stress ?? null}
              />
            </details>
            <details className="predict-details">
              <summary>How it works</summary>
              <HowItWorks p={prediction} s={settings} />
            </details>
          </section>
        </div>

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
            {TEST_TOPICS.map((t) => {
              const rows = overview.rows.filter((r) => r.item.topic === t.id);
              const counts = overview.byTopic[t.id];
              const est = estimate.get(t.id);
              const noun = t.id === "T8" ? "statements" : "problems";
              return (
                <section key={t.id} id={`topic-${t.id}`} className="card test-topic" aria-labelledby={`topic-title-${t.id}`}>
                  <div className="topic-head">
                    <div>
                      <h3 id={`topic-title-${t.id}`} className="topic-title">
                        {t.title}
                      </h3>
                      <p className="xsmall text-2">
                        {t.sheet.length > 0 ? `Review sheet ${t.sheet.length === 1 ? "problem" : "problems"} ${t.sheet.join(", ")}. ` : ""}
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
                          <Link className="row-link test-row" href={testHref(r.item.id)}>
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
              Mock exams
            </h2>
            <Link className="card-link" href={MOCK_BASE}>
              <ClipboardCheck size={14} aria-hidden="true" />
              Start one
            </Link>
          </div>
          {finished.length === 0 ? (
            <p className="small text-2">
              None yet. A full mock matches the real exam: {settings.problems} problems and {settings.tf} true/false in {settings.minutes} minutes.
              A quick one takes 30 minutes.
            </p>
          ) : (
            <ul className="list">
              {finished.map((m) => {
                const s = scoreRun(m.itemIds, m.results ?? {}, mockShape(m.kind, settings));
                return (
                  <li key={m.id}>
                    <Link className="row-link" href={`${MOCK_BASE}/${m.id}`}>
                      <span className="row-main">
                        <span className="row-title small">
                          {m.kind === "full" ? "Full mock" : "Quick mock"}, {formatMonthDay(todayISO(m.submittedAt!))}
                        </span>
                        <span className="row-sub">
                          {s.right} of {s.total} right{s.pending > 0 ? `, ${s.pending} still to check` : ""}
                        </span>
                      </span>
                      <span className="num" style={{ fontWeight: 700 }}>
                        {Math.round(m.score ?? s.score)}%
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
