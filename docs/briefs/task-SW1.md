# Task SW1: speech in the air keeps clear of the wheel and of the speaker's face; the pause card

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-SW1-NOTES.md`. Read `docs/IN-WORLD-INTERFACE.md` first.

## Why

- Desmic (12 Dec): "all things should feel as part of the game where you never leave immersion, also text cards
  read as card you would see on a website and not in game". "I don't want any inconsistencies."
- WH1 made the wheel a thing of the world (`TASK-WH1-NOTES.md`, sheets `quality/wh1/sheet-844.png`,
  `sheet-1920.png`, and the supervisor's `quality/wh1/b6-844`, `b6-1920`). What is left reads as interface.

## What to build, in order (finish and look at each before the next)

1. **The town's speech lines are drawn across the open wheel** (`quality/wh1/b6-1920/10-row-ghost.png`:
   "Mira's page! The wind's got it!" lies over the pieces; `b5-1920/06-wheel-open.png`). The speech placement
   (`src/hud-world.ts`, `src/kit/air-letters.ts`; Astra's AV3 fixes there keep lines off faces and off each
   other: keep them) must also treat the open wheel, its row and its ghost as taken ground. The wheel says where
   it is (`src/city/pieces-place.ts` may expose its region on the page; the kit stays free of game names). A
   line already in the air when the wheel opens moves aside, eased, not popped.
2. **A line far from its speaker.** At the Gate at 1920x1080 Zip's answer sits at the top-left, far from him
   (`quality/wo1/sheet-gate-speech-1920.jpg`); at 844x390 lines often sit in a corner. A line belongs near its
   speaker's head, on the side the speaker faces away from, inside the safe frame; in a near shot it sits under
   the face, never on it. Check the Warden's scene (`&ag1=trap` and the first run's scene), Mira's choice and
   the Gate at both sizes.
3. **The wheel with many words is a crescent of labels** (eight words; `b6-844/10-row-ghost.png`): a list more
   than a thing. Without changing how it is held and turned: fewer pieces in view at once (the far ones go
   round the back out of sight), the kinds gathered so words, panes and drops each keep to their own arc, and
   at 844x390 nothing smaller than a thumb can pick. `PIECE_WHEEL_LOOK` and the wheel's layout numbers are data
   (`src/worlds/first-words-pieces.ts`).
4. **The pause card** (`quality/gl1/b2-844-pause/pause.png`, `b2-1920-pause/pause.png`): a web card, and tiny
   at 1920x1080. Give it the game's own hand: the brushed face and paint strokes the speech lines use, sized by
   screen height so it reads the same at both sizes, the world dimmed and still behind it. The ids `#resume`
   and `#restart` and the tabs keep working (`index.html`, `pause()` in `src/main.ts`).

## Not this task

Camera shots, `src/first-run.ts`, `src/city/play.ts`, `src/worlds/first-words-run.ts` (worker CS2 has them:
keep out), the pieces' shading in `src/kit/piece-wheel.ts` beyond what item 3 needs, the water, frame time,
models, voices.

## Constraints

- Directed like a film; nothing added that reads as a card, a meter or a button. A reworded voiced line goes
  silent: do not reword voiced lines.
- Data in `src/worlds/`, reusable code in `src/kit/` (kit names no game content, comments included). Keep each
  file's line endings; open files for writing as UTF-8, and if a write fails (a file can be held for a moment
  by another program) read the file back before trying again.
- No git changes, no subagents, nothing downloaded, no calls to outside services, no voice generation, no
  `npm install`.
- Temp files and build copies under `_scratch_review/sw1/` on drive E (`tools/probes/wh1-build.sh` and
  `wh1-run.sh` show how a copy is built and how probes run under the lock; a copy's `node_modules` is a link to
  the game's own). Remove nothing; look for links before moving a folder.
- One game window at a time by `_scratch_review/gamelock` (another worker shares it): wait if held, release
  yours by renaming to `gamelock-done-<time>-sw1`, never move a lock you did not take. Muted, RTX, High,
  844x390 and 1920x1080, landscape. Close every browser you open and close no program you did not start. The
  court's place models arrive 15 to 30 s after the first picture: wait for them before a still.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and each changed thing watched
  on the RTX at both sizes. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.
- Cost: no more than +0.3 ms a frame at High at either size with the wheel open (WH1's paired-draw probe
  `tools/probes/wh1-probe.mjs` measures it).

## Report

For each item: the view before (still, both sizes), the change with file and line, the same view after at
both sizes. What still reads as interface, what you did not reach, what you never saw (motion at true speed,
a real thumb, sound), every file you touched.
