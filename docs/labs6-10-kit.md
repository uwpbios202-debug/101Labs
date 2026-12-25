# The kit for Labs 6 to 10 (`shared/lab/`)

API document. It only grows; nothing here is renamed. What works already: `docs/progress-labs-kit.md`.
Every page is a small html file with one **inline** script that holds the content. The kit draws the rest.
Examples that work: `shared/lab/demo/*.html`.

## 1. A step page

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Chromatography</title>
<script src="/101Labs/shared/bios101-sync.js" data-work="lab6.chromatography.v1"></script>
<link rel="stylesheet" href="/101Labs/02_Eukaryotes/prelab/mastery.css?v=3">
<link rel="stylesheet" href="/101Labs/02_Eukaryotes/during-lab/bench.css?v=2">
<link rel="stylesheet" href="/101Labs/shared/lab/bench.css?v=2">
</head>
<body class="lb lb-in">
<main></main>
<script src="/101Labs/02_Eukaryotes/prelab/mastery.js?v=bench3"></script>
<script src="/101Labs/shared/lab/approved.js?v=1"></script>
<script src="/101Labs/shared/lab/bench.js?v=2"></script>
<script>
LabBench.init({ lab: 6, key: 'lab6.chromatography.v1', next: 'bands.html',
  title: 'Chromatography', pages: '6-2, 6-3',
  where: 'Light is caught by pigments. Here you separate those pigments.',
  todo: { do: ['Grind the leaf.', 'Run the paper.'], bring: 'spinach, solvent, paper' },
  look: { label: 'One thing I want to ask', ph: '' },
  steps: [ { name: 'Guess', seq: [ /* items */ ] }, { name: 'Look back', back: true } ] });
