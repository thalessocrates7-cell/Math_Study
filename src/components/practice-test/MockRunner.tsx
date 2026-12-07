"use client";

import { ArrowLeft, ArrowRight, Calculator, PencilLine, Send, Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PartId } from "@content/practice-test";
import type { PlotSpec, ProblemImage } from "@content/types";
import { saveMockAnswerAction, submitMockAction } from "@/app/actions/practice-test";
import { FunctionPlot } from "@/components/FunctionPlot";
import { SourceFigure } from "@/components/SourceFigure";
import { previewTex } from "@/lib/grade";

/** What the student marks a sketch question with (the sketch itself is on paper). */
export const SKETCHED = "Sketched on paper";

export type RunnerItem = {
  id: string;
  /** concept: a few sentences; sketch: drawn on paper (no box); free: a final answer. */
  kind: "tf" | "free" | "concept" | "sketch";
  /** "Question 3" */
  label: string;
  /** Its number in the navigator (restarting in each part on a practice final). */
  number: number;
  /** A practice final's part, and the question's points. */
  part?: PartId | null;
  points?: number | null;
  statementHtml: string;
  figure?: PlotSpec | null;
  image?: ProblemImage | null;
  /** What to type, for free-response questions the site can check. */
  inputHint: string | null;
  answer: { value?: string; tf?: boolean | null; seconds?: number };
};

export type RunnerPart = { id: PartId; title: string; calculator: boolean; points: number };

type Answer = RunnerItem["answer"];

function pointsWord(p: number): string {
  const r = Math.round(p * 2) / 2;
  const txt = r === Math.floor(r) ? String(r) : r < 1 ? "½" : `${Math.floor(r)}½`;
  return `${txt} point${r === 1 ? "" : "s"}`;
}
type SaveState = "idle" | "saving" | "saved" | "error";

type KatexLike = { renderToString: (tex: string, opts: Record<string, unknown>) => string };

function clock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

/**
 * A running mock exam: one question at a time, a navigator to jump around (as on paper), answers
 * that save as they are typed, and a clock that hands the run in when it reaches zero.
 */
