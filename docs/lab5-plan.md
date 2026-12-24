# Lab 5 plan: match Labs 1 and 2, then pass them

Written 12/24/2026. Stephen said start 12/24/2026. A tick means live and tested.

## The honest starting point
- I found no record that I confirmed Labs 1 and 2 as the "gold standard". I measured them today instead.
- **Their best parts are the standard:** the Lab 1 Study page, the Lab 2 stations, the lab pages.
- **Not every page is.** Lab 2 Eukaryotic Cells is 10 phone screens long, and Lab 2 has no Study page. Do not copy those.
- **Lab 5 is already close.** All 24 steps open. Most start on about one phone screen. All 118 manual quotes match. My Sheet collects all 121 answers.
- So this is a repair and upgrade. Do not rebuild Lab 5.

## What is missing
- **No Study page**, and Lab Exam 1 comes right after Lab 5.
- **26 "explain it" questions give no answer to compare with.** The student writes, saves, and never learns if it was right.
- **Read First asks for 5 words before they are taught:** hypertonic, hypotonic, isotonic, plasmolysis, turgor. The Words page comes after it.
- **6 In-Lab steps have no "What you will do" card:** Egg, Purple Dye, Starch Bags, Potato, Red Onion, Finish the Cells.
- **The one-hour clock starts late:** it is step 6 of 7 on Start the Cells.
- **Water Balance is words only.** The hardest idea in the lab has no picture.

## Part 0. Set up
- [x] Save this plan as `docs/lab5-plan.md` and point `HANDOFF.md` to it. The repo is public: nothing private goes in.
- [x] Repair the old tests first. `test-key5` expects 35 checked answers, but there are now 37. `test-space-steps` stopped on Potato. `test-dead-ends` gave no result before its time limit.

## Part 1. Teach before asking
- [x] Read First: move the 5 words to the end of the Words page, after they are taught. Saved answers move with them and still show on My Sheet.
- [x] Hints that say "it is in the video" also show the short meaning from the Words page.

## Part 2. Feedback on every explanation
- [x] 26 model answers drafted. Stephen approved all 26 on 12/24/2026.
- [x] Then add each one as `key:` in the page. `bench5.js` already shows it after the student tries: "Same idea", "I fixed mine", "Not yet".
- [x] Guesses and "what I saw" boxes (14) get no key. They have no wrong answer.

## Part 3. In-Lab, ready for the bench
- [x] Add "What you will do" and "Bring to your bench" to the 6 steps, from the manual only.
- [x] Start the Cells: add a "Make the bags now" button on step 1. The guesses stay, because students compare them later.
- [x] Ask the same short chain at the Egg, Red Onion and both cells, as Potato does now: Which side has more solute? Which way did water move? What is it called?

## Part 4. Study page (biggest gain for the exam)
- [x] New last Post-Lab step: `05_Lipids/postlab/study.html`, key `lab5.study.v1`.
- [x] Copy the Lab 4 way: one big button, lab order, questions read live from the lab pages, known ones skipped, misses come back.
- [x] Add it to `shared/labs.json`, `shared/bios101-sync.js`, the Next links and the site map.

## Part 5. Pass Labs 1 and 2: "Put the cell in"
- [x] New first step in Water Balance. Pick an animal or plant cell, then a solution. Guess, then watch water move and the cell change.
- [x] It opens on a working example. It has a still picture for students who turn motion off.
- [x] It stays in the Post-Lab, so it does not give away the bench results.

## Part 6. Final check
- [x] Walk all of Lab 5 at 320, 390 and 1366 wide: signed out, with old saved work, and in two tabs. (12/24: tested in a browser at phone sizes. Real phone: Stephen said good.)
- [x] Change Lab 5 from "building" to "ready". Update the site map and `HANDOFF.md`.

## Rules for every part
- Build, test in preview, push, test live, tick. Then start the next part.
- Use manual wording. Water moves by osmosis; it never "diffuses". Say "structure", not "part". Start at 4X.
- Never rename a saved key or question id. Raise `?v=` when a shared file changes.
- `bench5.css` also styles Lab 4: test Lab 4 after any change to it.
- Do not rebuild the 6 video quizzes. Keep `fat.html`: other pages read it. Do not run the old Lab 5 generators listed in `HANDOFF.md`.
- Do not stage `Pear.html`, `bios-nav.js`, `new.html`, `lab-path.js` or `from canvas/`.

## Waiting for Stephen (he will do this later; do not remind him each time)
- [ ] Red onion photos: one in distilled water, one in 10% NaCl. For `during_lab/08_cellular_plasmolysis_onion.html`.
- [ ] A new recording of the word "amphipathic". For the word list on `prelab/words.html`.

## Decided by Stephen, 12/24/2026
- All 26 written answers are approved.
- No safety lines for silver nitrate or potassium permanganate. Do not ask again.
- He answered "good" about trying Lab 5 on his phone.
