/**
 * A practice test's class settings: whether students see it, and the real exam's format (which
 * sets the full mock exam and the predictor's time math). Stored as overrides in
 * settings.test_settings (the Exam 4 Test) and settings.final_test_settings (the Final Exam Test);
 * anything missing uses the test's defaults. Pure, so pages, actions and tests share it.
 */
import type { TestFormat } from "../../content/practice-test";

export type TestSettingsOverride = {
  enabled?: boolean;
  minutes?: number;
  problems?: number;
  tf?: number;
  tfShare?: number;
};

export type TestSettings = {
  /** Students see the test (the sidebar item, the Dashboard card and its pages). */
  enabled: boolean;
  /** The real exam's length in minutes. */
  minutes: number;
  /** Free-response problems on the real exam. */
  problems: number;
  /** True/false statements on the real exam. */
  tf: number;
  /** The true/false section's share of the points, in percent. */
  tfShare: number;
};

export const TEST_LIMITS = {
  minutes: [10, 300],
  problems: [1, 30],
  tf: [0, 30],
  tfShare: [0, 60],
} as const;

const whole = (v: unknown): number | null => (typeof v === "number" && Number.isInteger(v) ? v : null);

/** The settings in force: each stored value if it is valid, else the test's default. */
export function resolveTestSettings(o: TestSettingsOverride | null | undefined, defaults: TestFormat): TestSettings {
  const pick = (k: keyof typeof TEST_LIMITS, fallback: number) => {
    const v = whole(o?.[k]);
    const [lo, hi] = TEST_LIMITS[k];
    return v !== null && v >= lo && v <= hi ? v : fallback;
  };
  const tf = pick("tf", defaults.tf);
  return {
    enabled: typeof o?.enabled === "boolean" ? o.enabled : true,
    minutes: pick("minutes", defaults.minutes),
    problems: pick("problems", defaults.problems),
    tf,
    // With no true/false section, it is worth nothing.
    tfShare: tf === 0 ? 0 : pick("tfShare", defaults.tfShare),
  };
}

/** Checks an admin's form values; returns an error message, or null when they are fine. */
export function validateTestSettings(v: { minutes: number; problems: number; tf: number; tfShare: number }): string | null {
  const names = { minutes: "Exam length (minutes)", problems: "Problems", tf: "True/false statements", tfShare: "True/false share" } as const;
  for (const k of ["minutes", "problems", "tf", "tfShare"] as const) {
    const [lo, hi] = TEST_LIMITS[k];
    if (!Number.isInteger(v[k]) || v[k] < lo || v[k] > hi) return `${names[k]} must be a whole number from ${lo} to ${hi}.`;
  }
  if (v.tf === 0 && v.tfShare > 0) return "With no true/false statements, their share must be 0.";
  if (v.tf > 0 && v.tfShare === 0) return "Give the true/false section a share of the points, or set its count to 0.";
  return null;
}
