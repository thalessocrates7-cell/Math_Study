# Final Exam Test: specification and hand-off

Status: **live on `main` since 2026-12-07** (Practice Finals 1–4; Finals 5–8 are content still to add).
- Commits: `805d9f3` (the Exam 4 Test's code shared through a `TestDef`, migration 0005), `380cefd` (the 130 items and their unit tests), `f9113c4` (the pages' fixes and browser tests), then the practice finals: `ac9c20f` (blueprint, Finals 1–4, rubrics, migration 0006), `f6b8b11` (the engine) and `ed1d7f7` (the pages). See "Practice finals" below.
- The Final is **Mon 2026-12-14, 2:00 PM ET**, cumulative over Chapters 2–5 plus 6.1.
- The approved plan is `~/.claude/plans/c-users-thale-downloads-attach-tranquil-lantern-of-cba7c8b3-217d-4607-9df9-093b1ebc4e52.md`. This file records what was built, where it differs from the plan, and how to extend it. The Exam 4 Test's spec (`docs/exam4-test/SPEC.md`) describes the shared machinery in more depth: answer checking, the mock exam's rules and the predictor's constants.

## What it is

The Exam 4 Test's structure, for the Final, inside the **Final Exam** environment (preparation `final`).

**The real exam (assumed):** the same format as Exam 4 until the owner says otherwise: about 2 hours, no calculator, about 10 free-response problems with partial credit, and 5–10 true/false statements worth about 15%. The admin can change it in `/admin/settings`, "Final Exam Test" card.

**Sources:**
- The instructor's Exam 1 review sheet: `Downloads\Exam 1 Review Problems.pdf`, 13 problems, copied word for word.
- The instructor's Exam 4 review sheet: its 23 problems, copied from the Exam 4 Test under the Final's ids (`content/problems/exam4-sheet.ts`), so the text has one source and the keys can't drift apart.
- The owner's graded Exam 3 (`Downloads\attachments.zip`, five photos): Problems 3, 4 and 5 are used as **models**, not copied: the same setup and wording, new numbers. The originals are not on the site, because the instructor's outline says exams are "based on exams given in previous semesters" and anyone who types a name can open the site. Say "post them as-is" to add the originals.
  - Problem 5 (ε–N, the owner scored 0) → `F2-v4`: lim (1 − 2x)/√(x² + 11) = −2, ε = 0.1, N = 17.
  - Problem 4 (extrema and inflection of 2 ln x / x) → `F6-v1`: f(x) = 4 ln x / x².
  - Problem 3 (netted open cylinder, 1230 in³) → `F7-v1`: an open-top cylinder holding 216π cm³.
- 54 exam-style problems and 40 true/false statements written for this site.
- **Not used:** the ChatGPT "Calculus Exam Practice Package.pdf" in Downloads. It has wrong answers (it calls the maximum of 2 ln x / x a minimum and puts the inflection point at 1.56), misreads Problem 3, and adds Calculus II topics.
- L'Hôpital's Rule stays out, as in the Final pool.

**Pages:**
- `/final-exam/test`, the hub: the next best problem, the score predictor, ten topic cards (each list folds away; `#topic-F6` opens one) and the mock exam history.
- `/final-exam/practice/<id>?x=1`: a test problem in the practice workspace, with "Check your final answer", "Walk me through it" and the topic pager.
- `/final-exam/practice/<step>?w=<item>&k=<n>`: step n of an item's walk-through. Every step is a Final Exam problem, so the student never leaves the Final Exam's pages.
- `/final-exam/test/mock`, then `/final-exam/test/mock/<runId>`: the timed run, then its results.
- The Final Exam's Dashboard shows a "Final Exam Test" card with the predicted score. Its sidebar gets a "Final Exam Test" item (the regular sidebar keeps the Exam 4 Test). The phone tab bar is unchanged: phones reach the test from the Dashboard card.
- `/admin/settings`, "Final Exam Test" card: the on/off switch (default on) and the format. It is separate from the Exam 4 Test's.

## Content

All in `content/final-test.ts` (`FINAL_TEST_TOPICS`, `FINAL_TEST_ITEMS`, `FINAL_TEST_SECTIONS`, `FINAL_WEIGHTS`, `FINAL_TEST`); the problems are in `content/problems/final-test-f1.ts` … `final-test-f10.ts`.

