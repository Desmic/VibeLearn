# Task WT2: the lake and the wall of water

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-WT2-NOTES.md`. Read `experiments/bellweather-arcade/TASK-WT1-NOTES.md`
first (the water already taken in, its switches and probes).

## Why

- Desmic: beauty, wonder and awe are the biggest aspect; "We want to match the quality of a AAA game."; the
  opening area is the court with the wall of water. For missing parts: "see if those implementations are
  available somewhere else that we can use".
- WT1 put the lily pool and the channel on the MIT stylised water (`src/kit/styled-water.ts`, colours in
  `src/worlds/first-words-water.ts`). The largest water in every first view, the lake and the standing wall of
  water behind the court (`src/city/court-paint.ts`, `buildLake` and the wall), is still the older flat paint:
  a teal gradient with pale lines. The agreed art direction is painting 34
  (`experiments/bellweather-arcade/authoring/concepts/out/34-*`): look at its water before starting.

## What to build, in order (finish and look at each before the next)

1. **The wall of water reads as water falling and held.** Sheets that fall with visible flow (streaks that
   travel, slower at the top, breaking toward the foot), light coming through it from behind where the sun
   allows, a bright lip at its top edge, foam and churn where it meets the lake. Painted, not photographic:
   the same hand as the pool. Reuse `styled-water.ts` (its noise, glint and foam) with a falling mode before
   writing anything new; `docs/research/OPEN-SOURCE-EFFECTS-20261221.md` lists other licensed sources (keep
   notices; licensed over unlicensed when as good; GPL stays read-only).
2. **The lake on the same water as the pool and the channel**: one water across the level. Shore edge where it
   meets the court's rim, long slow swell, the sky band and the sun's glint, fading into the cloud sea at its
   far edge without a hard line. The High-only mirror only if it fits the cost.
3. **The spray at the wall's foot** (`src/kit/wall-spray.ts`) reads as a row of soft cloud puffs. Make it
   spray: fine droplets thrown up and falling in arcs, a low drifting mist lit by the sun, thickest where the
   sheets land.
4. **The pool close up reads lilac and busy** (supervisor's look, WT1). Calm it: fewer, larger ripples, the
   colour pulled toward the lake's teal, lilies and stones still seated in it.
5. **Medium and Low**: the same water drawn cheaper (same colours and kind of motion), never a different look.
   Show each tier once at 1920x1080.

## Not this task

Camera shots and the play (`src/first-run.ts`, `src/city/play.ts`, `src/worlds/first-words-run.ts`,
`src/kit/letter-blocks.ts`: worker CS2 has them), speech and the wheel, people, the tree, sound.

## Constraints

- Colours and numbers are data (`src/worlds/first-words-water.ts`); reusable code in `src/kit/` (kit names no
  game content, comments included). Keep each file's line endings; open files for writing as UTF-8, and if a
  write fails read the file back before trying again. Keep the switches `?water=old` and `?spray=0` working
  and add one for the wall and lake (`?lake=old`).
- Cost at High on the RTX, measured before and after with the same script (`tools/probes/wt1-look.mjs` shows
  the hidden-and-shown paired method): the whole of this task no more than +0.6 ms on the card at 1920x1080
  in the first view, nothing measurable on the main thread. No automatic quality step-downs.
- No git changes, no subagents, no calls to outside services, no `npm install`. Nothing downloaded: if a
  source you want is not on disk, name it in the report with its licence and stop short of it.
- Temp files and build copies under `_scratch_review/wt2/` on drive E (`tools/probes/wh1-build.sh` and
  `wh1-run.sh` show how a copy is built and how probes run under the lock; a copy's `node_modules` is a link
  to the game's own). Remove nothing; look for links before moving a folder.
- One game window at a time by `_scratch_review/gamelock` (another worker shares it): wait if held, release
  yours by renaming to `gamelock-done-<time>-wt2`, never move a lock you did not take. Muted, RTX, High,
  844x390 and 1920x1080, landscape. Close every browser you open and close no program you did not start. The
  court's place models arrive 15 to 30 s after the first picture: wait for them before a still.
- Movement: a still cannot show it. For the wall, the lake and the spray take a run of at least eight stills
  0.15 s apart from one fixed view and lay them in a strip, so flow direction and speed can be read.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and each part watched on the
  RTX at both sizes. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

For each part: the view before and after at both sizes from the first view, the court's north side and the
Gate (stills and the movement strip, full paths), what was taken from where and under which licence, the cost
before and after. What still reads as flat paint, what you did not reach, what you never saw (true-speed
motion), every file you touched.
