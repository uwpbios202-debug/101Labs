# Agent 2: the syllabus reader, then understanding

**Doing now:** nothing. 5.6 is finished and waits for the review.
**Exact next action:** the main session reviews and merges `agent-2`.

## Finished
- **1.1, 1.3, 1.4, 1.5** and the repair of the date reader: published, f571ea0.
- **Blocks under a heading:** a300c56. "Exam 1", and under it "Available: Feb 25 - Feb 27". The heading is the name. The last day counts, the first one is the opening day. Also the line of Canvas: "Not available until Feb 15 | Due Feb 19 | -/10 pts".
- **1.6, photos and scans.**
  - `student/syllabus-photo.js`: opens the photo, turns and cuts it, reads the letters, and finds the piece of the photo for each row.
  - `student/syllabus-image.js`: a worker. It finds the sheet, lays it flat, takes shadows away, and finds the borders of tables.
  - `student/syllabus-read.js`: the pages of a scanned PDF become pictures, one at a time, 20 at most.

- **5.6, Think like a scientist.** `student/think.html`, `think.js`, `think.css`, `think.json`. Ten new situations, one for each lab. `think.html?lab=5` opens one, without it the list opens.
  - Nothing is saved, there is no score, and no record name was needed.
  - Lab 7 has real numbers. All others are made up, and the page says so.
- **Graded rows of a table:** "Source analysis | 15% | April 7" is a question now: "Is this something to hand in or to do on this day?"

## 5.6: the outline and the sources, all opened on 12/24/2026
- **AAMC outline:** "What's on the MCAT Exam?", PDF of 2020, https://students-residents.aamc.org/media/9261/download, linked from https://students-residents.aamc.org/prepare-mcat-exam/whats-mcat-exam-pdf-outline
- Lab 1: Skill 3. Lab 3: 1D. Lab 4: 1A. Lab 5: 2A. Lab 6: 4D. Lab 7: 1B. Lab 8: 2C. Labs 9 and 10: 1C.
- **Lab 2 fits no topic,** so it has no MCAT label, as the plan says.
- **Sources:** the addresses and what each one says are in `student/think.json`, and the student sees them on the last screen.
- **Left out, no source could be opened:** the temperature test of real Sordaria strains. The page only says made-up numbers.
- **Weaker sources:** Lab 4 and half of Lab 7 use Wikipedia, because the other pages could not be opened.
- **Tests:** `test-think-rules.mjs <repo>`: 3,627 of 3,627 (words on each manual page and in each saved source text, arithmetic, words for each passage: 80 to 105). `test-think.mjs`: 608 of 608 at each of 320, 360, 390, 430, 768, 1024, 1366, 1920.
- **Hooks wanted:** a link to `student/think.html?lab=N` at the end of each lab (lab pages) and in My Study Plan (agent 1).

## The letter reader, in student/lib/tesseract
All files come from registry.npmjs.org, unchanged. The sha512 of each package is the one the registry gives.

| Package | Version | License | Files here |
|---|---|---|---|
| tesseract.js | 7.0.0 | Apache-2.0 | tesseract.min.js 63 KB, worker.min.js 111 KB |
| tesseract.js-core | 7.0.0 | Apache-2.0 | tesseract-core-simd-lstm.wasm.js 3.9 MB, tesseract-core-lstm.wasm.js 3.9 MB (for old devices) |
| @tesseract.js-data/eng | 1.0.0 | MIT in its package.json, no license file in it | eng.traineddata.gz 3.0 MB (4.0.0_best_int) |

- In the repo: 10.7 MB. A student loads one core file: 7 MB, about 4.5 MB when the server packs it.
- Hashes of the packages:
  - tesseract.js: sha512-exPBkd+z+wM1BuMkx/Bjv43OeLBxhL5kKWsz/9JY+DXcXdiBjiAch0V49QR3oAJqCaL5qURE0vx9Eo+G5YE7mA==
  - tesseract.js-core: sha512-WnNH518NzmbSq9zgTPeoF8c+xmilS8rFIl1YKbk/ptuuc7p6cLNELNuPAzcmsYw450ca6bLa8j3t0VAtq435Vw==
  - @tesseract.js-data/eng: sha512-mbTumm6KQPUHyzTPQaF3ObXYnx0SqqfV2nabqFVQBwD6Kl7PhGSLSzOlfFTWy0P3BjghaSKA2W9GB19Jk+ZcTg==