</script>
<script src="/101Labs/shared/bios-nav.js"></script>
</body>
</html>
```
- Body class: `lb lb-pre` (purple), `lb lb-in` (green), `lb lb-post` (teal).
- Leave `<main></main>` empty: the kit builds the title, the line "Lab manual p. …", the progress bar, Back/Next. (A page may also write that shell itself, as in Lab 5.)
- Drawing items also need `<script src="/101Labs/01_Science_of_Biology/during_lab/sketch-pad.js?v=2"></script>` before bench.js.
- Process pages (part 4) also need `process.css` and `process.js`; bead items also need `beads.js`. Order: mastery, approved, sketch-pad, bench, beads, process, your own `manualN.js`, the inline script.
- **My Sheet and Study read your page by running its inline init script** without its html. So: exactly one inline script with the init call; it may use only `Mastery`, `LabBench`, `LabProcess`, `LabBeads` and your lab's `<folder>/manualN.js` (quotes, shared drawings; the sheet and study pages load it too). Touch the document only inside functions (`mount`, `side: function`, ...).

### cfg
| field | meaning |
|---|---|
| `lab`, `key`, `steps`, `next` | lab number, saved name, steps, file of the next page |
| `title`, `pages`, `where` | heading; manual pages; one line: which stop of the process this station is |
| `todo` | `{do:[...], bring:'html', go:'html'}` = "What you will do" and "Bring to your bench", on top of the first step until its first action is done |
| `look` | `{label, ph}` = the last writing box |
| `fix(S)` | repair old records after loading |
| `changed(id, S)` | after typing in any box |
| `sheet` | `[{name, seq, page}]` = items of this record that are asked on another page |
| `photos`, `fixList`, `expose` | as in mastery.js |

### Step
`{ name, intro, seq: [items], side: 'html' or function (b), doneMsg, end: 'html' or function (b), back: true, items: [Mastery.I(...)], custom(S), mount(stage, api, b), finished(S) }`
- `seq` = one action or question at a time. `side` = card beside it (a `<section class="card">…</section>`), on a phone under it.
- `items` = "How sure are you?" first, then the choices, then the manual's sentence (Mastery questions; right answer first, the page mixes them).
- `back: true` = the last step, "Before you go on".
- `custom` + `mount` + `finished` = your own model. Save in `S.v` (`b.S().v.name = …; b.save()`).
- `b` (the helper given to functions): `b.val(id) b.num(id) b.S() b.esc b.quote b.save() b.redraw() b.finish(id) b.go(step, itemId) b.live(item)`.
- Links inside a page: `<button type="button" data-go="2" data-item="q3">` opens step 3 (counted from 0), item q3.

## 2. Items in `seq`
Every item: `{ id, type, lead, ... }`. `id` is saved for good: never rename or reuse it. `lead` = short bold line. Any item may also have:
- `html` = html above the question (a picture, a table); `quotes: [Q, …]`; `hints: ['…', Q]` (one more each time, the first opens by itself after a wrong answer); `x` = the reason, shown after the right answer; `sure: true` = asks "How sure are you?" first (ask, pick, num, match, order, spot, label).
- **`draft: true, src: 'Campbell 12th ed., Ch. 10'`** = our answer is not approved by Stephen. In the local preview it works and shows the mark "Draft answer". On the live site, until the lab is approved in `approved.js`, the student can answer and it is saved, but nothing is called right or wrong, no key and no hint is shown, and the page says "The answer is still being checked by your instructor. Yours is saved." The last step lists it with the student's own answer. Study leaves it out. To see the live version locally add `?live=1` to the address.
- `Q` = `Mastery.Q('word for word sentence', '6-3')`.

| type | fields |
|---|---|
| `act` | `quotes, more (html), btn` one thing to do |
| `text` | `label, ph, key (html), line: true, hints, quote`; `read(typed) -> {ok, say}` = the page checks |
| `ask` | `q, opts, a, x, hints, mark, most: true` ("Most groups find", any answer kept); without `a` = any choice is saved, `why: false` = a guess (no line about the answer) |
| `pick` | `q, opts, a, quote, quote2, hint` the manual prints the answer |
| `num` | `label, unit, check(v)` returns `''` or the hint; or `a, tol` with `hint`; `any: true` = a measurement, only a number is asked |
| `draw` | `lens, quote, list: [[id, label], …], more` |
| `grid` | `boxes: [[id, label, Q or ''], …], ph, look, more` |
| `cmp` | `of: id` did it match your guess? (`opts` if the guess was a choice) |
| `table` | `cols: ['', 'Purple', 'Yellow'], rows: [['Ear 1', 'e1p', 'e1y'], …], caption, ph, need` see below |
| `match` | `q, pairs: [[left, right], …], extra: ['wrong name'], hints, x` tap a left one, then its partner |
| `order` | `q, list: ['first', 'second', …]` in the RIGHT order (the page mixes them), `x, hints, guess: true` = saved, not checked |
| `spot` | `q, pic, spots: [{id, name, x, y, r}], a: 'id' or [ids], dots: false` = no numbers on the picture (a photo) |
| `label` | `q, pic, spots: [{id, name, x, y}], extra: ['wrong name'], after: pic` = labeled picture shown when finished |
| `explore` | `q, pic, spots: [{id, name, x, y, html}], need: 'all' or number` tap each structure, read about it |
| `beads` | `q, group, stage, model, opts, x, hints` see part 5 |
| `model` | `make(box, saved, b) -> { data(), check() -> {ok, say} }` your own model as one item |

- Options: if the right answer is the first one in ALL checked questions of the page, the kit mixes what the student sees (same order at every visit; the saved number stays yours). `keep: true` leaves one item as written.
- `pic` = `{ src: '../images/x.png', alt, w, h, credit: 'Campbell Biology, Figure 5.23' }` or `{ svg: '<svg viewBox=…>…</svg>', alt, credit: 'Drawing' }`; `max: 320` = widest in px. `src` counts from your page. `x, y, r` are **percent of the picture** (0 to 100; `r` percent of its width, default 5).
- `table` cells: text = id of an empty box. Or an object: `{ text: 'printed' }`; `{ id, a: 'x' or ['x', 'ex'] }` checked words; `{ id, a: 12, tol: 1 }` checked number; `{ id, check(v, b) -> '' or hint }`; `{ id, opts: ['+', '−'], a: 0 }` a choice; `{ calc(b) -> text }` worked out by the page; plus `hint`, `ph`, `draft`, `src`, `unit`. Without `a`/`check` it is only saved. `need: 4` = at least so many boxes filled.
- After three misses every checked item also offers "Leave it for now": the student goes on, and it comes back in "Before you go on".

### What is saved (record `S` under `key`)
`S.v[id]` answers (text, number of the choice in YOUR order, `{…}` for match/label, list for order, `S.v[cellId]` for each table cell) · `S.done[id]` finished · `S.first[id]` true/false right on the first try · `S.sure[id]` 'guess' 'think' 'sure' · `S.ticks`, `S.sk` drawings, `S.bd` bead models · `S.hint`. Two tabs with the same page join their answers.
`LabBench.score(S, cfg)` → `{ done, of, right, checked, sure: {guess, think, sure}, sureMissed }`: three different things, never one number.

## 3. Front page: `hub.css`, `hub.js`
```html
<title>Lab 6 Photosynthesis</title>
<script src="/101Labs/shared/bios101-sync.js" data-work="lab6.stepsDone photosynthesis_ch6_goals_tracker"></script>
<link rel="stylesheet" href="/101Labs/shared/lab/hub.css?v=1">
</head><body>
<div id="hub"></div>
<script src="/101Labs/shared/lab/hub.js?v=1"></script>
<script>
LabHub.init({ lab: 6, title: 'Photosynthetic Pigments', goalsKey: 'photosynthesis_ch6_goals_tracker',
  week: { build: ['…'], observe: ['…'], decide: ['…'] },
  goals: [ { part: 'I. Pigments', links: [['Words', 'prelab/words.html']], rows: [['l6_old_id', 'Goal in the manual’s words'], …] }, … ],
  extra: [['LeafLingo: practice the words', 'LeafLingo.html'], …] });
