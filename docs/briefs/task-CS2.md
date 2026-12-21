# Task CS2: the shots of the level's big moments

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-CS2-NOTES.md`. Read `docs/DIRECTING.md` first.

## Why

- Desmic: "It's like a really good movie". "We want to match the quality of a AAA game." The story is told by
  camera, acting, sound and light.
- The moments below play, but the supervisor's look at the stills found each one framed badly at one of the two
  sizes. Evidence: `experiments/bellweather-arcade/quality/wo1/sheet-seal-speech-844.jpg`,
  `quality/wo1/sheet-gate-speech-1920.jpg`, `quality/wo1/gate-m1-844`, `gate-m1-1920`,
  `quality/av3/` (the first-making shot), `quality/gl1/b2-1920-blocks/`.

## What to mend, in order (finish and look at each before the next)

1. **His speech coming back** (after the seal gives way; `src/first-run.ts` `regainSpeech()` and `aloud()`,
   numbers in `FIRST_RUN.aloud`, `src/worlds/first-words-run.ts`; WO1's notes `TASK-WO1-NOTES.md`). At 844x390 a
   dark door slab fills the right third of the near shot and the kite crosses the lens. The shot must find a
   clear line to his face from where he actually stands (test several places along the way north): pick the
   side with nothing between lens and face, keep his eyes on a third, and nothing of the trap or the town
   cutting the frame's edge by accident.
2. **His answer at the Gate** ("I'll let you know."; `&run=gate` reaches it in under a minute). At 1920x1080 he
   is a side profile and the chest ring's glow washes his face out. The player must see his face as he says the
   first true thing in his own voice: a three-quarter near shot, the ring's glow held under what the face can
   take for the shot (ease it, do not switch it off), the Gate readable behind him.
3. **The first thing he makes** (the first-making shot Astra tuned, `src/city/play.ts` `frameMaking`): at phone
   size it is a wide with Zip small. At 844x390 he and the made thing must both be large enough to read his
   delight and what it is; at 1920x1080 keep what works now.
4. **A silent, still player** gets the white 9 s after the seal with nothing said. Decide what the film would do
   (the place waits longer, the ring pulses again, Mira's page stirs) and build that; never a prompt card.
5. **Words dropped earlier seen from the side** once he turns, and LANTERN running off the right edge at
   1920x1080 (`quality/gl1/b2-1920-blocks/bridge-2.png`, `lantern-3.png`; GL1's notes `TASK-GL1-NOTES.md`):
   blocks that stay in the world turn to face the looking camera slowly, or settle small as the other drained
   things do; a long word is laid so that all of it is in frame.
6. **If time remains:** the "flies" word under Zip still sits on a rounded plate (`src/city/play.ts`, the fan).
   Draw it as the wheel's words are now drawn (`src/kit/piece-wheel.ts` has the brushed-letter painter; reuse
   it, do not copy it).

## Not this task

Where the town's speech lines are placed (worker SW1 has `src/hud-world.ts`, `src/kit/air-letters.ts`,
`src/city/pieces-place.ts`, `index.html`, and `pause()` in `src/main.ts`: keep out of them), the wheel's look,
the water, frame time, models, voices.

## Constraints

- Directed like a film; nothing added that reads as a card, a meter or a button. A reworded voiced line goes
  silent: do not reword voiced lines.
- Data in `src/worlds/`, reusable code in `src/kit/` (kit names no game content, comments included). Keep each
  file's line endings; open files for writing as UTF-8, and if a write fails (a file can be held for a moment
  by another program) read the file back before trying again.
- No git changes, no subagents, nothing downloaded, no calls to outside services, no voice generation, no
  `npm install`.
- Temp files and build copies under `_scratch_review/cs2/` on drive E (`tools/probes/wh1-build.sh` and
  `wh1-run.sh` show how a copy is built and how probes run under the lock; a copy's `node_modules` is a link to
  the game's own). Remove nothing; look for links before moving a folder.
- One game window at a time by `_scratch_review/gamelock` (another worker shares it): wait if held, release
  yours by renaming to `gamelock-done-<time>-cs2`, never move a lock you did not take. Muted, RTX, High,
  844x390 and 1920x1080, landscape. Close every browser you open and close no program you did not start. The
  court's place models arrive 15 to 30 s after the first picture: wait for them before a still.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and each changed thing watched
  on the RTX at both sizes. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

For each item: the view before (still, both sizes), what was wrong in the shot's maths with file and line, the
change, the same view after at both sizes. What you did not reach, what you never saw (motion at true speed,
sound), every file you touched.
