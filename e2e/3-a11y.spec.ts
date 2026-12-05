import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN_CODE } from "../playwright.config";
import { adminSignIn, horizontalOverflow, signIn } from "./helpers";

const PUBLIC = ["/", "/signin", "/admin"];
const STUDENT = [
  "/dashboard",
  "/session",
  "/plan",
  "/plan?section=5.3&level=challenge",
  "/practice/5.2-72",
  "/practice/5.1-39",
  "/review",
  "/progress",
  "/settings",
  "/schedule",
  // The Final Exam's own pages.
  "/final-exam",
  "/final-exam/plan",
  "/final-exam/review",
  "/final-exam/progress",
  "/final-exam/session",
  "/final-exam/settings",
  "/final-exam/schedule",
  // A question with an original figure, one with the RAM data table, one with the Katrina table,
  // one with the long Ocean City model, and Chapter 3's Core list.
  "/final-exam/practice/2-212",
  "/final-exam/practice/5-459",
  "/final-exam/practice/3-390",
  "/final-exam/practice/3-388",
  "/final-exam/plan?section=3&level=core",
  // The Final Exam Test: its hub, an Exam 1 review problem, a walk-through step, an exam-style problem
  // modeled on Exam 3, a true/false statement and the mock exam's start page.
  "/final-exam/test",
  "/final-exam/practice/F1-e1r9?x=1",
  "/final-exam/practice/2-226?w=F1-e1r9&k=0",
  "/final-exam/practice/F6-v1?x=1",
  "/final-exam/practice/F10-tf10?x=1",
  "/final-exam/test/mock",
];
const ADMIN = ["/admin/dashboard", "/admin/students", "/admin/problems", "/admin/problems/5.2-72", "/admin/plan", "/admin/settings"];
const SHOTS = "test-results/shots-e2e";

type Look = "stygian" | "light";

async function audit(page: Page, url: string, look: Look) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
  // Make sure the look being audited is the one on screen.
  if (look === "light") await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  else await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const serious = result.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const report = serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`);
  expect(report, `axe violations on ${url} (${look})`).toEqual([]);
}

// Stygian is the default look whatever the device prefers; the light look is a saved choice (the
// theme cookie). So each look is audited by setting that cookie, on a device that prefers light.
for (const look of ["stygian", "light"] as const) {
  test.describe(`${look} look`, () => {
    test.use({ colorScheme: "light" });
    test.beforeEach(async ({ context, baseURL }) => {
      if (look === "light") await context.addCookies([{ name: "mth_theme", value: "light", url: baseURL! }]);
    });

    test("public pages pass axe", async ({ page }) => {
      for (const url of PUBLIC) await audit(page, url, look);
    });

    test("student pages pass axe", async ({ page }) => {
      await signIn(page, "Grace", "Hopper");
      for (const url of STUDENT) await audit(page, url, look);
    });

    test("admin pages pass axe", async ({ page }) => {
      await adminSignIn(page, E2E_ADMIN_CODE);
      await expect(page).toHaveURL(/\/admin\/dashboard$/);
      for (const url of ADMIN) await audit(page, url, look);
    });
  });
}

test.describe("phone width (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  test("no horizontal page scroll; screenshots for review", async ({ page }) => {
    for (const url of PUBLIC) {
      await page.goto(url);
      expect(await horizontalOverflow(page), `overflow on ${url}`).toBe(0);
      await page.screenshot({ path: `${SHOTS}/390${url.replace(/\//g, "_") || "_home"}.png`, fullPage: true });
    }
    await signIn(page, "Grace", "Hopper");
    for (const url of STUDENT) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      expect(await horizontalOverflow(page), `overflow on ${url}`).toBe(0);
      await page.screenshot({ path: `${SHOTS}/390${url.replace(/[^a-z0-9]/gi, "_")}.png`, fullPage: true });
    }
    await adminSignIn(page, E2E_ADMIN_CODE);
    for (const url of ADMIN) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      expect(await horizontalOverflow(page), `overflow on ${url}`).toBe(0);
      await page.screenshot({ path: `${SHOTS}/390${url.replace(/[^a-z0-9]/gi, "_")}.png`, fullPage: true });
    }
  });

  test("bottom tabs replace the sidebar and touch targets are at least 44px", async ({ page }) => {
    await signIn(page, "Grace", "Hopper");
    const tabs = page.getByRole("navigation", { name: "Main" });
    await expect(tabs.getByRole("link", { name: /Plan/ })).toBeVisible();
    for (const link of await tabs.getByRole("link").all()) {
      const box = await link.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    // The top bar's way into the Final Exam (the tab bar keeps its five items).
    const toFinal = await page.locator(".topbar").getByRole("link", { name: "Final Exam" }).boundingBox();
    expect(toFinal!.height).toBeGreaterThanOrEqual(44);
    await page.goto("/practice/4.10-466");
    for (const name of [/Get a Hint/, /Reveal Answer/, /Worked Solution/, /^Got it/, /^Shaky/, /^Lost/]) {
      const box = await page.getByRole("button", { name }).boundingBox();
      expect(box!.height, String(name)).toBeGreaterThanOrEqual(44);
    }
  });
});
