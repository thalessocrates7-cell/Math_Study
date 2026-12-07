/**
 * Pieces the practice-final pages share: the schedule card, the per-part points bars and the
 * prediction in points. Presentational (the pages load the data).
 */
import { ArrowRight, CalendarClock, Check, TriangleExclamationPoint } from "lucide-react";
import Link from "next/link";
import type { PartId, TestDef } from "@content/practice-test";
import { formatMinutes } from "@/lib/availability";
import { formatShortWeekday } from "@/lib/dates";
import type { FinalSchedule, ScheduleDay } from "@/lib/practice-finals";
import { pointsText } from "@/lib/practice-test";
import type { Prediction } from "@/lib/predictor";

/** "Today", "Tomorrow" or "Wed, Dec 9". */
export function dayName(day: string, today: string): string {
  if (day === today) return "Today";
  const t = new Date(`${today}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return day === t.toISOString().slice(0, 10) ? "Tomorrow" : formatShortWeekday(day);
}

/** What a schedule day is for, in a few words. */
export function scheduleWhat(d: ScheduleDay): string {
  if (d.kind === "review") return "Review: redo the points you lost";
  if (d.kind === "retake") return d.paper ? `Retake Practice Final ${d.paper}` : "Retake your lowest practice final";
  return `Practice Final ${d.paper}`;
}

function dayNote(d: ScheduleDay, best: Record<number, number>): string {
  if (d.done) return d.paper && best[d.paper] !== undefined ? `Handed in · best ${pointsText(best[d.paper])} / 100` : "Handed in";
  if (d.kind === "review") return `${formatMinutes(d.minutes)} planned`;
  return d.short ? `Short day: ${formatMinutes(d.minutes)} planned` : `${formatMinutes(d.reserved)} kept free`;
}

/**
 * The practice finals' schedule: one final per study day up to the Final, the last day for review.
 * `limit` shows only the first days (the Dashboard and the Study Plan).
 */
export function FinalsScheduleCard({
  schedule,
  today,
  minutes,
  mockHref,
  scheduleHref,
  limit,
  headingLevel = 2,
}: {
  schedule: FinalSchedule;
  today: string;
  /** A practice final's length. */
  minutes: number;
  mockHref: string;
  /** The student's study times. */
  scheduleHref: string;
  limit?: number;
  headingLevel?: 2 | 3;
}) {
  const days = limit ? schedule.days.slice(0, limit) : schedule.days;
  const more = schedule.days.length - days.length;
  const short = schedule.days.some((d) => d.short && !d.done);
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className="card sched-card" aria-labelledby="sched-title">
      <div className="card-head">
        <H id="sched-title" className="card-title">
          <CalendarClock size={18} aria-hidden="true" className="title-icon" />
          Practice finals schedule
        </H>
        <Link className="card-link" href={mockHref}>
          All practice finals <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
      {days.length === 0 ? (
        <p className="small text-2">
          No study days are left before the Final. <Link href={scheduleHref}>Check your study times</Link>, or take a practice final any time
          from the practice finals page.
        </p>
      ) : (
        <ol className="sched-list">
          {days.map((d) => (
            <li key={d.day} className={`sched-row${d.day === today ? " sched-today" : ""}${d.done ? " sched-done" : ""}`}>
              <span className="sched-day">{dayName(d.day, today)}</span>
              <span className="sched-what">
                {d.done ? <Check size={15} aria-hidden="true" className="sched-check" /> : null}
                {scheduleWhat(d)}
              </span>
              <span className={`sched-note small${d.short && !d.done ? " sched-note-short" : " text-2"}`}>{dayNote(d, schedule.best)}</span>
            </li>
          ))}
        </ol>
      )}
      {more > 0 ? (
        <p className="small text-2">
          And {more} more day{more === 1 ? "" : "s"}: <Link href={mockHref}>see the whole schedule</Link>.
        </p>
      ) : null}
      {short ? (
        <p className="small sched-warn">
          <TriangleExclamationPoint size={16} aria-hidden="true" />
          <span>
            A practice final takes {formatMinutes(minutes)}, more than a short day has planned. <Link href={scheduleHref}>Change your study times</Link>{" "}
            or find {formatMinutes(minutes)} that day; the rest of the day&apos;s plan shrinks to make room.
          </span>
        </p>
      ) : null}
    </section>
  );
}

export type PartRow = { part: PartId; title: string; value: number; possible: number };

/** Points per part as thin bars: what was earned (or is expected) out of each part's points. */
export function PartBars({ rows, label }: { rows: PartRow[]; label: string }) {
  return (
    <ul className="part-bars" aria-label={label}>
      {rows.map((r) => {
        const pct = r.possible > 0 ? Math.max(0, Math.min(100, (r.value / r.possible) * 100)) : 0;
        return (
          <li key={r.part} className="part-bar">
            <span className="part-bar-label">
              Part {r.part}
              <span className="xsmall text-2 part-bar-title">{r.title}</span>
            </span>
            <span className="part-bar-track" aria-hidden="true">
              <span className="part-bar-fill" style={{ width: `${pct}%` }} />
            </span>
            <span className="part-bar-value num">
              {pointsText(r.value)} / {r.possible}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** The parts' rows of a prediction, with their titles from the test. */
export function predictedParts(def: TestDef, p: Prediction): PartRow[] {
  return (p.paper?.parts ?? []).map((x) => ({
    part: x.part,
    title: def.papers?.parts.find((q) => q.id === x.part)?.title ?? "",
    value: x.expected,
    possible: x.possible,
  }));
}

/** "about 74 / 100 points" with "likely 66–82" beside it. */
export function PointsLine({ p }: { p: Prediction }) {
  return (
    <p className="predict-line">
      <span className="predict-about text-2">about</span>
      <strong className="predict-num num">{p.median}</strong>
      <span className="predict-of">/ 100 points</span>
      <span className="text-2">
        likely <span className="num">{p.low}</span>–<span className="num">{p.high}</span>
      </span>
    </p>
  );
}
