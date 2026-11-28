import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN_CODE } from "../playwright.config";
import { adminSignIn, horizontalOverflow, signIn } from "./helpers";

/**
 * The Exam 4 Test: the hub, a test problem with "Check your final answer", Lost into its
 * walk-through and back, a true/false statement, a quick mock exam from start to results, the
 * admin switch, and axe + phone width on every new page. Screenshots go to test-results/exam4-review.
 */
const SHOTS = "test-results/exam4-review";

async function axe(page: Page, label: string) {
  await page.waitForLoadState("networkidle");
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const serious = result.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(
    serious.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`),
    `axe violations on ${label}`,
  ).toEqual([]);
}

/** Waits out the route's view transition, so a screenshot shows the page and not the cross-fade. */
async function settle(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => {
      const pseudo = (a.effect as KeyframeEffect | null)?.pseudoElement ?? "";
      return !pseudo.startsWith("::view-transition") || a.playState !== "running";
    }),
  );
}

async function shot(page: Page, name: string) {
  await settle(page);
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
}

test.describe.configure({ mode: "serial" });

test("the hub: next best problem, the predictor, every topic; reached from the Dashboard and the sidebar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Tessa", "Testwell");
  const card = page.getByRole("region", { name: "Exam 4 Test" });
  await expect(card).toContainText("Predicted");
  await shot(page, "1440_dashboard");
  await card.getByRole("link", { name: "Open the Exam 4 Test" }).click();
  await expect(page).toHaveURL(/\/exam-4-test$/);
  await expect(page.getByRole("heading", { level: 1, name: "Exam 4 Test" })).toBeVisible();
  // The sidebar item is the current page.
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Exam 4 Test" })).toHaveAttribute("aria-current", "page");
  // With nothing tried yet, the next best problem is from the review sheet.
  await expect(page.getByRole("region", { name: /Review sheet/ })).toBeVisible();
  await expect(page.getByText(/likely \d+–\d+%/).first()).toBeVisible();
  await expect(page.getByRole("img", { name: /Predicted score \d+%/ })).toBeVisible();
  for (const t of ["Antiderivatives and initial-value problems", "Substitution", "Area between curves", "True or false"]) {
    await expect(page.getByRole("heading", { level: 3, name: t })).toBeVisible();
  }
  // Each topic's list starts folded; its summary opens it.
  const t1 = page.getByRole("region", { name: "Antiderivatives and initial-value problems", exact: true });
  await expect(t1.getByRole("link", { name: /Exam-style 1/ })).toBeHidden();
  await t1.getByText("Show the 5 problems").click();
  await expect(t1.getByRole("link", { name: /Exam-style 1/ })).toBeVisible();
  await expect(t1.getByText("Hide the problems")).toBeVisible();
  await shot(page, "1440_hub");
  await axe(page, "/exam-4-test (stygian)");
});

test("a test problem: check the answer, Lost opens the walk-through, its steps lead back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Walker", "Steps");
  // A link to a topic opens that topic's list.
  await page.goto("/exam-4-test#topic-T5");
  await page.getByRole("region", { name: "Substitution", exact: true }).getByRole("link", { name: /Review sheet 14/ }).click();
  await expect(page).toHaveURL(/\/practice\/T5-p14\?x=1$/);
  await expect(page.getByRole("heading", { level: 1, name: "Review sheet 14" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Exam 4 Test" })).toHaveAttribute("aria-current", "page");

  const box = page.getByRole("textbox", { name: "Your final answer" });
  await box.fill("sin(θ) - sin(θ)^2/3 + C");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Not yet.")).toBeVisible();
  await box.fill("sinθ - sin^3θ/3 + C");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Right.", { exact: true })).toBeVisible();
  await shot(page, "1440_practice_check");
  await axe(page, "/practice/T5-p14?x=1");

  // The walk-through card lists its steps; Lost starts it.
  await expect(page.getByRole("region", { name: "Stuck? Walk through it" })).toBeVisible();
  await page.getByRole("button", { name: /^Lost/ }).click();
  await expect(page).toHaveURL(/\/practice\/5\.5-276\?w=T5-p14&k=0$/);
  await expect(page.getByText("Walking through Review sheet 14: step 1 of 3")).toBeVisible();
  await shot(page, "1440_walk_step1");
  await axe(page, "walk-through step 1");
  await page.getByRole("button", { name: /^Got it/ }).click();
  await expect(page).toHaveURL(/\?w=T5-p14&k=1$/);
  await page.getByRole("button", { name: /^Got it/ }).click();
  await expect(page).toHaveURL(/\?w=T5-p14&k=2$/);
  await page.getByRole("button", { name: /^Shaky/ }).click();
  // Back to the problem it started from.
  await expect(page).toHaveURL(/\/practice\/T5-p14\?x=1$/);
});

test("true or false: pick, see why, move on", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Tf", "Picker");
  await page.goto("/practice/T8-tf2?x=1");
  await expect(page.getByRole("heading", { level: 1, name: "True or false 2" })).toBeVisible();
  // No answer or worked solution before the pick.
  await expect(page.getByRole("button", { name: /Reveal Answer/ })).toHaveCount(0);
  await page.getByRole("button", { name: "True", exact: true }).click();
  await expect(page.getByText("Not quite.")).toBeVisible();
  // The reason shows, and Previous/Next (which skip without saving) step aside for the button that saves.
  await expect(page.getByText(/is undefined for/).first()).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Problems in this list" })).toHaveCount(0);
  await shot(page, "1440_tf_wrong");
  await axe(page, "/practice/T8-tf2?x=1 after a pick");
  // Wrong goes into the walk-through.
  await page.getByRole("button", { name: "Walk through it" }).click();
  await expect(page).toHaveURL(/\?w=T8-tf2&k=0$/);

  await page.goto("/practice/T8-tf5?x=1");
  await page.getByRole("button", { name: "True", exact: true }).click();
  await expect(page.getByText("Right.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/\/practice\/T8-tf6\?x=1$/);
});

test("a quick mock exam from start to results, with a self-mark", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Mo", "Mock");
  await page.goto("/exam-4-test/mock");
  await expect(page.getByRole("heading", { level: 1, name: "Mock exam" })).toBeVisible();
  await shot(page, "1440_mock_start");
  await axe(page, "/exam-4-test/mock");
  await page.getByRole("button", { name: "Start a quick mock" }).click();
  await expect(page).toHaveURL(/\/exam-4-test\/mock\/[0-9a-f-]{36}$/);
  const nav = page.getByRole("navigation", { name: "Questions" });
  await expect(nav.getByRole("button")).toHaveCount(6);
  await expect(page.getByRole("region", { name: "Mock exam status" })).toContainText(/\d+:\d\d/);

  // Question 1 is a true/false statement; question 4 is the first problem.
  await page.getByRole("button", { name: "True", exact: true }).click();
  await expect(nav.getByRole("button", { name: "Question 1, answered" })).toBeVisible();
  await nav.getByRole("button", { name: /^Question 4/ }).click();
  await page.getByRole("textbox", { name: "Your final answer" }).fill("0");
  await expect(page.getByText("Saved")).toBeVisible();
  await shot(page, "1440_mock_running");
  await axe(page, "mock exam running");

  // Leaving and coming back keeps the run (and the clock).
  await page.goto("/exam-4-test");
  await expect(page.getByRole("heading", { name: "Your mock exam is still running" })).toBeVisible();
  await page.getByRole("link", { name: "Back to the mock exam" }).click();
  await expect(page.getByRole("navigation", { name: "Questions" }).getByRole("button", { name: "Question 1, answered" })).toBeVisible();

  await page.getByRole("region", { name: "Mock exam status" }).getByRole("button", { name: "Hand in" }).click();
  const dialog = page.getByRole("dialog", { name: "Hand in the mock exam?" });
  await expect(dialog).toContainText("You've answered 2 of 6");
  await dialog.getByRole("button", { name: "Hand in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Quick mock exam: results/ })).toBeVisible();
  await expect(page.getByText("Your score")).toBeVisible();
  await shot(page, "1440_mock_results");
  await axe(page, "mock results");

  // Mark question 4 partly right yourself.
  const q4 = page.locator(".result-card").nth(3);
  await q4.getByRole("button", { name: "Partly right" }).click();
  await expect(page.locator(".result-card").nth(3).getByRole("button", { name: "Partly right" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/exam-4-test");
  await expect(page.getByRole("link", { name: /Quick mock/ })).toBeVisible();
});

test("the light look passes axe on the new pages", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "mth_theme", value: "light", url: baseURL! }]);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Light", "Look");
  for (const url of ["/exam-4-test", "/practice/T7-p22?x=1", "/practice/T8-tf11?x=1", "/exam-4-test/mock"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await axe(page, `${url} (light)`);
  }
  await page.goto("/exam-4-test#topic-T7");
  await expect(page.getByRole("region", { name: "Area between curves", exact: true }).getByText("Hide the problems")).toBeVisible();
  await shot(page, "1440_hub_light");
});

test.describe("phone width (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

  test("no horizontal page scroll on the new pages; screenshots", async ({ page }) => {
    await signIn(page, "Phone", "Tester");
    for (const url of ["/dashboard", "/exam-4-test", "/practice/T5-p14?x=1", "/practice/5.5-276?w=T5-p14&k=0", "/practice/T8-tf2?x=1", "/exam-4-test/mock"]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      expect(await horizontalOverflow(page), `overflow on ${url}`).toBe(0);
      await shot(page, `390${url.replace(/[^a-z0-9]/gi, "_")}`);
    }
    // A topic's list, opened, still fits the width.
    await page.goto("/exam-4-test#topic-T5");
    await expect(page.getByRole("region", { name: "Substitution", exact: true }).getByText("Hide the problems")).toBeVisible();
    expect(await horizontalOverflow(page), "overflow on an opened topic").toBe(0);
    await page.goto("/exam-4-test/mock");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Start a quick mock" }).click();
    await expect(page).toHaveURL(/\/exam-4-test\/mock\/[0-9a-f-]{36}$/);
    await page.waitForLoadState("networkidle");
    expect(await horizontalOverflow(page), "overflow on the running mock").toBe(0);
    await shot(page, "390_mock_running");
  });
});

test("the admin switch hides the Exam 4 Test, and brings it back", async ({ browser, baseURL }) => {
  // Two separate sign-ins (axe needs pages from their own contexts).
  const adminContext = await browser.newContext({ baseURL });
  const studentContext = await browser.newContext({ baseURL });
  const admin = await adminContext.newPage();
  await adminSignIn(admin, E2E_ADMIN_CODE);
  await admin.goto("/admin/settings");
  const form = admin.getByRole("region", { name: "Exam 4 Test" });
  await expect(form.getByLabel("Exam length (min)")).toHaveValue("120");
  await axe(admin, "/admin/settings");
  await form.getByLabel(/Students see the Exam 4 Test/).uncheck();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByText(/Saved\./)).toBeVisible();

  const student = await studentContext.newPage();
  await signIn(student, "Switch", "Off");
  await expect(student.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Exam 4 Test" })).toHaveCount(0);
  await expect(student.getByRole("region", { name: "Exam 4 Test" })).toHaveCount(0);
  await student.goto("/exam-4-test");
  await expect(student.getByText("The Exam 4 Test is turned off right now.")).toBeVisible();

  await form.getByLabel(/Students see the Exam 4 Test/).check();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByText(/Saved\./)).toBeVisible();
  await student.goto("/dashboard");
  await expect(student.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Exam 4 Test" })).toBeVisible();
  await adminContext.close();
  await studentContext.close();
});
