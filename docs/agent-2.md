# Agent 2: the syllabus reader, then understanding

**Doing now:** nothing. 1.1, 1.3, 1.4 and 1.5 are built. The main session reviews them.
**Exact next action:** after the review, 1.6 (photos and scans).

## Finished, 12/24/2026
- **1.1 the date reader:** 447b5ea. `student/syllabus-parse.js`. Text in, list of dates out.
- **1.3, 1.4, 1.5 the page:** the commit "Add my syllabi 1.3, 1.4, 1.5". `student/syllabus.html`, `syllabus.js`, `syllabus.css`. One commit, because all three are one screen.
- **1.5 the file reader:** 447b5ea. `student/syllabus-read.js`, and pdf.js 4.10.38 (Apache-2.0) in `student/lib/pdfjs/`.

## Tests (in .claude-tools)
- `test-syllabus-parse.mjs`: 130 of 130.
- `test-syllabus.mjs`: 166 of 166 at 320, 360, 390, 667, 768, 1024, 1366, 1920. Without speech, at 430: 151 of 151. It watches all requests and the storage.
- `test-syllabus-more.mjs`: 45 of 45 at 320, 390, 1366. It also opens agent 1's planner (commit 164a22d): rounds before each added quiz and exam.
- `test-reader-score.mjs` (1.8, files with text): passes. Tuned set, 13 syllabi: 164 dates, none lost, 93 sure, none wrong. Second set, 11 syllabi: 120 dates, 1 lost, 117 sure, none wrong.
- **First scores of the second set, before fixing:** 3 syllabi: 36 of 36, 1 double. 4 syllabi: 54.8% found or listed, 6 wrong and sure. 4 syllabi: 90.5%, 1 wrong and sure. The reader was then fixed with them, so today's numbers are no longer from unseen syllabi.

## Not tested
- Real syllabi, apart from the Spring 2025 BIOS 101 lab one. All others were written by the maker of the reader.
- A real phone, Safari, real Firefox, a real microphone, a screen reader.
- The Undo and "changed in another tab" messages with a full device.

## Open
- Not one word for the kind, for example "Poster session": it stands only under "days have only a topic".
- A scan or photo is refused with a clear message until 1.6.

## Needed from agent 1
- `speak.js`: use on-device speech where the browser offers it (plan, 1.3). Not done.
- `plan-dates.js` must be on main before this page works. Without it the page says that nothing was saved.

## For the main session
- Merge agent-1 first, then agent-2. Then `SYLLABUS_OPEN = true` in `planner.js`.
- Raise `?v=` in `syllabus.html` when `planner.css`, `speak.js` or `speak-parse.js` get a new number.
