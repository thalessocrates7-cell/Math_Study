/**
 * The practice finals' schedule, and the points a student lost on them. Pure: the pages and the
 * Final's planner pass in the student's study schedule, the Final's date and their practice-final runs.
 *
 * The schedule runs from today up to the day before the Final, over the student's study days:
 *  - each study day gets the next practice final not taken yet (1, 2, 3, ...). It is laid out again
 *    from today every time, so a missed day moves the rest forward;
 *  - the last study day before the Final is for review: redo the questions you lost points on;
 *  - when there are more days than finals, a spare day retakes the lowest-scoring final;
 *  - a final handed in today (or still running) stays on today;
 *  - a day with less time planned than a practice final takes is "short" (the page says so and
 *    links to the study times);
 *  - a practice-final day reserves the exam and its review, up to 2 h 30 min, in the Final's planner,
 *    so that day's other work shrinks.
 */
import type { TestDef } from "../../content/practice-test";
import { dayMinutes, studyDaysBetween, type Availability } from "./availability";
import { todayISO } from "./dates";
import { composePaper, earnedPoints, pointsFor, type MockResults } from "./mock";

/** Time to go over a practice final after handing it in. */
export const REVIEW_MINUTES = 30;
/** The most a practice-final day takes from the Final's planner. */
export const MAX_RESERVED_MINUTES = 150;

/** What the schedule needs of a run (a mock_runs row has all of it). */
export type PaperRun = {
  id: string;
  paper: number | null;
  startedAt: Date;
  deadline: Date;
  submittedAt: Date | null;
  score: number | null;
  itemIds: string[];
  results: MockResults | null;
};

export type ScheduleDay = {
  day: string;
  kind: "final" | "retake" | "review";
  /** The practice final to take; null on the review day, and on a retake before any final has a score. */
  paper: number | null;
  /** Handed in (only today's can be). */
  done: boolean;
  /** Study minutes planned that day. */
  minutes: number;
  /** Less time planned than a practice final takes. */
  short: boolean;
  /** Minutes the Final's planner keeps free for it. */
  reserved: number;
};

export type FinalSchedule = {
  days: ScheduleDay[];
  /** Today's entry, when today is a study day before the Final. */
  today: ScheduleDay | null;
  /** The first entry not done yet (today's or a later day's). */
  next: ScheduleDay | null;
  /** Each practice final's best score so far, in points out of 100. */
  best: Record<number, number>;
  /** Minutes reserved per day, for the Final's planner. */
  reservedMinutes: Record<string, number>;
};

/** The practice finals a student can take: those with every slot filled, in order. */
export function availableFinals(def: TestDef): number[] {
  const slots = def.papers?.slots.length ?? 0;
  return (def.papers?.finals ?? [])
    .map((f) => f.n)
    .filter((n) => slots > 0 && composePaper(def, n).length === slots)
    .sort((a, b) => a - b);
}

export function finalSchedule(input: {
  now: Date;
  examDate: string;
  availability: Availability;
  finals: readonly number[];
  runs: readonly PaperRun[];
  /** A practice final's length (the test's settings). */
  minutes: number;
}): FinalSchedule {
  const { now, examDate, availability: av, minutes } = input;
  const today = todayISO(now);
  const runs = input.runs.filter((r) => r.paper !== null && input.finals.includes(r.paper));
  const handedIn = runs.filter((r) => r.submittedAt);
  const best: Record<number, number> = {};
  for (const r of handedIn) best[r.paper!] = Math.max(best[r.paper!] ?? 0, r.score ?? 0);

  // A final handed in today, or still running, belongs to today.
  const todays = runs
    .filter((r) => (r.submittedAt ? todayISO(r.submittedAt) === today : r.deadline.getTime() > now.getTime() && todayISO(r.startedAt) === today))
    .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];
  const takenBefore = (n: number, except?: string) => handedIn.some((r) => r.paper === n && r.id !== except);
  const queue = input.finals.filter((n) => !handedIn.some((r) => r.paper === n) && n !== todays?.paper);
  const retakes = [...new Set(handedIn.map((r) => r.paper!))].sort((a, b) => best[a] - best[b] || a - b);

  const days = today < examDate ? studyDaysBetween(av, today, examDate) : [];
  // The last study day is for review once there is something to review, or another day before it.
  const reviewDay = days.length >= 2 || handedIn.length > 0 ? (days[days.length - 1] ?? null) : null;
  const reserveFor = (mins: number) => Math.min(MAX_RESERVED_MINUTES, minutes + REVIEW_MINUTES, mins);

  const out: ScheduleDay[] = [];
  let qi = 0;
  let ri = 0;
  for (const day of days) {
    const mins = dayMinutes(av, day);
    const exam = (kind: "final" | "retake", paper: number | null, done = false): ScheduleDay => ({
      day,
      kind,
      paper,
      done,
      minutes: mins,
      short: mins < minutes,
      reserved: reserveFor(mins),
    });
    if (day === today && todays) {
      out.push(exam(takenBefore(todays.paper!, todays.id) ? "retake" : "final", todays.paper, Boolean(todays.submittedAt)));
    } else if (day === reviewDay) {
      out.push({ day, kind: "review", paper: null, done: false, minutes: mins, short: false, reserved: 0 });
    } else if (qi < queue.length) {
      out.push(exam("final", queue[qi++]));
    } else {
      out.push(exam("retake", retakes.length > 0 ? retakes[ri++ % retakes.length] : null));
    }
  }
  const reservedMinutes: Record<string, number> = {};
  for (const d of out) if (d.reserved > 0) reservedMinutes[d.day] = d.reserved;
  return {
    days: out,
    today: out.find((d) => d.day === today) ?? null,
    next: out.find((d) => !d.done) ?? null,
    best,
    reservedMinutes,
  };
}

export type LostPoints = {
  itemId: string;
  paper: number;
  /** The run it was marked on (the latest marked one). */
  runId: string;
  earned: number;
  possible: number;
  lost: number;
};

const round1 = (x: number) => Math.round(x * 10) / 10;

/**
 * The questions on handed-in practice finals that didn't earn full points, judged by each question's
 * latest marked result (a retake that earned them back takes it off the list); biggest loss first.
 * Questions still waiting for the student's own check are judged by an earlier run, if any.
 */
export function pointsLost(runs: readonly PaperRun[]): LostPoints[] {
  const newest = [...runs]
    .filter((r) => r.paper !== null && r.submittedAt)
    .sort((a, b) => b.submittedAt!.getTime() - a.submittedAt!.getTime());
  const judged = new Map<string, LostPoints | null>();
  for (const r of newest) {
    const pts = pointsFor(r.itemIds, { minutes: 0, problems: 0, tf: 0, tfShare: 0 }, "paper");
    for (const id of r.itemIds) {
      if (judged.has(id)) continue;
      const possible = pts[id] ?? 0;
      const got = earnedPoints(id, r.results?.[id], possible);
      if (got === null || possible <= 0) continue;
      const lost = round1(possible - got);
      judged.set(id, lost > 0 ? { itemId: id, paper: r.paper!, runId: r.id, earned: round1(got), possible, lost } : null);
    }
  }
  return [...judged.values()].filter((x): x is LostPoints => x !== null).sort((a, b) => b.lost - a.lost || a.paper - b.paper);
}