export function MockRunner({
  runId,
  title,
  remainingMs,
  items,
  parts,
}: {
  runId: string;
  title: string;
  remainingMs: number;
  items: RunnerItem[];
  /** A practice final's parts (the navigator and headings follow them). */
  parts?: RunnerPart[];
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>(() => Object.fromEntries(items.map((i) => [i.id, i.answer])));
  const [save, setSave] = useState<SaveState>("idle");
  const [left, setLeft] = useState(remainingMs);
  const [handing, setHanding] = useState(false);
  const [katex, setKatex] = useState<KatexLike | null>(null);
  const deadline = useRef(Date.now() + remainingMs);
  const seconds = useRef<Record<string, number>>(Object.fromEntries(items.map((i) => [i.id, i.answer.seconds ?? 0])));
  const timers = useRef<Record<string, number>>({});
  const confirmRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const item = items[current];

  const persist = useCallback(
    async (id: string, a: Answer) => {
      setSave("saving");
      try {
        const res = await saveMockAnswerAction(runId, id, { value: a.value, tf: a.tf, seconds: seconds.current[id] ?? 0 });
        if (res.ok) setSave("saved");
        else if (res.closed) router.refresh();
        else setSave("error");
      } catch {
        setSave("error");
      }
    },
    [runId, router],
  );

  function update(id: string, a: Answer) {
    setAnswers((prev) => ({ ...prev, [id]: { ...prev[id], ...a } }));
    window.clearTimeout(timers.current[id]);
    const merged = { ...answers[id], ...a };
    timers.current[id] = window.setTimeout(() => void persist(id, merged), a.tf !== undefined ? 0 : 700);
  }

  const handIn = useCallback(async () => {
    if (handing) return;
    setHanding(true);
    // Save what's on screen first, then hand in.
    for (const t of Object.values(timers.current)) window.clearTimeout(t);
    try {
      const touched = items.filter((i) => answers[i.id]?.value || typeof answers[i.id]?.tf === "boolean" || (seconds.current[i.id] ?? 0) > 0);
      await Promise.all(touched.map((i) => saveMockAnswerAction(runId, i.id, { ...answers[i.id], seconds: seconds.current[i.id] ?? 0 }).catch(() => null)));
      await submitMockAction(runId);
    } finally {
      router.refresh();
    }
  }, [handing, items, runId, answers, router]);

  // The clock, and time spent on the question on screen (only while the page is visible). One
  // interval for the whole run; it reads the latest question and hand-in through refs, so typing
  // (which re-renders) never restarts it.
  const handInRef = useRef(handIn);
  const currentRef = useRef(current);
  useEffect(() => {
    handInRef.current = handIn;
    currentRef.current = current;
  });
  useEffect(() => {
    const t = window.setInterval(() => {
      const ms = deadline.current - Date.now();
      setLeft(ms);
      const id = items[currentRef.current]?.id;
      if (id && document.visibilityState === "visible") seconds.current[id] = (seconds.current[id] ?? 0) + 1;
      if (ms <= 0) {
        window.clearInterval(t);
        void handInRef.current();
      }
    }, 1000);
    return () => window.clearInterval(t);
  }, [items]);

  // The preview's KaTeX, loaded once (it isn't on the page otherwise).
  useEffect(() => {
    let alive = true;
    import("katex").then((m) => alive && setKatex((m.default ?? m) as KatexLike)).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  // Moving to another question saves the time spent and puts focus on its heading.
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus();
  }, [current]);

  function go(i: number) {
    const next = Math.max(0, Math.min(items.length - 1, i));
    if (next === current) return;
    const prevId = items[current].id;
    void persist(prevId, answers[prevId] ?? {});
    moved.current = true;
    setCurrent(next);
  }

  const answered = (i: RunnerItem) => (i.kind === "tf" ? typeof answers[i.id]?.tf === "boolean" : !!answers[i.id]?.value?.trim());
  const answeredCount = items.filter(answered).length;
  const low = left <= 5 * 60_000;
  const a = answers[item.id] ?? {};
  const tex = item.kind === "free" && a.value?.trim() ? previewTex(a.value) : null;
  const previewHtml = tex && katex ? katex.renderToString(tex, { throwOnError: false, output: "htmlAndMathml", strict: "ignore", trust: false }) : null;
  // The navigator groups the questions the way the paper does: by part on a practice final, else the
  // true/false section, then the problems.
  const entries = items.map((i, n) => ({ i, n }));
  const navGroups = parts
    ? parts.map((p) => ({ key: p.id, name: `Part ${p.id} · ${pointsWord(p.points)}`, entries: entries.filter((e) => e.i.part === p.id) }))
    : [
        { key: "tf", name: "True or false", entries: entries.filter((e) => e.i.kind === "tf") },
        { key: "free", name: "Problems", entries: entries.filter((e) => e.i.kind !== "tf") },
      ].filter((g) => g.entries.length > 0);
  const part = parts?.find((p) => p.id === item.part) ?? null;

  return (
    <div className="mock">
      <div className="mock-bar" role="region" aria-label="Mock exam status">
        <span className="mock-title">{title}</span>
        <span className={low ? "mock-clock mock-clock-low" : "mock-clock"} aria-live={low ? "polite" : "off"}>
          <Timer size={18} aria-hidden="true" />
          <span className="num">{clock(left)}</span>
          <span className="sr-only"> left</span>
        </span>
        <span className="mock-save small text-2" role="status">
          {save === "saving" ? "Saving…" : save === "saved" ? "Saved" : save === "error" ? "Not saved: check your connection" : ""}
        </span>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => confirmRef.current?.showModal()} disabled={handing}>
          <Send size={16} aria-hidden="true" />
          Hand in
        </button>
      </div>

      <nav className="mock-nav" aria-label="Questions">
        <div className="mock-nav-groups">
          {navGroups.map((g) => (
            <div key={g.key} className="mock-nav-group">
              <p id={`mock-nav-${g.key}`} className="small text-2">
                {g.name}
              </p>
              <ol aria-labelledby={`mock-nav-${g.key}`}>
                {g.entries.map(({ i, n }) => (
                  <li key={i.id}>
                    <button
                      type="button"
                      className={`mock-dot${answered(i) ? " mock-dot-done" : ""}`}
                      aria-current={n === current ? "step" : undefined}
                      aria-label={`${i.label}${answered(i) ? ", answered" : ", not answered yet"}`}
                      onClick={() => go(n)}
                    >
                      {parts ? i.number : n + 1}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="small text-2">
          {answeredCount} of {items.length} answered
        </p>
      </nav>

      <section className="card mock-question" aria-labelledby="q-heading">
        {part ? (
          <p className="mock-part small">
            <span className="pill pill-neutral">Part {part.id}</span>
            <span className="text-2">{part.title}</span>
            <span className="text-2">
              {part.calculator ? (
                <>
                  · <Calculator size={14} aria-hidden="true" style={{ verticalAlign: -2 }} /> Calculator allowed
                </>
              ) : (
                "· No calculator"
              )}
            </span>
          </p>
        ) : null}
        <h2 id="q-heading" ref={headingRef} tabIndex={-1} className="card-title">
          {item.label}
          {parts ? null : <span className="small text-2"> of {items.length}</span>}
          {typeof item.points === "number" ? <span className="mock-points"> ({pointsWord(item.points)})</span> : null}
        </h2>
        <div className="rich statement" dangerouslySetInnerHTML={{ __html: item.statementHtml }} />
        {item.figure ? <FunctionPlot spec={item.figure} /> : item.image ? <SourceFigure image={item.image} /> : null}

        {item.kind === "tf" ? (
          <fieldset className="tf">
            <legend className="tf-legend">Your answer</legend>
            <div className="tf-grid">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  className={`tf-btn${a.tf === v ? " tf-chosen" : ""}`}
                  aria-pressed={a.tf === v}
                  onClick={() => update(item.id, { tf: a.tf === v ? null : v })}
                >
                  {v ? "True" : "False"}
                </button>
              ))}
            </div>
          </fieldset>
        ) : item.kind === "concept" ? (
          <div className="field mock-answer">
            <label className="label" htmlFor={`a-${item.id}`}>
              Your answer
            </label>
            <p className="field-hint" id={`h-${item.id}`}>
              A few sentences, as you would write them on the exam. You&apos;ll mark it with the grader&apos;s checklist afterwards.
            </p>
            <textarea
              id={`a-${item.id}`}
              key={item.id}
              className="textarea"
              rows={5}
              maxLength={2000}
              aria-describedby={`h-${item.id}`}
              value={a.value ?? ""}
              onChange={(e) => update(item.id, { value: e.target.value })}
            />
          </div>
        ) : item.kind === "sketch" ? (
          <div className="mock-sketch">
            <p className="small">
              <PencilLine size={16} aria-hidden="true" style={{ verticalAlign: -3, marginRight: 6 }} />
              Sketch it on paper. After you hand in, you&apos;ll compare it with a model graph and mark it with the grader&apos;s checklist.
            </p>
            <button
              type="button"
              className={`btn btn-sm ${a.value === SKETCHED ? "btn-primary" : "btn-secondary"}`}
              aria-pressed={a.value === SKETCHED}
              onClick={() => update(item.id, { value: a.value === SKETCHED ? "" : SKETCHED })}
            >
              {a.value === SKETCHED ? "Sketched on paper" : "I've sketched it"}
            </button>
          </div>
        ) : (
          <div className="field mock-answer">
            <label className="label" htmlFor={`a-${item.id}`}>
              Your final answer
            </label>
            {item.inputHint ? (
              <p className="field-hint" id={`h-${item.id}`}>
                {item.inputHint}
              </p>
            ) : null}
            <input
              id={`a-${item.id}`}
              key={item.id}
              className="input answer-input"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-describedby={item.inputHint ? `h-${item.id}` : undefined}
              value={a.value ?? ""}
              onChange={(e) => update(item.id, { value: e.target.value })}
              placeholder="Type it, or leave it blank to skip"
            />
            <div className="answer-preview" aria-hidden="true">
              {previewHtml ? (
                <>
                  <span className="xsmall muted">Reads as</span>
                  <span className="answer-preview-math" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                </>
              ) : null}
            </div>
          </div>
        )}

        <nav className="ws-pager" aria-label="Previous and next question">
          <button type="button" className="btn btn-secondary" onClick={() => go(current - 1)} disabled={current === 0}>
            <ArrowLeft size={18} aria-hidden="true" />
            Previous
          </button>
          <span className="small text-2 num ws-pager-label">
            {parts && item.part ? `Part ${item.part} · ` : ""}
            {current + 1} of {items.length}
          </span>
          {current < items.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={() => go(current + 1)}>
              Next
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => confirmRef.current?.showModal()} disabled={handing}>
              <Send size={18} aria-hidden="true" />
              Hand in
            </button>
          )}
        </nav>
      </section>

      <dialog ref={confirmRef} className="sheet confirm-sheet" aria-labelledby="handin-title">
        <div className="sheet-head">
          <h2 id="handin-title">Hand in {parts ? title : "the mock exam"}?</h2>
        </div>
        <div className="sheet-body">
          <p>
            You&apos;ve answered {answeredCount} of {items.length}.{" "}
            {answeredCount < items.length ? "Blank questions count as zero. " : ""}
            You can&apos;t change answers after this.
          </p>
        </div>
        <div className="sheet-foot">
          <button type="button" className="btn btn-secondary" onClick={() => confirmRef.current?.close()} disabled={handing}>
            Keep working
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              void handIn();
            }}
            disabled={handing}
          >
            {handing ? "Handing in…" : "Hand in"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
