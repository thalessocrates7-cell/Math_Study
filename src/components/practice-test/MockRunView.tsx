import { ArrowRight, Check, CircleHelp, Minus, Route, X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { AnswerKey, TestDef, TestItem } from "@content/practice-test";
import { findTestItem, testFor } from "@content/tests";
import { markMockAction, markRubricAction } from "@/app/actions/practice-test";
import { FunctionPlot } from "@/components/FunctionPlot";
import { PageTransition } from "@/components/PageTransition";
import { SourceFigure } from "@/components/SourceFigure";
import { getDb } from "@/db/client";
import type { MockRun, Problem } from "@/db/schema";
import { requireStudent } from "@/lib/auth";
import { itemLabel, mockBase, paperNumbering, pointsText, runTitle, testHref, topicShort, walkHref } from "@/lib/practice-test";
import type { Prep } from "@/lib/prep";
import { previewTex } from "@/lib/grade";
import { UUID_RE } from "@/lib/ids";
import { earnedPoints, mockShape, pointsFor, scoreRun, type MockResult, type MockVerdict } from "@/lib/mock";
import { renderInlineText, renderRich } from "@/lib/tex";
import type { TestSettings } from "@/lib/test-settings";
import { finishMock, getMock, getTestSettings, predictionFor, problemsFor } from "@/server/practice-test";
import { MockRunner, SKETCHED, type RunnerItem } from "./MockRunner";
import { PartBars, PointsLine } from "./PracticeFinals";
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

/** A question drawn on paper: a graph question with a model graph and nothing the site can check. */
function isSketch(it: TestItem | undefined): boolean {
  return Boolean(it && !it.key && it.modelGraph && /-g\d+$/.test(it.id));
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
    const paper = run.kind === "paper";
    const numbering = paperNumbering(run.itemIds);
    const items: RunnerItem[] = run.itemIds.map((id, n) => {
      const it = findTestItem(id);
      const p = probs.get(id);
      const at = numbering.get(id);
      const kind: RunnerItem["kind"] = it?.kind === "tf" ? "tf" : it?.kind === "concept" ? "concept" : isSketch(it) ? "sketch" : "free";
      return {
        id,
        kind,
        label: paper && at?.part ? `Part ${at.part}, question ${at.n}` : `Question ${n + 1}`,
        number: paper && at ? at.n : n + 1,
        part: paper ? (it?.part ?? null) : null,
        points: paper ? (it?.points ?? null) : null,
        // True/false statements already start with "True or false?"; the runner asks the question itself.
        statementHtml: renderRich((p?.statement ?? "").replace(/^True or false\?\s*/, "")),
        figure: p?.figure ?? null,
        image: p?.image ?? null,
        inputHint: it?.key && it.key.type !== "tf" ? HINT[it.key.type] : "Not checked by the site: you'll compare it with the answer afterwards.",
        answer: run!.answers[id] ?? {},
      };
    });
    return (
      <PageTransition>
        <div className="page">
          <MockRunner
            runId={run.id}
            title={runTitle(run)}
            remainingMs={run.deadline.getTime() - now.getTime()}
            items={items}
            parts={paper ? def.papers?.parts.map((p) => ({ id: p.id, title: p.title, calculator: p.calculator, points: p.points })) : undefined}
          />
        </div>
      </PageTransition>
    );
  }

  return <MockResults def={def} run={run} probs={probs} settings={settings} prediction={await predictionFor(db, def, student, now)} />;
}

type ResultsProps = {
  def: TestDef;
  run: MockRun;
  probs: Map<string, Problem>;
  settings: TestSettings;
  prediction: Awaited<ReturnType<typeof predictionFor>>;
};

