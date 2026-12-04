"use client";

import { CircleExclamationPoint } from "lucide-react";
import { useActionState } from "react";
import { type ProfileState, saveProfileAction } from "@/app/actions/practice-test";

/** The predictor's own inputs: earlier exam scores (one box per earlier exam), and (the night before) sleep and stress. */
export function ProfileForm({
  prep,
  exam,
  past,
  sleep,
  stress,
}: {
  prep: "exam4" | "final";
  /** The exam predicted, mid-sentence ("Exam 4", "the Final Exam"). */
  exam: string;
  past: Array<number | null>;
  sleep: number | null;
  stress: number | null;
}) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfileAction, {});
  const value = (v: number | null | undefined) => (typeof v === "number" ? String(v) : "");
  return (
    <form action={action} className="stack profile-form">
      <input type="hidden" name="prep" value={prep} />
      {state.error ? (
        <div className="alert alert-error" role="alert">
          <CircleExclamationPoint size={18} aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}
      <fieldset className="stack-sm">
        <legend className="label">Your earlier exam scores (%)</legend>
        <p className="field-hint">The best clue to how {exam} goes. Leave a box empty to skip it.</p>
        <div className="profile-row">
          {past.map((_, i) => i + 1).map((n) => (
            <div className="field" key={n}>
              <label className="small" htmlFor={`exam${n}`}>
                Exam {n}
              </label>
              <input
                id={`exam${n}`}
                name={`exam${n}`}
                className="input"
                type="number"
                inputMode="decimal"
                min={0}
                max={110}
                step="any"
                defaultValue={value(past[n - 1])}
              />
            </div>
          ))}
        </div>
      </fieldset>
      <fieldset className="stack-sm">
        <legend className="label">The night before (for fun)</legend>
        <div className="profile-row">
          <div className="field">
            <label className="small" htmlFor="sleep">
              Hours of sleep
            </label>
            <input id="sleep" name="sleep" className="input" type="number" inputMode="decimal" min={0} max={16} step="0.5" defaultValue={value(sleep)} />
          </div>
          <div className="field">
            <label className="small" htmlFor="stress">
              Stress, 1 (calm) to 5 (very)
            </label>
            <select id="stress" name="stress" className="select" defaultValue={value(stress)}>
              <option value="">Not set</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>
      <div className="cluster">
        <button className="btn btn-secondary btn-sm" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Update the prediction"}
        </button>
        <span className="small" role="status">
          {state.ok ? "Saved. The prediction above now uses these." : ""}
        </span>
      </div>
    </form>
  );
}
