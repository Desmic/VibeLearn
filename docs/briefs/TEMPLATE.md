# Task <P1-X>: <what the player gets, in one line>

## Why
<Desmic's words, quoted with their date, and the testers' quotes (run numbers) that caused this task.>

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/STORY-AND-WORLD.md` (section 5 for anyone who appears in your scene) and `docs/YEAR-4000.md` 1 and 3; <the design document this belongs to>; <the notes file of the task before
this one>; <the source files and tools involved>.

## Where things stand
<What the build does today in this area, with the build id. What is known to be wrong, with evidence paths.>

## What to build, in order; finish and measure each part before the next
### 1. <part>
- <exact behaviour wanted; data lives in `src/worlds/`, reusable code in `src/kit/`>
### 2. <part>

## Does it belong (only for a task that makes or dresses the world: a person, a thing, a place, a line)
<One sentence, written here by the brief's author and again by the maker before anything is drawn, modelled or written:
who there keeps this, and why: because it is beautiful, because it is good at what it does, or because they love it? These
people can have anything, are never ill or weak, and do nothing because they must. How would *they* make it? Handmade,
simple and old are welcome when somebody loves them. A question of taste, never a list of bans (`docs/YEAR-4000.md`,
sections 1 and 3; Desmic, 25 Dec). The first picture is looked at fresh, beside painting 39 (people) or 34 (places and
things), before a model is ordered or a credit is spent.>

## Not in this task
<What looks related and must be left alone, and who has it.>

## Constraints
- Checked by: compile, build, start the game, watch the changed scene. The suites (the flow test, `npm run check`)
  are not run until the first level is whole (`docs/WORKFLOWS.md`, section 4, 20 Dec). Landscape only: nothing for an
  upright phone.
- Do not weaken what any check asserts. List every check you touch and why.
- Files you may edit: <list>. A one-line hook elsewhere is allowed if unavoidable; list it.
- Keep each file's line endings.

## Measure and report
- Done means seen in the checkout's own build (what `play-local.cmd` builds): a before and after of one place or one
  minute of play. The change goes into the files the game loads; no wire script, no module that waits to be switched on.
- Before and after, same script, same machine: <the numbers wanted>.
- Evidence: <sheets or frames at 844x390 (and 740x360, 932x430 where layout is at stake); which moments>. Look at every frame you take.
- Say plainly what is not verified (a real GPU, a phone, a person's eye, sound).

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
