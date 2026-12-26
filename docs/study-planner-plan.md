# My Study Plan: the development plan

**This is the authoritative development plan for My Study Plan** (`student/planner.html`).
Version 6, 12/24/2026. **It is the only plan.** Everything written before is merged in here. Do not start a second plan file: change this one.

**Goal:** a student hands over their syllabi once. The planner then knows every quiz, exam, lab and due date in every class. It says what to do next, for how long, and why. It still works after a bad week.

**The bigger goal:** the study time it plans builds connected understanding that lasts for years, not facts for the next quiz.

**The long road:** this planner is the first piece of NOETUNI, a system for a whole life of learning. Phases 0 to 6 build that first piece. Part F holds the rest, and it starts only when its gate is passed.

## RESUME HERE
- **12/25/2026, latest:** Phase 7 is built and published; 6.1 is run (see there). Next: Stephen looks on a real phone (6.2). 5.9 changes lab pages: ask first.
- **12/25/2026:** Stephen approved Phase 7 (the calendar is the base). Order 7.5, 7.2, 7.1, 7.3, 7.4. Publish each.
- **Status 12/24/2026:** Stephen said "go". 0.1 and 0.2 are done. Building goes on.
- **One main session and two agents.** See Part A.
- **Approvals are already granted.** See "Approved in advance" in Part A. Do not stop to ask.
- **Next task:** agent 1: 6.1, the full check. Agent 2: 5.6. After that 5.9, starting with Lab 5, and the Lab 4 Study page. The newest state is in `docs/agent-1.md` and `docs/agent-2.md`, and at the top of `../101Labs-preview/HANDOFF.md`.
- **Uncommitted in the main folder:** `shared/bios-nav.js`, `01_Science_of_Biology/new.html` and `shared/lab-path.js` belong to the Lab 1 sample: do not stage them.

The main session keeps this block up to date. Agents write in their own notes.

---

# Part A. Rules

## Decided by Stephen. Do not ask again, do not bring back under another name
- **Step 11 is NOT WANTED.** In the first plan it was "Reminders and a calendar link that updates". So: no emails, no texts, no push messages, no live calendar address.
- **Instructor View is NOT WANTED.** No instructor dashboard, report, or monitoring of study plans.
- **An instructor can never see a student's study plan.** Stephen: "That cannot happen!" This also covers every tool that exists today, such as "View as student".
- **Everything is stand-alone and free.** Something paid is proposed only if the full effect cannot be reached without it. See "Do we need anything paid?" in Part E.
- **No flashcards.** Students build connected understanding that lasts, not separate facts.
- **No paid service and no outside service.** The syllabus reader is our own system, enclosed in this site. It runs on the student's device. No syllabus file, photo or text is ever sent anywhere. One exception to solve: the microphone, see 1.3.
- **Dates come from the student's own syllabi.** The student uploads them, pastes them or reads them aloud.
- **Only what the student says or accepts goes in the plan.** No invented meals, habits or dates.
- **A tool opens on a full example,** never on an empty form.
- **The name is NOETUNI. It is ours and it is settled.** Do not check it, question it or discuss it. A session that brings it up stops and leaves the build.

## Approved in advance
Stephen approved every step of this plan on 12/24/2026, so the build never stalls. Stephen looks at everything once, at the end: step 6.2.

**Do these without asking**
- Commit and publish each step when its tests pass.
- Publish the textbook readings (0.2).
- Make the live database changes named in 0.1, in the order written there: practice test passed, fresh backup made, change, live check.
- Write and use the list of big ideas (5.1), the page on understanding (5.2), the osmosis answers (5.3) and all ten "New situation" exercises (5.6).
- "New situation" exercises may go beyond the lab manual. Only there, and always with that label.
- Keep the microphone, with a clear notice before the first tap.
- Keep the Lingo word pages as a warm-up, never as the goal.
- Read "manual examination" as the lecture exams.

**Because nobody checks in between, the session checks more**
- Every answer and every link names its manual page or its source. Read that page again after writing.
- What cannot be backed by a source is left out and put on the list for 6.2.
- When two choices are both fine, take the simpler one, write it on the list, and go on.

**Approval does not make up a fact.** An unknown date stays "Not known yet", and the step is built around the empty place.

**Kept for 6.2, because it cannot be undone:** removing the old copies of saved plans from the old table. They stay hidden until then. Nothing waits for it.

**If a safety check of the tools blocks an action:** do not look for a way around it. Finish the rest, write it on the list, and go on.

## One main session and two agents
Stephen agreed to this on 12/24/2026. One product, one plan.

**The main session** reviews every step: it reads the changes, runs the tests again itself and looks at the phone pictures. Only the main session publishes, changes the live database and changes this file.

**The two agents** build. They never publish and never touch the live database. They commit in their own folder and report. Failed work goes back with the reason.

**Agent 1, the planner.**
- **Steps:** 0.3, 0.4, 1.2, 1.7, all of Phases 2, 3 and 4, then 6.3. The main session did 0.1 and 0.2 and does 6.1 and 6.2.
- **Owns:** `student/planner.*`, `student/speak*.js`, `student/courses.json`, `shared/labs.json`, `shared/semester.json`, `shared/bios101-sync.js`, `shared/bios-nav.js` and `docs/records.md`. `account/` and `supabase/` belong to the main session.

**Agent 2, the syllabus reader, then understanding.**
- **Steps:** 1.1, 1.3, 1.4, 1.5, 1.6 and 1.8, then all of Phase 5.
- **Owns:** `student/syllabus*`, the reader libraries, `shared/ideas.json`, `shared/recall.js`, the lab pages it changes in 5.3, 5.4, 5.6 and 5.9, and every new page of Phase 5.

**Where the two meet.** The owner builds its side, and the other only calls it.
- **Dates into the plan:** Agent 1 makes one function in 1.2 that takes the checked list. Agent 2 calls it in 1.4. The list has the shape written in Phase 1.
- **Reviews into the week:** Agent 2 saves "next visit" records in 5.4. Agent 1 reads them in `tasks()`.
- **Ideas that come first:** Agent 2 writes them in 5.1. Agent 1 uses them in 2.7.
- **Private records:** nothing new to call. Every name that is not on the list in `bios101_work_shared` is private by itself (0.1). New names of Phase 5 start with `nu.`. Agent 1 adds each new name to `NAMES` in `shared/bios101-sync.js`.
- **Buttons:** Agent 1 puts "Add my syllabi", "My Biology Map" and "Take my biology with me" on the planner page. Agent 2 builds what they open.

**Separate folders**
- Main session: `101Labs`, preview on port 8101. Agent 1: `101Labs-agent1`, branch `agent-1`, port 8111. Agent 2: `101Labs-agent2`, branch `agent-2`, port 8112.
- Preview of an agent: `ROOT_DIR=101Labs-agent1 PORT=8111 node ../101Labs-preview/serve.mjs`.
- Tests stay in `101Labs/.claude-tools/`. Each agent adds its own test files and does not edit the other's.

**Publishing** is done by the main session only
- An agent puts its commits on top of `origin/main`, runs its tests and reports.
- The main session reviews, runs the tests again, puts it on `main` and pushes. Never force. One push at a time.

**One short note for each agent:** `docs/agent-1.md` and `docs/agent-2.md`, about one screen long. Each agent makes its own at the start and writes only in its own.
- What I am doing now. What is finished, with date and commit.
- Files and database parts I changed.
- Tests I ran, with results, and what I did **not** test.
- Open problems. What I need from the other agent. The exact next action.

**Rules for both**
- Do not do the other agent's work, and do not change its files. Write what you need in your note.
- Do not redesign shared parts on your own: record shapes, saving, sign-in, the navbar.
- Keep what works. Never make up data, course facts or test results.
- Build in pieces that can later serve NOETUNI, but build nothing from Part F early.
- Waiting for the other agent? Take your next step that does not need it.

## How "timely reminders" is handled without step 11
The request asks for timely study reminders, and also rules out step 11. This plan does only this:
- The Today screen says what is due soon and what to start now, **when the student opens the planner**.
- The phone calendar file that already exists keeps its 10-minute alarms.
- Nothing is sent to the student from a server.

