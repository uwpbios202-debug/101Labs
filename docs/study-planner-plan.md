# My Study Plan: development plan

**Goal:** each student opens it and knows what to do now, for how long and why, and the plan still works after a bad week.

## Instructions for any AI session
1. Read this whole file. Do the first step without a tick. One step at a time.
2. A tick means live and tested. Under it, write the date, the commit and what was not tested.
3. Say a two-line plan, build, test in the preview, show Stephen, and publish only after their yes. Pushing to main reaches students in about a minute.
4. Preview: `node ../101Labs-preview/serve.mjs`, then http://localhost:8101/101Labs/student/planner.html
5. Code: `student/planner.js`, `.css`, `.html`, `speak*.js`, `shared/labs.json`. Raise `?v=` after a change.
6. Never lose saved work (`bios101.studyPlan.v1`). Old plans must still open. New fields are optional.
7. Never commit keys, class lists or `.claude-tools/`. Ask before any database write. Never force-push.
8. Stage only your own files. Leave `shared/bios-nav.js`, `new.html` and `lab-path.js` alone.
9. Never start the real speech service in a test: it opens the real microphone.
10. Do not invent dates, readings or times. Use the lab manual or ask Stephen.

## Already built, do not rebuild
Day, week and semester views; 25, 12 or 50 minute timer; setup by voice or by hand; missed rounds move; too-full week warning; move, skip and day off; planned against taken; phone calendar file.

## Test students (every step must work for these)
- A: commutes and works 25 hours, studies in short gaps.
- B: has children, can study only late evenings.
- C: online classes only, no fixed times.
- D: 17 credits and three exams in one week.
- E: stopped for 10 days and comes back.
- F: opens it for the first time on a phone and gives up after two minutes of setup.

## Steps
- [ ] 0. Publish the textbook readings (in preview on Stephen's computer, not committed). Done when Stephen says yes and the live tests pass.
- [ ] 1. **Today screen** on phones: one task, why, time needed, Start. Done when Start shows without scrolling at 320 x 568.
- [ ] 2. **Two-minute setup:** lab time first, a usable plan at once, everything else later. Done when student F has a plan in under 2 minutes.
- [ ] 3. **Fits me:** hours that never get study, commute, short gaps, hardest class. Done when A and B get no block they cannot do.
- [ ] 4. **Bad week:** "I fell behind" shows what matters most, what can wait and what to drop. Done when E gets a realistic next 3 days, with no pile-up and no blame.
- [ ] 5. **Too much:** when work cannot fit, say so and offer choices. Done when D never gets study during sleep or a silent miss.
- [ ] 6. **Every class:** its own assignments, readings, exams and hours. Done when C can plan with no class times.
- [ ] 7. **Learns from the student:** use actual rounds for the next estimate, and show why it changed. Done when three slow readings raise the next one.
- [ ] 8. **Weekly check:** planned against done, weakest class, one change to try.
- [ ] 9. **Canvas import** from a calendar file the student picks. First check a real UWP export.
- [ ] 10. **Month view** with due dates and exams.
- [ ] 11. **Reminders and a calendar link that updates.** Needs server work: ask Stephen first.

## Small screen testing, required for every step
- Widths 320, 360, 390, 430 and 768, plus sideways at 667 x 375. Also 1366 for computers.
- Phone runs use touch and 2 or 3 pixels per dot (3 has broken pages on an iPhone before).
- No sideways scroll, text at least 16 px, buttons at least 44 px, nothing cut off or hidden behind a bar.
- Check every window, the timer, the setup questions and each view, not only the first screen.
- Check 200% text size, and typing with the keyboard covering half the screen.
- Look at the screenshots yourself. A passing test is not enough.
- Stephen tries each published step on a real phone; record the phone and the result here.

## Tests
- In `.claude-tools/` (only on Stephen's computer): `test-planner.mjs <shots> [base] [width]` (101), `test-planner-read.mjs` (5), `test-planner-drag.mjs`, `test-planner-sync.mjs`, `test-speak.mjs`, `test-speak-parse.mjs`.
- If that folder is missing, say so and do not claim the step is tested.
- Give each browser test its own `CDP_PORT`; at most 3 at once. Block `*access.json*` and Supabase.
- Add a test for each step, with the test student it serves.

## Stephen decides
- Spring 2027 manual and lab exam dates.
- Whether step 11 and an instructor view are wanted, since they hold more student data.