</script>
<script src="/101Labs/shared/bios-nav.js"></script>
```
Steps come from labs.json. `goalsKey` and row ids: the OLD ones of the front page you replace (Lab 6 `photosynthesis_ch6_goals_tracker`, 7 `mitosis_ch8_tracker`, 8 new `mitosis_ch8_goals_tracker`, 9 `meiosis_ch9_tracker`, 10 `genetics_ch10_tracker`). Text may hold `<i>`. Put `<div id="hub"></div>` first and nothing else.

## 4. Process pages: `process.css`, `process.js`
All of them become normal LabBench pages (`cfg` fields `lab key next title pages where look` as above; same saving, My Sheet and Study). `steps: [...]` = your own extra steps, placed before the last one.

### `LabProcess.focal(cfg)` (prelab/focal.html)
```js
LabProcess.focal({ lab: 6, key: 'lab6.focal.v1', title: 'The Equation', pages: '6-15', next: 'journeys.html',
  whole: 'Light energy turns carbon dioxide and water into glucose and oxygen.',       // one sentence, shown after the guess
  pic: { svg: …, alt: … },
  stops: [ { id: 'light', name: 'Light is caught', x: 20, y: 30,        // place on pic, in percent
     in: 'light', what: 'Chlorophyll takes in light.', out: 'energy', where: 'thylakoid membrane', why: '…',
     quote: Q, draft: true, src: '…',                                     // if the text is not printed in the manual
     ask: { q: 'Before you look: what comes in here?', opts: […], a: 0, hint: '…' } } ],   // ask is optional
  inOrder: true,                 // stops are listed in the order of the process (false = structures, no order)
  guess: { q: 'Put the steps in the order you think.', items: [ …own items instead of ordering… ] } });
```
Steps: Your first guess (nothing is called wrong) → Look inside (tap each structure: What comes in, What happens, What goes out, Where, Why) → Say it (own words, then `whole`) → your steps → Look back. Saved ids: `order1` (first order), `why1` (first words), `look1`, `say1`, `cmp1`, and `s_<stop id>` for each ask.

### `LabProcess.journeys(cfg)` (prelab/journeys.html)
```js
LabProcess.journeys({ lab: 6, key: 'lab6.journeys.v1', title: 'Journeys', pages: '6-1, 6-15', next: '../during_lab/chromatography.html',
  journeys: [ { id: 'water', name: 'Water', start: 'I am a water molecule in the soil.', pic: {…},
    stops: [ { id: 'root', name: 'Root', where: 'in the root hair', what: 'I move in by osmosis.', become: 'still water',
        why: '…', quote: Q, x: 20, y: 80,                               // x, y only with pic: "you are here"
        change: { q: 'What happens to me here?', opts: […], a: 0, hint: '…', x: '…' },     // optional: guess before "what" shows
        next: { q: 'Where do I go next?', opts: ['Xylem', 'Stoma'], a: 0, hint: '…', x: '…' },  // may be left out: the kit asks with the names of the stops
        cross: { journey: 'co2', stop: 'stroma', say: 'Here I meet carbon dioxide.' } } ] } ] });
