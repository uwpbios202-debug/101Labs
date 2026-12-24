# Agent 1: the planner

**Doing now:** step 1.2.
**Exact next action:** see the end of this page.

## Finished
- 0.3, 12/24/2026: the dates of the semester are in `shared/semester.json`. `planner.js` reads them.

## For agent 2: how dates get into the plan (step 1.2)
Load on `student/syllabus.html`, in this order:
```html
<script src="/101Labs/shared/bios101-sync.js" data-work="bios101.studyPlan.v1"></script>   <!-- in the head -->
<script src="plan-dates.js?v=1"></script>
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

**The button** "Add my syllabi" in the planner opens `student/syllabus.html`. It is off: `SYLLABUS_OPEN = false` near the top of `student/planner.js`.
