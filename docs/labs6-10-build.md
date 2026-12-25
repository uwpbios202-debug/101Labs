# Labs 6 to 10: the brief every agent follows

Stephen approved the plan on 12/24/2026 and said: go, no stopping until completed. Nobody asks him questions during the build. Write open questions in your report.

## Where
- Work ONLY in `C:/Users/mkepr/Documents/GitHub/101Labs-labs6-10` (branch labs6-10). Preview: http://localhost:8116/101Labs/ (already running; never stop it, and never stop a program you did not start).
- Never commit, push, stage, publish or touch the database. The lead does that.
- Labs 1 to 5 (`01_*` to `05_*`) are the pattern: read them, NEVER change them. Never touch the folders 101Labs, 101Labs-agent1, 101Labs-agent2, 101Labs-review (one exception: new tests go in `101Labs/.claude-tools/labs610/`).
- Do not change `shared/labs.json`, `shared/bios-nav.*`, `shared/bios101-sync.js`, `shared/recall.js`, `student/`, `account/`, `instructor/`. Need a line there? Put it in your report.
- Lab manual text: `C:/Users/mkepr/Documents/GitHub/101Labs/.claude-tools/manual/text/ex06.txt` to `ex10.txt`; `../pages.json` = [{pdf,label,text}] by page. READ YOUR EXERCISE IN FULL FIRST. Never commit `.claude-tools`.

## Look (the common style of Labs 1 to 5; Stephen asked for it)
- One shared set: `shared/lab/` (made by labs-kit). No per-lab copies of common CSS. Body classes `lb lb-pre`, `lb lb-in`, `lb lb-post`.
- Pre-Lab purple #4B2E83 (soft #f7f5fb), In-Lab green #016836 (soft #f2f6f1), Post-Lab teal #00626E (soft #f1f8f8), gold #FFD100/#FFB71B for the next thing. The navbar takes the section color by itself.
- Front page = the Lab 5 front page: green band, three cards side by side (Pre-Lab Prime, In-Lab Perform, Post-Lab Reflect) with steps from labs.json, "This week" (Build, Observe, Decide), closed "Lab manual goals" with check boxes and stars, closed "Extra practice". Never rearrange it. KEEP the old saved name and the goal ids of the old front page.
- Study page = `shared/recall.js` + `recall.css`, by topic, one big button, like `05_Lipids/postlab/study.html` + `study-sets.js`. My Sheet = like `05_Lipids/postlab/sheet.html` + `sheet.js`.

## Stephen's page rules
- Black readable text, nothing grey, nothing under 16px. Compact buttons, at least 44px high. No white space; the Check button sits beside the answer. Never enlarge anything to fill space.
- One thing on the screen at a time (students with ADHD). Short, plain English. No flashcards. Browser tab title = the step name only.
- Guess first, then see. A wrong answer gets a hint, not the answer. Never color alone: also words or shapes.
- Read left to right first; building by hand comes after, by choice.
- Genus names italic (*Hydra*, *Ascaris*, *Allium*, *Lilium*). Say "structure", not "part". Microscope work starts at 4X, then 10X, then 40X.
- Use the manual's own words and page numbers. Quotes are word for word (tested against the manual text).
- Drags also work by tapping and by keyboard. Motion stops under prefers-reduced-motion. No alert, confirm or prompt.

## Facts
- Facts come from the manual page. Something the manual asks but does not answer: write the answer from standard general biology, mark the item `draft: true` with `src: 'Campbell 12th ed., Ch. N'` (chapter from "read" in labs.json; give a page only when the manual names it). The kit hides draft answers from students until Stephen approves them, and shows them with a mark in the local preview. List every draft answer in `docs/answers-lab-N.md` (question, manual page, our answer, source).
- Never invent data, photos or results. Example data is labeled "Example". Lab results that differ by group are never marked wrong.
- Karyotype cups A, B, C (changed by Stephen 12/25/2026): A = trisomy 21, B = XXY, C = X0. Pre-Lab Patients builds these three; the In-Lab page still reads only the board of the student. Do not print the answer of the hospital baby activity, if the handout is needed for it.
- Mistakes in the manual: do not copy them silently and do not correct the manual on the page. List them in your report. Known: 6-1/6-13 anthocyanin is in vacuoles, not a chloroplast pigment; 7-6 calls ethanol non-polar; 7-7 calls 24,901 miles Earth's diameter (it is the circumference).

