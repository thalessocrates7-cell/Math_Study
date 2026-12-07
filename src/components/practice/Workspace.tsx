"use client";

import { ArrowLeft, ArrowRight, BookOpenCheck, Check, ChevronDown, Eye, Info, Lightbulb, Pause, Play, Route, WavesHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AnswerKey } from "@content/practice-test";
import { assistAction, openAttemptAction, pauseSessionAction, rateAction } from "@/app/actions/practice";
import { AnswerCheck } from "@/components/practice-test/AnswerCheck";
import { TrueFalse } from "@/components/practice-test/TrueFalse";
import type { AttemptState, RateOutcome } from "@/server/practice";
import { NotesBox } from "./NotesBox";
import { useQuietTimer } from "./useQuietTimer";

type Rating = "got_it" | "shaky" | "lost";

const RATINGS: Array<{ value: Rating; label: string; sub: string; Icon: typeof Check }> = [
  { value: "got_it", label: "Got it", sub: "I can solve this", Icon: Check },
  { value: "shaky", label: "Shaky", sub: "I need more practice", Icon: WavesHorizontal },
  { value: "lost", label: "Lost", sub: "I need help", Icon: X },
];

export type WorkspaceProps = {
  problemId: string;
  itemId: string | null;
  /** Set when the problem was opened from today's study session. */
  sessionItemId: string | null;
  sessionId: string | null;
  /** This student's estimated minutes, shown quietly next to the tag. */
  estimateMinutes: number | null;
  tag: string;
  statementHtml: string;
  figure: React.ReactNode;
  hintsHtml: string[];
  answerHtml: string;
  /** Shown under the answer (a sketch question's model graph). */
  answerExtra?: React.ReactNode;
  steps: Array<{ title: string; html: string }>;
  note: string;
  /**
   * Previous / Next through the Study Plan's list (problems opened from the Study Plan only).
   * Labels are set only when a button leaves the list, to say where it goes.
   */
  pager: { prevHref: string; nextHref: string; prevLabel?: string; nextLabel?: string; label: string } | null;
  asideTop: React.ReactNode;
  asideBottom: React.ReactNode;
  /** Exam 4 Test: where this problem was opened from (passed back with the rating). */
  context?: string | null;
  /** Exam 4 Test: a true/false statement (pick T or F instead of rating). */
  tf?: { truth: boolean } | null;
  /** Exam 4 Test: the key for "Check your final answer". */
  answerKey?: Exclude<AnswerKey, { type: "tf" }> | null;
  /** Exam 4 Test: the walk-through's first step and its length. */
  walk?: { href: string; steps: number } | null;
};

