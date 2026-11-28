"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { requireStudent } from "@/lib/auth";
import { MOCK_BASE, TEST_BASE } from "@/lib/exam4-test";
import { PROBLEM_ID_RE, UUID_RE } from "@/lib/ids";
import { canSelfMark, type MockKind } from "@/lib/mock";
import { finishMock, getTestSettings, markMockAnswer, parseProfile, saveMockAnswer, saveTestProfile, startMock } from "@/server/exam4-test";

/** Starts a mock exam (or returns to the one already running) and opens it. */
export async function startMockAction(formData: FormData): Promise<void> {
  const student = await requireStudent();
  const db = await getDb();
  if (!(await getTestSettings(db)).enabled) redirect("/dashboard");
  const kind: MockKind = formData.get("kind") === "quick" ? "quick" : "full";
  const run = await startMock(db, student.id, kind);
  redirect(`${MOCK_BASE}/${run.id}`);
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
  revalidatePath(TEST_BASE, "layout");
  return { ok: !!run };
}

/** The student's own mark on a question after the run (form: run, item, verdict). */
export async function markMockAction(formData: FormData): Promise<void> {
  const student = await requireStudent();
  const runId = String(formData.get("run") ?? "");
  const itemId = String(formData.get("item") ?? "");
  const verdict = formData.get("verdict");
  if (!UUID_RE.test(runId)) redirect(MOCK_BASE);
  if (PROBLEM_ID_RE.test(itemId) && canSelfMark(itemId, verdict)) {
    const db = await getDb();
    await markMockAnswer(db, student.id, runId, itemId, verdict);
    revalidatePath(TEST_BASE, "layout");
  }
  redirect(`${MOCK_BASE}/${runId}#q-${encodeURIComponent(itemId)}`);
}

export type ProfileState = { ok?: boolean; error?: string };

/** The predictor's own inputs: past exam scores, and the night-before check-in. */
export async function saveProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const student = await requireStudent();
  const parsed = parseProfile({
    past: [formData.get("exam1"), formData.get("exam2"), formData.get("exam3")],
    sleep: formData.get("sleep"),
    stress: formData.get("stress"),
  });
  if ("error" in parsed) return { error: parsed.error };
  const db = await getDb();
  await saveTestProfile(db, student.id, parsed);
  revalidatePath(TEST_BASE, "layout");
  revalidatePath("/dashboard");
  return { ok: true };
}
