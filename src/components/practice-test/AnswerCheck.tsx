"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { AnswerKey } from "@content/practice-test";
import { gradeAnswer, previewTex, type GradeResult } from "@/lib/grade";

type KatexLike = { renderToString: (tex: string, opts: Record<string, unknown>) => string };

/** KaTeX for the live preview, loaded the first time the student types (it isn't needed before). */
function useKatex(wanted: boolean): KatexLike | null {
  const [k, setK] = useState<KatexLike | null>(null);
  useEffect(() => {
    if (!wanted || k) return;
    let alive = true;
    import("katex").then((m) => alive && setK((m.default ?? m) as KatexLike)).catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [wanted, k]);
  return k;
}

const EXAMPLES: Record<Exclude<AnswerKey["type"], "tf">, string> = {
  number: "Exact form works best, e.g. 2sqrt(2)/3, pi/4 or (1/3)ln(26/7).",
  function: "Type the function, e.g. sin(x)+tan(x)+1. Use ^ for powers.",
  antiderivative: "Type the antiderivative, e.g. sin(x)^2/4 + C. Use ^ for powers and ln() for logs.",
};

/**
 * "Check my answer" on a practice-test problem: type the final answer and see right away whether
 * it matches. It doesn't rate the problem; the student still rates it below.
 */
export function AnswerCheck({ answerKey, problemId }: { answerKey: Exclude<AnswerKey, { type: "tf" }>; problemId: string }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [touched, setTouched] = useState(false);
  const katex = useKatex(touched);
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const tex = value.trim() ? previewTex(value) : null;

  function check() {
    const r = gradeAnswer(value, answerKey);
    setResult(r);
    if (r.verdict === "unreadable") inputRef.current?.focus();
  }

  const preview =
    tex && katex
      ? katex.renderToString(tex, { throwOnError: false, output: "htmlAndMathml", strict: "ignore", trust: false })
      : null;

  return (
    <section className="answer-check" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="answer-check-title">
        Check your final answer
      </h3>
      <p className="xsmall muted" id={`${id}-help`}>
        {EXAMPLES[answerKey.type]}
      </p>
      <form
        className="answer-check-row"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <label className="sr-only" htmlFor={`${id}-input`}>
          Your final answer
        </label>
        <input
          ref={inputRef}
          id={`${id}-input`}
          name={`answer-${problemId}`}
          className="input answer-input"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-describedby={`${id}-help ${id}-result`}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setTouched(true);
            setResult(null);
          }}
          placeholder="Your answer"
        />
        <button className="btn btn-secondary" type="submit" disabled={!value.trim()}>
          Check
        </button>
      </form>
      <div className="answer-preview" aria-hidden={preview ? undefined : true}>
        {preview ? (
          <>
            <span className="xsmall muted">Reads as</span>
            <span className="answer-preview-math" dangerouslySetInnerHTML={{ __html: preview }} />
          </>
        ) : null}
      </div>
      <div id={`${id}-result`} role="status" aria-live="polite">
        {result ? (
          result.verdict === "right" ? (
            <p className="answer-verdict verdict-right">
              <Check size={18} aria-hidden="true" />
              <span>
                <strong>Right.</strong> {result.note ?? "That matches the answer."}
              </span>
            </p>
          ) : result.verdict === "wrong" ? (
            <p className="answer-verdict verdict-wrong">
              <X size={18} aria-hidden="true" />
              <span>
                <strong>Not yet.</strong> {result.note ?? "That doesn't match. Check your work, or try a hint."}
              </span>
            </p>
          ) : (
            <p className="answer-verdict verdict-unread">
              <CircleHelp size={18} aria-hidden="true" />
              <span>{result.note}</span>
            </p>
          )
        ) : null}
      </div>
    </section>
  );
}
