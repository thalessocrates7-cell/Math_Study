"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Rating = "got_it" | "shaky" | "lost";

/**
 * A true/false statement, the way the exam asks it: pick True or False, then see whether that was
 * right and why. One button moves on and saves the rating that follows from the pick: right is
 * Got it (Shaky if it was a guess), wrong is Lost (which opens the walk-through when there is one).
 */
export function TrueFalse(props: {
  truth: boolean;
  answerHtml: string;
  steps: Array<{ title: string; html: string }>;
  /** Walk-through steps after a wrong pick (0 = none). */
  walkSteps: number;
  pending: boolean;
  done: boolean;
  onRate: (r: Rating) => void;
  /** Told when the student has picked (the workspace then hides Previous/Next, which skip without saving). */
  onPick?: () => void;
}) {
  const [choice, setChoice] = useState<boolean | null>(null);
  const [guessed, setGuessed] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const right = choice !== null && choice === props.truth;

  useEffect(() => {
    if (choice !== null) resultRef.current?.focus();
  }, [choice]);

  const rating: Rating = right ? (guessed ? "shaky" : "got_it") : "lost";
  const nextLabel = !right && props.walkSteps > 0 ? "Walk through it" : "Next";

  return (
    <div className="tf">
      <fieldset disabled={choice !== null || props.done}>
        <legend className="tf-legend">Your answer</legend>
        <div className="tf-grid">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              className={`tf-btn${choice === v ? (v === props.truth ? " tf-picked-right" : " tf-picked-wrong") : ""}`}
              aria-pressed={choice === null ? undefined : choice === v}
              onClick={() => {
                setChoice(v);
                props.onPick?.();
              }}
            >
              {v ? "True" : "False"}
            </button>
          ))}
        </div>
      </fieldset>

      {choice !== null ? (
        <div className="tf-after">
          <div ref={resultRef} tabIndex={-1} className={`answer-verdict ${right ? "verdict-right" : "verdict-wrong"}`} role="status">
            {right ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
            <span>
              <strong>{right ? "Right." : "Not quite."}</strong> The statement is {props.truth ? "true" : "false"}.
            </span>
          </div>
          <section className="tf-why" aria-label="Why">
            <div className="rich" dangerouslySetInnerHTML={{ __html: props.answerHtml }} />
            {props.steps.length > 0 ? (
              <ol className="tf-steps">
                {props.steps.map((s, i) => (
                  <li key={i}>
                    <p className="tf-step-title">{s.title}</p>
                    <div className="rich" dangerouslySetInnerHTML={{ __html: s.html }} />
                  </li>
                ))}
              </ol>
            ) : null}
          </section>
          {right ? (
            <label className="checkbox">
              <input type="checkbox" checked={guessed} onChange={(e) => setGuessed(e.target.checked)} disabled={props.pending || props.done} />
              <span>I guessed (it comes back for another look)</span>
            </label>
          ) : null}
          <div>
            <button type="button" className="btn btn-primary" onClick={() => props.onRate(rating)} disabled={props.pending || props.done}>
              {props.pending ? "Saving…" : nextLabel}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