function MockResults({ def, run, probs, settings, prediction }: ResultsProps) {
  const MOCK_BASE = mockBase(def);
  const paper = run.kind === "paper";
  const shape = mockShape(def, run.kind, settings);
  const results = run.results ?? {};
  const s = scoreRun(run.itemIds, results, shape, run.kind);
  const pts = pointsFor(run.itemIds, shape, run.kind);
  const minutes = Math.max(1, Math.round(((run.submittedAt ?? run.deadline).getTime() - run.startedAt.getTime()) / 60_000));
  const earnedOf = (id: string) => earnedPoints(id, results[id], pts[id] ?? 0);
  const missed = run.itemIds.filter((id) => {
    const got = earnedOf(id);
    return paper ? got !== null && got < (pts[id] ?? 0) : ["wrong", "blank", "partly"].includes(results[id]?.verdict ?? "");
  });
  const numbering = paperNumbering(run.itemIds);
  const parts = def.papers?.parts ?? [];
  const card = (id: string, n: number) => (
    <ResultCard key={id} def={def} run={run} id={id} n={n} p={probs.get(id)} r={results[id]} points={pts[id] ?? 0} earned={earnedOf(id)} paper={paper} />
  );

  return (
    <PageTransition>
      <div className="page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={def.base}>{def.name}</Link>
            </li>
            <li>
              <Link href={MOCK_BASE}>{def.papers ? "Practice finals" : "Mock exam"}</Link>
            </li>
            <li aria-current="page">Results</li>
          </ol>
        </nav>
        <header className="page-header">
          <div>
            <h1>{runTitle(run)}: results</h1>
            <p className="lede">
              {paper ? (
                <>
                  {pointsText(s.earned)} of {pointsText(s.possible)} points in {minutes} min (of {shape.minutes}).
                </>
              ) : (
                <>
                  {s.right} of {s.total} right in {minutes} min (of {shape.minutes}).
                </>
              )}
              {s.pending > 0
                ? paper
                  ? ` ${s.pending} question${s.pending === 1 ? "" : "s"} still to mark with the checklist below; until then ${s.pending === 1 ? "it counts" : "they count"} zero.`
                  : ` ${s.pending} answer${s.pending === 1 ? "" : "s"} still need your own check below.`
                : ""}
            </p>
          </div>
        </header>

        <div className="hub-top">
          <section className="card card-raised stack" aria-labelledby="score-title">
            <h2 id="score-title" className="small text-2" style={{ fontWeight: 600 }}>
              Your score
            </h2>
            {paper ? (
              <>
                <p className="predict-line">
                  <strong className="predict-num num">{pointsText(s.earned)}</strong>
                  <span className="predict-of">/ {pointsText(s.possible)} points</span>
                  <span className="text-2">{s.pending > 0 ? "so far" : ""}</span>
                </p>
                <PartBars
                  label="Points by part"
                  rows={(s.byPart ?? []).map((b) => ({ part: b.part, title: parts.find((x) => x.id === b.part)?.title ?? "", value: b.earned, possible: b.possible }))}
                />
              </>
            ) : (
              <p className="predict-line">
                <strong className="predict-num num">{Math.round(s.score)}%</strong>
                <span className="text-2">{s.pending > 0 ? "so far (answers you haven't checked count as zero)" : "of the points"}</span>
              </p>
            )}
            {missed.length > 0 ? (
              <p className="small text-2">
                Start with the ones you lost points on: each has a walk-through below. <a href={`#q-${encodeURIComponent(missed[0])}`}>Go to the first one</a>.
              </p>
            ) : s.pending === 0 ? (
              <p className="small text-2">
                {paper ? "Full points. Retake it in a few days, or move on to the next practice final." : "Nothing missed. Try a full mock in the real format, or the harder exam-style problems."}
              </p>
            ) : null}
          </section>
          <section className="card predict-card" aria-labelledby="pred-title">
            <div className="card-head">
              <h2 id="pred-title" className="card-title">
                {def.exam} prediction now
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
            <Link className="card-link" href={def.base}>
              Back to the {def.name} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </section>
        </div>

        {paper ? (
          parts.map((part) => {
            const ids = run.itemIds.filter((id) => numbering.get(id)?.part === part.id);
            if (ids.length === 0) return null;
            const sub = s.byPart?.find((b) => b.part === part.id);
            return (
              <section key={part.id} className="results-part" aria-labelledby={`part-${part.id}`}>
                <h2 id={`part-${part.id}`}>
                  Part {part.id}: {part.title}
                  {sub ? (
                    <span className="small text-2 num">
                      {" "}
                      · {pointsText(sub.earned)} / {sub.possible} points
                    </span>
                  ) : null}
                </h2>
                <ol className="results-list">{ids.map((id) => card(id, numbering.get(id)?.n ?? 0))}</ol>
              </section>
            );
          })
        ) : (
          <ol className="results-list">{run.itemIds.map((id, n) => card(id, n + 1))}</ol>
        )}
      </div>
    </PageTransition>
  );
}

