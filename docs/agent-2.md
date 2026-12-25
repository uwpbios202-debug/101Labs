# Agent 2: the syllabus reader, then understanding

**Doing now:** nothing. The date reader is repaired after the review. The main session tests it with new syllabi.
**Exact next action:** after the review, 1.6 (photos and scans).

## Finished, 12/24/2026
- **1.1, 1.3, 1.4, 1.5:** 447b5ea, 24b0e9f. Main is merged in (9742f7b).
- **Repair of the date reader:** `student/syllabus-parse.js`
  - A line that starts with a date keeps its own things. No line is glued to the next date.
  - Lists of dates ("3/23, 3/25", "April 19, 21, 26"), exams that open and close, weeks in columns, tables made with spaces.
  - Speeches, debates, recitals and poster sessions are presentations. Without points in the text they are asked, not sure.
  - Every line with a date is seen: in a row, in "I did not understand these", or under "only a topic".
- **File reader:** a table without drawn lines in a PDF keeps its empty cells.

## Tests (in .claude-tools)
- `test-syllabus-parse.mjs`: 130 of 130.
- `test-syllabus-layouts.mjs`: 20 layouts built from parts, 4000 syllabi, fixed seed, under a minute. Before: 953 wrong and sure, 33 exams, quizzes or finals lost. Now 0 and 0, also with two other seeds.
- `test-syllabus-property.mjs`: no date vanishes, no sure row borrows a date without proof. 66 syllabi, 0 broken (before: 124 in 30).
- `test-syllabus-fresh1.mjs` (from the main session): 0 of 47 lost (before: 15).
- `test-syllabus-fresh2` to `fresh6.mjs`: 40 more syllabi, answers written first. First tries are in `syllabi/out/fresh*-first.txt`.
- `test-syllabus-grid-files.mjs`: 51 real PDF and Word files, 389 of 390 dates, none wrong and sure.
- `test-reader-score.mjs`: passes 1.8.
- Page: `test-syllabus.mjs` 166 of 166 at 8 widths, 151 of 151 without speech. `test-syllabus-more.mjs` 52 of 52 at 320, 390, 1366. `test-space.mjs` 6 of 6.

## Not tested
- Real syllabi, apart from the Spring 2025 BIOS 101 lab one.
- A real phone, Safari, real Firefox, a real microphone, a screen reader, a full device.

## Open
- PDF without drawn lines, a calendar with no week column, and text that wraps in the first column: that thing gets no day. It is listed as not understood.
- A month calendar pasted with single spaces cannot be put in columns.

## For the main session
- On-device speech is with agent 1.
- `SYLLABUS_OPEN = true` in `planner.js` when the reader passes your new syllabi.
- Raise `?v=` in `syllabus.html` when `planner.css`, `speak.js` or `speak-parse.js` get a new number.
