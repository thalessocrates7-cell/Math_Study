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