```
Each journey is a step; each stop is one question, so the stops passed stay above as a track. A crossing point has a button to the same place in the other journey. Item ids: `<journey>_<stop>` and `<journey>_<stop>_c`. `draft`, `src` go on a stop, on `change` or on `next`.

### `LabProcess.rebuild(cfg)` (postlab/rebuild.html)
```js
LabProcess.rebuild({ lab: 6, key: 'lab6.rebuild.v1', focal: 'lab6.focal.v1', title: 'Rebuild It', next: 'new-case.html',
  stops: [ { id, name }, … ],                                          // same ids and order as on the focal page
  links: [ { from: 'light', to: 'split', opts: ['because …', 'because …', 'because …'], a: 0, hint: '…', x: '…' } ],
  whole: '…' });
```
Steps: Put it in order → Join the steps ("… comes before … because") → Compare (first guess beside the rebuilt one, read from `focal`) → Look back with three separate lines: Finished, Sure, Right on the first try.

### `LabProcess.newCase(cfg)` (postlab/new-case.html)
```js
LabProcess.newCase({ lab: 6, key: 'lab6.newCase.v1', title: 'New Case', next: 'postlab.html',
  story: '<p>…</p>', pic: {…},                                         // stays beside every question
  predict: [items], explain: [items], check: [items] });
```
Items as in part 2. `predict` is saved without right or wrong; the checked questions belong in `check`. Use `sure: true` there.

## 5. Bead chromosomes: `beads.js` (Labs 8, 9, 10)
2n = 4. Pair 1: centromere in the middle, genes of 2, 4 and 6 beads (tongue R/r, chloride channel T/t, blood type A/B/o). Pair 2: centromere off center, genes of 2, 4 and 3 beads (earlobe F/f, widow’s peak W/w, hemoglobin B/b). Bead colors as on 10-13, 10-14. Yellow centromere = paternal, blue = maternal (8-2); paternal is drawn as a square and maternal as a round one, so it is not color alone.

**As an item (easiest):**
`{ id: 'm3', type: 'beads', group: 'cell', model: 'mitosis', stage: 'metaphase', lead: 'Metaphase', q: 'Set up the cell in metaphase.', hints: [...], x: '…' }`
Items with the same `group` on a page go on with the same cell. A hint about what is not right yet comes from the model. `opts` = the options below.

**By itself:** `var b = LabBeads(el, opts)`; `b.check(stage) -> {ok, say}`, `b.state()`, `b.load(state)`, `b.set(stage)` (puts a finished stage on the table), `b.undo()`, `b.counts()` (chromosomes in each cell), `b.gametes()` (allele letters in each cell).
opts: `model: 'mitosis' | 'meiosis'`, `start: 'G1'` or any stage, `genes: { p1: 'RTA', m1: 'rTB', p2: 'FWB', m2: 'fWB' }` (paternal/maternal strand of pair 1, 2; blood type letters A, B, o), `letters: true` (allele letters beside the strands), `error: 'I' | 'II'` (nondisjunction in anaphase I or II, one pair only), `tools: [...]` (default all of: copy, nucleus, centrioles, spindle, cross, split, pull, divide), `onChange(state)`.

Stage names: mitosis `G1 S G2 prophase metaphase anaphase telophase`; meiosis `G1 S G2 prophase1 metaphase1 anaphase1 telophase1 prophase2 metaphase2 anaphase2 telophase2`.

**Still drawing:** `LabBeads.picture(stage, { model, error, genes, letters, crossed: true, title, alt })` → svg text for `pic.svg` or `html`. `LabBeads.strands(genes, {letters})` → svg of the four strands alone, large (Lab 10 bead person).

Moving: drag; or tap a chromosome and then a place; or keyboard (Tab to a chromosome, arrow keys).

## 6. My Sheet: `sheet.js`
Page as in part 1 with body `lb lb-post`, `<title>My Sheet</title>`, `<main></main>`, every saved name of the lab in `data-work`, scripts: mastery, approved, sketch-pad, bench, beads (if used), process, manualN.js, sheet.js, then
```js
LabSheet.init({ lab: 6, pages: [ ['Chromatography', '6-2, 6-3', 'during_lab/chromatography.html'], … ] });
```
Pages in the order of the manual. Guesses (`why: false`, `guess: true`) are left out. It saves nothing. Leave one item out: `sheet: false` on the item.

## 7. Study: `study.js`
Css: mastery.css, `/101Labs/shared/tap-sets.css?v=2`, `/101Labs/shared/recall.css?v=2`. Body: `<main id="app"></main>`. Scripts: `/101Labs/shared/read-number.js?v=1`, mastery, approved, bench, beads (if used), process, manualN.js, `/101Labs/shared/recall.js?v=5`, study.js, then
```js
LabStudy.init({ lab: 6, key: 'lab6.study.v1', topics: [ ['Pigments', 'prelab/words.html', 'words:q1 chromatography:c2 n1', '<p>story (optional)</p>'], … ],
  extra: { n1: { text: '…', type: 'mc', options: […], correct: 0, why: '…' } },   // questions of this page only (shapes: top of shared/recall.js)
  full: { 'bands:q3': 'The question written out in full' },                          // when it needs its page to make sense
  note: '<p>…</p>' });
