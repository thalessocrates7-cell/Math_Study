import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN_CODE } from "../playwright.config";
import { adminSignIn, horizontalOverflow, signIn } from "./helpers";

/**
 * The Final Exam Test (/final-exam/test): reached from the Final Exam's Dashboard and sidebar, the
 * hub, an Exam 1 review problem with "Check your final answer", Lost into its walk-through and back,
 * a true/false statement, a quick mock exam kept apart from the Exam 4 Test's, the admin switch, and
 * axe + phone width in both looks. Screenshots go to test-results/final-test-review.
 */
const SHOTS = "test-results/final-test-review";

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

/** The sidebar's "Final Exam Test" item. */
const sideItem = (page: Page) => page.locator(".sidebar").getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Final Exam Test" });

test.describe.configure({ mode: "serial" });

test("the hub: reached from the Final Exam's Dashboard and sidebar; next best problem, predictor, every topic", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Fiona", "Finalwell");
  const side = page.locator(".sidebar");
  // The regular sidebar keeps only the Exam 4 Test; the Final Exam's sidebar has the Final Exam Test.
  await expect(sideItem(page)).toHaveCount(0);
  await side.getByRole("link", { name: "Final Exam", exact: true }).click();
  await expect(page).toHaveURL(/\/final-exam$/);
  await expect(side.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveText(["Dashboard", "Study Plan", "Review Queue", "My Progress", "Final Exam Test"]);

  const card = page.getByRole("region", { name: "Final Exam Test" });
  await expect(card).toContainText("Predicted");
  await expect(card).toContainText("0 of 130 tried");
  await shot(page, "1440_final_dashboard");
  await card.getByRole("link", { name: "Open the Final Exam Test" }).click();
  await expect(page).toHaveURL(/\/final-exam\/test$/);
  await expect(page.getByRole("heading", { level: 1, name: "Final Exam Test" })).toBeVisible();
  await expect(sideItem(page)).toHaveAttribute("aria-current", "page");

  // A new student starts where a full final puts the most points: differentiation rules (two problems).
  const next = page.getByRole("region", { name: /^Exam-style 1, Differentiation rules$/ });
  await expect(next).toContainText("Differentiation rules is where the most points are right now");
  await expect(page.getByText(/likely \d+–\d+%/).first()).toBeVisible();
  await expect(page.getByRole("img", { name: /Predicted score \d+%/ })).toBeVisible();
  for (const t of [
    "Limits and continuity",
    "The precise definition of a limit (ε–δ and ε–N)",
    "Differentiation rules",
    "Optimization",
    "Substitution, logs and exponentials, and area between curves",
    "True or false",
  ]) {
    await expect(page.getByRole("heading", { level: 3, name: t })).toBeVisible();
  }

  // Each topic's list starts folded and says which review-sheet problems it holds.
  const f1 = page.getByRole("region", { name: "Limits and continuity", exact: true });
  await expect(f1).toContainText("Exam 1 review problems 2, 3, 4, 5, 6, 7, 8, 9, 10, 11.");
  await expect(f1.getByRole("link", { name: /Exam 1 review 2/ })).toBeHidden();
  await f1.getByText("Show the 14 problems").click();
  await expect(f1.getByRole("link", { name: /Exam 1 review 2/ })).toBeVisible();
  await expect(f1.getByRole("link", { name: /Exam-style 4/ })).toBeVisible();
  await expect(page.getByRole("region", { name: /^Antiderivatives, Riemann sums/ })).toContainText("Exam 4 review problems 1, 2, 3");

  // The predictor asks for all four earlier exams.
  await page.getByText("Tune the prediction").click();
  for (const n of [1, 2, 3, 4]) await expect(page.getByLabel(`Exam ${n}`, { exact: true })).toBeVisible();
  await shot(page, "1440_hub");
  await axe(page, "/final-exam/test (stygian)");
});

