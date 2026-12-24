# Lab 4 upgrade plan: make it run like Labs 1 and 2

Written 12/24/2026. A tick means live and tested. **When every box is ticked, delete this file (Part 7).**

## Rules for any AI doing this work
- Do one part at a time: build, test at 390 and 1366 px, commit, push, check the live page, tick it here with the date and commit.
- **Edit the generator, not the page.** The step pages in `04_Proteins` are written by `node .claude-tools/lab4-pages.mjs`, run from the repo root. `.claude-tools/` is not in git: it is only on Stephen's computer. If it is missing, stop and ask.
- Not generated, edit directly: `bench4.js`, `bench4.css`, `index.html`, `postlab/study.js`, `postlab/sheet.js`.
- After changing a js or css file, raise its `?v=` in `lab4-pages.mjs`, `postlab/study.html` and `postlab/sheet.html`, wherever it is loaded.
- Quotes must be the lab manual's exact words, with the page number. Anything else is labeled "Station tip. Not in your lab manual."
- Never rename a saved key (`lab4.lipase.v1` and so on) or an existing question id. Student work and the Study page depend on them.
- Style: short lines, black text, little white space, "structure" not "part", microscope work starts at 4X.
- Stage only your own files. Leave these alone: `Pear.html`, `shared/bios-nav.js`, `01_Science_of_Biology/new.html`, `shared/lab-path.js`. Never force-push.

## Part 0. Save the plan
- [x] Copy this plan to `docs/lab4-plan.md`. The repo is public: nothing private goes in it. *Done 12/24/2026.*

## Part 1. Lipase first (Stephen said start, 12/24/2026)
- [x] `shared/labs.json`, Lab 4 In-Lab order: Lipase, Amino Acids, Dipeptide, Polypeptide, Cat Tongue, Hemoglobin.
- [x] `next` links in the generator: Enzymes to Lipase, Lipase to Amino Acids (`models.html`), Polypeptide to Cat Tongue.
- [x] After the 10-minute bath starts, and again after Time 0, show a button: "While you wait: Amino Acids". The clock and "Open Lipase" already show on the other In-Lab pages.
- [x] Put Lipase before Functional groups in `study.js` (list `LAB`). Leave `sheet.js` in manual page order.
- The button is on the clock bar of the Lipase page. It leads to the first In-Lab page that is not finished yet.
- Done when: a student can start the bath, build models, be called back for each reading, and lose nothing.
- *Built and tested 12/24/2026.*

## Part 2. "Something looks wrong?" boxes
- [ ] Add `help:[[what I see, what to do, quote or null]]` to `bench4.js`. Copy `helpOn` and `helpCard` from `02_Eukaryotes/during-lab/bench.js`. Keep the side card (tubes, graph, photo) on the screen too.
- [ ] Lipase: never turned yellow, all tubes look the same, missed a reading, enzyme poured too early.
- [ ] Cat Tongue: cannot find the top surface, cannot see the stripes, too bright or too dark, all purple.
- [ ] Stephen reads every station tip before it goes live.
- *Built and tested on the preview 12/24/2026. Not published: Stephen reads the tips first.*

## Part 3. Cat Tongue: guess, look, compare
- [x] Before "Name the layers", add a written guess: "What will the top, the middle and the bottom look like?" Do not show the photo yet.
- [x] After the 10X sketch, add the `cmp` item that shows the guess again. Check that `cmp` in `bench4.js` works with a written guess.
- [x] Use new ids only. Work students already finished must stay finished.
- *Built and tested 12/24/2026.*

## Part 4. Lipase: the 100°C results
- [x] Table 4-1 is finished only when the 100°C column (`b`) is filled too. Add `b` to `full` on the Lipase page and NOT to `blank` in `clockSays()`: the instructor shares those numbers later, and the clock must not nag.
- [x] Say it on the page: "Copy the 100°C numbers from your instructor."
- [x] Check what an older table without 100°C numbers shows. It must ask for them and erase nothing.
- [x] Also fixed: a missed reading no longer holds the clock at the old time.
- *Built and tested 12/24/2026.*

## Part 5. A real front page
- [x] `04_Proteins/index.html`: three step cards on top (Pre-Lab, In-Lab, Post-Lab) with checkmarks and "Next", read live from `labs.json`. Copy the code from `02_Eukaryotes/index.html`, with the new key `lab4.stepsDone`.
- [x] Give that key a label in `shared/bios101-sync.js` and add it to the page's `data-work`, so it follows the student's account.
- [x] Keep all the goals below the cards, with the same ids and the same key `proteins_ch4_goals_tracker`.
- [x] `goal-pages.mjs` also writes this page. Make it skip Lab 4, or a rerun erases the cards.
- *Built and tested 12/24/2026.*

## Part 6. Short funny clips
- [x] Write one script of about 30 seconds for each of the six In-Lab pages: spoken words only, manual facts only.
- [x] Stephen approves and records them. Then add the clip button and "Read it", as on the Lab 2 stations.
- *Recorded by Stephen, cut, built and tested 12/24/2026.*

## Tests for every part
- Start the preview: `node ../101Labs-preview/serve.mjs` (port 8101). Run at most 3 browser tests at once, each with its own `CDP_PORT`.
- Every Lab 4 page: `.claude-tools/run-lab4.sh <shots> [base]`. Then `test-lab4-sheet`, `test-lab4-study`, `test-lab4-clearall`, `test-dead-ends`, `test-next-step`, `test-site-map` and `test-space`.
- Also open each changed step yourself and look at it. Say so if it was not tried on a real phone.

## Part 7. Finish
- [ ] All tests pass on the live site, and Stephen has seen the result.
- [ ] Move anything still open to `HANDOFF.md`. Then delete `docs/lab4-plan.md`, commit and push.
