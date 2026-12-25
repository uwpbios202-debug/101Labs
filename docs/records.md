# Records that outlive the course

Made in step 0.4 of `docs/study-planner-plan.md`. The code is `shared/records.js`. Steps 5.1, 5.2, 5.4, 5.5 and 5.7 use it.
Only the five kinds below exist. Another kind is added when a step uses it, never before.

**Not for** `bios101.studyPlan.v1`. The plan stays as it is.

## What every record has
- `id`: its own name. It never changes and is never used again for something else.
- `kind`: `idea`, `link`, `explanation`, `proof` or `review`.
- `v`: the version of its shape. All five are at 1.
- `made`, `changed`: "2027-03-01T14:05:00.000Z".
- `from`: where it came from: `{by, at}`.
  - `by`: `site` (we wrote it), `student`, or `file` (a take-home file that was opened again).
  - `at`: the page, or the source: "Lab manual p. 2-9".

## An idea does not belong to a course
Osmosis is `idea.osmosis`. A course points to it. In 2031 it is still there without the course.
So no id holds a course, a lab or a semester. The labs of an idea stand in a list inside it.

## The five kinds
**idea**: written by us in `shared/ideas.json`. Never in a student's record.
- id `idea.osmosis` · `name` · `say` (the idea in one or two short lines) · `labs` `["2", "5"]` · `pages` `["2-9"]` · `first` (ids of the ideas it needs) · `later` (names of later courses, never shown as learned)
- `ladder` "osmosis": only when the idea has exercises: `student/ladder/osmosis.json`. `start` "5": the lab after which the first visit comes.

**link**: how two ideas belong together. Also in `shared/ideas.json`.
- id `link.enzyme.made-of.amino-acid` · `a`, `b` (ids of ideas or words) · `say` (the link as one sentence, always show this) · `how`, never empty: `made-of` `causes` `controls` `needs` `turns-into` `changed-by` `evidence-for` · `pages` · `later` true or left out, with `course` "Physiology": show it as "Later: Physiology"

**The file `shared/ideas.json`**: `{v, about, how, words, chains, list}`
- `list`: the ideas and the links, as above. `how`: the words to show: `"made-of": "is made of"`.
- `words`: `{id: "word.heat", name, pages}`. Something that is an end of a link but not a big idea. It has no ladder and no visits.
- `chains`: `{name, links: [ids]}`. Links to read one after the other.
- `.claude-tools/test-ideas.mjs <repo>` checks every page against the lab manual. A new idea, word or link needs its words in `PROOF` there, or the test fails.

**The exercises of an idea: `student/ladder/<name>.json`** (only osmosis today). The page is `student/idea.html?i=<name>`. An idea opens when `ideas.json` gives it `ladder` and `start`, and this file is there. No code.
- `counts`: what counts at each step, in words. `mixups`: `{id, wrong, right, pages}`.
- `teach`: the pictures: `{h, pic: {in, out, ring, arrow}, lines, pages}`. `in` and `out` are percent of solute.
- `know`: questions `{id, q, opts, a, mix, why, pages}`. `a` = number of the right one. `mix` `{"1": "less-solute"}` = the mix-up behind a wrong one. Four at a time.
- `rebuild`: `{spots, edges, arrows, ends, setups: [{id, who, in, out, pages}]}`. This picture is made for osmosis. Another idea needs its own drawing in `idea.js`.
- `model`: an example of a good explanation. `explain`: `{id, q, facts, cause, how, result, check: [3 questions], pages}`.
- `use`: new cases: `{id, name, story, predict, why, vars, graph, claim, change, pages}`. In `vars` the first one of each list is right; the page mixes them.
- `test`: the delayed test: `{explain, use, compare: {about, explain, use}}`. Its cases stand nowhere else on the site.
- `.claude-tools/test-ladder-rules.mjs <repo>` checks every page against the lab manual.

**The rules: `shared/ladder.js`** (`Ladder`, no screen code; node can load it)
- `next(result, {wait, due, today, end})` the next visit `{step, wait, due}`. `visit(about, proofs, review, today, hasTest)` what the page does now.
- `standing(about, proofs)` `{told, understand, mixed, explain, use}`: for the four lines the student sees. The last try at a step counts.
- `kinds(about, proofs)` `{recognized, remembered, rebuilt, explained, used, newCase}`: the first day of each, or "". Never add them up. For the map (5.5): show what `rebuilt` and `explained` say.
- `mixed(about, proofs)` the mix-ups shown twice, until a new case is solved without a hint.

**The map: `shared/biology.js`** (`Biology`, no screen code; needs `Ladder`). The page is `student/map.html`.
- `build({list, words, chains, over, today, all}, proofs, explanations, reviews)` `{ideas, links, chains, ends}`: only what belongs on this student's map. `over(labs, day)` = the day each lab is over. `all` true = after the course.
- A link is lit when the last `explain` proof about its id is right and without a hint. Reading the answer sets its `review` to the next day, so the next try is from memory. A good one comes back after 42 days.
- An idea is `old` ("Time to rebuild this one") when nothing about it was done for 42 days and no visit is planned.
- `thenNow(about, explanations)` `{then, now, same}`: the first and the newest one of another day; the same question first.