## Instructions for Future AI Development Sessions
1. **Read this whole file** before any change. Then read the top of `../101Labs-preview/HANDOFF.md` (only on Stephen's computer).
2. **Check the real state.** Run `git status` and `git log -8`. Open the code and the page. Another session may have worked here.
3. **Never assume a ticked step works.** Run its test first. If it fails, untick it and write why.
4. **Do one step at a time,** the first one without a tick. Keep everything that works today.
5. **Follow the order of the phases,** inside your own steps. Skip a step only if it is marked `[!]`, and say so.
6. **Test every real change.** Write the step's test first, using the test students named in the step.
7. **Test on small screens,** using the list in Part D. A desktop test alone never finishes a step.
8. **Write down** bugs, decisions, new dependencies and open work in Part E.
9. **Update your own note** before you end. The main session updates the ticks here after its review.
10. **Name the exact next action:** the step, the file and the first thing to do.

If the code differs from this file, the code is right. Correct this file.

## Where each kind of data goes
- **Syllabus file, photo or scan:** read on the device. Not kept. Never sent.
- **Syllabus text:** on the device. Gone after "Add these dates" or when the page is left. Never sent.
- **Accepted dates, with the one syllabus line beside each:** kept in the plan.
- **The plan, notes, map and explanations:** kept on the device. Copied to the student's private record only when they are signed in.
- **Voice:** goes to the browser's own speech service, and some browsers send it to their maker. The student is told before the first tap.
- **The take-home file:** made on the device. The student decides where it goes.
- Storage in a browser is not a safe. Never put a password or a key in it.

Change this list in the same commit as the code. If the two differ, that is a bug.

## Never
- Lose saved work. `bios101.studyPlan.v1` keeps its name, new fields are optional, and old plans still open.
- Invent a date, a reading or a time. If it is not known, ask the student.
- Commit a key, a class list, a real syllabus or `.claude-tools/`. The repo is public.
- Write to the live database outside the changes named in 0.1. A new one gets the same care: practice test, backup, change, live check, and a line on the list for 6.2.
- Delete saved work of a student.
- Call an outside service or load code from another site. Libraries are kept in this repo.
- Force-push or use `git stash`. Stage files by name.
- Start the real speech service in a test. It opens the real microphone.

## Tracking
- `[ ]` not started. `[~]` in progress. `[!]` blocked, with the reason. `[x]` live **and** checked on the live site.
- Under a finished step write: date, commit, test results, and **what was not tested**.
- If you stop halfway, write what works, what does not, and which files are uncommitted.
- Publish each step when its tests pass. Pushing to main reaches students in about a minute.

---

# Part B. What exists today

## Where things are
- `student/planner.html`: the page. Raise `?v=` here after every js or css change.
- `student/planner.js`: `tasks()` makes the list of work, `build()` places it in free time, `focus()` is the timer, `ics()` makes the calendar file, `SEM` holds the semester dates.
- `student/speak.js`: the microphone screen. `student/speak-parse.js`: words in, schedule out, no screen code.
- `student/courses.json`: 1,862 UWP undergraduate courses, 2026-2027.
- `shared/labs.json`: lab weeks, steps and (uncommitted) readings.
- `shared/bios101-sync.js`: copies saved work to the student's account.
- `supabase/`: database files. `supabase/functions/`: two small server programs, the sign-in email and the instructor report.
- `.claude-tools/`: tests, only on Stephen's computer.

## What is saved
`set` (day and timer), `items` (weekly things), `own` (tasks and exams), `ex` (Lab Exam 1 and 2), `done`, `r` (rounds), `log`, `pins`, `off`, `again`, `let`, `pad`, `x` (notes and moved items).
The plan itself is never saved. `build()` works it out each time.

## Built already. Reuse it, do not rebuild it
- Setup by voice, by typing or by hand, with one question at a time for what is missing.
- Spoken exams and due dates in any class, including corrections such as "no wait, Thursday".
- Weekly, every-other-week and monthly events.
- Day, Week and Semester views. Dragging with a mouse. "Move it" by tapping.
- Rounds of 25, 12 or 50 minutes, long breaks, "Shaky" comes back in 2 days, distractions written down for later.
- Missed rounds move to the next free time. A warning when a week is too full.
- Exam study 7, 3 and 1 days before. Planned rounds compared with real rounds after a task.
- Saving to the account, two open tabs, printing.

## Weak or missing
- **No syllabus upload and no paste.** The student must say each date.
- **A due date is only a name and a day.** It has no class, no kind and no source.
- **A spoken assignment always gets 1 round,** even a term paper.
- **Lecture exams and lab exams are not kept apart,** except for two fields for the BIOS 101 lab exams.
- **Personal strengths and goals are not used.** The planner does not know which class is hard.
- **Finished lab pages do not count.** A student who finishes a lab step must also mark it in the planner.
- **No month view.** The Semester view is a list of bars.
- **The timer lives on one page.** Open a lab page, and it is out of sight.
- **Most Lab 2 to 5 steps have no time,** so each counts as one round.
- **Semester dates, quiz list and exam ranges are written inside the code.**
- **Privacy gap, closed 12/24/2026 (0.1):** "View as student" on the instructor page received all saved work and printed it line by line. That includes the study plan: sleep, work, family, notes. See step 0.1.
- **Never tried:** a real phone, a real voice, a signed-in account, the calendar file in a real calendar app.

## What was learned from TickTick (public help pages, 12/24/2026; the app itself was not used)
- **Borrow:** a month view, study time by class, best time of day, a timer that stays visible.
- **Leave out:** pausing a round, habit counts, themes, task boards.
- **The difference to protect:** in TickTick the student sets the date of each task or drags it in. Here the student gives dates, and the planner makes the study time.

---

# Part C. The work

**Why this order:** first make it safe, then get the real dates in, then make better use of them. Dates come first because every recommendation depends on them. Lasting understanding (Phase 5) then uses the planner to bring ideas back at the right time. Step 5.1 is only a list, so it can be drafted at any time.

**Test students.** Each step names the ones it must work for.
- **A:** commutes, works 25 hours, studies in short gaps.
- **B:** has children, can study only late in the evening.
- **C:** online classes only, no fixed times.
- **D:** 17 credits and three exams in one week.
- **E:** stopped for 10 days and comes back.
- **F:** first visit is on a phone, gives up after two minutes.
- **G:** four syllabi: a PDF, a Word file, a scan with no text, and one only on paper.
- **H:** already has a plan saved before this work.

## Phase 0. Safe start

### [x] 0.1 Nobody but the student sees the plan
**Done 12/24/2026,** commit 7dc595c, live database changed the same day after a fresh backup.
- **Built differently, and safer:** the database decides. `bios101_work_shared` holds the list of lab names an instructor may see. `bios101_work_load` and `bios101_work_save` put every other name in `bios101_private`. No page had to change, so a page that was already open keeps working.
- **Tests:** `test-plan-private.mjs` 511, `test-plan-private-pages.mjs` 11 (real pages in a browser), `p8-sql.mjs` 563, `sql-tests` work 43, instructor 362, all together 542. All pass.
- **Live check** with made-up people, undone afterwards: the student gets the plan, another student and the instructor do not, the instructor still gets lab work. The one saved plan was copied unchanged. The backup holds the new table.
- **Not tested:** two real devices with a real sign-in.
- **A new lab page name** must be added to `bios101_work_shared` if the instructor should see it. If not, it stays private.

**How it leaked before:** `bios101_work_of` in `supabase/bios101-work.sql` returns every saved page of a student. `bios101_student_payload` passes it on. `work()` in `account/instructor.html` prints it.

**Part 1. Close the leak (first)**
- **Database:** `bios101_work_of` leaves out every name that contains `studyplan`, in capital or small letters. Then the plan is never sent.
- **Page:** `work()` in `account/instructor.html` skips the same names. This helps at once, before the database is changed.

**Part 2. Build a real wall (right after)**
- **Why:** a rule about names is a patch. A renamed record or a new report could open it again.
- **Do:** private records move to their own table, `bios101_private`, with their own load and save functions. Only the signed-in student's own session can use them.
- **Do:** no instructor function, report or export reads that table. New private records (map, explanations, learning checks) go there from the first day.
- **Do:** `shared/bios101-sync.js` sends private names to the new functions. Saved plans are copied over and compared. The old copies stay hidden by Part 1 and are removed in 6.2.
- **Do:** instructor functions get an allowed list of what they may read. Anything new is private until someone adds it on purpose.

**Test first, on a practice database, never the live one**
- Reuse the made-up people in `.claude-tools/sql-tests/` and `p8-sql.mjs`.
- A made-up student saves a plan with the word PLANSECRET and a lab page with LABWORK.
- Try every function an instructor, an owner, another student and a signed-out visitor can call. PLANSECRET must never come back. LABWORK still does for the instructor.
- The student still gets the plan on a second device.
- On the page: a made-up answer that holds a plan shows nothing of it.
- Read the source of **every** database function. Only the two private ones may name `bios101_private`.
- Look at every other way out too: both server programs, the report email, the class tables, the privacy check, error messages and logs.
- `test-plan-private.mjs` runs before every publish that touches accounts, the database or saved work.

**Order of work:** test fails, fix, test passes, publish the page, make a backup, make the live database change, check live with a made-up student.

**What stays true:** the owner of the database can reach everything in it, and the daily backup on Stephen's computer holds saved work. No page shows it. Tell students only what is true, in short lines: "Your instructor cannot see this plan on the site." "The person who runs the database could reach it." "On a shared computer, sign out when you are done."

- **Done when:** both parts are live, every way out is tested in practice and live, no saved plan was lost, and the date is written here. Part 1 alone is `[~]`, not `[x]`.

### [x] 0.2 Publish the textbook readings
- **Done 12/24/2026.** Tests: `test-planner-read` 5 at 1366 and 390, `test-planner` 101 at 390, `test-planner-sync` 4. Not tried on a real phone.
- **Do:** say on the page "Spring 2025 pages, check your syllabus". The readings come from the Spring 2025 lab syllabus. Two rounds for each lab is a guess.
- **Done when:** `test-planner-read` passes live, and H's plan still opens.

### [x] 0.3 One file for the semester
- **Done 12/24/2026,** commit da3f451. Tests: test-semester 51. Not tried on a real phone or signed in.
- **Do:** move `SEM`, `QUIZ` and `EXAM` out of `planner.js` into a new `shared/semester.json`, with a source and a "confirmed" mark for each date.
- **Do:** a date that is not confirmed is never shown as a fact.
- **Done when:** the plan of every test student is the same before and after, and a made-up next semester needs changes in data files only.

### [x] 0.4 Records that can outlive the course
- **Done 12/24/2026,** commit c9767be. Tests: test-records 43. Not tried on a real phone or signed in.
- **Why now:** cheap before the first new record is saved, hard after.
- **Do:** one page, `docs/records.md`, that describes each new kind of record: idea, link, explanation, proof of understanding, review. Only the kinds that Phases 1 to 5 use. The others wait for Part F.
- **Every new record has:** its own id, a version number, dates made and changed, and where it came from.
- **An idea does not belong to a course.** Osmosis has its own id, and BIOS 101 points to it. In 2031 it is still there without the course.
- **Do not change** `bios101.studyPlan.v1`. Old plans must keep opening.
- **Done when:** the page exists, 5.1 and 5.7 use it, and a test opens a record of an older version.

## Phase 1. The syllabus is the foundation

**The flow:** pick a class, give the syllabus, check the list, tap "Add these dates". Nothing enters the plan before that tap.

**Our own reader, enclosed in this site.** It runs in the student's browser. There is no outside AI, no key, no bill, and it works for a student who is not signed in. The page says: "Your file stays on this device."

**What makes it smart**
- It knows this semester, the student's classes and class days, and the UWP course list.
- It reads a table as a table: the place of each word on the PDF page says which date belongs to which row.
- It gives each row a score. Clear date, clear kind and a matching weekday: sure. Anything less: not sure.
- It learns from the student's own fixes: "Practical means lab exam in this class" is used for the rest of that syllabus.

**Its honest limit:** a syllabus written in loose sentences will give more "not sure" rows than a neat table. The student fixes those by tapping. The reader never hides them.

**One result shape for every way in.** Upload, photo, paste and voice all give the same list. Each row has: class, kind, name, date, time, points if given, **the line it came from**, and sure or not sure.
Kinds: `quiz`, `lecture-exam`, `lab-exam`, `practical`, `assignment`, `project`, `presentation`, `reading`, `no-class`, `final`.
For the class: course number, instructor name, first and last day.

### [x] 1.1 The date reader (no screen)
- **Done 12/24/2026.** Tests: test-syllabus-parse 130, test-syllabus-layouts 4,000 made syllabi with 0 wrong and sure, test-syllabus-property 78 syllabi with nothing lost silently. Not tried on a real phone.
- **New:** `student/syllabus-parse.js`. Text in, list out. Runs in the browser, needs no server.
- **Reuse:** the date and course rules in `speak-parse.js`, and `courses.json`.
- **Must read:** "Feb 17", "2/17", "Mon, Feb 17", "Feb 17-21", "Week 3", "every Friday", a date on one line with the quiz on the next, spring break, "TBA".
- **Must not take as dates:** office hours, phone, page and room numbers, percentages.
- **Old syllabus check:** another year in the text, or weekdays that do not match the dates, gives a clear warning.
- **Must understand kinds:** "midterm", "exam 2", "lab practical", "quiz", "HW", "paper due", "presentation", "read ch. 5", "no class".
- **Two dates for one thing,** in the table and in the text: show both and ask.
- **Tests:** the BIOS 101 Spring 2025 lab syllabus (in `.claude-tools/manual/pages.json`) and at least 8 made-up syllabi in different layouts.
- **Done when:** every date is found or listed as "not sure", no wrong date is marked sure, and the 2025 syllabus is named as old.

### [x] 1.2 A due date knows its class and kind
- **Done 12/24/2026,** commit 2298d5a. Tests: test-dates 67 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** new optional fields on `own`: `course`, `kind`, `time`, `pts`, `src` (the syllabus line). Old entries without them keep working.
- **Do:** one function that takes a checked list and adds it, for agent 2 to use in 1.4.
- **Do:** the "+ Task or exam" window asks for the class and the kind.
- **Do:** optional, one short card: school, degree, instructors, one goal for the semester. Everything can be skipped.
- **Do:** voice fills in the class when it was named.
- **Done when:** H loses nothing, and a CHEM 102 lecture exam and a CHEM 102 lab practical show as two different things.

### [x] 1.3 Add my syllabi: paste, type, read aloud
- **Done 12/24/2026.** Tests: test-syllabus 166 at eight widths. On-device speech: 77d8a5a, test-speak-device 24, with a made-up speech object only. Not tried on a real phone.
- **New:** `student/syllabus.js`, `student/syllabus.css`. One button in the green band: **Add my syllabi**.
- **Screen:** one card for each class: "Added", "Not yet", or "I have no syllabus".
- **Reuse:** the microphone screen in `speak.js`, one class at a time.
- **The microphone is not fully enclosed.** It uses the browser's own speech service, and some browsers send the voice to their maker (Chrome does). This is already so in "Say my week". Use on-device speech where the browser offers it. Elsewhere say it before the first tap, and offer paste and typing first.
- **Needs:** 1.1, 1.2.
- **Done when:** C and F can add one class at 320 wide without help, also in Firefox, which has no speech.

### [x] 1.4 Check, then add
- **Done 12/24/2026.** Tests: test-syllabus 166, test-syllabus-more 52 at 320, 390, 1366. Not tried on a real phone.
- **Do:** each row shows weekday and date, kind, name and the syllabus line. "Not sure" rows come first.
- **Do:** fix, remove or add a row by tapping. No row is changed by itself.
- **Do:** say what seems to be missing: "No final exam found. Is there one?"
- **Do:** the same syllabus twice makes no doubles. A newer one shows old date and new date, and asks.
- **Do:** Undo until the page is left.
- **Save:** only the class facts and the dates. Never the file or its full text.
- **The syllabus wins** over the built-in lab weeks and quiz list, for this student only.
- **Needs:** 1.2, 1.3.
- **Done when:** no unconfirmed row can reach the plan, and every accepted quiz and exam has study rounds before it.

### [x] 1.5 Upload a file, read on the device
- **Done 12/24/2026.** Tests: test-syllabus 166; 51 real PDF and Word files, 389 of 390 dates. No file and no text leaves the device. Not tried on a real phone.
- **Do:** PDF, Word (.docx) and text. Keep pdf.js in this repo and load it only after a PDF is chosen. Unpack Word files in the browser.
- **Do:** rebuild table rows from the position of the words, then use 1.1.
- **Do:** a scan has no text. Say that, then offer 1.6, paste, or read aloud. Never show an empty result as "no exams".
- **Limits:** a clear message for a file that is too big, locked with a password, or not a syllabus.
- **Needs:** 1.4.
- **Done when:** G's PDF and Word file get in on a phone, and a test proves that no request carries the file or its text.

### [x] 1.6 Scans and photos, read on the device
- **State 12/24/2026:** built. No date of a photo is ever sure: each one is asked, with its piece of the photo. Not tested with a real phone or real paper.
- **Why:** some syllabi are scans, and some exist only on paper.
- **Do:** take a photo or choose a scan. Our page reads the letters on the device, then uses 1.1.
- **How:** a free, open-source text reader (Tesseract.js is the first to try). Its program, worker and English data are all kept in this repo, so nothing is downloaded from another site. Check its license and size before adding it. Load it only when a photo or scan is chosen, and show the progress.
- **A scanned PDF:** Tesseract.js cannot open a PDF. The PDF reader of 1.5 first turns each page into a picture.
- **Handwriting:** it reads printed text only. Say that, and offer paste, typing or reading aloud.
- **Help a good photo:** "Lay it flat, good light, one page at a time." Let the student turn and crop it. Several pages in a row are fine.
- **Safeguard:** photo reading mixes up 1 and 7, or 3 and 8. So **every** row from a photo starts as "not sure", with that piece of the photo beside it.
- **Too blurry or too slow:** stop, say it plainly, and offer read aloud or paste. The page never freezes.
- **Never saved:** the photo is gone when the page is left.
- **Needs:** 1.4, 1.5.
- **Done when:** G gets the scan and the paper syllabus in on a phone, no request carries the photo or its text, and an older phone finishes a page or gets the clear way out.

### Safeguards for every way in (1.1 to 1.6)
- Nothing enters the plan before the student taps "Add these dates".
- Every row shows the line it came from.
- The date must be real, match its weekday and fall in the semester. If not: "not sure".
- "3/4" is read as March 4 only when the rest of the syllabus writes the month first. If not: "not sure".
- "TBA" stays "TBA". Nothing is filled in by guessing.
- Lines with a date that the reader could not use are listed: "I did not understand these."
- At the end, a count to compare: "4 exams, 8 quizzes, 6 assignments. Is that right?"
- The reader opens to students only after it passes 1.8.

### [x] 1.7 Spring 2027 exams
- **Done 12/24/2026,** commit 61a3c7c. Tests: test-exams 33. The days are still empty: nobody has given them. Not tried on a real phone or signed in.
**Found in the repo**
- Classes January 27 to May 10, spring break March 22 to 28, finals May 11 to 14 (UWP registrar's page, read 12/24/2026).
- Lab weeks, in `shared/labs.json`: Lab 1 February 1 through Lab 5 March 1, then Lab 6 March 29 through Lab 10 April 26.
- Lab Exam 1 covers Labs 1 to 5, Lab Exam 2 covers Labs 6 to 10 (Spring 2025 syllabus).

**Not in the repo, so not filled in**
- The days of Lab Exam 1 and Lab Exam 2.
- All BIOS 101 lecture exam days, and the time of the final exam.
- The days of Quiz 1 to 8 in 2027. The quiz list in the code follows the 2025 order.
- The Spring 2025 dates were March 17 to 21 and May 5 to 8. **They are not 2027 dates. Never copy them over.**

**Do**
- Places for them in `shared/semester.json` (step 0.3): `labExams`, `lectureExams`, `quizzes`, `final`. Empty until Stephen or the 2027 manual gives the dates.
- In the planner, "BIOS101 exams" gets two groups: **Lecture exams** and **Lab exams and practicals**. Different label and mark, not only a different color. Both show in every calendar view.
- Empty date: "Not known yet. Look in your syllabus." with a button to add it.
- The student's own syllabus wins over the shared date. If they differ, show both.
- A lab exam gets lab pages and practice from memory. A lecture exam gets the readings.
- **Needs:** 0.3, 1.2.
- **Done when:** no exam date shows before someone gives it, and a made-up set of dates shows both groups correctly in all views.

### [x] 1.8 How good is the reader? Measure it
- **State 12/24/2026:** files with text and photos are measured. Six new syllabi of the reviewer, photographed crooked and in bad light: 71 of 74 dates on the first try, no exam lost. After one repair (Apnl is April): 72 as questions, 2 listed. All photos are made by a program.
- **Files with text, 12/24/2026.** First tries of the reviewer on syllabi nobody had shown the reader: six syllabi, 15 of 47 dates lost or without a day, 2 wrong and sure (sent back). After the repair, six NEW ones: 44 dates, 36 found, 8 only listed for the student, 0 lost silently, 0 wrong and sure. All made up, except the Spring 2025 BIOS 101 lab syllabus. Open: real syllabi, photos (after 1.6).
- **Do:** at least 12 test syllabi, each with an answer list of **every** date, made by hand before the reader sees it. Start the answer lists in 1.1.
- **Different layouts:** tables with joined cells, dates apart from their names, date ranges, repeating events, an old semester, two versions that disagree, "3/4", crooked or pale scans, two columns.
- **Measure five things:** dates marked sure that are right, real dates found, wrong dates marked sure, dates left "not sure", and the same event twice.
- **To pass, for files with text:**
  - Wrong and marked sure: **none**.
  - Exams, quizzes and finals: **every one** is found, or stands in the list "I did not understand these". None is lost in silence.
  - All dates together: at least 95 of 100 found or listed.
  - Doubles: none after the check screen.
- **To pass, for photos and scans:** no row is marked sure, and an unreadable page says so.
- **Honest:** 12 syllabi cannot prove it for every class. Real ones that fail are added to the test, without names. The numbers go here after every change to the reader.
- **Needs:** 1.1 to 1.6. If 1.6 is not ready, files with text can open first.
- **Done when:** the numbers are written here and pass.

## Phase 2. The next best thing to do

### [x] 2.1 How much time each kind needs
- **Done 12/24/2026,** commit f962ec4. Tests: test-rounds 155 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** first guess by kind, always shown and easy to change. Homework 2 rounds, quiz 2, presentation 4, project 6. These are guesses until 4.1 learns.
- **Do:** split big work into named parts on different days: plan, first draft, finish. The last part ends the day before it is due.
- **Reuse:** `tasks()` and the 7, 3 and 1 day pattern for exams.
- **Needs:** 1.2.
- **Done when:** D's project is spread over at least 3 days, and no test student gets the first round on the last night.

### [x] 2.2 What makes this student different
- **Done 12/24/2026,** commit 353bf72. Tests: test-classes 23 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Ask at most three things for each class,** by tapping, all can be skipped: How sure do you feel? (sure, okay, hard) What grade do you want? Which topic is hardest?
- **Use it:** a hard class gets the best time of day and one more look before an exam.
- **Private:** the answers are part of the plan, which only the student sees (0.1).
- **Done when:** the same schedule with a different hard class gives a clearly different week.

### [x] 2.3 Today: one thing, and why
- **Done 12/24/2026,** commit f330f8d. Tests: test-next 181 at ten sizes, test-planner-navbar 9. Not tried on a real phone or signed in.
- **Do:** the planner opens on one card: the task, the class, the minutes, the reason, **Start**. Example: "Chem quiz in 2 days. You marked it hard."
- **The order is a fixed rule, written in the code:** time left against work left, then exam or quiz before other work, then a hard class, then "Shaky" topics.
- **Do:** "Not this one" shows the next choice. "I have 15 minutes" gives a short round that fits.
- **Under it:** the next 7 days of quizzes, exams and due dates.
- **Needs:** 1.2, 2.1, 2.2.
- **Done when:** Start shows without scrolling at 320 x 568 and 667 x 375, and the reason matches the rule for all test students.

### [x] 2.4 Fits my life
- **Done 12/24/2026,** commit d51338f. Tests: test-life 31 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** hours that never get study, travel time, 12-minute rounds in short gaps. Online classes need no times. A class can have 0 study hours.
- **Done when:** A, B and C get no block they cannot do.

### [x] 2.5 A plan in two minutes
- **Done 12/24/2026,** commit 2ed530c, 17b567d. Tests: test-first-visit 37 at 320, 390, 1366; test-syllabi-offer 14. Not tried on a real phone or signed in.
- **Do:** ask the lab day and time first, then show a usable plan. Syllabi, work and meals can come later, one card at a time. Leaving halfway keeps what was said.
- **Done when:** F has a plan in under 2 minutes at 320 x 568.

### [x] 2.6 A bad week
- **Done 12/24/2026,** commit 5bd2b2d. Tests: test-bad-week 33 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** a button, "I fell behind". It shows what matters most, what can wait, and what can go. The student decides. No blame.
- **Do:** when work cannot fit, say it early and offer: a longer day, fewer rounds, or let something go.
- **Reuse:** `plan.miss`, `plan.shelf`, "Let it go".
- **Done when:** E gets a realistic next 3 days, and D never gets study during sleep.

### [x] 2.7 First things first, and not too much at once
- **Done 12/24/2026,** commit 8fc4cdd. Tests: test-first-things 304 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** a round on an idea comes after the ideas it needs. Osmosis needs solute, water and membrane. The links come from 5.1.
- **Do:** something new and hard starts with a 12-minute round. The student can always pick shorter.
- **Do:** the guess for time looks at what the student does, not only the kind: reading, solving, writing, explaining.
- **When it goes badly, do not add more work.** Ask one question first: "What got in the way?" An earlier idea, how it works, or not enough time. Each answer leads to a different next round: go back one idea, a picture and small steps, or a new time.
- **After a bad week:** due dates first, then the reviews that matter most. Old reviews are joined, not piled up.
- **Needs:** 2.1, 2.6. The part about ideas waits for 5.1.
- **Done when:** no test student is asked to explain an idea before the ideas it needs, and one weak round never makes the week longer.

## Phase 3. Rounds with a purpose

### [x] 3.1 Each round knows its goal
- **Done 12/24/2026,** commit 981c3e1. Tests: test-goal 33 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** before Start, one line: "In this round I will ...". Filled in from the task, and the student can change it.
- **Do:** the round opens the right page: the lab step, the Study page, the reading.
- **Do:** after it, the student sees what it was for: "2 of 5 rounds for the Lab 4 quiz".
- **Do:** once in a while, one short question about their own thinking: "What am I not sure about?", "What supports my answer?", "What will I do differently?" It can be skipped.
- **Done when:** every round belongs to a class and a task, and that is saved in `log`.

### [x] 3.2 Finished lab work ticks itself off
- **Done 12/24/2026,** commit 7be4748. Tests: test-lab-done 28 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** read `lab1.stepsDone` to `lab5.stepsDone`. Never change them. First check how each lab writes its record.
- **Done when:** a finished step frees its time, a step taken back returns, signed in and signed out.

### [x] 3.3 A timer that stays
- **Done 12/24/2026,** commit d1820b5. Tests: test-round-bar: time 29, cover 107 on 105 screens. Not tried: a phone that really sleeps, real sound. Not tried on a real phone or signed in.
- **Do:** a slim bar on the lab pages with the minutes left. It never covers a button or the menu.
- **Careful:** this may need `shared/bios-nav.js`, which holds uncommitted Lab 1 sample lines. Commit only the new lines.
- **Do:** a stopped round still does not count. One tap says why, then the page offers a 12-minute round.
- **Done when:** a round rings once on a lab page, and a closed tab or sleeping phone never makes a false finished round.

### [x] 3.4 More practice where it is weak
- **Done 12/24/2026,** commit d65c693. Tests: test-weak 80 at 320, 390, 1366. When a Study page gets new questions: node .claude-tools/make-study-topics.mjs <repo>. Not tried on a real phone or signed in.
- **Do:** topics missed on the lab Study pages (`lab1.study.v1`, `lab3.study.v1`, `lab4.study.v1`, `lab5.study.v1`) get a round before the next quiz or exam on that lab.
- **Do:** say why: "You missed 4 questions on osmosis."
- **Done when:** three missed topics show up in the plan, and fixing them takes them out.

### [x] 3.5 Five kinds of rounds
- **Done 12/24/2026,** commit 79cb787. Tests: test-round-kinds 63 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Rebuild, explain, read data, compare, use it.** Each one is a short card: what to do, what to have ready, how to end.
- **Every round ends with one small check from memory,** about 30 seconds, with an answer to compare. This builds on "Say one thing you just learned", which exists.
- **Compare** puts two ideas side by side that are easy to mix up: diffusion and osmosis, starch and cellulose, mitosis and meiosis. Only after both were learned.
- **Reading rounds:** one question before ("What do I want to find out?") and one after, from memory.
- **For other classes too:** the card works without our content. "Close the book. Write how it works. Open the book. What was missing?"
- **Done when:** a CHEM 102 round and a BIOS 101 round both have a purpose and a check, on one phone screen.

## Phase 4. See it and learn from it

### [x] 4.1 Better guesses
- **Done 12/24/2026,** commit 60d13c7. Tests: test-guesses 47 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** real rounds change the next guess for the same kind of work in the same class. Say why. The student can say no.
- **Done when:** three slow readings raise the next one, and one strange day changes nothing.

### [x] 4.2 Month view
- **Done 12/24/2026,** commit d04554e. Tests: test-month 39 at 320, 32 at 390 and 1366. Not tried on a real phone or signed in.
- **Do:** a fourth view. Exams, quizzes, due dates, labs and how full each day is. Tap a day to open it. On a phone: marks in the grid, names under it.
- **Done when:** D sees the three-exam week at once at 320 wide.

### [x] 4.3 One page for each class
- **Done 12/24/2026,** commit 4a0517b. Tests: test-class-page 54 at 320, 390, 1366. Not tried on a real phone or signed in.
- **Do:** next date, what is left, time planned and done, instructor name, the syllabus dates.
- **Done when:** C and D see every date of every class, and the totals match `log`.

### [x] 4.4 Look back
- **Done 12/24/2026,** commit 21e8317. Tests: test-look-back 82 at 320, 50 at 390 and 1366. Not tried on a real phone or signed in.
- **Do:** first ask, "What would you do first next week?" Then compare with the plan. The student gets better at planning alone.
- **Do:** once a week: planned against done by class, best time of day (after 10 finished rounds), **one** change to try.
- **No** points, streaks or comparing with other students.
- **Done when:** the numbers match the saved rounds, also in a week with no study.

## Phase 5. Understanding that lasts

**The aim:** a student can still explain and use the big ideas of BIOS 101 years later, also when they prepare for the MCAT. We cannot promise four years. We can build what the evidence supports: bring it back from memory, explain it, use it somewhere new, and meet it again later.

**What the site does today**
- Pre-Lab, In-Lab and Post-Lab, predictions, sketches, "explain it" boxes with answers to compare. Keep all of it.
- The Study pages (`shared/recall.js`) mostly ask the student to tap or match an answer. After two right days a question is finished and never comes back.
- So the site is good at "do I recognize it?" and weak at "can I rebuild it, explain it and use it?"

**The ladder.** One idea goes up four steps, on different days. Each step is one screen and one short round.
1. **Know it:** the tap questions we have. A warm-up, not the goal.
2. **Rebuild it:** put the parts and the arrows in place, from memory.
3. **Explain it:** say or write how and why, then compare.
4. **Use it:** a new situation, a graph or an experiment.

**Honest rules**
- **No flashcards.** No decks, no card counts. Bringing ideas back from memory **stays**: it is the heart of every step.
- **Picking the right answer is not mastery.** It only opens the next step.
- **A map only helps when it is rebuilt from memory.** Looking at a finished map or decorating it is not learning. Karpicke and Blunt (Science, 2011) found that bringing material back from memory beat studying with concept maps.
- **Reviews over time can help, but not every design works.** In an introductory biology course, midterms that repeated earlier units did not raise final exam scores. Five months later they helped only students who began with weaker reasoning skills (Bailey and others, PLOS ONE, 2021). So we measure, and we do not promise.
- **Small.** One idea at a time, 5 to 12 minutes, stop anytime. Never a big empty canvas.
- **Teach first, ask after.** Hints are not teaching.

### [x] 5.1 The big ideas and how they connect
- **Do:** a list of about 12 ideas for the whole course, for example: surface area and cell size, membranes, osmosis, polymers, enzymes, energy in the cell, DNA to protein, cell division, inheritance.
- **Do:** for each idea: the labs it appears in, its manual pages, the ideas it needs first, and its links to other ideas.
- **Every link says how:** is made of, causes, controls, needs, turns into, is changed by, is evidence for. A line without a word is not allowed.
- **Chains, not pairs:** enzymes **are made of** amino acids, heat **changes** their shape, the shape **controls** what they can do.
- **Later courses:** a link may point to chemistry, physiology or biochemistry. It is marked "Later", never as something learned.
- **Where:** new `shared/ideas.json`. The words come from the lab manual.
- **Example of a link across labs:** osmosis is in Lab 2 (p. 2-9) and Lab 5. Glucose is in Labs 1, 3, 5 and 6.
- **Done when:** every idea has a manual page and at least two real links, each with a manual page, and every one was read again on that page.

### [x] 5.2 What does "I understand it" mean?
- **Do this before building 5.3.** For each idea, write down what counts at each step. Start with osmosis only.
- **Know it:** tells the idea apart from one that is easy to mix up.
- **Rebuild it:** puts the parts and their links in place, without seeing the answer and without a hint.
- **Explain it:** cause, how it works and result, in their own words.
- **Use it:** right about a new case, with the reason. A right guess with a wrong reason does not count.
- **Mix-ups:** a short list for each idea, such as "Water moves toward less solute" or "Osmosis is the same as diffusion". When one shows up twice, it stays on the student's list until it is solved in a new case.
- **What the student sees, in four short lines and no percent:** I understand. I mixed up. I can explain. I cannot use it yet.
- **Honest limit:** the student compares their own explanation. So the page asks for each point apart, "Did you say why the water moved?", and "Use it" is the stronger proof.
- **Saved:** private, see 0.1.
- **Done when:** the page for osmosis is checked against the manual, and two made-up students, one who only taps right and one who can explain, get clearly different results.

### [~] 5.3 One idea all the way up, as a trial: osmosis in Lab 5
- **State 12/24/2026:** built and published. Open: the delayed test with real students, late March 2027 or later.
- **Why this one:** it is hard, it matters for medicine, and the lab has real data: egg, potato, dialysis bags, red onion.
- **Rebuild it:** the student places solute, water, membrane and arrows, then sees what is right and what is missing. Tapping only. Drawing on paper also counts.
- **Explain it:** "Why did the potato get soft in salt water?" The student speaks or writes, then opens the approved answer beside their own and checks three points: cause, how it works, result.
- **Use it:** red blood cells in three solutions. Predict each one, name the independent and dependent variable, read the graph, say if the result supports the hypothesis, then change one thing and predict again.
- **Reuse:** `recall.js`, the Lab 5 pages, `paper-sketch.js`, the approved Lab 5 answers.
- **Wording:** water moves by osmosis. Solutes move by diffusion.
- **Done when:** F and D finish each step in one round on a phone, and every answer is checked against its manual page.
- **The delayed test:** at least 3 weeks after the first visit, a new case the student has never seen, with no hints. Lab 5 is the week of March 1, so this falls in late March or later.
- **Stop here if** the delayed test shows no gain over the Study page. To compare fairly, ask the same student about osmosis (all four steps) and about another Lab 5 idea studied only on the Study page.
- **While waiting, do not stand still:** build 5.4 to 5.7 so that they work for any idea, and fill them with osmosis only. The other ideas are filled in after the result is written here.

### [x] 5.4 It comes back
- **State 12/24/2026:** done, also for finished questions of the Study pages of Labs 1, 3 and 5 (back after 21, 42, 84, at most 168 days). Lab 4 has its own code: `04_Proteins/postlab/study.js`, open, for 5.9. Lab 2: no Study page, its ideas are on the map.
- **Do:** the planner places the next visit by itself, as normal rounds: about 1, 3 and 7 weeks after the first one, and once at the end of the semester. These numbers are a design choice, not a law.
- **Do:** each visit goes one step up the ladder or uses a new situation. It is never the same question again.
- **How the next date is picked,** a fixed rule in the code:
  - Used in a new case, right reason, no hint: wait about twice as long as last time.
  - Explained, one point missing: the same wait again.
  - Rebuilt only with a hint: about half the wait.
  - A mix-up, or only recognized: back within a week, one step lower, with teaching first.
  - Never sooner than the next day.
- **Do:** when a new lab uses an old idea, the visit happens there: enzymes come back with DNA, osmosis with cells.
- **Keep each kind of proof apart:** recognized, remembered, rebuilt, explained, used, used in a new case. Never one number for all.
- **Limit:** at most two such rounds in a week, so they never crowd out an exam or a due date.
- **Reuse:** `tasks()`, `S.again`, and the Study page records. A question that is finished today gets a later visit.
- **Needs:** 2.1, 5.1, 5.3.
- **Done when:** a made-up student meets osmosis at least 4 times in the semester, each time in a different way, and D's exam week has none of these rounds.

### [x] 5.5 My Biology Map
- **Do:** one picture that grows. An idea appears after its lab. A link lights up only after the student has explained **why** the two ideas belong together, from memory.
- **Do:** tap an idea: my explanation, my drawing, my lab results, what to do next.
- **On a phone:** a list of ideas with their links under them. The picture is for bigger screens. Nobody has to drag or zoom.
- **Fades honestly:** an idea not visited for a long time says "Time to rebuild this one".
- **Not:** no points, no percent of a brain filled, no comparing with others.
- **Private:** saved with the private records of 0.1, Part 2.
- **Done when:** after five labs the map shows only what the student has rebuilt, and it reads well at 320 wide.

### [ ] 5.6 Think like a scientist
- **Do:** for each lab, one new situation that asks for the four skills the MCAT tests: know the idea, reason with it, judge an experiment, read data.
- **A short passage, like in real science:** question, hypothesis, method, control group and test group, a table or graph, the result, one weakness. Under 150 words, one part on the screen at a time.
- **Then ask from the evidence,** not from memory alone.
- **Start with data the student collected in the lab.** Made-up data is always labeled as made up.
- **Always ask one of these:** "What do these data **not** show?" "What else could explain it?"
- **Calm label:** "Optional: thinking for the MCAT". Not a practice exam, and no score guess.
- **Needs:** 5.1. These exercises do not wait for the delayed test.
- **Name the AAMC topic** each one fits, read from the official outline on the day it is built. Exercises that fit none carry no MCAT label.
- **Done when:** all ten labs have one, with its sources and an answer to compare. Labs 1 to 5 come first and can be published alone. Then this step is `[~]`.

### [x] 5.7 Take my biology with me
- **State 12/24/2026:** built. Opened in Chrome without internet, with and without a password. A real phone is in 6.2.
- **Why:** the site's sign-ins end on June 13, 2027, and the labs need a sign-in. Without this step a student loses everything years before the MCAT.
- **Do:** one button that saves one file to the student's own device. It opens in any browser, without internet, sign-in or cost.
- **Inside:** the map, their explanations and drawings, the approved answers, the "Use it" questions, and a list of visits for the next years: what to rebuild, and in which later course it comes back.
- **Do:** offer it at the end of the semester, on the page. Also a calendar file with a few future dates, if the student wants it.
- **Privacy:** made on the device. It holds only this student's work. The page says: "This file is private. Keep it safe."
- **Later courses:** the "Later" links stay in it, so a physiology class can start from what the student already built.
- **It must last:** a version number inside, the work also stored as plain data, and a short note that explains the format.
- **Bring it back:** the planner can open the file again. It shows what is inside before it changes anything.
- **Broken or cut file:** say so, and rescue what can be read.
- **Password:** optional. "If you forget it, nobody can open the file, not even us." Without a password is the normal way.
- **Done when:** the file opens on a phone and a computer with the internet off. Drawings, explanations and links are the same after saving and bringing back. One old file of every version is kept as a test and still opens.

### [~] 5.8 Did it work?
- **State 12/24/2026:** the student sees then and now, on the map and in the file. Open: the written result of the osmosis trial, late March 2027 or later.
Two different questions. Never mix them.
- **Is it usable?** Can students use it, understand it, and come back after a bad week? See 6.2.
- **Did they learn?** Can they rebuild, explain and use an idea weeks or months later, in a new case, without hints?
- **When:** the delayed test in 5.3, the end of the semester, and, only for students who want it, a later look inside the take-home file.
- **For the student:** then and now, side by side. "Your osmosis explanation in March and in May."
- **For Stephen:** only what students choose to tell. No instructor report and no student names.
- **Before collecting results as a study** or publishing them, ask the university about its rules for research with students.
- **Be careful with the answer:** a few volunteers can show a problem. They cannot prove four years.
- **Done when:** a made-up student sees both explanations, and the osmosis trial has a written result, good or bad.

### [~] 5.9 Before, during and after each lab
- **12/26/2026:** Stephen said yes. Lab 5 has three optional boxes: what you already know and are not sure about (Pre-Lab, Membranes step), what else could explain it (potato), a link to Lab 1 or 2 (water balance). The prediction and the rebuild were already there. They never reopen a finished step and sync with the page. Test: test-before-after at 320, 390, 1366. Older Lab 5 tests (test-lab5, -lab5b, -lab5-320) have failures that are also there without this change; not looked into. Other labs wait for the osmosis result.
- **Why:** Pre-Lab, In-Lab and Post-Lab are a good base. Keep them. Add only what is missing in that lab, one small card at a time.
- **Pre-Lab:** "What do you already know about this?" from an earlier lab. Then what I am not sure about, and my prediction.
- **In-Lab:** my prediction beside my result. "What else could explain it?"
- **Post-Lab:** rebuild the process without notes, link it to an earlier idea, try one new situation. The next visit goes into the plan by itself (5.4).
- **First look at what the lab has.** Never ask the same thing twice, and never change finished steps, saved work or the In-Lab method.
- **Start with Lab 5,** as part of the osmosis trial. The other labs follow after its result.
- **Needs:** 5.1, 5.3, 5.4.
- **Done when:** a student meets each card once, no lab gets more than three new cards, and all tests of that lab still pass.

## Phase 6. Ready for real life

### [~] 6.1 Full check
- **12/25/2026,** after Phase 7: screen sizes 709, text at 200% 162, screen reader names 357, keyboard only 157, no internet, storage, motion and calendar file 64, photo page 175 (the photo page run was before the menu moved). All pass. The opened menu now sits under its button.
- **Open:** a real phone, a real screen reader, a signed-in account on two devices, a real calendar app, a private window on a real browser.
- **Needs Stephen's yes (database):** (1) add the Lab 6 to 10 saved names to `bios101_work_shared`, so the instructor sees that work like Labs 1 to 5; (2) run `supabase/bios101-raise-limit-500.sql` if it is still not run (not checked).
- All test students, all sizes in Part D, a signed-in account on two devices, no connection, private window, keyboard only, screen reader names, reduced motion, text at 200%, the calendar file in a real calendar app.
- **Done when:** every check has a result written here, and every failure is fixed and tested again.

### [ ] 6.2 Stephen's final run-through, then real students
- **First Stephen, one time, on a computer and a real phone.** The main session prepares one list, in short lines with links: what to look at, what was decided along the way, what could not be backed by a source.
- Stephen's changes are made and tested. Then the old copies of saved plans are removed.
- **Then 3 to 5 students for one week.** Ask one question: "What made you stop using it?" Fix that before anything new.
- This shows if it is usable. It does not show if students learned: that is 5.8.
- **Done when:** Stephen has seen the whole list, the changes are live, and the week with students has a written result.

### [~] 6.3 New semester
- **State 12/24/2026:** moving to a new semester is built and published. Open: comparing with the Spring 2027 manual, when it arrives.
- **When the Spring 2027 manual arrives:** compare its syllabus with `shared/labs.json` and `shared/semester.json`. Change them, and put the differences on the list for Stephen. That list also holds the Lab 2 leaf question.
- An old plan in a new semester: classes stay only if the student says so. The old record can still be read.
- **Done when:** a made-up student moves from one semester to the next and loses nothing.

---

## Phase 7. The calendar is the base
**Added 12/25/2026. Stephen said yes the same day: build, publish, go on to the next.**
**The gap:** the parts exist (syllabus reader, planner, rounds, four views), but they are not one path. A new student cannot go from "here are my syllabi" to "here is my colored Pomodoro calendar".
**Target:** open the planner, give the syllabi, see the semester as a calendar of rounds, one color for each class. Everything else comes after.

**Seen on 12/25/2026** (headless Chrome, 390 and 1366 wide, made-up student and syllabi, clock at Jan 27, Supabase blocked; pictures and script in `101Labs-preview/noetuni-gap-2026-12-25/`)
1. The first screen has no way to give a syllabus. It offers "Say my week" and "Fill it in by hand", on an example. "Add my syllabi" appears only after setup.
2. After syllabi alone there is no calendar of the student's own. The planner still shows the example (other classes, other dates), with one line: "Now add your week".
3. The class days and times written in a syllabus are not put in the calendar. CHEM 102 and PSYC 101 never appear as classes. Setup asks only for the BIOS101 lab.
4. So those two classes got exam and due-date rounds, and no weekly study.
5. Color shows the kind of block, not the class. All study is one blue, for every class. The key lists 11 kinds, also ones the plan does not hold.
6. In the month view, class and date colors follow another system (kind of date). The red fill bar looks like exam red.
7. On a phone, the week view's blocks have no words at all.
8. A round is not drawn as a round in week view: one box, "2 rounds". No breaks are seen.
9. The calendar starts about one phone screen down, under the green card, up to nine buttons and two yellow cards.
10. A CHEM 102 syllabus with "Spring 2027" and right weekdays was refused as "not for Spring 2027", because quiz and exam days were not class days (`syllabus-parse.js`, the `classday` rule). The made-up syllabus was odd, but evening exams on other days are real. One button gets past it, then each date is asked.

### [~] 7.1 Syllabi are the front door
- **12/25/2026:** built. "Add my syllabi" is the main button on the first screen. Tests: test-calendar at 320, 390, 768, 1366.
- **Do:** the first screen's main button is "Add my syllabi". Speaking and typing stay, second.
- **Done when:** a new student reaches the reader in one tap at 320 wide.

### [~] 7.2 A syllabus makes a class
- **12/25/2026,** later: the lecture is the class time even when a discussion or lab is listed first. Each discussion or lab time is offered on the same card, ticked when it is the only one of its kind, and saved in the same color with no study hours of its own. Test: test-syllabus-parts at 320, 390, 1366. Not tried on a real syllabus.
- **12/25/2026:** built. Class days and times are read, shown on the check screen and added on the same tap. Test: test-syllabus-class 17. A lab syllabus adds no class. Only the first meeting time of a syllabus is taken.
- **Do:** take class days and times from the syllabus, show them on the check screen, add them on the same tap. Not found: ask there.
- **Do:** after the last syllabus, ask only what is missing (lab day, waking hours if wanted), then open the calendar with the student's own classes. Never the example again.
- **Done when:** three syllabi give three classes in the calendar, each with weekly study rounds, with nothing typed twice.

### [~] 7.3 One color for each class
- **12/25/2026:** built. BIOS 101 is green, each other class gets its own color and keeps it. Class time is solid, a study round is light, exam study has a black border. Not tried: black and white print.
- **Do:** each class gets a color, the same in the calendar, month, lists and check screen. The kind (class, study, exam) is shown by a word and a border or fill, never by color alone. Meals, sleep and work are quiet and neutral.
- **Do:** the key lists the student's classes, then three marks.
- **Done when:** a student can say whose block it is without tapping, also in a black and white print.

### [~] 7.4 The calendar is the screen
- **12/25/2026:** built. Week first; three days below 900 wide; rounds and breaks drawn; other buttons under "Menu"; notices under the calendar. On a phone the first screen shows Start and up to three of today's rounds; the calendar starts just under it.
- **Do:** with a real plan, the week is the first thing under one short "now" line with Start. The other buttons go in one menu.
- **Do:** draw each 25-minute round and its break. On a phone show three days, with the class name on each block.
- **Done when:** at 390 wide the first screen shows Start and today's rounds, with names.

### [~] 7.5 A right syllabus is not refused
- **12/25/2026:** built. Test: test-syllabus-offday 5, parser 162, layouts 4,000 pass.
- **Do:** when the syllabus names this semester and its weekdays match, days off the class days are questions, not a refusal. One "Yes to all" for them.
- **Done when:** the case in point 10 is added to the syllabus tests and passes, and the old-syllabus tests still pass.

**Order:** 7.5, 7.2, 7.1, 7.3, 7.4.
**After building, 12/25/2026:** 37 test files run; two fail as they did before Phase 7: `test-plan-private` (105, the Lab 6 and later page names are not on the instructor list) and `test-planner-sync` (2). Marked `[~]` until Stephen has looked on a real phone.

**Not checked:** a real phone, a real syllabus, file or photo upload on this walk, voice, a signed-in student, 320 wide.

---

# Part D. Testing

## Small screens: required for every step
- **Phones:** 320, 360, 390 and 430 wide, and 667 x 375 sideways. **Tablet:** 768 and 1024. **Computers:** 1366 and 1920.
- Phone runs use touch and 2 and 3 pixels per dot. A setting of 3 broke pages on an iPhone before.
- **Check each of these:**
  - No sideways scroll.
  - Text at least 16 px, black, and readable at 200%.
  - Buttons at least 44 px to tap. Nothing cut off or behind a bar.
  - The timer and every calendar view work by tapping. Dragging is never the only way.
  - Choosing a file, checking the list and fixing a row work at 320 wide.
  - With the keyboard open, the box being typed in and its button stay visible.
  - Exams and due dates are never hidden behind a menu.
- Open every window and every state, not only the first screen. Use long class names and a full week.
- **Look at the screenshots.** A passing test is not enough.
- A real phone was tried, or write "not tried on a real phone" under the step.

## Tests
- **Now:** `test-planner.mjs <shots> [base] [width]`, `test-planner-read.mjs`, `test-planner-drag.mjs`, `test-planner-sync.mjs`, `test-speak.mjs`, `test-speak-parse.mjs`, `test-two-tabs.mjs '^student/planner'`.
- **To add:** `test-syllabus-parse.mjs` (1.1), `test-plan-private.mjs` (0.1), `test-syllabus.mjs` (1.3 to 1.6, also proves that nothing is sent), `test-exams.mjs` (1.7), `test-next.mjs` (2.3), `test-reader-score.mjs` (1.8), `test-first-things.mjs` (2.7), `test-ladder.mjs` (5.2, 5.3), `test-comes-back.mjs` (5.4), `test-take-with-me.mjs` (5.7), and one for each later step.
- After every change: the step's test, then all planner tests, then H's old plan.
- Preview: `node ../101Labs-preview/serve.mjs`, then http://localhost:8101/101Labs/student/planner.html
- Give each browser test its own `CDP_PORT`, at most 3 at once. Block `*access.json*` and Supabase.
- If `.claude-tools/` is missing, say so and do not call the step tested.

## When is the whole project complete?
- Every step is `[x]`, or Stephen has taken it out in writing.
- Stephen's final run-through (6.2) is done.
- A student with four syllabi sees every date, checked by them, in one calendar.
- Every round belongs to a class and a reason.
- All sizes above pass, and a real phone was used.
- The reader passes 1.8.
- The osmosis trial has a written result from the delayed test.

---

# Part E. Risks, decisions, log

## Risks
- **A wrong exam date hurts a student.** Answer: the syllabus line beside every date, "not sure" first, nothing added without a tap.
- **An old syllabus looks right.** Answer: the year and weekday check in 1.1.
- **Our reader misses a date.** Answer: the "I did not understand these" list, the count at the end, and paste, voice and by-hand entry that always work.
- **The photo reader is heavy for an old phone.** Answer: loaded only when needed, a way out, never required.
- **Phase 5 grows too big.** Answer: one idea as a trial (5.3), and it stops there if it does not help.
- **A wrong answer goes live before Stephen sees it.** Answer: a manual page or source for each one, read again after writing, and what has no source is left out.
- **The delayed test takes until late March.** Answer: Phases 1 to 4 do not wait for it, and neither does 5.6.
- **A later change opens the plan to an instructor again.** Answer: `test-plan-private.mjs` runs before every publish that touches accounts, the database or the planner.
- **A syllabus can hold private details of an instructor.** Answer: keep only the dates and class facts.
- **Too many questions at the start.** Answer: step 2.5, and every question can be skipped.
- **The browser keeps an old version.** Answer: raise `?v=` every time.
- **Two agents disagree.** Answer: separate folders, one owner for each file, one plan, stage by name.

## Do we need anything paid?
**No.** Every step in this plan can be built inside this site.
- **Syllabus reading, photos, planning, timer, maps, spacing, graphs:** our own code on the student's device.
- **Time and tasks (TickTick), notes (Notion), maps (CmapTools), reading together (Perusall):** students do not need these accounts. What helps is built here, in a smaller form.
- **LabXchange, HHMI BioInteractive, PhET:** free sites. At most an optional link. No step depends on them.
- **The one real limit:** our system cannot judge a freely written explanation the way a paid AI could. The answer is the check against an approved explanation, point by point. That check is good practice in itself, so nothing paid is proposed.

## Settled by Stephen, 12/24/2026
- Stand-alone and free. Learning for years, not for the next test. No flashcards.
- One plan. This file. One main session and two agents build it.
- Every step is approved in advance. One final run-through at the end.
- The name is NOETUNI.
- No paid service. The syllabus reader is our own and stays inside this site.
- An instructor never sees a study plan.

## Facts still to come. No step waits for them
- **The Spring 2027 dates:** Lab Exam 1, Lab Exam 2, the lecture exams, the final, Quiz 1 to 8. Until then: "Not known yet. Look in your syllabus."
- **Two or three real syllabi** from other UWP classes make 1.8 stronger. Until then the made-up ones and the 2025 lab syllabus are used. Real ones stay out of the repo.
- **Minutes for the Lab 2 to 5 steps.** Until then each counts as one round, and real rounds correct it (4.1).

## List for the final run-through
Both agents report here through their notes: date, step, what was decided, where to look.
- 0.1: remove the old copies of saved plans.
- 2.1: the first guesses for rounds: exam 2 each time, reading 2, homework 2, quiz 2, presentation 4, project 6.
- 2.2: a student who wants an A and does not feel sure also gets one more look before an exam.
- 2.3: "I have 15 minutes" starts a 12-minute round. Two of them count as one round of 25.
- 1.7: an exam with only a start time holds one hour in the plan.
- 2.4: travel time starts at 10 minutes for each class; the student can change it.
- 2.6: "Fewer rounds" lowers that class by one hour a week for the rest of the semester.
- 3.5: the "Compare" rounds quote the Spring 2025 lab manual, p. 3-3, 3-5, 5-5 and 7-14. Read them again with the Spring 2027 manual.
- 4.1: exams are left out of the better guesses, because they are studied on set days.
- 4.4: "planned" is what was due in that week and not done before it. In a very full week this number is high.
- 3.3: a round counts by itself only when a page of the site was open at the end. After a phone sleeps, the plan asks "Did you study until then?"
- 5.2: how long until the next visit: 3 days after a mix-up, 7 after a right first step, then about twice as long each time. The delayed test comes once, from day 21. A design choice, not from a source.
- 5.3: made-up cases and made-up numbers are labeled as made up. On the idea page a student says it out loud, writes, or uses paper. The speech button of the planner is not there.
- 5.4: an exam week is the calendar week of the exam, and the week before when the exam is on Monday or Tuesday. No osmosis rounds then.
- 5.1: later courses are named from the plan, not from the UWP catalog.
- 6.3: the card for a new semester comes for a plan made more than 60 days before its first day. A class stays only when the student ticks it.
- 1.6: the letter reader adds 10.7 MB to the site. A student loads about 7 MB, only after choosing a photo.
- 5.4: a finished Study page question comes back after 3 weeks, then 6, 12 and at most 24. In the plan: at most one lab a week, in place of a study round.
- 5.5: a link of the map comes back after 42 days. "My lab results" opens the lab, it does not copy the results.
- 5.7: dates in the file: after 4 months, then 1, 2 and 3 years. Drawings on paper are not in the file, only the day.
- The navbar loads its letters (a font) from Google on every page. It was like that before. Decide in 6.2 if the font should come from our own site.

## Where the steps of version 2 went
0 is 0.2. 1 is 1.1. 2 is 1.3, 1.5 and 1.6. 3 is 1.4. 4 is 2.5. 5 is 2.3. 6 is 2.4. 7 is 1.2, 2.1 and 4.3. 8 is 3.2. 9 is 2.6. 10 is 3.3. "The plan learns" is 4.1 and 3.4. 12 is 4.4. 13 is 4.2. 14 is 0.3 and 6.3. 15 is 6.1.
New in version 3: 0.1, 1.7, 2.2, 3.1, 6.2, and photos in 1.6. Added later the same day: Phase 5, understanding that lasts.

## Stephen's gap analysis, 12/24/2026: where each gap went
- **1, privacy wall:** 0.1 Part 2. **2, reader accuracy:** 1.8. **3, what mastery means, and mix-ups:** 5.2.
- **4, next visit depends on how it went:** 5.4. **5, links with a meaning:** 5.1 and 5.5.
- **6, passages:** 5.6. **7, all ten labs:** 5.6. **8, later courses:** 5.1 and 5.7.
- **Scheduling (ideas that come first, load, recovery):** 2.7. **Mixing ideas and a check after each round:** 3.5.
- **9, where data goes:** Part A. **10, a file that lasts:** 5.7. **11, usable or learned:** 5.8 and 6.2.
- **Not taken as written:** handwriting in scans. The free reader cannot do it, so the page says so.
- **Kept small on purpose:** one question after a weak round, not a form. Longer forms lose the students this is for.

**Sources behind it**
- Bailey and others, 2021: checked in search summaries of the paper, 12/24/2026, not read in full. It also found that students with strong reasoning skills kept more with midterms that did **not** repeat earlier units.
- Tesseract.js, no PDF and no handwriting: checked in its own documentation, 12/24/2026.
- Cadaret and Yates, 2018 (first practice after 5 days or after 1 day): **not checked.** The page did not open. Do not build a rule on it before someone has read it.

## Bugs and gaps found
- 12/24/2026: test-nav-signin (51 or 52), test-work-sync (17) and p8-e2e (16) fail, before this build too. At least the navbar and end-to-end ones expect labs to open without a sign-in, which the site no longer does. Correct the tests in 6.1, and look at the 17 one by one.
- 12/24/2026: the new Today card moved this week's lab to the end of the navbar (both used the class name `now`). Found in review, fixed. `test-planner-navbar.mjs` watches it.
- 12/24/2026: Study page questions stop for good after two right days. Fixed by 5.4. Open.
- 12/24/2026: Lab 2 has no Study page. Decide in 5.4 if it needs one.
- 12/24/2026: "View as student" includes the study plan, and the instructor page prints it (0.1). **Closed and checked live 12/24/2026.**

---

# Part F. The long road: NOETUNI

Stephen's vision, 12/24/2026. **Your mind. Your knowledge. Your direction.** A system that helps a person direct their own learning for life, and need it less each year.

**Nothing in this part is built now.** No new repository, no new design, no rewrite. A session that wants to start here first checks the gate.

## Seven abilities it builds
Finding a direction. Managing time. Understanding. Connecting. Remembering. Using it. And the last one, which counts most: **doing all of this without help.**

## Three engines, one set of records
- **Time:** what to do, when, and how it fits a life. Starts as Phases 1 to 4.
- **Knowledge:** what the person understands, remembers, connects and can use. Starts as Phase 5.
- **Direction:** what the person wants to become able to do, and what comes next. New. Starts here.

## The road, with gates
A stage starts when the one before has **passed its test**, not when its code is written.
- **R0, safe records:** Phase 0 and step 5.7. **Gate:** private, and can be saved and brought back.
- **R1, NOETUNI Academic:** Phases 1 to 4. **Gate:** real students keep using it after a bad week (6.2).
- **R2, learning:** steps 5.1 to 5.3. **Gate:** the delayed osmosis test shows a gain. If it does not, stop and rethink.
- **R3 and R4, knowledge that lasts:** steps 5.4 to 5.8 for all the big ideas. **Gate:** students still explain ideas months later.
- **R5, life outside school:** goals, skills, projects, and what the person has made. **Gate:** students who finished BIOS 101 ask for it, or keep using their file.
- **R6, what to learn next:** suggestions, always with a reason, that can be refused.
- **R7, a life's record:** it moves with the person between schools, jobs and devices.

## What each later stage must hold to
- **All of life counts, when the person wants it:** knowledge, creative work, technical skills, work, community, experiences.
- **From an hour to a life:** a round, a day, a week, a month, a year, and what stays. Each view shows only what helps at that size.
- **R3, one idea in several subjects:** energy in biology, physics, chemistry and economics. A scientific link and a mere comparison are marked differently.
- **R5, proof of doing:** an experiment, an article, a performance, a program, a project, a certificate.
- **R5:** a goal becomes a few small steps with proof at the end. "I read about it" and "I can do it" are two different things. The areas of life are ideas to pick from, never a list to fill in.
- **R6:** fixed rules first: missing earlier ideas, old ideas not seen again, links between two interests. Each says why: "Probability will help you read inheritance patterns. You know the basics. Connect the two?"
- **R6, AI:** not needed for anything above, and not planned. If Stephen ever wants it, that is decided then. It always shows which of these it is: from approved material, from the person's own work, general knowledge, or not checked. It never adds to the person's own knowledge by itself.
- **R7:** every old file still opens. The person owns it, and it works without our site.
- **Handing over control:** at first the planner suggests a week. Later it asks, "What would you do first?", and compares. This small piece starts early, in 4.4.

## How it is built
- Grow the site we have. Plain pages, our own code, the database we have. No rewrite.
- The device comes first, the account copy is optional, and the person can always take everything out.
- Planning, reviews and links follow fixed rules in the code. They work without any AI.
- **Kinds of records, each added only when a stage uses it:** person, profile, school, course, due date, study round, idea, link, proof, explanation, skill, project, goal, source, review, look back.
- A course ends. An idea does not. So an idea never sits only inside a course.

## Never build
A social network. Leaderboards or streaks. Flashcard decks. An instructor view of a person's plan. A chat robot that does the learning for them. A big project-management tool. Anything paid that the core needs. Guesses about someone's life.

## How we know it works
- The student plans a good week **without** help. This is the main one.
- Ideas still explained and used in a new case after months.
- The plan fits the real time a person has, also after missed days.
- The whole record can be taken out and brought back.
- **Never** the measure: time on screen, logins, streaks, number of finished tasks.

## The ten-year test
After ten years a person can ask these, and gets an answer from their own records:
- What do I know about this? How did I learn it? Can I still explain it?
- What does it connect to? What have I made with it?
- What should I learn next to reach my goal?

## NOETUNI is complete when
- School and life learning are in one place, from one hour to many years.
- It takes in material the person gives it, and keeps recognized and understood apart.
- Reviews follow from proof. Ideas connect across subjects. Skills and projects are kept.
- Every suggestion has a reason. The core runs without AI.
- Records are private, can be taken out, and still open after years and on any device.
- The person needs it less each year.

## Honest limits
- **The first piece must stand alone.** If NOETUNI never comes, students still have a planner that works. No step in Phases 0 to 6 may wait for Part F.
- **16-year-olds:** today's users are university students. Before younger people use it, find out the rules for keeping their data.
- **Storage:** the browser storage used today is small, and nothing works offline yet. A lifelong record with drawings needs bigger storage on the device. Decide that in R3, not before.
- **Who looks after it?** A record for life needs someone who keeps it running for life. Until that is answered, the promise is the **file** the person keeps, not a website.
- **Years of remembering** cannot be promised. The system can show what is strong, what is weak, and what to rebuild.

## Done differently from the vision paper, and why
- **Its first month gives two weeks to the privacy gap.** Here it stays the very first task, done without a pause. It is closed.
- **Its 15 kinds of records are not built at once.** Step 0.4 makes only the ones in use. Empty ones would be guesses.
- **Its new home screen with six areas waits.** The Today screen shows one next thing. Six doors are harder to start from, most of all with ADHD.
- **Month estimates are left out.** Nothing has been measured yet, so they would be guesses.

---

## Log
- 12/24/2026: version 3 written from the code, version 2, the roadmap and Stephen's answers. Nothing built.
- 12/24/2026: Phase 5 added from Stephen's paper on four-year retention. Old Phase 5 is now Phase 6.
- 12/24/2026: version 4. The gap analysis is merged in. New steps: 1.8, 2.7, 3.5, 5.2. The steps after 5.2 moved up by one number.
- 12/24/2026: version 5. Part F, NOETUNI, and step 0.4 are new.
- 12/24/2026: checked against every paper Stephen gave. Step 5.9 is new: before, during and after each lab.
- 12/24/2026: version 6. Two sessions, approvals granted in advance, one final run-through. Nothing built.
- 12/24/2026: 0.1 and 0.2 done. One main session and two agents.