```
`words:q1` = file name without .html, then the item id. Works for ask, pick, num, match, label, order, `items` questions and checked table cells (`corn:cellId`). Not for `most: true`, guesses or written answers. Drafts are left out by themselves while the lab is not approved.

## 8. Approval: `approved.js`
`window.LabApproved = { 6: false, 7: false, 8: false, 9: false, 10: false };` The lead turns a lab on with one word.

## Added later
- `text` on an item = html beside its picture (`pic`), above the question. `pre` = short words before the answer in the ticked line.
- `wide: true` on an item = the side card steps away while this item is open (draw, grid and beads do that by themselves).
- `measure: true` in a LabBench cfg = the last step shows Finished, How sure, Right on the first try (process pages do that by themselves).
- Test helper: `101Labs/.claude-tools/labs610/kit-lib.mjs` (`start`, `go`, `play`, `look`) plays any kit page like a student, right or wrong, and checks width, button height, text size, overlaps. For a `text` item with `read`, put `answer: '…'` on the item; for a `check(v)` cell that is not a number too.
- **Navbar (12/24):** the navbar uses the class names `now`, `here`, `on` and plain `button`, `a`, `b`. In your own css start every rule with `main` (for example `main .now`), never with `.lb .now` or a bare tag. `t.nav('name')` in kit-lib.mjs checks it.
- **Version numbers:** bench.css, bench.js, process.css and process.js are at `?v=2` since the navbar fix. Pages written with `?v=1` load the same files (nothing is published yet); the lead raises all pages in one go before publishing.
- Beads: without `genes` each pair has one gene with two different alleles (9-7): `{ p1: 'RTA', m1: 'RTB', p2: 'FWB', m2: 'FWb' }`. More opts: `needCross: false` = prophase I is right without crossing over; `up: { 1: 'p', 2: 'm' }` = which partner faces the top pole in a drawing (independent assortment); `counts: true` (drawings) = the number of chromosomes under each cell, with n + 1 and n − 1 after meiosis II. Tool `pull` moves what is beside the plate to the nearer pole. For the error, the student moves one chromosome to the wrong pole by hand.
- My Sheet: a `model` item shows there only with `print(data, b) -> html`; a custom step only with `print(S, b) -> html` on the step.
- Study: `files: { short: 'folder/page.html' }` for a page that is not in labs.json. The console says which id is wrong when the questions do not load.

### Added 12/26, after the check of Lab 6
- **Looking back at a hidden answer.** While our draft answers are hidden, an item that needs one is left out of the page (also of My Sheet, Study and the count). A `cmp` whose `of` item is hidden goes by itself. But mostly `of` is a guess and the answer stands in ANOTHER item: name that one. `{ id: 'm', type: 'cmp', of: 'g1', needs: 'q2', … }`. `needs` works on every item, takes one id or a list (item, table cell, Read First question, or stop of the focal page) on the same page; one hidden id is enough to leave the item out. If a step has nothing left, it says so.
- `cmp` with `opts: true` takes the choices from the item in `of`.
- **`tell: 'Next stop: Xylem.'`** on an `ask` = said after the student's choice even while the answer is a hidden draft. The choice is then locked and not listed as "being checked". Journeys do it by themselves with the name of the next stop. Write there only what is not in doubt.
- **Words that promise hints, keys or comparing.** `<p class="when-shown">Stuck? Take a hint.</p>` is seen only while our answers can be seen (approved, or the local preview); `<p class="when-hidden">…</p>` only while they are hidden. In code: `LabBench.shown(6)` or `b.shown()` → true or false. The classes only hide: the words are still in the file, so never put an answer in them.
- **Steps without a fixed order.** `order` items: `list: ['light', ['oxygen', 'sugar'], 'plant grows']` = the two in the inner list may stand in either order. Focal and rebuild: `either: true` on a stop = it may change places with the stop just before it (on both pages the same). Saved answers stay valid as long as the steps themselves keep their order in the list. Only neighbors can share a place.
- **"Not yet" goes away** as soon as the student changes something in that item. In your own model or step call `b.changed()` after every change (a tap, a drag, a reading put in): it clears the message and saves. Inside a `model` item `b.save()` and typing in an input do it too, so a model that saves after every change needs nothing. A message that your own model or step draws itself is yours to clear.
- The last step says for every question where it stands ("Water, Stop 2: Root. Where do I go next?") and lists steps that are not finished.
- Questions about the student's own data (a `model`, a `num` or a table cell with `check(v, b)`): read other answers only through the `b` you are given (`b.val`, `b.num`, `b.S().v`). Then the kit knows what the item uses: when that changes, the item is made new, and an answer that no longer fits is asked again.

## 9. Words to Know: `words.js`, `words.css` (prelab/words.html)
The same page as `05_Lipids/prelab/words.html`: all words as cards (Pronounce, Practice, Explain it, How to study, Slow, Print, the Lingo), then "From memory", then "In my words" if you want it, then your own steps. **Keep your page, its key and all item ids: only move your old steps into `steps`.** The work saved in them stays. Full page (Lab 5's words in this form: `shared/lab/demo/words.html`):

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Words to Know</title>
<script src="/101Labs/shared/bios101-sync.js" data-work="lab6.words.v1"></script>
<link rel="stylesheet" href="/101Labs/02_Eukaryotes/prelab/mastery.css?v=3">
<link rel="stylesheet" href="/101Labs/02_Eukaryotes/during-lab/bench.css?v=2">
<link rel="stylesheet" href="/101Labs/shared/lab/bench.css?v=2">
<link rel="stylesheet" href="/101Labs/shared/lab/words.css?v=1">
</head>
<body class="lb lb-pre">
<main></main>
<script src="/101Labs/02_Eukaryotes/prelab/mastery.js?v=bench3"></script>
<script src="/101Labs/shared/lab/approved.js?v=1"></script>
<script src="/101Labs/shared/lab/bench.js?v=2"></script>
<script src="/101Labs/shared/lab/words.js?v=1"></script>
<script src="../manual6.js?v=1"></script>
<script>
LabWords.init({ lab: 6, key: 'lab6.words.v1', next: 'focal.html', lingo: ['LeafLingo', 'LeafLingo.html'],
 words: [
  { w: 'Chlorophyll', parts: [['chloro-', 'green', 'yellow', 'leaf', 'Chlorine gas has this color.'], ['-phyll', 'leaf', 'light', 'water', 'A mesophyll cell is in the middle of it.']],
    mean: 'the pigment that makes leaves green', wrong: ['the pigment that makes leaves orange', 'the opening where gases go in and out'], mix: ['Carotenoid', 'Pigment', 'Stoma'] },
  { w: 'Carotenoid', mean: 'a yellow, orange or bright red pigment', wrong: ['a green pigment', 'a blue pigment in the vacuole'], tip: 'Think of a carrot.' },
  { w: 'Pigment', mean: 'a substance that absorbs some light and reflects other light', wrong: ['a substance that makes light', 'a gas from the air'], tip: 'Paint has it too.', more: 'We see the light that it reflects.' },
  { w: 'Stoma', mean: 'an opening in the leaf surface, where gases go in and out', wrong: ['a layer that covers the leaf', 'a tube that carries water'], tip: 'It means “mouth” in Greek.' } ],
 mine: { text: 'The manual asks for these terms (p. 6-9). Write first. Then open the check under the box.', terms: [['m_pig', 'Pigment'], ['m_sto', 'Stoma', 'Stoma (stomata)']] },
 look: { label: 'Which word do I still mix up?', ph: 'I mix up…' },
 steps: [ { name: 'Pigments', seq: [ /* your old items, same ids */ ] }, { name: 'Look back', back: true } ] });
</script>
<script src="/101Labs/shared/bios-nav.js"></script>
</body>
</html>
```
| field | meaning |
|---|---|
| `words` | in the order of the cards. `w` word with a capital letter; `mean` right meaning, small first letter, no period at the end; `wrong` two wrong meanings |
| `parts` | only if the parts help: `[part, meaning, wrong, wrong, hint]` each. If the first one ends with `?` they are questions to compare, as Lab 5 does for osmosis: `['What moves?', 'water', 'solute', '', 'hint']` |
| `tip` | the hint for a word without parts (needed there). A question or a short sentence |
| `more` | one more sentence after the meaning (optional) |
| `mix` | three other words of the list that are easy to mix up, for "From memory". Without it: the neighbors in the list |
| `lingo` | `[name, file in the lab folder]`; leave it out if the lab has none |
| `mine` | terms the manual asks for but does not define: `[new id, word of the list, label]`. Saved in this record and printed on My Sheet. Leave it out if your old steps already ask them |
| `steps` | your old steps, unchanged. The last one is `back: true`. Without `steps` the page ends after "From memory" or "In my words", as in Lab 5 |
| `title`, `look`, `next` | as on every page. The heading is "Words to Know" by itself |
| `sounds` | folder with `<id>.mp3` and `<id>-say.mp3` (id = the word in small letters). Without it the voice of the computer or phone reads the words |

