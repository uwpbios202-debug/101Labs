# Agent 2: the syllabus reader, then understanding

**Doing now:** 1.6 in progress. Photos and scans work on the page. The last tests are running.
**Exact next action:** run `test-syllabus-photo.mjs` at all widths, `syllabi/photo-memory.mjs`, the older page tests and 1.8 with `PHOTO=<kind>`. Write the numbers here. Hand back.

## Finished
- **1.1, 1.3, 1.4, 1.5** and the repair of the date reader: published, f571ea0.
- **Blocks under a heading:** a300c56. "Exam 1", and under it "Available: Feb 25 - Feb 27". The heading is the name. The last day counts, the first one is the opening day. Also the line of Canvas: "Not available until Feb 15 | Due Feb 19 | -/10 pts".
- **1.6, photos and scans.**
  - `student/syllabus-photo.js`: opens the photo, turns and cuts it, reads the letters, and finds the piece of the photo for each row.
  - `student/syllabus-image.js`: a worker. It finds the sheet, lays it flat, takes shadows away, and finds the borders of tables.
  - `student/syllabus-read.js`: the pages of a scanned PDF become pictures, one at a time, 20 at most.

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
- Raise `?v=` in `syllabus.html` when `planner.css`, `speak.js` or `speak-parse.js` get a new number. `syllabus-photo.js` loads `syllabus-image.js?v=1`: raise that number inside it.
