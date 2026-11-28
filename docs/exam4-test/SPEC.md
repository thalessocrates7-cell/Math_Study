# Exam 4 Test: specification and hand-off

Status on **2026-11-28 (Sat)**:
- All three stages are built: problems with true/false and walk-throughs, the mock exam, and the score predictor.
- The work sits on the local branch `exam-4-test`, uncommitted, and is not live. Pushing `main` deploys it and runs migration 0004 on the live Neon database, so it needs the owner's OK and a backup first (see Release).
- The exam is **Wed 2026-12-02**.

The approved plan is `~/.claude/plans/yes-that-one-i-compiled-russell-of-8e09d107-8915-4653-a339-f592f87b1c8f.md`. This file records what was actually built, where it differs from the plan, and how to extend it.

## What it is

A section inside **Integration Review** (preparation `exam4`) that tests a student on Exam 4 as the instructor will set it.

**The real exam:**
- About 2 hours, no calculator.
- About 10 free-response problems with partial credit.
- A true/false section of 5–10 statements (circle T or F) worth about 15% of the points.

**Sources:**
- The instructor's review sheet: `Downloads\Exam 4 Review Problems MTH 263 Fall 2026.pdf`, 23 problems.
- Harder exam-style problems written for this site. The owner says the instructor's exams are harder than the sheet. No past exams were available, so the difficulty is a judgment call.
- 32 original true/false statements.

**Pages:**
- `/exam-4-test`, the hub:
  - "Next best problem" (the one primary action).
  - The score predictor.
  - Eight topic cards. Each card's list folds away, and a `#topic-T5` link opens it.
  - The mock exam history.
- `/practice/<id>?x=1`: a test problem in the normal practice workspace, with "Check your final answer", "Walk me through it" and the topic pager.
- `/practice/<step>?w=<item>&k=<n>`: step n of an item's walk-through (easier existing problems, easiest first).
- `/exam-4-test/mock` (choose a length), then `/exam-4-test/mock/<runId>` (the timed run, then its results).
- `/admin/settings`, "Exam 4 Test" card: the on/off switch (default on) and the exam format.
- The Dashboard shows a test card with the predicted score. The sidebar gets an "Exam 4 Test" item. The phone tab bar is unchanged: phones reach the test from the Dashboard card.

## Content

**Topics.** All in `content/exam-4-test.ts` (`TEST_TOPICS`, `TEST_ITEMS`, `TEST_SECTIONS`).

| Section | Topic | Review sheet problems | Items |
|---|---|---|---|
| T1 | Antiderivatives and initial-value problems | 1 | 1 review + 4 exam-style |
| T2 | Riemann sums and sigma notation | 2, 3, 4 | 3 + 5 |
| T3 | Definite integrals: geometry, symmetry, absolute value | 5, 6, 7, 8, 11 | 5 + 5 |
| T4 | The Fundamental Theorem and average value | 9, 10 | 2 + 6 |
| T5 | Substitution | 12, 13, 14, 15, 16, 21 | 6 + 7 |
| T6 | Logarithms and exponentials | 17, 18, 19, 20 | 4 + 7 |
| T7 | Area between curves (6.1; not elsewhere on the site) | 22, 23 | 2 + 8 |
| T8 | True or false | none | 32 statements |

That is 97 items: 23 review-sheet, 42 exam-style and 32 true/false.

**Ids and storage:**
- `T5-p14` is review-sheet problem 14, `T5-v3` is exam-style problem 3, and `T8-tf4` is true/false statement 4.
- The problems are in `content/problems/test-t1.ts` … `test-t8.ts` (88 new problem rows) and are seeded as sections T1–T8 of kind `"test"`.
- Nine review-sheet problems were already on the site, so their test items point at the existing ids: 4.10-501, 5.1-13, 5.2-81, 5.3-195, 5.5-293, 5.5-297, 5.5-279, 5.7-413 and 5.6-355.
- Review-sheet problems copied from the PDF have `source: "professor"` and keep the sheet's wording. Problems 14, 17, 18 and 19 are bare integrals on the sheet too.

**Typos on the review sheet**, handled honestly in the solutions:
- **Problem 8:** the sheet gives A = π, but A = 2. A − B = π/2 still holds, and the solution says so.
- **Problem 10:** the intended answer is −1/2. Read literally as printed it is −1, and the answer check accepts both.

**Each item** in `TEST_ITEMS` has:
- `topic`, `kind` (`review` / `exam` / `tf`) and `sheet` (its number on the review sheet).
- `walk`: 1–3 existing problem ids from 4.10–5.7, or the T7 ladder, easiest first.
- `key`, an answer key for "Check your final answer" and the mock, one of:
  - `{type: "number", value, accept?}`
  - `{type: "function", expr, domain?}`
  - `{type: "antiderivative", expr, var?, domain?}`
  - `{type: "tf", truth}`

  Four items have no key and are checked by the student: T2-p4, T3-p8, T3-v4 and T4-v4.

