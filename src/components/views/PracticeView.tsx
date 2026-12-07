import { CircleX, Route, TriangleExclamationPoint, X } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { TestDef } from "@content/practice-test";
import { itemOn, testFor } from "@content/tests";
import { DIFFICULTIES, DIFFICULTY_BLURB, DIFFICULTY_LABEL } from "@content/types";
import { skipItemAction } from "@/app/actions/session";
import { DifficultyBadge, problemLabel, RatingPill } from "@/components/Badges";
import { FunctionPlot } from "@/components/FunctionPlot";
import { SourceFigure } from "@/components/SourceFigure";
import { PageTransition } from "@/components/PageTransition";
import { Workspace } from "@/components/practice/Workspace";
import { ProgressBar } from "@/components/Progress";
import { TrackPill } from "@/components/session/SessionParts";
import { getDb } from "@/db/client";
import { requireStudent } from "@/lib/auth";
import { difficultyToLevel, exitHref, planHref } from "@/lib/checklist";
import { formatMonthDay } from "@/lib/dates";
import {
  contextToken,
  itemLabel,
  neighborItem,
  parseTestContext,
  positionInTopic,
  testHref,
  topicHref,
  topicShort,
  topicTitle,
  walkHref,
} from "@/lib/practice-test";
import { UUID_RE } from "@/lib/ids";
import { practiceLink, type Prep, routesFor } from "@/lib/prep";
import { renderRich } from "@/lib/tex";
import { loadTestOverview } from "@/server/practice-test";
import { type HistoryRow, problemHistory, workspaceData } from "@/server/practice";
import { sessionBarFor } from "@/server/sessions";

