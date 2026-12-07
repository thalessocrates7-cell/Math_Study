/**
 * The practice finals (content/final-blueprint.ts, content/practice-finals.ts, content/final-rubrics.ts):
 * every final has Exam 3's three parts at twice the size, 100 points in 31 questions, no concept twice,
 * a balanced share of each unit, two graphs in Part II, and a rubric that adds up for every question.
 */
import { describe, expect, it } from "vitest";
import { FINAL_CONCEPTS, FINAL_PARTS, FINAL_SLOTS, UNIT_POINT_BOUNDS, unitOfSection, type CourseUnit } from "../content/final-blueprint";
import { FINAL_RUBRICS } from "../content/final-rubrics";
import { ALL_PROBLEMS, FINAL_TEST as FT, FINAL_TEST_ITEMS } from "../content/index";
import type { PlotSpec } from "../content/index";
import { PRACTICE_FINALS } from "../content/practice-finals";
import { fmt } from "../src/components/FunctionPlot";
import type { Availability } from "../src/lib/availability";
import { composePaper, type MockResults } from "../src/lib/mock";
import { availableFinals, finalSchedule, pointsLost, type PaperRun } from "../src/lib/practice-finals";

const byId = new Map(ALL_PROBLEMS.map((p) => [p.id, p]));
const item = (id: string) => FINAL_TEST_ITEMS.find((i) => i.id === id);
const slotOf = (id: string) => FINAL_SLOTS.find((s) => s.id === id)!;
const conceptOf = (id: string) => FINAL_CONCEPTS.find((c) => c.id === id);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("the practice-final blueprint", () => {
  it("has Exam 3's three parts at twice the size: 8, 42 and 50 points, a calculator only in Part III", () => {
    expect(FINAL_PARTS.map((p) => [p.id, p.points, p.calculator])).toEqual([
      ["I", 8, false],
      ["II", 42, false],
      ["III", 50, true],
    ]);
    for (const part of FINAL_PARTS) {
      expect(sum(FINAL_SLOTS.filter((s) => s.part === part.id).map((s) => s.points)), part.id).toBe(part.points);
    }
  });

  it("has 31 questions: 8 true/false at ½, 4 conceptual at 1, 11 at 3–4 points and 8 at 5–7", () => {
    expect(FINAL_SLOTS).toHaveLength(31);
    const of = (part: string, kind?: string) => FINAL_SLOTS.filter((s) => s.part === part && (!kind || s.kind === kind));
    expect(of("I", "tf").map((s) => s.points)).toEqual(Array(8).fill(0.5));
    expect(of("I", "concept").map((s) => s.points)).toEqual(Array(4).fill(1));
    expect(of("II")).toHaveLength(11);
    for (const s of of("II")) expect(s.points, s.id).toBeGreaterThanOrEqual(3);
    for (const s of of("II")) expect(s.points, s.id).toBeLessThanOrEqual(4);
    expect(of("III")).toHaveLength(8);
    for (const s of of("III")) expect(s.points, s.id).toBeGreaterThanOrEqual(5);
    for (const s of of("III")) expect(s.points, s.id).toBeLessThanOrEqual(7);
    expect(of("II").filter((s) => s.graph).length).toBeGreaterThanOrEqual(2);
    expect(new Set(FINAL_SLOTS.map((s) => s.id)).size).toBe(31);
  });

  it("gives each slot a family of four known concepts, and each concept one slot", () => {
    const families = FINAL_SLOTS.flatMap((s) => s.family);
    expect(new Set(families).size).toBe(families.length);
    expect([...families].sort()).toEqual(FINAL_CONCEPTS.map((c) => c.id).sort());
    for (const s of FINAL_SLOTS) expect(s.family, s.id).toHaveLength(4);
    for (const c of FINAL_CONCEPTS) expect(c.section, c.id).toMatch(/^[2-6]\.\d+$/);
  });

  it("is the Final Exam Test's papers", () => {
    expect(FT.papers).toEqual({ parts: FINAL_PARTS, slots: FINAL_SLOTS, concepts: FINAL_CONCEPTS, finals: PRACTICE_FINALS });
  });
});