| Section | Topic | Instructor's problems | Exam-style | Weight |
|---|---|---|---|---|
| F1 | Limits and continuity | Exam 1 review 2–11 | 4 | 0.14 |
| F2 | The precise definition of a limit (ε–δ and ε–N) | Exam 1 review 1 | 5 | 0.10 |
| F3 | The derivative: definition, tangent lines and rates | Exam 1 review 12–13 | 5 | 0.10 |
| F4 | Differentiation rules | none | 10 | 0.16 |
| F5 | Related rates, linear approximation and Newton's method | none | 7 | 0.08 |
| F6 | Extrema, the Mean Value Theorem and the shape of a graph | none | 8 | 0.10 |
| F7 | Optimization | none | 6 | 0.07 |
| F8 | Antiderivatives, Riemann sums and the Fundamental Theorem | Exam 4 review 1–11 | 4 | 0.12 |
| F9 | Substitution, logs and exponentials, and area between curves | Exam 4 review 12–23 | 5 | 0.13 |
| F10 | True or false | none | 40 statements, 10 per chapter, 20 true | |

That is **130 items**: 36 instructor's problems, 54 exam-style problems and 40 true/false (the plan said 124; F4 and F10 grew so that five full mocks pass before anything repeats). The weights give each exam's material about a quarter of the free-response points (Exam 1: F1–F2, Exam 2: F3–F4, Exam 3: F5–F7, Exam 4: F8–F9).

**Ids:** `F1-e1r9` is Exam 1 review problem 9, `F8-e4r1` is the copy of Exam 4 review problem 1, `F6-v1` is exam-style problem 1 of F6, and `F10-tf12` is true/false statement 12. `src/lib/ids.ts` accepts them.

**Each item** has a topic, a kind (`review` / `exam` / `tf`), a sheet number and sheet name for the instructor's problems, a credit line where the source needs one, a walk-through and, where there is one final answer, a key:
- 64 of the 90 free-response items have a key (45 numbers, 13 functions, 6 antiderivatives).
- 26 are multi-part or proofs and are checked by the student: F1-e1r2, F1-e1r8, F1-e1r10, F1-e1r11, F1-v2, F1-v4, F2-e1r1, F2-v1, F2-v2, F3-e1r13, F3-v3, F3-v4, F3-v5, F4-v8, F5-v5, F6-v1, F6-v2, F6-v4 to F6-v8, F7-v1, F8-e4r4, F8-e4r8 and F8-v4.
- Walk-throughs: 1–3 steps, easiest first. 202 of the 237 steps are the Final's own chapter questions (79 different ones, 2-208 … 5-463); the other 35 are this test's easier items, where the chapter questions don't reach (ε–N, related rates, optimization, inverse functions, area between curves). No step is a true/false statement.

**Credit lines** (shown under the problem):
- Exam 1 sheet: "From the instructor's Review Problems for Exam #1 (Problem 9). Hints and worked solutions are original to this site."
- Exam 4 sheet: the same, or, for a problem the sheet took from OpenStax, "Problem 1 of the instructor's Review Problems for Exam #4, adapted from OpenStax Calculus Volume 1, Section 4.10, Exercise 501 (CC BY-NC-SA 4.0)."
- Exam 3 models: "Modeled on Problem 5 of Exam 3: the same setup, with new numbers. Original to this site."
- Everything else: "Original exam-style problem (or true/false statement) written for this site's Final Exam Test."

**Checks:**
- Every problem has hints, an answer, worked steps and a SymPy `check` (219 checks, 15 of them manual for proofs and infinite limits). `npm run content:check`: 653 passed, 0 failed, 38 manual across 493 problems.
- Every statement, hint, answer and step renders with strict KaTeX.
- `tests/final-test.test.ts` checks: both sheets numbered exactly (1–13 and 1–23) on the right topics, the topic notes match, the Exam 4 copies equal the originals, sources and credits, walk-throughs, every key against its SymPy check (`tests/key-agrees.ts`, shared with the Exam 4 Test), the true/false keys and wording, the skill tags, the weights, five full mocks without a repeat, and the database flows.

**To add a problem:**
1. Add it to the topic's `final-test-f#.ts` with a SymPy check.
2. Add an entry to `FINAL_TEST_ITEMS` with a walk-through and, if it has one final answer, a key.
3. Run `npm run content:check` and `npx vitest run tests/final-test.test.ts`.

The production seed inserts new rows but never rewrites existing ones without `--force`.

## Practice flow