- It keeps nothing in the browser: its own cache is off.

## Rules it keeps
- No row of a photo is sure. Each one is a question, with its piece of the photo.
- A photo it cannot read says so, and never "no exams".
- An exam in a line without a clear day is never hidden under "only a topic".
- Hard lines that gave no date are shown as pictures.
- After 25 seconds the page offers paste and voice. After 2 minutes for one page it stops.

## Tests, 12/24/2026
Photos are made by a program from 23 made syllabi. 151 dates were used while building, 120 are the second set. "Found" means a row with the right day, or a line listed for the student.

| Photo | First 151 | Second 120 | Exams, quizzes, finals lost | Middle time for a page |
|---|---|---|---|---|
| flat | 100% | 99.2% | 0 of 128 | 5.0 s |
| on its side | 100% | 100% | 0 | 3.6 s |
| tilted | 100% | 100% | 0 | 4.1 s |
| shadow | 100% | 99.2% | 0 | 3.6 s |
| dark | 100% | 100% | 0 | 3.8 s |
| low resolution | 100% | 98.3% | 0 | 4.8 s |
| pale print | 99.3% | 97.5% | 3 | 5.3 s |
| blurry | says it cannot read it, 23 of 23 | | | 4.3 s |

- No row of any photo is sure.
- The 3 of pale print: one is there as "Quiz" on the right day without its number. Two stand in a line it could not read; hard lines are shown as pictures.
- First tries, before any repair:
  - 12 other syllabi, tilted: 10 of 70 dates lost, 6 of them exams. In shadow: 13 of 70, 5 of them exams. After the repairs: 1 and 0, no exam.
  - 24 more after those repairs, one of them read later (170 dates): in the first 166, 155 rows, 8 listed, 3 with the right day but the wrong kind. The same tilted and dark. Now 162 rows, 8 listed, 0 lost.
- Memory at 360 wide: 465 MB at most for one page, 601 MB for two, 37 MB before. Time with loading: 10 s and 15 s.
- `test-syllabus-photo.mjs`: 96 of 96 at 320, 390, 1366. 40 of 40 (one photo) at 360, 430, 768, 1024, 1920.
- `test-syllabus.mjs`: 166 of 166 at 320, 360, 390, 430, 667, 768, 1024, 1366, 1920. `test-syllabus-more.mjs`: 52 of 52 at 320, 390, 1366. Space: 6 of 6.
- `test-syllabus-parse.mjs` 153 of 153. Layouts: 4,000 and 2,500 more, 0 wrong and sure, 0 lost.
- `test-syllabus-wrap.mjs`, new: long lines broken at many widths, 294 copies. Before the repair 12 rows were wrong and sure and 52 days lost. Now 0 and 1.
- fresh1 to fresh8: 0 lost, 0 wrong and sure. Files with drawn tables: 354 of 354.

## Not tested
- A real phone, a real camera, a real paper. The photos are made by a program.
- Safari, real Firefox, HEIC photos in Safari, a real microphone, a screen reader.
- Real syllabi, apart from the Spring 2025 BIOS 101 lab one.

## Open
- The thin slash is sometimes missed: "2/11" can become "2/1". The row is asked, with its picture.
- A name can lose a letter: "inal exam". The day is right, and the row is asked.
- PDF without drawn lines, a calendar with no week column, and text that wraps in the first column: that thing gets no day. It is listed as not understood.

## For the main session
- On-device speech is with agent 1.
- Raise `?v=` in `syllabus.html` when `planner.css`, `speak.js` or `speak-parse.js` get a new number. `syllabus-photo.js` loads `syllabus-image.js?v=2`: raise that number inside it.
