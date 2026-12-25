# Agent 1: the planner

**Doing now:** step 6.1, the full check.
**Exact next action:** see "Step 6.1" below: what is open.

## Finished (branch agent-1, not published)
- 0.3 da3f451: the dates of the semester are in `shared/semester.json`.
- 1.2 2298d5a: `student/plan-dates.js`, exams and due dates of every class.
- 0.4 c9767be: `shared/records.js`, `docs/records.md`.
- 1.7 61a3c7c: BIOS101 lab exams and lecture exams.
- 2.1 f962ec4: rounds by kind of work, with a guess the student can change.
- 2.2 353bf72: three questions for each class. Hard: the best time first, one more look before an exam.
- 2.3 f330f8d: Today. One thing, why, Start. The rule is the comment above `weigh()` in `student/planner.js`.
- 2.4 d51338f: travel time, hours without study, 12 minutes in short gaps (`set.trip`, `set.no`, `set.gaps`). Test: test-life.
- 2.5: the lab first, then the plan; the rest later, one card at a time (`S.todo`); a first visit that stops halfway is kept (`S.draft`). Test: test-first-visit. One line of test-speak changed on purpose: half a schedule is saved now.
- 2.6: "I fell behind" (`triage()`, `S.slow`), "Make it fit" (`fitSheet()`). Test: test-bad-week.
- 3.1: a goal line, what a round was for, a question once in 4 rounds; `log` holds `cls`, `for`, `goal`, `think`. Test: test-goal.
- 3.2: `labN.stepsDone` is read (`ticked()`), signed in through `BIOS101Sync.peek()`; never written. Test: test-lab-done.
- 3.3: the round stays on every page: `shared/round-bar.js`, loaded by `shared/bios-nav.js`. `bios101.studyPlan.run` and `bios101.studyPlan.seen` are on the device only, never sent, and cleared when the student changes or signs out. Only the planner writes `log`. A round nobody saw end is asked about, never counted. Reasons for stopping: `S.stops`. Test: test-round-bar (time, cover).
- Extra: "Next: add my syllabi" / "Later", once, after the first week is saved (`S.todo.syl`). Test: test-syllabi-offer. test-first-visit changed on purpose: this card comes first now.
- Rest of 1.3: speech on the device where the browser offers it (`place()`, `priv()` in `student/speak.js`), never from device to service without a tap. speak.js?v=7 in planner.html and syllabus.html. Test: test-speak-device.
- Round 3: the voice understands hours without study (`quiet()` in `speak-parse.js`, `r.no`). Tests: test-speak-parse 119, test-life.
- 2.7 First things first. Shaky work is joined: into a quiz or exam round within 14 days, else it takes the place of one weekly study round (`comeBack`, `inPlace`). After "shaky" one question, kept as `stuck` in the last log entry. New and hard starts with 12 minutes (`small`). First guesses by what the student does (`ACTS` in `plan-dates.js`, optional `act`). Rounds on ideas wait behind `IDEAS_OPEN = false` in `planner.js` until `shared/ideas.json` is there. Test: test-first-things. Changed on purpose: test-next, test-goal, test-semester (H has a shaky step).
- 3.4 Topics missed on the lab Study pages get one round for each lab, before the next quiz or exam (`weakSpots`). labN.study.v1 is only read. `student/study-topics.json` = which question belongs to which topic. When a Study page gets new questions: run `node .claude-tools/make-study-topics.mjs <repo>` ("check" only compares). Test: test-weak.
- 4.1 Better guesses (`learned()`, `guessOf()`): the middle of the last 5 finished ones of the same class and kind, from three on. Counted each time from `done` and `r`. Only a "no" is saved: `keep[class|kind]`. Exams are left out. Test: test-guesses.
- 4.2 Month view (`monthView`), the classes start with `mo-` because `speak.css` is on the same page and has `.mh`, `.mg` and `.md`. Test: test-month.
- 4.3 One window for each class (`classPage`), from My classes. Rounds from before step 3.3 get their class from the task (`clsOf`). Test: test-class-page.
- 4.4 Look back once a week, Sunday to Tuesday (`lookBack`, `weekSum`, `oneChange`). Only `look = {w}` is saved, by a tap. Planned = what was due in that week and not done before it. Never more than three cards above the calendar (`notes()` gives [above, under]). Test: test-look-back.
- 5.1 `shared/ideas.json`: 13 ideas, 36 links, 23 words, 3 chains. Every page was read again: .claude-tools/test-ideas.mjs.
- 5.2, 5.3 `student/idea.html` + `idea.js` + `student/ladder/osmosis.json`, rules in `shared/ladder.js`. The delayed test comes by itself 21 days after the first visit. Tests: test-ladder, test-ladder-rules.
- 5.4 Visits in the plan: first one after Lab 5, then the date in nu.review.v1; two a week at most, none in an exam week, the break or finals. Read from the account too. Test: test-comes-back. test-first-things changed on purpose (osmosis shows now).
- 6.3 New semester: `oldPlan()`, `newSemester()`, `moveOn()`, `pastSheet()` in `student/planner.js`. New optional fields of the plan: `sem` and `past` ([{sem, on, plan}], the whole old plan). Test: test-new-semester. The comparison with the Spring 2027 manual waits for the manual.
- Records of two devices are joined by `shared/bios101-sync.js` (`joinRecords`). Test: test-ladder-sync.
- Rest of 5.4: a finished Study question comes back after 21, 42, 84, 168 days (`later()` in `shared/recall.js`, `stayed()` in `student/planner.js`). Test: test-stay.
- 5.5: `student/map.*`, `shared/biology.js`. Tests: test-biology, test-map. The planner has a button to it.
- 5.7: `shared/keepfile.js`, `student/keep.*`. Tests: test-keepfile, test-keep. Old files that must always open: `.claude-tools/keepfiles/`.
- 5.8: Then and now on the map, on the idea page (`?again=1`) and in the file; the card of the last week (`byeCard()`, `S.bye`). Test: test-then-now. The written result of the osmosis trial waits for real students.
- Round 5: the full run is done, results in the report.
- 6.1, only files in `student/`:
  - `student/big-text.js`: puts the class `bigtext` on the page when the letters are much bigger. Its rules are at the end of `planner.css`.
  - `student/keep-focus.js`: after a tap the focus stays on the same button. With Tab, nothing stays hidden behind the navbar or the bottom bar.
  - Photo page: without internet the photo stays, with "Try again". A letter reader that is cut off while it loads now says so; before, the page waited for ever.
  - Photo page with big letters: the form "Another day" was outside the window. Fixed in `syllabus.css`.
  - Button "Think like a scientist" (`think.html`). That page is on branch agent-2: merge agent-2 together with this.