export type PracticeProps = {
  params: Promise<{ problemId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const REASON: Record<string, string> = {
  shaky: "Review: you marked this one Shaky",
  lost: "Review: you marked this one Lost",
  got_it: "Retention check: you got this one before",
  similar: "Similar problem for extra practice",
  easier: "Easier problem on the same idea",
};

/**
 * A walk-through step's name: "5.5 Exercise 276", "5.4 Practice O2", "Chapter 2, Exercise 213" (a
 * Final Exam question), or a test item's own name.
 */
function stepLabel(def: TestDef, id: string): string {
  const it = itemOn(def, id);
  if (it) return `${topicShort(def, it.topic)}, ${itemLabel(it)}`;
  const [sec, num = ""] = id.split("-");
  if (/^\d+$/.test(sec)) return /^\d+$/.test(num) ? `Chapter ${sec}, Exercise ${num}` : `Chapter ${sec}, Practice ${num.toUpperCase()}`;
  return /^\d+$/.test(num) ? `${sec} Exercise ${num}` : `${sec} Practice ${num.toUpperCase()}`;
}

function helpText(h: HistoryRow): string {
  const used = [h.hintsShown > 0 ? `${h.hintsShown} hint${h.hintsShown === 1 ? "" : "s"}` : null, h.answerRevealed ? "answer" : null, h.solutionViewed ? "worked solution" : null].filter(Boolean);
  return used.length ? `Used ${used.join(", ")}` : "No help used";
}

/**
 * A practice problem, inside the environment it belongs to: /practice/... for Integration Review,
 * /final-exam/practice/... for the Final Exam. Opened under the other environment's address, it
 * moves to its own (keeping the session or review link), so its sidebar and links always match.
 */
export async function PracticeView({ prep, params, searchParams }: PracticeProps & { prep: Prep }) {
  const student = await requireStudent();
  const { problemId: raw } = await params;
  const sp = await searchParams;
  const problemId = decodeURIComponent(raw);
  const itemId = typeof sp.item === "string" ? sp.item : null;
  const sessionParam = typeof sp.s === "string" && UUID_RE.test(sp.s) ? sp.s : null;
  const db = await getDb();
  const [data, bar, history] = await Promise.all([
    workspaceData(db, student.id, problemId, itemId),
    sessionParam ? sessionBarFor(db, student.id, sessionParam, problemId) : Promise.resolve(null),
    problemHistory(db, student.id, problemId),
  ]);
  if (!data) notFound();
  if (data.prep !== prep) {
    redirect(practiceLink(data.prep, problemId, { s: sessionParam ?? undefined, item: itemId && UUID_RE.test(itemId) ? itemId : undefined }));
  }
  const routes = routesFor(prep);
  const final = prep === "final";

  const { problem, section } = data;
  /** This environment's practice test: the Exam 4 Test, or the Final Exam Test. */
  const def = testFor(prep);
  /** One of the test's own sections (T1–T8, F1–F10). */
  const testSection = section.kind === "test";
  const label = problemLabel(problem.openstaxNumber, problem.id);
  const pct = data.total ? Math.round((data.done / data.total) * 100) : 0;
  const itemOpen = bar ? bar.item.status !== "done" && bar.item.status !== "skipped" : false;

  // The test: opened as a test item (?x=1) or as a step of an item's walk-through (?w=&k=).
  const ctx = !bar ? parseTestContext(def, problem.id, { x: sp.x, w: sp.w, k: sp.k, item: sp.item }) : null;
  const ctxItem = ctx ? itemOn(def, ctx.itemId)! : null;
  /** The problem on screen as a test item (for its key and true/false mode), however it was opened. */
  const ownItem = itemOn(def, problem.id) ?? null;
  const overview = ctx?.kind === "test" ? await loadTestOverview(db, def, student.id) : null;
  const topicCounts = ctx?.kind === "test" && overview ? overview.byTopic[ctxItem!.topic] : null;
  const walkSteps = ctxItem?.walk ?? [];

  const tag = ctx
    ? ctx.kind === "walk"
      ? `Walk-through step ${ctx.step + 1} of ${walkSteps.length} · ${label}`
      : problem.openstaxNumber
        ? `${itemLabel(ctxItem!)} · ${label}`
        : itemLabel(ctxItem!)
    : bar
      ? bar.index
        ? `Problem ${bar.index} of ${bar.total} · ${label}`
        : `Extra practice · ${label}`
      : data.position
        ? `${DIFFICULTY_LABEL[problem.difficulty]} ${data.position} · ${label}`
        : `Extra practice · ${label}`;

  const walkCard =
    ctxItem && walkSteps.length > 0 ? (
      <section className="card side-card walk-card" aria-labelledby="walk-title">
        <h2 id="walk-title">
          <Route size={16} aria-hidden="true" />
          {ctx?.kind === "walk" ? `Walking through ${itemLabel(ctxItem)}` : "Stuck? Walk through it"}
        </h2>
        <p className="xsmall muted">Easier problems on the same idea, easiest first. Each one leads to the next, then back.</p>
        <ol className="walk-steps">
          {walkSteps.map((id, i) => {
            const current = ctx?.kind === "walk" && ctx.step === i;
            return (
              <li key={id} className={current ? "walk-current" : undefined}>
                <Link href={walkHref(def, ctxItem.id, i)!} aria-current={current ? "step" : undefined}>
                  <span className="walk-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    Step {i + 1}: {stepLabel(def, id)}
                  </span>
                </Link>
              </li>
            );
          })}
          {ctx?.kind === "walk" ? (
            <li>
              <Link href={testHref(def, ctxItem.id)}>
                <span className="walk-n" aria-hidden="true">
                  <Route size={14} />
                </span>
                <span>Back to {itemLabel(ctxItem)}</span>
              </Link>
            </li>
          ) : null}
        </ol>
      </section>
    ) : null;

  const asideTop = (
    <>
      {walkCard}
      <section className="card side-card" aria-labelledby="section-info-title">
        <h2 id="section-info-title">{testSection ? "Topic" : prep === "final" ? "Chapter Info" : "Section Info"}</h2>
        <p className="small" style={{ fontWeight: 600 }}>
          {testSection && ownItem ? topicTitle(def, ownItem.topic) : `${section.id} – ${section.title}`}
        </p>
        <p className="small text-2" style={{ marginTop: 8 }}>
          <span style={{ fontWeight: 600, color: "var(--text)" }}>Learning objective: </span>
          {section.objectives[Math.min(section.objectives.length - 1, 0)]}
        </p>
        {problem.concepts.length ? (
          <p className="xsmall muted" style={{ marginTop: 8 }}>
            Skills: {problem.concepts.map((c) => section.concepts.find((x) => x.id === c)?.label ?? c).join(", ")}
          </p>
        ) : null}
      </section>
      {/* The test's own problems are named by kind (review sheet, exam-style, true/false), so the level key isn't needed there. */}
      {testSection ? null : (
        <section className="card side-card" aria-labelledby="levels-title">
          <h2 id="levels-title">Difficulty Levels</h2>
          <ul className="legend-list">
            {DIFFICULTIES.map((d) => (
              <li key={d}>
                <DifficultyBadge d={d} short decorative />
                <span>
                  <strong>{DIFFICULTY_LABEL[d]}</strong> <span className="muted">– {DIFFICULTY_BLURB[d]}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );

  const asideBottom = (
    <>
      {history.length > 0 ? (
        <section className="card side-card" aria-labelledby="history-title">
          <h2 id="history-title">Your Earlier Tries</h2>
          <ul className="list">
            {history.slice(0, 5).map((h) => (
              <li key={h.id} className="history-row">
                <span className="row-main">
                  <span className="small" style={{ fontWeight: 600 }}>
                    {formatMonthDay(h.ratedDay)}
                  </span>
                  <span className="row-sub">{helpText(h)}</span>
                </span>
                <RatingPill rating={h.rating} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {data.recentWeak.length > 0 ? (
        <section className="card side-card" aria-labelledby="recent-review-title">
          <h2 id="recent-review-title">{prep === "final" ? "Recent Review in This Chapter" : "Recent Review in This Section"}</h2>
          <ul className="list">
            {data.recentWeak.map((w) => (
              <li key={w.problemId}>
                <Link className="row-link small" href={routes.practice(w.problemId)}>
                  {w.rating === "lost" ? (
                    <CircleX size={16} aria-hidden="true" style={{ color: "var(--danger-icon)" }} />
                  ) : (
                    <TriangleExclamationPoint size={16} aria-hidden="true" style={{ color: "var(--warning-icon)" }} />
                  )}
                  <span className="row-main">
                    <span>{problemLabel(w.openstaxNumber, w.problemId)}</span>
                    <span className="row-sub">Last rated {w.rating === "lost" ? "Lost" : "Shaky"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );

  const planLink = planHref(section.id, difficultyToLevel(problem.difficulty), prep);
  const crumb = ctx
    ? { href: def.base, text: def.name }
    : bar
      ? { href: routes.session, text: "Today's Session" }
      : data.reviewItem
        ? { href: routes.review, text: "Review Queue" }
        : testSection
          ? { href: def.base, text: def.name }
          : { href: planLink, text: "Study Plan" };
  // The second crumb: the test topic for a test item, otherwise the problem's section.
  const crumb2 =
    ctx?.kind === "test"
      ? { href: topicHref(def, ctxItem!.topic), text: topicTitle(def, ctxItem!.topic) }
      : ctx?.kind === "walk"
        ? { href: testHref(def, ctxItem!.id), text: itemLabel(ctxItem!) }
        : testSection && ownItem
          ? { href: topicHref(def, ownItem.topic), text: topicTitle(def, ownItem.topic) }
          : { href: planLink, text: `${section.id} ${section.title}` };
  // X leaves the problem: back to today's session, to the test (or the item being walked through), or to
  // this problem's own section and level in the Study Plan.
  const exit =
    ctx?.kind === "test"
      ? topicHref(def, ctxItem!.topic)
      : ctx?.kind === "walk"
        ? testHref(def, ctxItem!.id)
        : exitHref({ sessionId: bar ? bar.sessionId : null, sectionId: section.id, difficulty: problem.difficulty, problemId: problem.id, prep });
  const exitTo =
    ctx?.kind === "test"
      ? `the ${def.name}`
      : ctx?.kind === "walk"
        ? itemLabel(ctxItem!)
        : bar
          ? "Today's Session"
          : `${section.id} ${DIFFICULTY_LABEL[problem.difficulty]} in the Study Plan`;
  // Previous / Next walk the Study Plan's list (problems opened from the Study Plan), or the test's own
  // order (test items). Past either end they do what X does. A walk-through is a straight path: no pager.
  const testPos = ctx?.kind === "test" ? positionInTopic(def, ctxItem!.id) : null;
  const prevItem = ctx?.kind === "test" ? neighborItem(def, ctxItem!.id, -1) : null;
  const nextItem = ctx?.kind === "test" ? neighborItem(def, ctxItem!.id, 1) : null;
  const pager =
    ctx?.kind === "test" && testPos
      ? {
          prevHref: prevItem ? testHref(def, prevItem.id) : exit,
          nextHref: nextItem ? testHref(def, nextItem.id) : exit,
          prevLabel: prevItem ? `Previous: ${itemLabel(prevItem)}` : `Previous: back to ${exitTo}`,
          nextLabel: nextItem ? `Next: ${itemLabel(nextItem)}` : `Next: back to ${exitTo}`,
          label: `${topicShort(def, ctxItem!.topic)} ${testPos.index} of ${testPos.total}`,
        }
      : !ctx && !bar && !data.reviewItem && data.position && !testSection
        ? {
            prevHref: data.prevId ? routes.practice(data.prevId) : exit,
            nextHref: data.nextId ? routes.practice(data.nextId) : exit,
            prevLabel: data.prevId ? undefined : `Previous: back to ${exitTo}`,
            nextLabel: data.nextId ? undefined : `Next: back to ${exitTo}`,
            label: `${DIFFICULTY_LABEL[problem.difficulty]} ${data.position} of ${data.total}`,
          }
        : null;
  const title =
    ctx?.kind === "test"
      ? itemLabel(ctxItem!)
      : testSection && ownItem
        ? itemLabel(ownItem)
        : `${section.id} – ${section.title}`;
  const lede =
    ctx?.kind === "test"
      ? `${def.name}: ${topicTitle(def, ctxItem!.topic)}`
      : testSection && ownItem
        ? `${def.name}: ${topicTitle(def, ownItem.topic)}`
        : !bar && data.reviewItem
          ? REASON[data.reviewItem.reason]
          : null;
  const answerKey = ownItem?.key && ownItem.key.type !== "tf" ? ownItem.key : null;
  const tf = ownItem?.key?.type === "tf" ? { truth: ownItem.key.truth } : null;

  return (
    <PageTransition>
      <div className="page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={crumb.href}>{crumb.text}</Link>
            </li>
            <li>
              <Link href={crumb2.href}>{crumb2.text}</Link>
            </li>
            <li aria-current="page">{ctx?.kind === "walk" ? `Walk-through step ${ctx.step + 1}` : "Practice"}</li>
          </ol>
        </nav>
        <header className="page-header practice-header" style={{ marginBottom: 12 }}>
          <div className="practice-title">
            <h1>{title}</h1>
            {lede ? <p className="lede">{lede}</p> : null}
          </div>
          <span className="practice-level">
            <DifficultyBadge d={problem.difficulty} />
          </span>
          <Link className="icon-btn exit-btn" href={exit} aria-label={`Exit practice, back to ${exitTo}`} title={`Back to ${exitTo}`}>
            <X size={22} aria-hidden="true" />
          </Link>
        </header>

        {bar ? (
          <>
            <div className="ws-progress">
              <div className="spread small">
                <span style={{ fontWeight: 600 }}>Today&apos;s session</span>
                <span className="text-2 num">
                  {bar.done} of {bar.total} done{bar.spentMinutes > 0 ? ` · about ${bar.spentMinutes} of ${bar.budgetMinutes} min` : ""}
                </span>
              </div>
              <ProgressBar value={bar.done} max={bar.total} label="Today's session" />
            </div>
            <section className="why" aria-label="Why this problem">
              <TrackPill track={bar.item.track} bonus={bar.item.reason.code === "bonus_challenge"} />
              <p className="small">{bar.reasonText}</p>
              {itemOpen && bar.item.track === "lookback" ? (
                <form action={skipItemAction} className="why-skip">
                  <input type="hidden" name="prep" value={prep} />
                  <input type="hidden" name="item" value={bar.item.id} />
                  <input type="hidden" name="from" value="practice" />
                  <button className="btn btn-ghost btn-sm" type="submit">
                    Skip this look-back
                  </button>
                </form>
              ) : null}
            </section>
          </>
        ) : ctx?.kind === "walk" ? (
          <section className="walk-banner" aria-label="Walk-through">
            <div className="spread small">
              <span style={{ fontWeight: 600 }}>
                Walking through {itemLabel(ctxItem!)}: step {ctx.step + 1} of {walkSteps.length}
              </span>
              <Link className="card-link" href={testHref(def, ctxItem!.id)}>
                Back to the problem
              </Link>
            </div>
            <ProgressBar value={ctx.step} max={walkSteps.length} label={`Walk-through for ${itemLabel(ctxItem!)}`} />
            <p className="xsmall text-2">This one is easier, on the same idea. Rate it, and the next step opens.</p>
          </section>
        ) : ctx?.kind === "test" && topicCounts ? (
          <div className="ws-progress">
            <div className="spread small">
              <span style={{ fontWeight: 600 }}>
                {topicShort(def, ctxItem!.topic)}: {testPos?.index} of {testPos?.total}
              </span>
              <span className="text-2 num">
                {topicCounts.done} of {topicCounts.total} tried
              </span>
            </div>
            <ProgressBar value={topicCounts.done} max={topicCounts.total} label={`${topicTitle(def, ctxItem!.topic)} progress on the ${def.name}`} />
          </div>
        ) : data.position && !testSection ? (
          <div className="ws-progress">
            <div className="spread small">
              <span style={{ fontWeight: 600 }}>
                {DIFFICULTY_LABEL[problem.difficulty]} {data.position} of {data.total}
              </span>
              <span className="text-2 num">{pct}% complete</span>
            </div>
            <ProgressBar value={data.done} max={data.total} label={`Section ${section.id} ${DIFFICULTY_LABEL[problem.difficulty]} progress`} />
          </div>
        ) : null}
        {!problem.active ? (
          <div className="alert alert-warning" style={{ marginBottom: 16 }}>
            This problem was retired by your instructor. You can still finish this review.
          </div>
        ) : null}

        <Workspace
          key={`${problem.id}:${itemId ?? ""}:${bar?.item.id ?? ""}:${contextToken(ctx) ?? ""}`}
          context={contextToken(ctx)}
          tf={tf}
          answerKey={answerKey}
          walk={ctx?.kind === "test" && walkSteps.length > 0 ? { href: walkHref(def, ctxItem!.id, 0)!, steps: walkSteps.length } : null}
          problemId={problem.id}
          itemId={data.reviewItem?.id ?? null}
          sessionItemId={bar ? bar.item.id : null}
          sessionId={bar ? bar.sessionId : null}
          estimateMinutes={bar ? bar.item.minutes : null}
          tag={tag}
          statementHtml={renderRich(problem.statement)}
          figure={problem.figure ? <FunctionPlot spec={problem.figure} /> : problem.image ? <SourceFigure image={problem.image} /> : null}
          hintsHtml={problem.hints.map((h) => renderRich(h))}
          answerHtml={renderRich(problem.answer)}
          answerExtra={ownItem?.modelGraph ? <FunctionPlot spec={ownItem.modelGraph} /> : null}
          steps={problem.steps.map((s) => ({ title: s.title, html: renderRich(s.body) }))}
          note={data.note}
          pager={pager}
          asideTop={asideTop}
          asideBottom={asideBottom}
        />
        <p className="xsmall muted" style={{ marginTop: 24 }}>
          {ownItem?.credit
            ? ownItem.credit
            : testSection
              ? problem.source === "professor"
                ? `From the instructor's Review Problems for Exam #4${ownItem?.sheet ? ` (Problem ${ownItem.sheet})` : ""}. Hints and worked solutions are original to this site.`
                : ownItem?.kind === "tf"
                  ? `Original true/false statement written for this site's ${def.name}.`
                  : `Original exam-style problem written for this site's ${def.name}.`
              : final
                ? problem.openstaxNumber
                  ? `From OpenStax Calculus Volume 1, Chapter ${section.id} Review Exercises, Exercise ${problem.openstaxNumber} (CC BY-NC-SA 4.0).`
                  : `Original practice problem in the style of OpenStax Calculus Volume 1, Chapter ${section.id}.`
                : problem.source === "professor"
                  ? `From the instructor's Review Problems for Exam #4${ownItem?.sheet ? ` (Problem ${ownItem.sheet})` : ""}. Hints and worked solutions are original to this site.`
                  : problem.openstaxNumber
                    ? `Adapted from OpenStax Calculus Volume 1, Section ${section.id}, Exercise ${problem.openstaxNumber} (CC BY-NC-SA 4.0).${ownItem?.sheet ? ` It is also Problem ${ownItem.sheet} on the Exam 4 review sheet.` : ""}`
                    : `Original practice problem in the style of OpenStax Calculus Volume 1, Section ${section.id}.`}
        </p>
      </div>
    </PageTransition>
  );
}
