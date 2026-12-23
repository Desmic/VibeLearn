# Task <P1-X>: <what the player gets, in one line>

## Why
<Desmic's words, quoted with their date, and the testers' quotes (run numbers) that caused this task.>

Read first: `docs/briefs/ENVIRONMENT.md`; <the design document this belongs to>; <the notes file of the task before
this one>; <the source files and tools involved>.

## Where things stand
<What the build does today in this area, with the build id. What is known to be wrong, with evidence paths.>

## What to build, in order; finish and measure each part before the next
### 1. <part>
- <exact behaviour wanted; data lives in `src/worlds/`, reusable code in `src/kit/`>
### 2. <part>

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
- Before and after, same script, same machine: <the numbers wanted>.
- Evidence: <sheets or frames at 844x390 (and 740x360, 932x430 where layout is at stake); which moments>. Look at every frame you take.
- Say plainly what is not verified (a real GPU, a phone, a person's eye, sound).

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
