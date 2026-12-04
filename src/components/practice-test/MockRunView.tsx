import { ArrowRight, Check, CircleHelp, Minus, Route, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { AnswerKey, TestDef } from "@content/practice-test";
import { findTestItem, testFor } from "@content/tests";
import { markMockAction } from "@/app/actions/practice-test";
import { PageTransition } from "@/components/PageTransition";
import { getDb } from "@/db/client";
import type { MockRun, Problem } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import { itemLabel, mockBase, testHref, topicShort, walkHref } from "@/lib/practice-test";
import type { Prep } from "@/lib/prep";
import { previewTex } from "@/lib/grade";
import { UUID_RE } from "@/lib/ids";
import { mockShape, pointsFor, scoreRun, type MockVerdict } from "@/lib/mock";
import { renderInlineText, renderRich } from "@/lib/tex";
import type { TestSettings } from "@/lib/test-settings";
import { finishMock, getMock, getTestSettings, predictionFor, problemsFor } from "@/server/practice-test";
import { MockRunner, type RunnerItem } from "./MockRunner";
import { ScoreStrip } from "./ScoreStrip";

const HINT: Record<Exclude<AnswerKey["type"], "tf">, string> = {
  number: "A number in exact form, like 2sqrt(2)/3 or (1/3)ln(26/7).",
  function: "A function of the variable, like sin(x)+tan(x)+1.",
  antiderivative: "An antiderivative, like sin(x)^2/4 + C.",
};

const VERDICT: Record<MockVerdict, { text: string; cls: string; Icon: typeof Check }> = {
  right: { text: "Right", cls: "pill-success", Icon: Check },
  partly: { text: "Partly right", cls: "pill-warning", Icon: Minus },
  wrong: { text: "Wrong", cls: "pill-danger", Icon: X },
  blank: { text: "Blank", cls: "pill-neutral", Icon: Minus },
  unchecked: { text: "Check it yourself", cls: "pill-accent", Icon: CircleHelp },
};

function title(run: MockRun): string {
  return run.kind === "full" ? "Full mock exam" : "Quick mock exam";
}

/** One mock exam of a practice test: the running exam, or its results once handed in. */
export async function MockRunView({ prep, runId }: { prep: Prep; runId: string }) {
  const student = await requireStudent();
  if (!UUID_RE.test(runId)) notFound();
  const def = testFor(prep);
  const db = await getDb();
  const now = new Date();
  let run = await getMock(db, student.id, runId);
  // A run belongs to one test's pages.
  if (!run || run.preparation !== prep) notFound();
  // Time ran out while the student was away: the answers saved until then are handed in.
  if (!run.submittedAt && run.deadline.getTime() <= now.getTime()) run = (await finishMock(db, student.id, runId, now)) ?? run;
  const [settings, probs] = await Promise.all([getTestSettings(db, prep), problemsFor(db, run.itemIds)]);

  if (!run.submittedAt) {
    const items: RunnerItem[] = run.itemIds.map((id, n) => {
      const it = findTestItem(id);
      const p = probs.get(id);
      return {
        id,
        kind: it?.kind === "tf" ? "tf" : "free",
        label: `Question ${n + 1}`,
        // True/false statements already start with "True or false?"; the runner asks the question itself.
        statementHtml: renderRich((p?.statement ?? "").replace(/^True or false\?\s*/, "")),
        inputHint: it?.key && it.key.type !== "tf" ? HINT[it.key.type] : "Not checked by the site: you'll compare it with the answer afterwards.",
        answer: run!.answers[id] ?? {},
      };
    });
    return (
      <PageTransition>
        <div className="page">
          <MockRunner runId={run.id} title={title(run)} remainingMs={run.deadline.getTime() - now.getTime()} items={items} />
        </div>
      </PageTransition>
    );
  }

  return <MockResults def={def} run={run} probs={probs} settings={settings} prediction={await predictionFor(db, def, student, now)} />;
}

function MockResults({
  def,
  run,
  probs,
  settings,
  prediction,
}: {
  def: TestDef;
  run: MockRun;
  probs: Map<string, Problem>;
  settings: TestSettings;
  prediction: Awaited<ReturnType<typeof predictionFor>>;
}) {
  const MOCK_BASE = mockBase(def);
  const shape = mockShape(def, run.kind, settings);
  const results = run.results ?? {};
  const s = scoreRun(run.itemIds, results, shape);
  const pts = pointsFor(run.itemIds, shape);
  const minutes = Math.max(1, Math.round(((run.submittedAt ?? run.deadline).getTime() - run.startedAt.getTime()) / 60_000));
  const missed = run.itemIds.filter((id) => ["wrong", "blank", "partly"].includes(results[id]?.verdict ?? ""));

  return (
    <PageTransition>
      <div className="page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={def.base}>{def.name}</Link>
            </li>
            <li>
              <Link href={MOCK_BASE}>Mock exam</Link>
            </li>
            <li aria-current="page">Results</li>
          </ol>
        </nav>
        <header className="page-header">
          <div>
            <h1>{title(run)}: results</h1>
            <p className="lede">
              {s.right} of {s.total} right in {minutes} min (of {shape.minutes}).
              {s.pending > 0 ? ` ${s.pending} answer${s.pending === 1 ? "" : "s"} still need your own check below.` : ""}
            </p>
          </div>
        </header>

        <div className="hub-top">
          <section className="card card-raised" aria-labelledby="score-title">
            <h2 id="score-title" className="small text-2" style={{ fontWeight: 600 }}>
              Your score
            </h2>
            <p className="predict-line">
              <strong className="predict-num num">{Math.round(s.score)}%</strong>
              <span className="text-2">{s.pending > 0 ? "so far (answers you haven't checked count as zero)" : "of the points"}</span>
            </p>
            {missed.length > 0 ? (
              <p className="small text-2">
                Start with the ones you missed: each has a walk-through below.{" "}
                <a href={`#q-${encodeURIComponent(missed[0])}`}>Go to the first one</a>.
              </p>
            ) : (
              <p className="small text-2">Nothing missed. Try a full mock in the real format, or the harder exam-style problems.</p>
            )}
          </section>
          <section className="card predict-card" aria-labelledby="pred-title">
            <div className="card-head">
              <h2 id="pred-title" className="card-title">
                {def.exam} prediction now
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
            <Link className="card-link" href={def.base}>
              Back to the {def.name} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </section>
        </div>

        <ol className="results-list">
          {run.itemIds.map((id, n) => {
            const it = findTestItem(id);
            const p = probs.get(id);
            const r = results[id] ?? { verdict: "blank" as MockVerdict, auto: true };
            const a = run.answers[id] ?? {};
            const v = VERDICT[r.verdict];
            const yourTex = a.value?.trim() ? previewTex(a.value) : null;
            const tf = it?.kind === "tf";
            const walk = it && it.walk.length > 0 ? walkHref(def, it.id, 0) : null;
            return (
              <li key={id} id={`q-${id}`} className="card result-card">
                <div className="result-head">
                  <h2 className="result-title">
                    Question {n + 1}
                    <span className="small text-2">
                      {" "}
                      {it ? (it.kind === "tf" ? itemLabel(it) : `${topicShort(def, it.topic)}, ${itemLabel(it)}`) : ""} ({Math.round((pts[id] ?? 0) * 10) / 10} points)
                    </span>
                  </h2>
                  <span className={`pill ${v.cls}`}>
                    <v.Icon size={13} aria-hidden="true" />
                    {v.text}
                  </span>
                </div>
                <div className="rich statement" dangerouslySetInnerHTML={{ __html: renderRich(p?.statement ?? "") }} />
                <dl className="result-kv">
                  <dt>Your answer</dt>
                  <dd>
                    {tf ? (
                      typeof a.tf === "boolean" ? (
                        a.tf ? "True" : "False"
                      ) : (
                        <span className="text-2">Blank</span>
                      )
                    ) : a.value?.trim() ? (
                      yourTex ? (
                        <span dangerouslySetInnerHTML={{ __html: renderInlineText(`$${yourTex}$`) }} />
                      ) : (
                        <code>{a.value}</code>
                      )
                    ) : (
                      <span className="text-2">Blank</span>
                    )}
                  </dd>
                  <dt>Answer</dt>
                  <dd className="rich" dangerouslySetInnerHTML={{ __html: renderRich(p?.answer ?? "") }} />
                </dl>
                {r.note ? <p className="small text-2">{r.note}</p> : null}
                {p && p.steps.length > 0 ? (
                  <details className="result-steps">
                    <summary>Worked solution</summary>
                    <ol className="list all-steps">
                      {p.steps.map((st, i) => (
                        <li key={i}>
                          <h3 className="step-title">
                            Step {i + 1}: {st.title}
                          </h3>
                          <div className="rich" dangerouslySetInnerHTML={{ __html: renderRich(st.body) }} />
                        </li>
                      ))}
                    </ol>
                  </details>
                ) : null}
                <div className="result-actions">
                  {!tf ? (
                    <form action={markMockAction} className="self-mark">
                      <input type="hidden" name="prep" value={def.prep} />
                      <input type="hidden" name="run" value={run.id} />
                      <input type="hidden" name="item" value={id} />
                      <span className="small text-2" id={`mark-${id}`}>
                        {r.auto && r.verdict !== "blank" ? "Disagree? Mark it yourself:" : "Mark it:"}
                      </span>
                      <div className="cluster" role="group" aria-labelledby={`mark-${id}`}>
                        {(["right", "partly", "wrong"] as const).map((m) => (
                          <button key={m} className={`btn btn-sm ${r.verdict === m ? "btn-primary" : "btn-secondary"}`} type="submit" name="verdict" value={m} aria-pressed={r.verdict === m}>
                            {m === "right" ? "Right" : m === "partly" ? "Partly right" : "Wrong"}
                          </button>
                        ))}
                      </div>
                    </form>
                  ) : null}
                  <div className="cluster">
                    {walk && r.verdict !== "right" ? (
                      <Link className="btn btn-sm btn-secondary" href={walk}>
                        <Route size={16} aria-hidden="true" />
                        Walk through it
                      </Link>
                    ) : null}
                    {it ? (
                      <Link className="btn btn-sm btn-ghost" href={testHref(def, it.id)}>
                        Practice it
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </PageTransition>
  );
}