## Tests (in 101Labs/.claude-tools, outside git)
New: plan-students (the students A to H), test-semester 51/0, test-records 43/0, test-dates 67/0, test-exams 33/0, test-rounds 155/0, test-classes 23/0, test-next 181/0 (all 10 screen sizes).
The older planner tests pass unchanged: test-planner, -sync, -read, -drag, test-speak, test-speak-parse, test-two-tabs, test-space.
Student F is left out of the comparison in test-semester since 2.3: F sees the example, and the example has more dates now.

**Not tested:** a real phone, a real voice, a signed-in account, a real calendar app, text at 200%.

## Step 6.1: open
- Tests: test-check-sizes, -zoom, -names, -keys, -photo, -offline.
- **Needs `shared/bios101-sync.js`, not done:** opening 01_FieldDiameter, IodineTest, Pear or SunFlower, typing nothing, then signing in asks "Is this work yours?". The open step (`part`, `reached`, `at`) should not count as work.
- Not tested: a real phone, a real voice, a real account, a real calendar app, a real screen reader.

## Open
- A syllabus cannot change the lab weeks. There is no row kind for that.
- Exam dates of BIOS 101 are not known yet. The page says so.

## A new semester: what to change (step 6.3)
1. `shared/semester.json`: name, dates, quizzes, lab exams. A day nobody has given stays empty.
2. `shared/labs.json`: the week of every lab (a Monday), and the readings.
3. Compare both with the syllabus in the new manual. Put each difference on the list for Stephen, with the Lab 2 leaf question.
4. If page numbers of the manual moved: `test-ideas.mjs` and `test-ladder-rules.mjs` say which ones.
5. `test-new-semester.mjs`, then `test-semester.mjs`.