describe.each(PRACTICE_FINALS.map((f) => [f.n, f] as const))("practice final %i", (n, final) => {
  const placed = Object.entries(final.items).map(([slotId, itemId]) => ({ slot: slotOf(slotId), item: item(itemId)!, itemId }));

  it("fills every slot once with a Final Exam Test item of the slot's kind", () => {
    expect(Object.keys(final.items).sort()).toEqual(FINAL_SLOTS.map((s) => s.id).sort());
    for (const { slot, item: i, itemId } of placed) {
      expect(i, `${slot.id}: ${itemId}`).toBeDefined();
      const want = slot.kind === "tf" ? ["tf"] : slot.kind === "concept" ? ["concept"] : ["review", "exam"];
      expect(want, `${slot.id}: ${itemId} is ${i.kind}`).toContain(i.kind);
      expect(byId.get(itemId), itemId).toBeDefined();
    }
  });

  it("puts each item on this final with its slot's part, points and concept", () => {
    for (const { slot, item: i } of placed) {
      expect(i.paper, i.id).toBe(n);
      expect(i.slot, i.id).toBe(slot.id);
      expect(i.part, i.id).toBe(slot.part);
      expect(i.points, i.id).toBe(slot.points);
      expect(i.concept, i.id).toBe(slot.family[(n - 1) % slot.family.length]);
    }
  });

  it("adds up to 100 points, with no concept twice", () => {
    expect(sum(placed.map((p) => p.item.points!))).toBe(100);
    const concepts = placed.map((p) => p.item.concept!);
    expect(new Set(concepts).size).toBe(31);
  });

  it("gives each unit of the course its share of the points", () => {
    const points: Record<CourseUnit, number> = { limits: 0, derivatives: 0, applications: 0, integration: 0 };
    for (const { item: i } of placed) points[unitOfSection(conceptOf(i.concept!)!.section)] += i.points!;
    for (const [unit, [lo, hi]] of Object.entries(UNIT_POINT_BOUNDS)) {
      expect(points[unit as CourseUnit], unit).toBeGreaterThanOrEqual(lo);
      expect(points[unit as CourseUnit], unit).toBeLessThanOrEqual(hi);
    }
  });

  it("has at least two graph questions in Part II, on the graph slots", () => {
    const hasGraph = (id: string) => Boolean(byId.get(id)!.figure ?? item(id)!.modelGraph);
    const partII = placed.filter((p) => p.slot.part === "II");
    expect(partII.filter((p) => hasGraph(p.itemId)).length).toBeGreaterThanOrEqual(2);
    for (const p of partII.filter((x) => x.slot.graph)) expect(hasGraph(p.itemId), p.itemId).toBe(true);
  });

  it("marks every question but true/false with a rubric that adds up to its points", () => {
    for (const { slot, item: i } of placed) {
      if (slot.kind === "tf") {
        expect(i.rubric, i.id).toBeUndefined();
        continue;
      }
      expect(i.rubric?.length, i.id).toBeGreaterThanOrEqual(2);
      expect(sum(i.rubric!.map(([pts]) => pts)), i.id).toBe(slot.points);
      for (const [pts, text] of i.rubric!) {
        expect(pts * 2, `${i.id}: ${text}`).toBe(Math.round(pts * 2)); // half points at the finest
        expect(pts, `${i.id}: ${text}`).toBeGreaterThan(0);
        expect(text.trim().length, i.id).toBeGreaterThan(2);
      }
    }
  });
});

