"use client";

import { CircleExclamationPoint } from "lucide-react";
import { useActionState } from "react";
import { saveFinalSettingsAction, saveSettingsAction, saveTestSettingsAction, type SettingsState } from "@/app/actions/admin";
import type { TestSettings } from "@/lib/test-settings";

/**
 * A practice test (the Exam 4 Test, or the Final Exam Test): whether students see it, and the real
 * exam's format (full mock and predictor). Field names carry a prefix per test ("test", "finalTest").
 * A test with practice finals (`lengthOnly`) takes its format from the blueprint: only its length is set here.
 */
export function TestSettingsForm({ prep, name, value, lengthOnly = false }: { prep: "exam4" | "final"; name: string; value: TestSettings; lengthOnly?: boolean }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveTestSettingsAction, {});
  const f = prep === "final" ? "finalTest" : "test";
  if (lengthOnly) {
    return (
      <form action={action} className="stack">
        <input type="hidden" name="prep" value={prep} />
        {state.error ? (
          <div className="alert alert-error" role="alert">
            <CircleExclamationPoint size={18} aria-hidden="true" />
            <span>{state.error}</span>
          </div>
        ) : null}
        <label className="checkbox">
          <input type="checkbox" name={`${f}Enabled`} defaultChecked={value.enabled} />
          <span>Students see the {name} (sidebar item, Dashboard card and its pages)</span>
        </label>
        <div className="grid grid-4">
          <div className="field">
            <label className="label" htmlFor={`${f}Minutes`}>
              Practice final length (min)
            </label>
            <input
              id={`${f}Minutes`}
              name={`${f}Minutes`}
              type="number"
              min={10}
              max={300}
              className="input"
              defaultValue={value.minutes}
              required
              aria-describedby={`${f}Minutes-hint`}
            />
            <p id={`${f}Minutes-hint`} className="field-hint">
              Each practice final is 100 points in 31 questions.
            </p>
          </div>
        </div>
        <div className="cluster">
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </button>
          <span className="small" role="status">
            {state.ok ? "Saved. New practice finals and the predictor use this length." : ""}
          </span>
        </div>
      </form>
    );
  }
  return (
    <form action={action} className="stack">
      <input type="hidden" name="prep" value={prep} />
      {state.error ? (
        <div className="alert alert-error" role="alert">
          <CircleExclamationPoint size={18} aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}
      <label className="checkbox">
        <input type="checkbox" name={`${f}Enabled`} defaultChecked={value.enabled} />
        <span>Students see the {name} (sidebar item, Dashboard card and its pages)</span>
      </label>
      <div className="grid grid-4">
        <div className="field">
          <label className="label" htmlFor={`${f}Minutes`}>
            Exam length (min)
          </label>
          <input id={`${f}Minutes`} name={`${f}Minutes`} type="number" min={10} max={300} className="input" defaultValue={value.minutes} required />
        </div>
        <div className="field">
          <label className="label" htmlFor={`${f}Problems`}>
            Problems
          </label>
          <input id={`${f}Problems`} name={`${f}Problems`} type="number" min={1} max={30} className="input" defaultValue={value.problems} required />
        </div>
        <div className="field">
          <label className="label" htmlFor={`${f}Tf`}>
            True/false
          </label>
          <input id={`${f}Tf`} name={`${f}Tf`} type="number" min={0} max={30} className="input" defaultValue={value.tf} required />
        </div>
        <div className="field">
          <label className="label" htmlFor={`${f}TfShare`}>
            True/false share (%)
          </label>
          <input id={`${f}TfShare`} name={`${f}TfShare`} type="number" min={0} max={60} className="input" defaultValue={value.tfShare} required />
        </div>
      </div>
      <div className="cluster">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        <span className="small" role="status">
          {state.ok ? "Saved. New full mocks and the predictor use this format." : ""}
        </span>
      </div>
    </form>
  );
}

export function SettingsForm({ examName, examDate }: { examName: string; examDate: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettingsAction, {});
  return (
    <form action={action} className="stack">
      {state.error ? (
        <div className="alert alert-error" role="alert">
          <CircleExclamationPoint size={18} aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}
      <div className="grid grid-2">
        <div className="field">
          <label className="label" htmlFor="examName">
            Exam name
          </label>
          <input id="examName" name="examName" className="input" defaultValue={examName} maxLength={60} required />
        </div>
        <div className="field">
          <label className="label" htmlFor="examDate">
            Exam date
          </label>
          <input id="examDate" name="examDate" type="date" className="input" defaultValue={examDate} required />
        </div>
      </div>
      <div className="cluster">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        <span className="small" role="status">
          {state.ok ? "Saved. Students see the new countdown right away." : ""}
        </span>
      </div>
    </form>
  );
}

/** The Final Exam's own name, date and start time (students see the countdown on /final-exam). */
export function FinalExamSettingsForm({ name, date, time }: { name: string; date: string; time: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveFinalSettingsAction, {});
  return (
    <form action={action} className="stack">
      {state.error ? (
        <div className="alert alert-error" role="alert">
          <CircleExclamationPoint size={18} aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}
      <div className="grid grid-3">
        <div className="field">
          <label className="label" htmlFor="finalName">
            Exam name
          </label>
          <input id="finalName" name="finalName" className="input" defaultValue={name} maxLength={60} required />
        </div>
        <div className="field">
          <label className="label" htmlFor="finalDate">
            Exam date
          </label>
          <input id="finalDate" name="finalDate" type="date" className="input" defaultValue={date} required />
        </div>
        <div className="field">
          <label className="label" htmlFor="finalTime">
            Start time
          </label>
          <input id="finalTime" name="finalTime" type="time" className="input" defaultValue={time} required aria-describedby="finalTime-hint" />
          <p id="finalTime-hint" className="field-hint">
            Eastern time (New York).
          </p>
        </div>
      </div>
      <div className="cluster">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        <span className="small" role="status">
          {state.ok ? "Saved. The Final Exam countdown uses it right away." : ""}
        </span>
      </div>
    </form>
  );
}