test("an Exam 1 review problem: check the answer, Lost opens the walk-through, its steps lead back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Walker", "Finalsteps");
  // A link to a topic opens that topic's list.
  await page.goto("/final-exam/test#topic-F1");
  await page.getByRole("region", { name: "Limits and continuity", exact: true }).getByRole("link", { name: /Exam 1 review 9/ }).click();
  await expect(page).toHaveURL(/\/final-exam\/practice\/F1-e1r9\?x=1$/);
  await expect(page.getByRole("heading", { level: 1, name: "Exam 1 review 9" })).toBeVisible();
  await expect(sideItem(page)).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("From the instructor's Review Problems for Exam #1 (Problem 9).")).toBeVisible();

  const box = page.getByRole("textbox", { name: "Your final answer" });
  await box.fill("1/2");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Not yet.")).toBeVisible();
  await box.fill("-1/2");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByText("Right.", { exact: true })).toBeVisible();
  await shot(page, "1440_practice_check");
  await axe(page, "/final-exam/practice/F1-e1r9?x=1");

  // The walk-through uses the Final Exam's own chapter questions, and stays in the Final Exam's pages.
  await expect(page.getByRole("region", { name: "Stuck? Walk through it" })).toBeVisible();
  await page.getByRole("button", { name: /^Lost/ }).click();
  await expect(page).toHaveURL(/\/final-exam\/practice\/2-226\?w=F1-e1r9&k=0$/);
  await expect(page.getByText("Walking through Exam 1 review 9: step 1 of 2")).toBeVisible();
  await expect(sideItem(page)).toHaveAttribute("aria-current", "page");
  await shot(page, "1440_walk_step1");
  await axe(page, "walk-through step 1");
  await page.getByRole("button", { name: /^Got it/ }).click();
  await expect(page).toHaveURL(/\/final-exam\/practice\/2-227\?w=F1-e1r9&k=1$/);
  await page.getByRole("button", { name: /^Shaky/ }).click();
  // Back to the problem it started from.
  await expect(page).toHaveURL(/\/final-exam\/practice\/F1-e1r9\?x=1$/);
});

test("true or false: pick, see why, move on", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Tf", "Finalpicker");
  await page.goto("/final-exam/practice/F10-tf10?x=1");
  await expect(page.getByRole("heading", { level: 1, name: "True or false 10" })).toBeVisible();
  // No answer or worked solution before the pick.
  await expect(page.getByRole("button", { name: /Reveal Answer/ })).toHaveCount(0);
  await page.getByRole("button", { name: "True", exact: true }).click();
  await expect(page.getByText("Not quite.")).toBeVisible();
  // The reason shows, and Previous/Next (which skip without saving) step aside for the button that saves.
  await expect(page.getByText(/The two sides disagree/).first()).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Problems in this list" })).toHaveCount(0);
  await shot(page, "1440_tf_wrong");
  await axe(page, "/final-exam/practice/F10-tf10?x=1 after a pick");
  // Wrong goes into the walk-through.
  await page.getByRole("button", { name: "Walk through it" }).click();
  await expect(page).toHaveURL(/\/final-exam\/practice\/2-217\?w=F10-tf10&k=0$/);

  await page.goto("/final-exam/practice/F10-tf2?x=1");
  await page.getByRole("button", { name: "True", exact: true }).click();
  await expect(page.getByText("Right.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/\/final-exam\/practice\/F10-tf3\?x=1$/);
});

test("a quick mock exam from start to results, kept apart from the Exam 4 Test's", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Mo", "Finalmock");
  await page.goto("/final-exam/test/mock");
  await expect(page.getByRole("heading", { level: 1, name: "Mock exam" })).toBeVisible();
  await expect(page.getByText(/Every topic from all four chapters/)).toBeVisible();
  await shot(page, "1440_mock_start");
  await axe(page, "/final-exam/test/mock");
  await page.getByRole("button", { name: "Start a quick mock" }).click();
  await expect(page).toHaveURL(/\/final-exam\/test\/mock\/[0-9a-f-]{36}$/);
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

  // The Exam 4 Test has no running mock: each test keeps its own.
  await page.goto("/exam-4-test");
  await expect(page.getByRole("heading", { level: 1, name: "Exam 4 Test" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your mock exam is still running" })).toHaveCount(0);
  // Leaving and coming back keeps the run (and the clock).
  await page.goto("/final-exam/test");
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
  await page.goto("/final-exam/test");
  await expect(page.getByRole("link", { name: /Quick mock/ })).toBeVisible();
  await page.goto("/exam-4-test");
  await expect(page.getByRole("link", { name: /Quick mock/ })).toHaveCount(0);
});

test("the light look passes axe on the new pages", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "mth_theme", value: "light", url: baseURL! }]);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await signIn(page, "Light", "Finallook");
  for (const url of ["/final-exam", "/final-exam/test", "/final-exam/practice/F7-v1?x=1", "/final-exam/practice/F10-tf11?x=1", "/final-exam/test/mock"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await axe(page, `${url} (light)`);
  }
  await shot(page, "1440_mock_start_light");
  await page.goto("/final-exam/test#topic-F7");
  await expect(page.getByRole("region", { name: "Optimization", exact: true }).getByText("Hide the problems")).toBeVisible();
  await shot(page, "1440_hub_light");
  await page.goto("/final-exam/practice/F7-v1?x=1");
  await shot(page, "1440_practice_light");
});