**explanation**: the student's own words or drawing.
- id by itself · `about` (id of an idea or a link) · `text` · `sketch` (`paper` when it was drawn on paper) · `checked` `{cause, how, result}`, true or false, by the student. For a link only `{how, cause}`
- `prompt` (id of the exercise) · `ask` (the question as it was shown) · `said` true: said out loud · `test` true: from the delayed test · `draft` true: still typing, never show it as finished

**proof**: one time the student showed something. Never changed later: the next time is a new record.
- id by itself · `about` · `step`: `know`, `rebuild`, `explain` or `use` · `right` true or false · `reason` true, false, or left out when it was not asked · `hint` true or false · `case` (which new situation) · `mixup` (which one, if any) · `mixups` (all of them, when there is more than one)
- `missing` (explain: how many of the three points) · `words` (id of the explanation) · `paper` true · `data` (use: variables, graph and hypothesis right) · `test` true: from the delayed test
- "use" only counts when `right` and `reason` are both true

**review**: the next visit to an idea.
- id `review.osmosis`, one for each idea, and for each link of the map that was tried (`student/map.js` writes those, the planner does not use them) · `about` · `due` "2027-03-08" · `wait` (days) · `step` (the step it asks for) · `last` (id of the newest proof)
- `student/planner.js` reads `about`, `due` and `step` (`bigIdeas()`). Only `student/idea.js` writes it.

**Then and now** (step 5.8): nothing new is saved. The map and the file show the first and the newest `explanation` of the same thing. `student/idea.html?i=osmosis&again=1` asks the first question once more. The plan has one optional field for its card in the last week: `bye` (the name of the semester).

## Where they are saved
Private: only the student gets them (step 0.1). Each name holds `{"v": 1, "list": [records]}`.
- `nu.explain.v1`: explanations. `nu.proof.v1`: proofs. `nu.review.v1`: reviews.
- They are on the list of names in `shared/bios101-sync.js`. A page that writes one names it in `data-work`.
- Two devices with different records: both lists are joined by `id`, the one with the newest `changed` wins. The student is not asked, and no record is lost. So never delete a record: it would come back from the other device.
- Ideas and links are not saved for a student. A student's record only holds their ids.

## The take-home file (step 5.7)
Made and read by `shared/keepfile.js` (`KeepFile`, no screen code). The page is `student/keep.html`. The file is `my-biology-2027-05-10.html`.
- An HTML page without a program, and with a rule inside that nothing may run or be loaded. It opens without internet.
- The work stands before the page as plain JSON, in `<script type="application/json" id="my-biology">`, one thing on each line:
  - first line `{"format": "my-biology", "v": 1, "made", "count", "sum" (SHA-256 of the lines), "list": [`
  - then the records (`explanation`, `proof`, `review`), and what they are about: `idea`, `link`, `word`, `exercise` (the questions and answers), `visit` (`{date, ideas}`, the dates of the next years)
  - the exercises hold the delayed test only when the student has done it.
- **With a password:** the lines are parts of `{salt, turns, parts}` with AES-GCM (key: PBKDF2, SHA-256, 600,000 turns, Web Crypto). Each part is `iv.data` in base64; its first letter says what it is: `k` check, `d` data lines, `h` the page.
- **Reading:** line by line. A cut or damaged line is lost, the others are rescued. `clean()` lets only known kinds, shapes and plain text through. Nothing of a file is ever put in a page as HTML. Only ids that are not on the device yet are added, with `from.by` = `file`.
- **A new version:** raise `V`, keep reading the old ones, and add one made-up file of it to `.claude-tools/keepfiles/`. `test-keepfile.mjs` opens every file there.
- Paper stays paper: a drawing on paper is not in the file, only the day it was made.

## How to use the code
```html
<script src="/101Labs/shared/records.js?v=1"></script>
```
- `Records.make('proof', {about: 'idea.osmosis', step: 'explain', right: true}, {by: 'student', at: 'lab5/osmosis'})` a new record
- `Records.open(record)` gives it in today's shape. Gives `null` for something that is not a record.
- `Records.load('nu.proof.v1')` the list. `Records.save('nu.proof.v1', record)` adds one, or replaces the one with the same id. False = not saved.
- `Records.byId(list, id)`
- `Records.add('nu.proof.v1', records)` adds records of a take-home file exactly as they are, only new ids

## Rules for a new version
1. A field is only added or given a new name. Its meaning never changes.
2. Raise the number in `NOW` and add one function in `STEPS` that turns the version before into the new one.
3. `open()` takes every step from the old version up. An old record is changed on the device only when it is saved again.
4. Names that the code does not know stay in the record.
5. A record from a newer version is shown if possible, and saved back exactly as it was.
6. A record without `v` counts as version 0: it gets its missing facts filled in, nothing is taken away.
7. `test-records.mjs` keeps one old record of every version for good, and it must open.