function ResultCard({
  def,
  run,
  id,
  n,
  p,
  r: given,
  points,
  earned,
  paper,
}: {
  def: TestDef;
  run: MockRun;
  id: string;
  n: number;
  p: Problem | undefined;
  r: MockResult | undefined;
  points: number;
  earned: number | null;
  paper: boolean;
}) {
  const it = findTestItem(id);
  const r = given ?? { verdict: "blank" as MockVerdict, auto: true };
  const a = run.answers[id] ?? {};
  const v = VERDICT[r.verdict];
  const tf = it?.kind === "tf";
  const typed = a.value?.trim() ?? "";
  const yourTex = typed && it?.kind !== "concept" && typed !== SKETCHED ? previewTex(typed) : null;
  const walk = it && it.walk.length > 0 ? walkHref(def, it.id, 0) : null;
  const rubric = paper && !tf ? it?.rubric : undefined;
  const ticked = new Set(r.rubric ?? (r.verdict === "right" && rubric ? rubric.map((_, i) => i) : []));
  const H = paper ? "h3" : "h2";
  const SH = paper ? "h4" : "h3";
  const lostSome = paper ? earned !== null && earned < points : r.verdict !== "right";
  return (
    <li id={`q-${id}`} className="card result-card">
      <div className="result-head">
        <H className="result-title">
          Question {n}
          <span className="small text-2">
            {" "}
            {it ? (it.kind === "tf" ? itemLabel(it) : `${topicShort(def, it.topic)}, ${itemLabel(it)}`) : ""}
            {paper ? "" : ` (${Math.round(points * 10) / 10} points)`}
          </span>
        </H>
        <span className="cluster">
          {paper ? (
            <span className="result-points small">
              {earned === null ? "–" : pointsText(earned)} / {pointsText(points)} {points === 1 ? "point" : "points"}
            </span>
          ) : null}
          <span className={`pill ${v.cls}`}>
            <v.Icon size={13} aria-hidden="true" />
            {r.verdict === "unchecked" && paper ? "Mark it" : v.text}
          </span>
        </span>
      </div>
      <div className="rich statement" dangerouslySetInnerHTML={{ __html: renderRich(p?.statement ?? "") }} />
      {p?.figure ? <FunctionPlot spec={p.figure} /> : p?.image ? <SourceFigure image={p.image} /> : null}
      <dl className="result-kv">
        <dt>Your answer</dt>
        <dd>
          {tf ? (
            typeof a.tf === "boolean" ? (
              a.tf ? "True" : "False"
            ) : (
              <span className="text-2">Blank</span>
            )
          ) : typed ? (
            it?.kind === "concept" ? (
              <p className="pre-wrap">{typed}</p>
            ) : yourTex ? (
              <span dangerouslySetInnerHTML={{ __html: renderInlineText(`$${yourTex}$`) }} />
            ) : (
              <code>{typed}</code>
            )
          ) : (
            <span className="text-2">Blank</span>
          )}
        </dd>
        <dt>Answer</dt>
        <dd>
          <div className="rich" dangerouslySetInnerHTML={{ __html: renderRich(p?.answer ?? "") }} />
          {it?.modelGraph ? <FunctionPlot spec={it.modelGraph} /> : null}
        </dd>
      </dl>
      {r.note ? <p className="small text-2">{r.note}</p> : null}
      {p && p.steps.length > 0 ? (
        <details className="result-steps">
          <summary>Worked solution</summary>
          <ol className="list all-steps">
            {p.steps.map((st, i) => (
              <li key={i}>
                <SH className="step-title">
                  Step {i + 1}: {st.title}
                </SH>
                <div className="rich" dangerouslySetInnerHTML={{ __html: renderRich(st.body) }} />
              </li>
            ))}
          </ol>
        </details>
      ) : null}
      {rubric ? (
        // The key resets the boxes to what was saved after each save.
        <form key={`${r.verdict}:${(r.rubric ?? []).join(",")}`} action={markRubricAction} className="stack">
          <input type="hidden" name="prep" value={def.prep} />
          <input type="hidden" name="run" value={run.id} />
          <input type="hidden" name="item" value={id} />
          <fieldset className="rubric">
            <legend>Grader&apos;s checklist: tick what your work shows</legend>
            {rubric.map(([pt, text], i) => (
              <label key={i} className="rubric-line">
                <input type="checkbox" name="line" value={i} defaultChecked={ticked.has(i)} />
                <span className="rubric-pts">{pointsText(pt)}</span>
                <span className="rich" dangerouslySetInnerHTML={{ __html: renderInlineText(text) }} />
              </label>
            ))}
          </fieldset>
          <div className="rubric-foot">
            <span className="small text-2">
              {r.rubric ? `Marked: ${pointsText(earned ?? 0)} of ${pointsText(points)}.` : r.verdict === "right" ? "The site confirmed your answer: untick what your work left out." : "Not marked yet."}
            </span>
            <button className="btn btn-sm btn-primary" type="submit">
              Save marks
            </button>
          </div>
        </form>
      ) : null}
      <div className="result-actions">
        {!tf && !rubric ? (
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
        ) : (
          <span />
        )}
        <div className="cluster">
          {walk && lostSome ? (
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
}