for (const look of ["stygian", "light"] as const) {
  test.describe(`phone width (390px), ${look}`, () => {
    test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

    test("no horizontal page scroll on the new pages; screenshots", async ({ page, context, baseURL }) => {
      if (look === "light") await context.addCookies([{ name: "mth_theme", value: "light", url: baseURL! }]);
      await signIn(page, "Phone", look === "light" ? "Finallight" : "Finaldark");
      const pages = [
        "/final-exam",
        "/final-exam/test",
        "/final-exam/practice/F1-e1r9?x=1",
        "/final-exam/practice/2-226?w=F1-e1r9&k=0",
        "/final-exam/practice/F2-v4?x=1",
        "/final-exam/practice/F6-v1?x=1",
        "/final-exam/practice/F10-tf10?x=1",
        "/final-exam/test/mock",
      ];
      for (const url of pages) {
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        expect(await horizontalOverflow(page), `overflow on ${url}`).toBe(0);
        await shot(page, `390_${look}${url.replace(/[^a-z0-9]/gi, "_")}`);
      }
      // A topic's list, opened, still fits the width (the ε–δ topic has the longest formulas).
      await page.goto("/final-exam/test#topic-F2");
      await expect(page.getByRole("region", { name: /^The precise definition of a limit/ }).getByText("Hide the problems")).toBeVisible();
      expect(await horizontalOverflow(page), "overflow on an opened topic").toBe(0);
      await shot(page, `390_${look}_topic_F2_open`);
      await page.goto("/final-exam/test/mock");
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: "Start a quick mock" }).click();
      await expect(page).toHaveURL(/\/final-exam\/test\/mock\/[0-9a-f-]{36}$/);
      await page.waitForLoadState("networkidle");
      expect(await horizontalOverflow(page), "overflow on the running mock").toBe(0);
      await shot(page, `390_${look}_mock_running`);
    });
  });
}

test("the admin switch hides the Final Exam Test and leaves the Exam 4 Test alone", async ({ browser, baseURL }) => {
  // Two separate sign-ins (axe needs pages from their own contexts).
  const adminContext = await browser.newContext({ baseURL });
  const studentContext = await browser.newContext({ baseURL });
  const admin = await adminContext.newPage();
  await adminSignIn(admin, E2E_ADMIN_CODE);
  await admin.goto("/admin/settings");
  const form = admin.getByRole("region", { name: "Final Exam Test" });
  await expect(form.getByLabel("Exam length (min)")).toHaveValue("120");
  await axe(admin, "/admin/settings");
  await form.getByLabel(/Students see the Final Exam Test/).uncheck();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByText(/Saved\./)).toBeVisible();

  const student = await studentContext.newPage();
  await signIn(student, "Switch", "Finaloff");
  await expect(student.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Exam 4 Test" })).toBeVisible();
  await student.goto("/final-exam");
  await expect(student.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Final Exam Test" })).toHaveCount(0);
  await expect(student.getByRole("region", { name: "Final Exam Test" })).toHaveCount(0);
  await student.goto("/final-exam/test");
  await expect(student.getByText("The Final Exam Test is turned off right now.")).toBeVisible();

  await form.getByLabel(/Students see the Final Exam Test/).check();
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByText(/Saved\./)).toBeVisible();
  await student.goto("/final-exam");
  await expect(student.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Final Exam Test" })).toBeVisible();
  await adminContext.close();
  await studentContext.close();
});