describe("the practice finals together", () => {
  it("never use an item twice", () => {
    const ids = PRACTICE_FINALS.flatMap((f) => Object.values(f.items));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("use every concept once across Finals 1–4", () => {
    const first4 = PRACTICE_FINALS.filter((f) => f.n <= 4);
    expect(first4.map((f) => f.n)).toEqual([1, 2, 3, 4]);
    const used = first4.flatMap((f) => Object.values(f.items).map((id) => item(id)!.concept!));
    expect([...used].sort()).toEqual(FINAL_CONCEPTS.map((c) => c.id).sort());
  });

  it("have no stale rubrics: each one belongs to a question on a final", () => {
    const onAFinal = new Set(PRACTICE_FINALS.flatMap((f) => Object.values(f.items)));
    for (const id of Object.keys(FINAL_RUBRICS)) expect(onAFinal.has(id), id).toBe(true);
  });

  it("draw every figure and model graph inside its own box, with a text alternative", () => {
    const ids = PRACTICE_FINALS.flatMap((f) => Object.values(f.items));
    const plots: Array<[string, PlotSpec]> = [];
    for (const id of ids) {
      const fig = byId.get(id)!.figure;
      if (fig) plots.push([id, fig]);
      const model = item(id)!.modelGraph;
      if (model) plots.push([`${id} (model)`, model]);
    }
    expect(plots.length).toBeGreaterThanOrEqual(12);
    for (const [id, p] of plots) {
      expect(p.alt.length, id).toBeGreaterThan(40);
      const inside = ([x, y]: [number, number]) => x >= p.xMin && x <= p.xMax && y >= p.yMin && y <= p.yMax;
      const points = [...p.curves.flatMap((c) => c.points), ...(p.dots ?? []), ...(p.closedDots ?? []), ...(p.openDots ?? [])];
      for (const pt of points) expect(inside(pt), `${id}: (${pt.join(", ")})`).toBe(true);
      for (const l of p.labels ?? []) expect(inside([l.x, l.y]), `${id}: label ${l.text}`).toBe(true);
      for (const x of [...(p.vLines ?? []), ...(p.xNames ?? []).map((nm) => nm.x)]) expect(x >= p.xMin && x <= p.xMax, `${id}: x = ${x}`).toBe(true);
      for (const y of p.hLines ?? []) expect(y >= p.yMin && y <= p.yMax, `${id}: y = ${y}`).toBe(true);
    }
  });
});

// ---------------------------------------------------------------- the schedule (src/lib/practice-finals.ts)

const weekdays = (minutes: number): Availability => ({
  v: 1,
  days: Object.fromEntries(["mon", "tue", "wed", "thu", "fri"].map((d) => [d, { sessions: 1, minutes }])),
});
const everyDay = (minutes: number): Availability => ({
  v: 1,
  days: Object.fromEntries(["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((d) => [d, { sessions: 1, minutes }])),
});
/** 10 am in New York on a December day. */
const at = (day: string, hour = 15) => new Date(`${day}T${String(hour).padStart(2, "0")}:00:00Z`);
let runN = 0;
const handedIn = (paper: number, day: string, score: number, results: MockResults | null = null): PaperRun => ({
  id: `run-${++runN}`,
  paper,
  startedAt: at(day, 14),
  deadline: at(day, 16),
  submittedAt: at(day, 15),
  score,
  itemIds: composePaper(FT, paper),
  results,
});
const EXAM = "2026-12-14";
const FINALS = [1, 2, 3, 4];
const plan = (now: Date, av: Availability, runs: PaperRun[] = [], finals = FINALS) => finalSchedule({ now, examDate: EXAM, availability: av, finals, runs, minutes: 120 });
const layout = (s: ReturnType<typeof plan>) => s.days.map((d) => `${d.day.slice(5)} ${d.kind === "review" ? "review" : `${d.kind} ${d.paper ?? "?"}${d.done ? " done" : ""}`}`);

describe("the practice-final schedule", () => {
  it("offers the finals that are complete, in order", () => {
    expect(availableFinals(FT)).toEqual(PRACTICE_FINALS.map((f) => f.n).sort((a, b) => a - b));
    expect(availableFinals(FT).slice(0, 4)).toEqual([1, 2, 3, 4]);
  });

  it("puts one final on each study day and keeps the last study day before the Final for review", () => {
    const s = plan(at("2026-12-06"), weekdays(180)); // a Sunday: the week's study days are Mon–Fri
    expect(layout(s)).toEqual(["12-07 final 1", "12-08 final 2", "12-09 final 3", "12-10 final 4", "12-11 review"]);
    expect(s.days[0]).toMatchObject({ minutes: 180, short: false, reserved: 150 });
    expect(s.days.at(-1)).toMatchObject({ reserved: 0 });
    expect(s.today).toBeNull();
    expect(s.next?.paper).toBe(1);
    expect(s.reservedMinutes).toEqual({ "2026-12-07": 150, "2026-12-08": 150, "2026-12-09": 150, "2026-12-10": 150 });
  });

  it("moves the rest forward after a missed day", () => {
    expect(layout(plan(at("2026-12-08"), weekdays(180)))).toEqual(["12-08 final 1", "12-09 final 2", "12-10 final 3", "12-11 review"]);
    const afterOne = plan(at("2026-12-08"), weekdays(180), [handedIn(1, "2026-12-07", 71)]);
    expect(layout(afterOne)).toEqual(["12-08 final 2", "12-09 final 3", "12-10 final 4", "12-11 review"]);
    expect(afterOne.best).toEqual({ 1: 71 });
  });

  it("keeps a final handed in today on today, done, and points to the next one", () => {
    const s = plan(at("2026-12-07", 22), weekdays(180), [handedIn(1, "2026-12-07", 64)]);
    expect(layout(s)).toEqual(["12-07 final 1 done", "12-08 final 2", "12-09 final 3", "12-10 final 4", "12-11 review"]);
    expect(s.today).toMatchObject({ paper: 1, done: true });
    expect(s.next).toMatchObject({ day: "2026-12-08", paper: 2 });
    // Still running: today's, not done.
    const running: PaperRun = { ...handedIn(2, "2026-12-08", 0), submittedAt: null, score: null, deadline: at("2026-12-08", 17) };
    expect(plan(at("2026-12-08", 15), weekdays(180), [handedIn(1, "2026-12-07", 64), running]).today).toMatchObject({ paper: 2, done: false, kind: "final" });
  });

  it("retakes the lowest-scoring finals on spare days", () => {
    const runs = [handedIn(1, "2026-12-01", 80), handedIn(2, "2026-12-02", 60), handedIn(3, "2026-12-03", 90)];
    expect(layout(plan(at("2026-12-08"), everyDay(150), runs))).toEqual([
      "12-08 final 4",
      "12-09 retake 2",
      "12-10 retake 1",
      "12-11 retake 3",
      "12-12 retake 2",
      "12-13 review",
    ]);
    // A retake handed in today is today's retake; its best score counts.
    const again = plan(at("2026-12-09", 22), everyDay(150), [...runs, handedIn(4, "2026-12-08", 70), handedIn(2, "2026-12-09", 75)]);
    expect(again.today).toMatchObject({ kind: "retake", paper: 2, done: true });
    expect(again.best).toEqual({ 1: 80, 2: 75, 3: 90, 4: 70 });
    expect(layout(again).slice(1)).toEqual(["12-10 retake 4", "12-11 retake 2", "12-12 retake 1", "12-13 review"]);
  });

  it("says when a day is short, and reserves only that day's time", () => {
    const s = plan(at("2026-12-06"), weekdays(30));
    expect(s.days[0]).toMatchObject({ minutes: 30, short: true, reserved: 30 });
    expect(plan(at("2026-12-06"), weekdays(120)).days[0]).toMatchObject({ short: false, reserved: 120 });
  });

  it("uses a single last day for a final until there is one to review", () => {
    expect(layout(plan(at("2026-12-11"), weekdays(180)))).toEqual(["12-11 final 1"]);
    expect(layout(plan(at("2026-12-11"), weekdays(180), [handedIn(1, "2026-12-08", 70)]))).toEqual(["12-11 review"]);
  });

  it("has nothing left on the day of the Final, or with no study days", () => {
    expect(plan(at("2026-12-14"), weekdays(180)).days).toEqual([]);
    expect(plan(at("2026-12-06"), { v: 1, days: {} }).days).toEqual([]);
    expect(plan(at("2026-12-06"), weekdays(180), [], []).days.every((d) => d.kind !== "final")).toBe(true);
  });
});

describe("the points you lost", () => {
  const ids = composePaper(FT, 1);
  const tf = ids[0];
  const concept = ids.find((id) => item(id)!.kind === "concept")!;
  const big = ids.find((id) => item(id)!.part === "III")!;
  const right = (id: string) => [id, { verdict: "right" as const, auto: true }] as const;

  it("lists each question that missed points, by its latest mark, biggest loss first", () => {
    const first: MockResults = Object.fromEntries([
      ...ids.map(right),
      [tf, { verdict: "wrong", auto: true }],
      [concept, { verdict: "partly", auto: false, rubric: [0] }],
      [big, { verdict: "partly", auto: false, rubric: [0] }],
    ]);
    const lost = pointsLost([handedIn(1, "2026-12-07", 0, first)]);
    // Equal losses keep the paper's order (the true/false comes before the conceptual question).
    expect(lost.map((l) => l.itemId)).toEqual([big, tf, concept]);
    expect(lost[0]).toMatchObject({ paper: 1, possible: item(big)!.points, lost: item(big)!.points! - item(big)!.rubric![0][0] });
    expect(lost.find((l) => l.itemId === tf)).toMatchObject({ earned: 0, possible: 0.5, lost: 0.5 });

    // A retake that earned the conceptual question back takes it off the list; one still unchecked keeps the old mark.
    const retake: MockResults = Object.fromEntries([
      ...ids.map(right),
      [concept, { verdict: "right", auto: false, rubric: [0, 1] }],
      [big, { verdict: "unchecked", auto: false }],
      [tf, { verdict: "wrong", auto: true }],
    ]);
    const after = pointsLost([handedIn(1, "2026-12-07", 0, first), handedIn(1, "2026-12-09", 0, retake)]);
    expect(after.map((l) => l.itemId)).toEqual([big, tf]);
  });
});

describe("figure numbers", () => {
  it("writes axis numbers without rounding them away", () => {
    expect(["fmt", fmt(0.25), fmt(0.24), fmt(2), fmt(-1.5), fmt(0.1 + 0.2), fmt(1 / 3)]).toEqual(["fmt", "0.25", "0.24", "2", "-1.5", "0.3", "0.333"]);
  });
});