**Checks:**
- Every problem has hints, an answer, worked steps and a SymPy `check`; `npm run content:check` must report 0 failed.
- `tests/exam4-test.test.ts` also checks:
  - every key agrees with its problem's SymPy check
  - every walk-through id exists in `exam4`
  - every true/false answer starts with the right word
  - the sheet numbers are exactly 1–23

**To add a problem:**
1. Add it to the topic's `test-t#.ts` with a SymPy check.
2. Add an entry to `TEST_ITEMS` with a walk-through and a key.
3. Run `npm run content:check` and `npx vitest run tests/exam4-test.test.ts`.

The production seed inserts new rows but never rewrites existing ones without `--force`, so a later fix to an existing problem's text needs `npm run db:seed -- --force` against the database.

## Practice flow

- **Context from the address:** `src/lib/exam4-test.ts`, `parseTestContext`.
  - `?x=1` marks a test item; any T#- problem counts as one.
  - `?w=<item>&k=<step>` marks a walk-through step.
  - An `item` parameter means a Review Queue visit, so there is no test context.
- **The rating action** receives the context as a token (`"x"` or `"w:<item>:<step>"`). The server checks the token against the problem before using it (`contextFromToken`).
- **After a rating** (`nextInTest`):
  - A walk-through step goes to the next step, then back to the item.
  - Lost on a test item opens walk-through step 1, and no random easier problem is scheduled.
  - Otherwise the next item in the same topic opens. At the end of a topic, the student goes back to the topic on the hub (`/exam-4-test#topic-T#`).
- **True/false** (`src/components/exam4/TrueFalse.tsx`):
  - There is no Reveal Answer or worked solution before the pick.
  - After the pick, the page says whether it was right and why.
  - One button saves the rating. A right pick saves Got it, or Shaky if "I guessed" is ticked. A wrong pick saves Lost and opens the walk-through.
- **Answer checking.** Two files, with no new dependency:
  - `src/lib/math-expr.ts` is a small parser and evaluator. It handles implicit multiplication, `|x|`, `sin^2(x)`, `sin^-1`, π, θ, √, superscripts, and `ln`/`log`. Variables are x, t, θ, u and y.
  - `src/lib/grade.ts` grades numerically. Numbers accept exact forms or roundings to at least 3 significant digits. Antiderivatives are compared up to a constant, with a "+ C" reminder. Functions must match at 11 points.

  Input it can't read is reported as such and never marked wrong.
- **Kept out of the planner:**
  - Sections of kind `test` are excluded by `plannedProblemIds` (`src/server/prep.ts`) and `ne(sections.kind, 'test')` (`src/server/model.ts`). Study sessions, the Daily Challenge, look-backs and section progress never pick test problems.
  - The **Review Queue does** include them, by design.

## Mock exam

- **Lengths:**
  - Full: the admin's format, by default 120 min, 10 problems and 8 true/false.
  - Quick: 30 min, 3 problems and 3 true/false (`QUICK_MOCK`).
- **Composition** (`src/lib/mock.ts`, `composeMock`, seeded per run):
  - True/false comes first, then the problems topic by topic.
  - Every topic gets a problem when there is room. The rest go by the largest shortfall against each topic's share of the review sheet.
  - About 30% of the problems come from the review sheet. Problems the student hasn't seen are preferred.
- **Points:** the true/false share (default 15%) is split equally among the statements, and the rest equally among the problems.
- **Server rules** (`src/server/exam4-test.ts`):
  - The deadline is stored with the run, so a reload or leaving keeps the clock.
  - Answers autosave, with a 5-second grace after the deadline.
  - Starting while a run is open returns that run.
  - Handing in records the earlier of now and the deadline.
- **Results:**
  - Typed answers and true/false are graded automatically. Free-response answers can be overruled with a self-mark: right, partly (half credit) or wrong.
  - Each question shows the answer, the worked solution and a walk-through link.
- **Deviation from the plan:** mock misses are **not** added to the Review Queue. Review items assume a practice rating and attempt. Misses are covered instead by the results page's walk-throughs and by the predictor's next best problem.

## Score predictor (for fun)

The predictor is `src/lib/predictor.ts`, pure and unit-tested. Every constant is in `PREDICTOR` so it can be retuned.