- Texts may hold `<i>`, `<sub>`, `<sup>`. `draft: true` on a word works as on items. Changing the list later starts "From memory" again; the ticks on the other words stay.
- My Sheet and Study read the page as before (`words:w1`); the cards are not questions for Study.
- `it.play` and `t.play` in kit-lib.mjs do not play the cards: set `__mastery.go(3)` (or 2 without `mine`) first, then `t.play()`.
- The console says what is missing (a tip, a wrong meaning, a word in `mix`).
- **Your word list may stand in its own file** (`<script src="words10.js?v=1"></script>`, `window.WORDS10 = [...]`). Study and My Sheet read your page from outside: they load every script of the page that lies in the lab's own folder, once, in the order of the page, and then run the inline script with `LabWords.init`. So: such a file only defines things (it does not touch the page or start anything), all it needs from `/101Labs/shared/` is used inside functions, and everything the inline script names is in that script or in one of those files. The same holds for every page that Study or My Sheet reads.
- Test after every change of the page: `node t-words-read.mjs` in `101Labs/.claude-tools/labs610/` opens Study and My Sheet of all five labs.

### Study first, then name: know.js, know.css (12/25)
`LabKnow.step({...})` makes one step with a numbered picture and two buttons: study the names and functions, then name as many as you can. Fields are explained at the top of `shared/lab/know.js`. Used on the first Pre-Lab page of Labs 7 to 10 (dna, cell, meiosis, genes). Load `know.js` after `bench.js`. Test: `labs610/know.mjs <shots> <w> <h> <page>`.