function Html({ html, className = "rich" }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Workspace(props: WorkspaceProps) {
  const { problemId, itemId, sessionItemId, sessionId, hintsHtml, steps } = props;
  const attemptPromise = useRef<Promise<AttemptState | null> | null>(null);
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [startError, setStartError] = useState(false);

  const [hintOpen, setHintOpen] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [answerSeen, setAnswerSeen] = useState(false);
  const [solutionSeen, setSolutionSeen] = useState(false);
  const [announce, setAnnounce] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const solutionBtn = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  // Step content eases in once the student starts moving between steps (not on first open).
  const [stepMoved, setStepMoved] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const [pending, setPending] = useState<Rating | null>(null);
  const [outcome, setOutcome] = useState<RateOutcome | null>(null);
  // A true/false pick is made: its own button moves on (and saves), so Previous/Next step aside.
  const [tfPicked, setTfPicked] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);
  const router = useRouter();
  // Shown only if the rating was saved but the next page is slow to open.
  const [slowNext, setSlowNext] = useState(false);

  // The quiet timer counts on-screen time only: not while paused, hidden, or once rated.
  const [paused, setPaused] = useState(false);
  const pauseRef = useRef<HTMLButtonElement>(null);
  const resumeRef = useRef<HTMLButtonElement>(null);
  const focusAfterToggle = useRef(false);
  const open = !!attempt && !attempt.rating && !outcome;
  const timer = useQuietTimer(attempt?.id ?? null, open && !paused && !pending);

  useEffect(() => {
    if (!focusAfterToggle.current) return;
    focusAfterToggle.current = false;
    (paused ? resumeRef : pauseRef).current?.focus();
  }, [paused]);

  function togglePause(next: boolean) {
    focusAfterToggle.current = true;
    setPaused(next);
    setAnnounce(next ? "Paused. Your time isn't counting." : "Resumed.");
    if (sessionId) pauseSessionAction(sessionId, next).catch(() => undefined);
  }

  // Open (or resume) the attempt for this visit. Safe to call twice: the server reuses the open attempt.
  useEffect(() => {
    let alive = true;
    const p = openAttemptAction(problemId, itemId, sessionItemId);
    attemptPromise.current = p;
    p.then((a) => {
      if (!alive) return;
      if (!a) {
        setStartError(true);
        return;
      }
      setAttempt(a);
      if (a.hintsShown > 0) setHintsShown((n) => Math.max(n, Math.min(a.hintsShown, hintsHtml.length)));
      if (a.answerRevealed) setAnswerSeen(true);
      if (a.solutionViewed) setSolutionSeen(true);
    }).catch(() => alive && setStartError(true));
    return () => {
      alive = false;
    };
  }, [problemId, itemId, sessionItemId, hintsHtml.length]);

  // The rating is saved, so go straight to the next problem. A "Continue" link appears only if that stalls.
  useEffect(() => {
    if (!outcome) return;
    router.push(outcome.nextHref, { transitionTypes: ["nav-forward"] });
    const t = window.setTimeout(() => setSlowNext(true), 6000);
    return () => window.clearTimeout(t);
  }, [outcome, router]);

  function log(kind: "hint" | "answer" | "solution", n = 1) {
    attemptPromise.current
      ?.then((a) => (a ? assistAction(a.id, kind, n) : undefined))
      .catch(() => undefined);
  }

  function toggleHint() {
    if (hintOpen) {
      setHintOpen(false);
      return;
    }
    const n = Math.max(1, hintsShown);
    setHintsShown(n);
    setHintOpen(true);
    setAnnounce(`Hint ${n} of ${hintsHtml.length} shown below.`);
    log("hint", n);
  }

  function moreHint() {
    const n = Math.min(hintsHtml.length, hintsShown + 1);
    setHintsShown(n);
    setAnnounce(`Hint ${n} of ${hintsHtml.length} shown.`);
    log("hint", n);
  }

  function toggleAnswer() {
    if (answerOpen) {
      setAnswerOpen(false);
      return;
    }
    setAnswerOpen(true);
    setAnswerSeen(true);
    setAnnounce("Answer shown below.");
    log("answer");
  }

  function openSolution() {
    setSolutionSeen(true);
    log("solution");
    dialogRef.current?.showModal();
  }

  function closeSolution() {
    dialogRef.current?.close();
  }

  function goStep(i: number) {
    const s = Math.max(0, Math.min(steps.length - 1, i));
    if (s !== step) setStepMoved(true);
    setStep(s);
    setMaxStep((m) => Math.max(m, s));
  }

  async function rate(value: Rating) {
    if (pending || outcome) return;
    const seconds = timer.stopAndTake();
    setPending(value);
    setRateError(null);
    let saved = false;
    try {
      const a = await attemptPromise.current;
      if (!a) {
        setRateError("This problem couldn't be started. Reload the page and try again.");
        return;
      }
      const res = await rateAction(a.id, value, seconds, props.context ?? null);
      if ("error" in res) setRateError(res.error);
      else {
        saved = true;
        setOutcome(res);
      }
    } catch {
      setRateError("Your rating wasn't saved. Check your connection and try again.");
    } finally {
      if (!saved) timer.giveBack(seconds);
      setPending(null);
    }
  }

  const rated = outcome?.rating ?? null;

  return (
    <div className="ws">
      <section className="card" aria-labelledby="problem-heading">
        <div className="ws-top">
          <span className="pill pill-accent">{props.tag}</span>
          {props.estimateMinutes ? <span className="xsmall muted num">About {props.estimateMinutes} min</span> : null}
          {open && !paused ? (
            <button ref={pauseRef} type="button" className="btn btn-ghost btn-sm ws-pause" onClick={() => togglePause(true)}>
              <Pause size={16} aria-hidden="true" />
              Pause
            </button>
          ) : null}
        </div>
        {open && paused ? (
          <div className="paused-panel">
            <Pause size={18} aria-hidden="true" />
            <div className="row-main">
              <strong>Paused</strong>
              <span className="small text-2">Your time isn&apos;t counting. Pick up where you left off when you&apos;re ready.</span>
            </div>
            <button ref={resumeRef} type="button" className="btn btn-primary btn-sm" onClick={() => togglePause(false)}>
              <Play size={16} aria-hidden="true" />
              Resume
            </button>
          </div>
        ) : null}
        <h2 id="problem-heading" className="sr-only">
          Problem
        </h2>
        <Html html={props.statementHtml} className="rich statement" />
        {props.figure}
        <p className="tip">
          <Info size={16} aria-hidden="true" />
          {props.tf ? "Decide before you look anything up, as you would on the exam." : "Solve on paper first, then use the options below to check your work."}
        </p>
        {props.answerKey && !props.tf ? <AnswerCheck answerKey={props.answerKey} problemId={problemId} /> : null}

        {startError ? (
          <div className="alert alert-error" role="alert" style={{ marginTop: 16 }}>
            We couldn&apos;t start this attempt. Reload the page to try again.
          </div>
        ) : null}

        <div className="assist">
          <button type="button" className="assist-btn" aria-expanded={hintOpen} aria-controls="hint-panel" onClick={toggleHint}>
            <Lightbulb size={18} aria-hidden="true" />
            Get a Hint
            <ChevronDown className="chev" size={18} aria-hidden="true" />
          </button>
          <div id="hint-panel" role="region" aria-label="Hints" className="assist-panel" hidden={!hintOpen}>
            <div className="stack">
              {hintsHtml.slice(0, Math.max(1, hintsShown)).map((h, i) => (
                <div key={i} className="hint-item">
                  <p className="xsmall muted" style={{ marginBottom: 4 }}>
                    Hint {i + 1} of {hintsHtml.length}
                  </p>
                  <Html html={h} />
                </div>
              ))}
              {hintsShown < hintsHtml.length ? (
                <div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={moreHint}>
                    Show another hint
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* A true/false statement shows its answer and reasons once the student picks T or F. */}
          {props.tf ? null : (
            <>
              <button type="button" className="assist-btn" aria-expanded={answerOpen} aria-controls="answer-panel" onClick={toggleAnswer}>
                <Eye size={18} aria-hidden="true" />
                Reveal Answer
                <ChevronDown className="chev" size={18} aria-hidden="true" />
              </button>
              <div id="answer-panel" role="region" aria-label="Answer" className="assist-panel" hidden={!answerOpen}>
                <Html html={props.answerHtml} />
                {props.answerExtra ?? null}
              </div>

              <button ref={solutionBtn} type="button" className="assist-btn" aria-haspopup="dialog" onClick={openSolution}>
                <BookOpenCheck size={18} aria-hidden="true" />
                Worked Solution (step by step)
                <ArrowRight className="chev" size={18} aria-hidden="true" />
              </button>
            </>
          )}

          {props.walk ? (
            <Link className="assist-btn assist-walk" href={props.walk.href} transitionTypes={["nav-forward"]}>
              <Route size={18} aria-hidden="true" />
              <span>
                Walk me through it
                <small className="assist-sub">
                  {props.walk.steps} easier problem{props.walk.steps === 1 ? "" : "s"} first, then back here
                </small>
              </span>
              <ArrowRight className="chev" size={18} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>

        <div className="rating">
          {props.tf ? (
            <TrueFalse
              truth={props.tf.truth}
              answerHtml={props.answerHtml}
              steps={steps}
              walkSteps={props.walk?.steps ?? 0}
              pending={!!pending}
              done={!!outcome}
              onRate={(r) => rate(r)}
              onPick={() => setTfPicked(true)}
            />
          ) : (
            <fieldset disabled={!!outcome}>
              <legend>How well did you understand this problem?</legend>
              <div className="rating-grid">
                {RATINGS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    className={`rate-btn rate-${r.value}`}
                    aria-pressed={rated ? rated === r.value : undefined}
                    disabled={!!pending || !!outcome}
                    onClick={() => rate(r.value)}
                  >
                    <r.Icon size={20} aria-hidden="true" />
                    <span>
                      {pending === r.value ? "Saving…" : r.label}
                      <small>{r.sub}</small>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>
        {rateError ? (
          <div className="alert alert-error" role="alert" style={{ marginTop: 12 }}>
            {rateError}
          </div>
        ) : null}
        {outcome ? (
          <p className="sr-only" role="status">
            Saved. Opening the next problem.
          </p>
        ) : null}
        {outcome && slowNext ? (
          <p className="small" style={{ marginTop: 12 }}>
            <Link className="btn btn-secondary btn-sm" href={outcome.nextHref} transitionTypes={["nav-forward"]}>
              Continue
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </p>
        ) : null}
        {props.pager && !pending && !outcome && !tfPicked ? (
          <nav className="ws-pager" aria-label="Problems in this list">
            <Link className="btn btn-secondary" href={props.pager.prevHref} aria-label={props.pager.prevLabel} transitionTypes={["nav-back"]}>
              <ArrowLeft size={18} aria-hidden="true" />
              Previous
            </Link>
            <span className="small text-2 num ws-pager-label">{props.pager.label}</span>
            <Link className="btn btn-primary" href={props.pager.nextHref} aria-label={props.pager.nextLabel} transitionTypes={["nav-forward"]}>
              Next
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </nav>
        ) : null}
      </section>

      <aside className="stack" aria-label="Problem details">
        {props.asideTop}
        <section className="card side-card">
          <NotesBox problemId={problemId} initial={props.note} />
        </section>
        <section className="card side-card" aria-labelledby="attempt-title">
          <h2 id="attempt-title">Attempt Details</h2>
          <dl className="kv">
            <dt>Hints used</dt>
            <dd className="num">{hintsShown > 0 ? `${hintsShown} of ${hintsHtml.length}` : "–"}</dd>
            <dt>Answer viewed</dt>
            <dd>{answerSeen ? "Yes" : "–"}</dd>
            <dt>Solution viewed</dt>
            <dd>{solutionSeen ? "Yes" : "–"}</dd>
            <dt>Rating</dt>
            <dd>{rated ? RATINGS.find((r) => r.value === rated)?.label : attempt ? "Not yet" : "…"}</dd>
          </dl>
        </section>
        {props.asideBottom}
      </aside>

      <dialog
        ref={dialogRef}
        className="sheet"
        aria-labelledby="solution-title"
        onClose={() => {
          solutionBtn.current?.focus();
        }}
      >
        <div className="sheet-head">
          <h2 id="solution-title">Worked Solution</h2>
          <button type="button" className="icon-btn" aria-label="Close worked solution" onClick={closeSolution}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="sheet-body">
          {showAll ? (
            <ol className="list all-steps">
              {steps.map((s, i) => (
                <li key={i}>
                  <h3 className="step-title">
                    Step {i + 1}: {s.title}
                  </h3>
                  <Html html={s.html} />
                </li>
              ))}
            </ol>
          ) : (
            <>
              <ol className="steps-nav" aria-label="Steps">
                {steps.map((s, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className={`step-chip${i <= maxStep ? " seen" : ""}`}
                      aria-current={i === step ? "step" : undefined}
                      onClick={() => goStep(i)}
                    >
                      Step {i + 1}
                    </button>
                  </li>
                ))}
              </ol>
              <div aria-live="polite">
                {/* Keyed so each newly chosen step re-runs its ease-in. */}
                <div key={step} className={stepMoved ? "step-swap" : undefined}>
                  <h3 className="step-title">
                    Step {step + 1}: {steps[step]?.title}
                  </h3>
                  <Html html={steps[step]?.html ?? ""} />
                </div>
              </div>
            </>
          )}
        </div>
        <div className="sheet-foot">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => goStep(step - 1)} disabled={showAll || step === 0}>
            <ArrowLeft size={16} aria-hidden="true" />
            Previous
          </button>
          <span className="small muted num">{showAll ? `All ${steps.length} steps` : `Step ${step + 1} of ${steps.length}`}</span>
          <div className="cluster">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAll((v) => !v)}>
              {showAll ? "One step at a time" : "Show full solution"}
            </button>
            {!showAll && step < steps.length - 1 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => goStep(step + 1)}>
                Next step
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={closeSolution}>
                Done
              </button>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
