"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { testFor } from "@content/tests";
import { getDb } from "@/db/client";
import { requireStudent } from "@/lib/auth";
import { PROBLEM_ID_RE, UUID_RE } from "@/lib/ids";
import { canSelfMark, type MockKind } from "@/lib/mock";
import { mockBase } from "@/lib/practice-test";
import { parsePrep, routesFor } from "@/lib/prep";
import { finishMock, getTestSettings, markMockAnswer, markRubric, parseProfile, saveMockAnswer, saveTestProfile, startMock, startPaper } from "@/server/practice-test";

/** Starts a mock exam on the form's test (or returns to the one already running) and opens it. */
export async function startMockAction(formData: FormData): Promise<void> {
  const student = await requireStudent();
  const def = testFor(parsePrep(formData.get("prep")));
  const db = await getDb();
  if (!(await getTestSettings(db, def.prep)).enabled) redirect(routesFor(def.prep).dashboard);
  const kind: MockKind = formData.get("kind") === "quick" ? "quick" : "full";
  // A test with practice finals offers those instead of a random full mock.
  if (kind === "full" && def.papers) redirect(mockBase(def));
  const run = await startMock(db, def, student.id, kind);
  redirect(`${mockBase(def)}/${run.id}`);
}

/** Starts practice final `paper` on the form's test (or returns to the run already open there). */
export async function startPaperAction(formData: FormData): Promise<void> {
  const student = await requireStudent();
  const def = testFor(parsePrep(formData.get("prep")));
  const db = await getDb();
  if (!(await getTestSettings(db, def.prep)).enabled) redirect(routesFor(def.prep).dashboard);
  const n = Number(formData.get("paper"));
  const run = Number.isInteger(n) && n > 0 ? await startPaper(db, def, student.id, n) : null;
  redirect(run ? `${mockBase(def)}/${run.id}` : mockBase(def));
}

export type SaveAnswerResult = { ok: true } | { ok: false; closed: boolean };

/** Saves one answer while the run's time lasts (the browser calls it as the student types). */
export async function saveMockAnswerAction(
  runId: string,
  itemId: string,
  answer: { value?: string; tf?: boolean | null; seconds?: number },
): Promise<SaveAnswerResult> {
  const student = await requireStudent();
  if (!UUID_RE.test(runId) || !PROBLEM_ID_RE.test(itemId)) return { ok: false, closed: false };
  const clean = {
    value: typeof answer?.value === "string" ? answer.value : undefined,
    tf: typeof answer?.tf === "boolean" ? answer.tf : answer?.tf === null ? null : undefined,
    seconds: Number(answer?.seconds) || 0,
  };
  const db = await getDb();
  const res = await saveMockAnswer(db, student.id, runId, itemId, clean);
  return res === "saved" ? { ok: true } : { ok: false, closed: res === "closed" };
}

/** Hands the run in: grades it and shows the results. */
export async function submitMockAction(runId: string): Promise<{ ok: boolean }> {
  const student = await requireStudent();
  if (!UUID_RE.test(runId)) return { ok: false };
  const db = await getDb();
  const run = await finishMock(db, student.id, runId);
  if (run) revalidatePath(testFor(run.preparation).base, "layout");
  return { ok: !!run };
}

/** The student's own mark on a question after the run (form: run, item, verdict, prep). */
export async function markMockAction(formData: FormData): Promise<void> {
  const student = await requireStudent();
  const runId = String(formData.get("run") ?? "");
  const itemId = String(formData.get("item") ?? "");
  const verdict = formData.get("verdict");
  let def = testFor(parsePrep(formData.get("prep")));
  if (!UUID_RE.test(runId)) redirect(mockBase(def));
  if (PROBLEM_ID_RE.test(itemId) && canSelfMark(itemId, verdict)) {
    const db = await getDb();
    const run = await markMockAnswer(db, student.id, runId, itemId, verdict);
    if (run) def = testFor(run.preparation);
    revalidatePath(def.base, "layout");
  }
  redirect(`${mockBase(def)}/${runId}#q-${encodeURIComponent(itemId)}`);
}

/** The rubric lines the student ticked on a question after the run (form: run, item, prep, and one `line` per tick). */
export async function markRubricAction(formData: FormData): Promise<void> {
  const student = await requireStudent();
  const runId = String(formData.get("run") ?? "");
  const itemId = String(formData.get("item") ?? "");
  let def = testFor(parsePrep(formData.get("prep")));
  if (!UUID_RE.test(runId)) redirect(mockBase(def));
  if (PROBLEM_ID_RE.test(itemId)) {
    const ticks = formData.getAll("line").map((v) => Number(v));
    const db = await getDb();
    const run = await markRubric(db, student.id, runId, itemId, ticks);
    if (run) def = testFor(run.preparation);
    revalidatePath(def.base, "layout");
  }
  redirect(`${mockBase(def)}/${runId}#q-${encodeURIComponent(itemId)}`);
}

export type ProfileState = { ok?: boolean; error?: string };

/** The predictor's own inputs for the form's test: earlier exam scores, and the night-before check-in. */
export async function saveProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const student = await requireStudent();
  const def = testFor(parsePrep(formData.get("prep")));
  const past = Array.from({ length: def.pastExams }, (_, i) => formData.get(`exam${i + 1}`));
  const parsed = parseProfile({ past, sleep: formData.get("sleep"), stress: formData.get("stress") }, def.pastExams);
  if ("error" in parsed) return { error: parsed.error };
  const db = await getDb();
  await saveTestProfile(db, def.prep, student.id, parsed);
  revalidatePath(def.base, "layout");
  revalidatePath(routesFor(def.prep).dashboard);
  return { ok: true };
}
