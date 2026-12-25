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

**explanation**: the student's own words or drawing.
- id by itself · `about` (id of an idea or a link) · `text` · `sketch` (`paper` when it was drawn on paper) · `checked` `{cause, how, result}`, true or false, by the student

**proof**: one time the student showed something. Never changed later: the next time is a new record.
- id by itself · `about` · `step`: `know`, `rebuild`, `explain` or `use` · `right` true or false · `reason` true, false, or left out when it was not asked · `hint` true or false · `case` (which new situation) · `mixup` (which one, if any)

**review**: the next visit to an idea.
- id `review.osmosis`, one for each idea · `about` · `due` "2027-03-08" · `wait` (days) · `step` (the step it asks for) · `last` (id of the newest proof)
- Agent 1 reads `about`, `due` and `step` in `tasks()`.

## Where they are saved
Private: only the student gets them (step 0.1). Each name holds `{"v": 1, "list": [records]}`.
- `nu.explain.v1`: explanations. `nu.proof.v1`: proofs. `nu.review.v1`: reviews.
- They are on the list of names in `shared/bios101-sync.js`. A page that writes one names it in `data-work`.
- Ideas and links are not saved for a student. A student's record only holds their ids.

## How to use the code
```html
<script src="/101Labs/shared/records.js?v=1"></script>
```
- `Records.make('proof', {about: 'idea.osmosis', step: 'explain', right: true}, {by: 'student', at: 'lab5/osmosis'})` a new record
- `Records.open(record)` gives it in today's shape. Gives `null` for something that is not a record.
- `Records.load('nu.proof.v1')` the list. `Records.save('nu.proof.v1', record)` adds one, or replaces the one with the same id. False = not saved.
- `Records.byId(list, id)`

## Rules for a new version
1. A field is only added or given a new name. Its meaning never changes.
2. Raise the number in `NOW` and add one function in `STEPS` that turns the version before into the new one.
3. `open()` takes every step from the old version up. An old record is changed on the device only when it is saved again.
4. Names that the code does not know stay in the record.
5. A record from a newer version is shown if possible, and saved back exactly as it was.
6. A record without `v` counts as version 0: it gets its missing facts filled in, nothing is taken away.
7. `test-records.mjs` keeps one old record of every version for good, and it must open.
