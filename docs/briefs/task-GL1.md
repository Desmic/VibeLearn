# Task GL1: the glitches Astra found and left

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-GL1-NOTES.md`.

## Why

- Desmic: "We want to match the quality of a AAA game." "I don't want any inconsistencies."
- Astra's frame-by-frame review (`experiments/bellweather-arcade/TASK-AV3-NOTES.md`, sections "Found and left"
  and "Loaded court, revised cast and new water"; evidence in `quality/av3/`) names faults it could not mend
  inside its own files. They are listed below in its order, with its evidence. Reproduce each before mending it.

## What to mend, in order (finish and look at each before the next)

1. **The huge white "a c" in the Warden's scene** (38.4 to 41.2 s; `quality/av3/post4-844-listen/s-21-scene-give.png`,
   `s-22-scene-give2.png`): it coincides with a half-typed line at the moment his words drain; absent when
   nothing was being typed. Look at the typed line in `src/first-run.ts` and the lettering in
   `src/dream/dream.ts`. A half-typed line must drain like the rest, at the size of the rest.
2. **A sitter under the tree pops up for one frame** (hips Y .731, .959, .731; `quality/av3/post4-844-actors/seat-336-1-145.jpg`,
   image 341, 5.68 s into the take, clip ChairSit). Find the one-frame reset or bad sample in
   `src/people/real-people.ts` / `src/people/body-motion.ts`. Then watch every seated and leaning person for 60 s
   for the same.
3. **The pair by the channel**: the child's feet and the adult's hem meet the water and a shoe pokes through the
   hem (`pair040`, `pair288` in `quality/av3/post4-844-actors/`). Move the placement
   (`src/worlds/first-words-court-acting.ts`, `src/court-scene.ts`) before touching a rig.
4. **The letter blocks**: from the play camera the blocks spell the word backwards (BRIDGE read as EGDIRB,
   `quality/av3/post8-1920-actors/blocks150.jpg`), a glowing source word ("long") and a pink stroke cross the
   shot, and the last block can stand in Zip. Blocks land reading left to right from the camera that is looking,
   clear of him and of planters (`src/city/play.ts`: the loose letters; Astra's and WO1's blocks in that file
   were committed today, keep them).
5. **Smaller, if time remains**: the hard dark triangle at the seal's right at 1920x1080
   (`quality/av3/post8-1920-actors/seal425.jpg`); the passer at about 259 s much louder than the one at 205 s
   (`src/guide.ts`, a level only); the pause card's old-game words (`src/main.ts` `pause()` and `index.html`:
   reword to this game or empty it; no new design).

## Not this task

Mira's mouth and smile (a model task), her two missing voice clips (the supervisor's), the wheel and the say
line (worker WH1 has `src/kit/piece-wheel.ts`, `src/city/pieces-place.ts`, `src/worlds/first-words-pieces.ts`,
`src/kit/gather-pieces.ts`, `src/hud-world.ts`, `src/kit/air-letters.ts`: keep out of them), the water, frame time.

## Constraints

- Directed like a film; nothing added that reads as a card. A reworded voiced line goes silent: do not reword
  voiced lines.
- Data in `src/worlds/`, reusable code in `src/kit/` (kit names no game content). Keep each file's line
  endings; open files for writing as UTF-8 (a worker emptied `src/first-run.ts` today by not doing so).
- No git changes, no subagents, nothing downloaded, no calls to outside services, no voice generation, no
  `npm install`.
- Temp files and build copies under `_scratch_review/gl1/` on drive E (`tools/probes/wo1-build.sh` shows how a
  copy is built; its `node_modules` is a link to the game's own). Remove nothing; look for links before moving a
  folder.
- One game window at a time by `_scratch_review/gamelock` (others share it): wait if held, release yours by
  renaming to `gamelock-done-<time>-gl1`, never move a lock you did not take. Muted, RTX, High, 844x390 and
  1920x1080, landscape. Close every browser you open and close no program you did not start. The court's place
  models arrive 15 to 30 s after the first picture: wait for them before a still.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and each mended thing watched on
  the RTX at both sizes. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

For each item: reproduced or not (still), the cause with file and line, the fix, the same view after at both
sizes. What you did not reach, what you never saw (motion at true speed, sound), every file you touched.