The same as the Exam 4 Test's (`src/lib/practice-test.ts`), keyed by the test:
- `?x=1` marks a test item, and any `F1-` … `F10-` problem counts as one; `?w=<item>&k=<step>` marks a walk-through step. The sidebar marks "Final Exam Test" as the current page for all of them (`src/lib/nav.ts`).
- Lost on an item opens walk-through step 1; the last step goes back to the item; Got it moves to the next item in the topic, and at the end of a topic back to `/final-exam/test#topic-F#`.
- True/false works as on the Exam 4 Test: no answer before the pick, then right or wrong and why, and one button that saves.
- **Kept out of the planner:** the Final's Study Plan, sessions, progress and coverage leave out kind `test` (`finalLists` in `src/server/progress.ts`), so they still count the 102 chapter questions. The Review Queue includes the test's problems, as on the Exam 4 Test.
- **First suggestion for a new student:** the hub picks the topic worth the most points first. On a practice final that is extrema and the shape of a graph (F6), which has no instructor's problems, so a new student starts at "Exam-style 1" there, and the reason given is the points. Where the top topic has instructor's problems (as on the Exam 4 Test), they come first with "Start with your instructor's own review problems."

## Practice finals

The Final's timed exams are a **fixed, numbered set** (Practice Final 1, 2, ...), the same for every student, so a student can retake one and compare. They replaced the random full mock on the Final (the quick mock stays). Finals 1–4 are built; Finals 5–8 are content still to add (`content/practice-finals.ts`), and nothing else changes when they arrive.

**Format** (`content/final-blueprint.ts`), the instructor's Exam 3 format doubled to 100 points:

| Part | Questions | Points | Calculator |
|---|---|---|---|
| I, True/False and Conceptual Questions | 8 true/false at ½, 4 conceptual at 1 | 8 | no |
| II, Applying the Concepts | 11 at 3–4 points, at least 2 read a graph | 42 | no |
| III, Applications | 8 at 5–7 points | 50 | yes |

31 questions, 100 points, 2 hours (`FINAL_FORMAT`: 120 min, the admin card sets only the length). About 13 points on limits, 20 on derivatives, 38 on applications of derivatives and 29 on integration.