## Pictures
- Stand-ins until Stephen brings the real ones: our own clear SVG drawings, labeled "Drawing". Put each picture in `<lab>/images/` with a simple name, so it can be swapped by replacing one file or one line. List the stand-ins in your report.
- Textbook pictures he provided may be used (UWP has a license; do not raise it again): `C:/Users/mkepr/Documents/GitHub/101Labs-preview/manual-pages/05_Labeled_Images` and `05_Unlabeled_Images` (Figures 5.22 to 5.25: DNA, RNA, nucleotides). Look at a picture before you use it. Copy only what a page uses, under 250 KB each. Unlabeled first (students label), labeled to check. Credit under it: "Campbell Biology, Figure 5.23".
- Onion root tip photos exist in `08_Mitosis/images`. Look at each one and check that it shows the stage in its name.

- UPDATE 12/24, 11:30 PM: Stephen is loading the textbook pictures into `C:/Users/mkepr/Documents/GitHub/101Labs-preview/manual-pages/`: folders `NN_Labeled_Images` and `NN_Unlabeled_Images`, already there: chapters 2 to 10 and 12 to 17; more are coming, so look again before you finish. Use these real figures where they show what the page teaches (Lab 6: ch. 10, 8; Lab 7: 5, 16, 17, 13, 15; Lab 8: 12, 13, 6; Lab 9: 13, 15; Lab 10: 14, 15). Never change, move or rename his files. A drawing the student works on (models, tappable structures) stays ours. A figure must not give away an answer before the student tries.

## Process thinking in every lab
Focal point, journeys, crossing points, rebuild, new situation:
1. `prelab/focal.html` (its label is in labs.json): ENCOUNTER the whole process as one picture or equation, guess first; then EXPAND: tap each structure or molecule to see what comes in, what happens, what goes out, where, and why.
2. `prelab/journeys.html`: follow ONE thing at a time through the whole process. At each stop: where am I, what happens to me, what do I become, where next (the student predicts the next stop first). Stops where journeys meet are "crossing points" and link to each other.
3. In-Lab stations: "What you will do" and "Bring to your bench" first, then one action or question at a time; each station says in one line which stop of the process it is.
4. `postlab/rebuild.html`: rebuild the whole process from memory (order, then links "because..."), then compare with the first guess.
5. `postlab/new-case.html`: one new situation, not in the lab, solved with the same process: predict, explain, check.
Finished, sure (confidence) and right (understanding) are three different things. Never mix them in one number.

- Lab 6, equation (6-15): water, carbon dioxide, light, glucose, oxygen.
- Lab 7, gene to protein: a nucleotide into a new strand; one changed base (sickle cell, 7-4 area); DNA packed into a chromosome.
- Lab 8, one cell becomes two with the same chromosomes: a chromosome, the centrioles, the nuclear membrane. Beads 2n = 4.
- Lab 9, one cell becomes four different ones: a homologous pair, a crossover, a pair that fails to separate.
- Lab 10, alleles in, offspring out: an allele from parent to child, an X-linked allele in a family, corn seeds back to their parents.

## Files and saved names
Steps and file names are fixed in `shared/labs.json` ("stages"). Every page in the list must exist. Every page puts its saved name in the `data-work` of bios101-sync.js. Saved name = `labN.<file name in camelCase>.v1`; exceptions: prelab.html = `labN.readFirst.v1`, postlab.html = `labN.questions.v1`, sheet.html saves nothing, front page = `labN.stepsDone` + its old goals name (Lab 8 new: `mitosis_ch8_goals_tracker`). Old pages `during_lab/in-lab.html` become a short page that sends the student on to the first In-Lab step (location.replace, plus a visible link). `advanced/optional.html` = real optional extras or a list of links to the lab's own practice; no placeholder text of another lab.

## Tests
- Every browser test: `CDP_PORT` in your own range, only ONE browser open per agent, close it (c.close()). Use `nav-lib.mjs` from `101Labs/.claude-tools/`. Block *supabase.co* and *access.json* like test-lab5.mjs.
- Keep a test script near one minute; split long ones. Run the slow ones in the background. No result is not a pass.
- Widths 320, 390, 768, 1366. Look at the screenshots yourself (Read the png), at least one per page: overlaps, cut labels, empty bands. Shots go in your scratch folder, not in the repo.
- Report honestly: what passed, what failed, what you did not test.

## Taking over
Keep `docs/progress-<your name>.md` short and current (done, next, open problems), so another agent can continue if the account limit stops you.