## For agent 2: how dates get into the plan (step 1.2)
Load on `student/syllabus.html`, in this order:
```html
<script src="/101Labs/shared/bios101-sync.js" data-work="bios101.studyPlan.v1"></script>   <!-- in the head -->
<script src="plan-dates.js?v=2"></script>
```
`planner.js` is not needed. It also works for a student who has no plan yet: the dates wait.

**`StudyPlan.addDates(list, options)`** adds a checked list. Call it once, when the student taps "Add these dates".
- **A row:** `{course, kind, name, date, time, pts, src, sure}`
  - `course` "CHEM 102". May be left out when `options.course` is given. "BIOS 101 lab" and "BIOS 101 lecture" are the class BIOS 101.
  - `kind` one of: `quiz` `lecture-exam` `lab-exam` `practical` `assignment` `project` `presentation` `reading` `no-class` `final`
  - `name` "Exam 1". Empty: the name of the kind.
  - `date` "YYYY-MM-DD". For a range, send one row for each day (`no-class`) or the last day (due).
  - `time` "HH:MM" (24 hours) or "". `pts` a number or null. `src` the line of the syllabus.
  - `sure` is not saved. The tap of the student makes a row sure. Send no row that the student has not accepted.
- **Options:** `course` for all rows · `dry: true` works everything out and saves nothing (use it to show old and new date before the tap) · `whole: true` the list is the full syllabus of `course`, so also tell what is gone.
- **Gives back:** `{saved, added, same, changed, bad, gone, undo}`
  - `saved` false: the device is full, or the plan was changed in another tab. Tell the student.
  - `added` `[{row, id}]` new in the plan.
  - `same` `[{row, id}]` was there already. No double. Missing facts were filled in.
  - `changed` `[{row, id, old: {id, course, kind, name, date, time, pts, src}}]` same class, kind and name, but another day or time. **Not saved.** Ask the student. "Use the new date": call again with `{...row, id: id}`. "Keep both": call again with `{...row, both: true}`. "Keep the old one": do nothing.
  - `bad` `[{row, why}]` not saved. `why` is `kind` or `date` (empty, "TBA", or a day that does not exist).
  - `gone` (only with `whole`) dates from an earlier syllabus of this class that are not in this list. **Nothing is taken out.** Ask, then `StudyPlan.remove(id)`.
  - `undo` give it to `StudyPlan.undo(undo)`. Each call has its own: keep them all, and undo the last one first.

**Also there**
- `StudyPlan.classes()` `[{course, dates, syllabus, teacher, first, last, sure, grade, topic}]` every class of the student once, for the cards. `dates` = how many are in the plan.
- `StudyPlan.setClass('CHEM 102', {syllabus: 'added'})` or `'none'`, `teacher`, `first`, `last`. Only the names you give change. "" takes one away.
- `StudyPlan.dates('CHEM 102')` what is in the plan, sorted. `StudyPlan.remove(id)` gives an undo.
- `StudyPlan.KINDS[kind].name` the words the student sees: "Lecture exam", "Homework".
- `StudyPlan.same(a, b)` are two names the same class? `StudyPlan.real(date)` does the day exist?

**The button** "Add my syllabi" in the planner opens `student/syllabus.html`. It is on: `SYLLABUS_OPEN = true` near the top of `student/planner.js`.