- **Rotation:** each of the 31 slots has a family of concepts; families never share one, so no concept is on a final twice, and final n takes the n-th concept of each family, so a concept comes back later with a different question. No item is on two finals. `tests/practice-finals.test.ts` checks every final against the blueprint.
- **New items for them:** 16 conceptual "explain" questions (`F#-c#`, a 2,000-character answer box), 10 graph questions (`F#-g#`, a plot with filled and open dots, dashed curves and asymptotes), 14 more exam-style problems and 1 more true/false statement: **171 items** in all (36 instructor's, 68 exam-style, 10 graph, 16 conceptual, 41 true/false).
- **Rubrics** (`content/final-rubrics.ts`): every free-response and conceptual question has a checklist whose points add up to the question's points; sketch questions also have a model graph. After handing in, the student ticks the lines they earned (`markRubric`); a right auto-checked answer gets every line. True/false is ½ point or nothing.
- **Runs:** `mock_runs.kind = 'paper'` with `mock_runs.paper` (migration 0006). One open run per test, as before. Results show each question's points, points per part, the worked solution, the model graph and "Walk through it" where points were lost.
- **Prediction in points:** with practice finals, the predictor simulates one of them per run, question by question at its own points, and shows "about N / 100 points (likely low–high)", the expected points per part and the points each topic could add. The Exam 4 Test's predictor is unchanged.
- **Schedule** (`src/lib/practice-finals.ts`): one practice final per study day up to the Final, in order; a missed day moves the rest forward; the last study day before the Final is for review ("the points you lost"); spare days retake the lowest-scoring final; a final handed in or running today stays on today. A day with less study time than a final is flagged "short", with a link to the study times. On a practice-final day the Final's planner keeps up to 2 h 30 min free (the final plus 30 min to go over it), so the day's other work shrinks.
- **Where it shows:** the practice finals page (`/final-exam/test/mock`: the next one, all finals with best scores, the format, the schedule, the quick mock), the Final Exam Test page (the prediction in points, the schedule, "Points you lost in practice finals" with walk-through and practice links, the runs in points), the Final Dashboard card (today's or the next final, the prediction in points) and the Final Study Plan (the schedule at the top).
- **Points you lost:** every question on a handed-in final that missed points, judged by its latest marked run (a retake that earns them back takes it off), biggest loss first.

## Quick mock

- 30 min, 3 problems and 3 true/false, composed at random (`composeMock`): true/false first, then problems topic by topic, unseen first.
- **Kept apart from the Exam 4 Test's:** `mock_runs.preparation` (migration 0005), so a student can have one open run on each test; the hub, history and results only show the test's own runs.
- Everything else (server-kept deadline, autosave, hand-in, self-marking, results with worked solutions) is the Exam 4 Test's.

## Score predictor (for fun)

The Exam 4 Test's predictor (`src/lib/predictor.ts`) with the Final's topics and weights:
- **Four past-exam boxes** (Exams 1–4). Until the student saves the Final's own profile (`students.final_test_profile`), they start from the scores entered on the Exam 4 Test (Exams 1–3).
- **Evidence:** the Final Exam Test's own practice and mocks; the Final's chapter questions, by skill tag (`finalTopicOfRegular`, level "regular"); and the Exam 4 Test's work, mapped T1–T4 → F8, T5–T7 → F9, T8 → F10 (`FINAL_TEST.borrows`). Integration Review's other problems count through the Exam 4 Test's topics the same way. The Exam 4 Test never reads the Final's work.

## Settings and data

- **Migration** `drizzle/0005_final_test.sql`, additive only:
  - `mock_runs.preparation` (the existing enum, default `'exam4'`, so old runs stay Exam 4's)
  - `settings.final_test_settings` and `students.final_test_profile`, both jsonb, default `{}`
- **Migration** `drizzle/0006_practice_papers.sql`, additive only: `mock_runs.paper` (smallint, null for every other run).
- **Seed:** sections F1–F10 with preparation `final` and kind `test`, and the 171 problems.
- **Upgrade test (2026-12-07), passed:**
  1. `main`'s code (`01ae936`) built a database: two students with 28 ratings (Exam 4, the Exam 4 Test and the Final), a hint, a note, ticks, Exam 4 test settings, a profile, three Exam 4 mocks (one marked, one still open) and an open session in each environment.
  2. This branch opened it: migrations 0005 and 0006 and the seed ran.
  3. Results:
     - All old rows in all 15 tables were unchanged. The only new rows were 10 sections and 171 problems.
     - The old runs read `exam4` with no paper, and the Exam 4 settings were intact. The new columns were empty.
     - The Exam 4 Test's overview, prediction and mocks, and both environments' progress numbers, were identical. The one exception: two review items created by the same rating, due the same day and created at the same moment, swapped order. That tie has no fixed order in Postgres.
     - An old student got a Final prediction in points and a schedule, and took Practice Final 1, which stayed apart from their Exam 4 mocks.

  The scripts are in the session scratchpad (`upgrade/`), not in the repo.

## Tests

- **Unit:** `tests/final-test.test.ts` (23 tests) and `tests/key-agrees.ts`; `tests/final-exam.test.ts` still sees 102 Final questions. The full suite has 199 passing.
- **End to end:** `e2e/11-final-test.spec.ts` covers the hub from the Final's Dashboard and sidebar, the first suggestion, folding lists and `#topic` opening, check then Lost then the walk-through and back, true/false, a quick mock with a self-mark kept apart from the Exam 4 Test's, axe in both looks, 390 px in both looks with no sideways scroll, and the admin switch. Spec 8 checks the Final's sidebar item and spec 3 runs axe on the new pages. Screenshots go to `test-results/final-test-review/`. Run the specs in groups, one server at a time: 1+2, 1+3, 5–9, 4, 10 and 11.

## Release

1. **Review locally:** `npx next build`, then `$env:PGLITE_DIR="$env:TEMP\mth263-final-test-review"; npx next start -p 3266`, and open http://localhost:3266. The local database migrates and seeds itself.
2. **Upgrade test** for 0005 and 0006: a database built with `main`'s code (students, ratings, Exam 4 mocks, test settings, a profile), opened with this branch. Old rows unchanged, old runs read `exam4` with no paper, Exam 4's settings intact, both environments' numbers identical.
3. **Back up**, with the owner's OK: a CSV export from `/admin` and a Neon branch.
4. **Merge** `final-exam-test` into `main` and push only when the owner says "push". Vercel runs 0005, 0006 and the seed. `vercel.json` disables preview builds for `final-exam-test`.
5. **Check the live site signed out**; the owner checks signed in.

## Ideas for later

- Model the rest of Exam 3 (Problems 1–2 and its true/false part) if the owner photographs them; the Exam 2 review sheet, if there is one, would give F3–F4 instructor's problems.
- The Final's real format, once the instructor announces it (admin settings).
- Calibrate the predictor against the real Exam 4 score.
- A printable practice final with the key on a separate page.