**Evidence for each topic**, each piece scored in [0, 1]:
- **Ratings:** Got it 0.9, Shaky 0.5, Lost 0.1.
- **Help used:** each hint is −0.15 (at most −0.3). A revealed answer caps the score at 0.4; the worked solution caps it at 0.3.
- **Weights by source:** exam-style 1.5, review sheet 1, true/false 1, regular 4.10–5.7 problems 0.5. Mock answers count ×1.3.
- **Recency:** the half-life is 4 days.
- **Professor is harder:** review-sheet and regular evidence is lowered by 0.1.

**Prior:**
- Past exam scores entered on the hub (later exams weigh more), or 0.68.
- They are turned into a per-problem skill by inverting the scoring (`skillFromScore`), so a student who averaged 81% is predicted near 81% before any practice.
- The prior's strength is 3, and each topic has a Beta posterior.

**The simulated exam:**
- Partial credit gives a wrong free-response problem 0.35 of its points.
- A true/false guess is right half the time.
- Pace comes from clean solves (at least 3 samples): problems the student wouldn't reach in time earn 0.
- **Night-before check-in:**

  | Sleep | Points |
  |---|---|
  | Under 5 h | −4 |
  | Under 7 h | −2 |

  | Stress (1–5) | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Points | +1 | 0 | 0 | −1 | −2 |

  The total is capped at ±5.
- 2,000 seeded simulations give the median and the 10th–90th percentile band.

**Output:** the median, the band and a grade letter. It also shows "where your next points are": the gain if a topic reached mastery. That list orders the next best problem.

**Sample results:**

| Student | Prediction |
|---|---|
| No data | 68% (54–81) |
| Past exams 78 / 85 / 80 | 81% |
| Review sheet done, weak in substitution | 70% |
| The same, after a bad night | 65% |

## Settings and data

- **Admin settings:**
  - `settings.test_settings` (jsonb overrides) holds the switch and the format.
  - `src/lib/test-settings.ts` holds the defaults and limits: minutes 10–300, problems 1–30, true/false 0–30, true/false share 0–60%.
  - When the switch is off, the hub says the test is turned off and the sidebar and Dashboard card disappear.
- **Student data:** `students.test_profile` (jsonb) holds past scores (0–110), sleep (0–16 h) and stress (1–5).
- **Migration** `drizzle/0004_exam4_test.sql`, additive only:
  - adds `section_kind` value `test`
  - creates the `mock_runs` table
  - adds `settings.test_settings` and `students.test_profile`, both default `{}`
- **Upgrade test (2026-11-28):**
  1. Built a database with `main`'s code (migrations 0000–0003, `main`'s seed, two students with ratings, help used, a note and a Final Exam rating).
  2. Opened it with this branch.
  3. Results:
     - Every old row was unchanged, and the only new rows were 8 sections and 88 problems.
     - The regular pages' numbers (both preparations) were identical.
     - The new features worked for the old students.

  The scripts live in the session scratchpad (`upgrade/`) and are not part of the repo.

## Tests

- **Unit:** `tests/exam4-test.test.ts`, `tests/grade.test.ts` and `tests/predictor.test.ts`. The full suite has 176 passing.
- **End to end:** `e2e/10-exam4-test.spec.ts` covers:
  - the hub, its folding lists and `#topic` opening
  - check, then Lost, then the walk-through and back
  - true/false
  - a quick mock with a self-mark
  - axe in both looks, 390 px with no sideways scroll, and the admin switch

  Screenshots go to `test-results/exam4-review/`. Run the e2e specs in groups, one server at a time: 1+2, 1+3, 5–9, 4 and 10.
- **Also passing:** `npx tsc --noEmit`, `npx next build`, `npm run contrast` and `npm run content:check`.

## Release

1. **Review locally:**
   - Build with `npx next build`.
   - Start with `$env:PGLITE_DIR="$env:TEMP\mth263-exam4-review"; npx next start -p 3280` and open http://localhost:3280. The local database migrates and seeds itself.
2. **Back up**, with the owner's OK: a CSV export from `/admin` and a Neon branch.
3. **Commit and merge** `exam-4-test` into `main`, then push. Vercel runs `scripts/migrate.ts` (0004) and the seed. `vercel.json` disables preview builds for `exam-4-test`.
4. **Check the live site:**
   - Signed out: the pages answer and the protected pages redirect.
   - Then the owner checks signed in.

## Ideas for later

- Add mock misses to the Review Queue (this needs a review reason that doesn't assume a practice rating).
- More exam-style problems for T2 and T4, and a second set of true/false statements.
- A printable mock exam to work on paper, with the answer key on a separate page.
- Calibrate the predictor against real Exam 4 scores after Dec 2. Retune `PREDICTOR.partialCredit`, `professorPenalty` and the prior.
- Time per question on the results page (the runner already records it in the answers as `seconds`).
