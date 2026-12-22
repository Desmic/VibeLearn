# Task TS2: the shell's leftovers (the thin place seen from everywhere, the signs over the wall, the thud)

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-TS2-NOTES.md`; write the model you run as at its top.

## Why

- Desmic, 21 Dec: the Warden traps Zip and takes his speech; "He purposefully gives an opening in that puzzle";
  "He desperately wants to be corrected." The thin place in the shell is that opening: a player must be able
  to find it. Read `docs/THE-STORY.md` on the Warden and `docs/THE-WHOLE-GAME.md` 2.9 to 2.11.
- TS1 landed it today (`TASK-TS1-NOTES.md`, `docs/briefs/task-TS1.md`) and wrote what is weak: the thin place sits
  at or over the top edge of the picture from the far side of the court; it is pale on pale at the west; its
  later changes were seen at 844x390 only.
- The outside reviewer (`quality/av4/ODDITIES.md`, stills `pShell.jpg`, `pWheel.jpg`, `pSeam.jpg`):
  - **B11**: "Three centred white lines with dark outlines repeat the sign already on the wall. Layered over
    the blue thought and heads, then behind the wheel. Hard to see which picture was secured."
  - **B12**: "White sentence migrates from upper left to dead centre then lower right in one second. Diamond
    is over Zip's face and bell picture sits over passerby. Flower remains the more prominent label even
    after obtaining bell."
- A code read (`docs/reviews/CODE-REVIEW-CR2-20261222.md`): **CR2-05**, `src/city/trap-place.ts:188`: a heavy thing
  brought to the thin place a second time gets no thud and no line for two minutes since `again` went from
  12 to 120 s; the reviewer's mend is to give the thud back at 12 s and leave the spoken line's 120 s.
- The shell's sounds were remade today by ear (`sfx.wallPress`, `wallBack`, `seamPress`, `seamBack`, `seamAnswer`):
  keep every `sfx.` call in `trap-place.ts` exactly as it is.

## What to do, in order. Finish and verify each before the next.

1. **See it** at both sizes: stand at eight places round the court inside the closed shell and look for the
   thin place as a player would (walk, turn the view), stills from each. Where is it out of the picture, lost
   against what is behind it, or too small to notice?
2. **The thin place can be found from anywhere in the court** without a marker or a prompt: by its own
   light, by how the shell's pattern runs toward it, by the lens giving it room when he faces that way
   (the follow camera's tilt near the wall), by the bells' answer going to it (TS1 built that). It must read
   as part of the shell, something left open on purpose, never as a UI highlight.
3. **CR2-05**: the thud every time, the line as now.
4. **B11, B12**, the parts in `src/city/pieces-place.ts`: one sign for one thing (the wall's own sign is the
   sign: do not repeat it in the air), the picture he has just secured is the prominent one, labels do not
   sit on his face or a passer-by. Speech-bubble placement itself is `src/hud-world.ts`, another worker's:
   write what you need from it in your notes.
5. See the whole trap at 1920x1080 from shut in to out, since TS1's later changes were seen at 844x390 only.

## Whose files

Yours: `src/city/trap-place.ts` (not the `sfx.` calls), `src/city/pieces-place.ts`, `src/worlds/first-words-pieces.ts`,
`src/kit/gather-pieces.ts`. Others today: PS1 (`src/hud-world.ts`, `src/city/inward-place.ts`, `seal-place.ts`), LN1
(`src/city/play.ts`, `src/dream/*`), MR1 (`src/court-scene.ts`, `src/people/*`, the Warden's scene in `src/first-run.ts`),
GT1 (the Gate's steps in `src/first-run.ts`, `src/story.ts`, `src/city/court-paint.ts`), LD1 (`src/city/court-place.ts`,
`src/sky-art.ts`, `src/lighting.ts`), FZ1 (`src/film/*`, `src/main.ts` boot lines), LX1 (quoted text in `src/worlds/`:
it changes strings only, you change numbers only in `first-words-pieces.ts`).

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/ts2/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation, no model generation. Deleting is not permitted on this PC: move, never delete.
- The game lock: read `docs/briefs/ENVIRONMENT.md`, last section, and `experiments/bellweather-arcade/tools/probes/README.md`
  ("Two kinds of hold"). Look runs: `VL_LOOK=1` in front of a probe built on `tools/probes/lib/player.mjs`. Never
  take the lock by hand. Close every browser you open. Runs are muted, landscape, High, Chrome on the RTX.
- Keep each file's line endings. Mark every line you add to a file another task also edits with "(task TS2)";
  re-read a shared file immediately before each edit.
- Checked by: `npx tsc --noEmit` clean (and a build and a look where the brief says). Do not run the flow
  test, `npm run check`, kit tests or benchmarks.
- If a constraint cannot be met, stop and report; do not work around it.
- All your runs are look runs (stills and walks). Kit code (`src/kit/`) names no game content. Before and
  after of the same places under `quality/ts2/`; name the defect ids you mend (`experiments/bellweather-arcade/qa/README.md`).

## Report

For each of the eight places: could the thin place be found before, and now (name the stills, both sizes);
B11, B12, CR2-05 before and now; what you changed and where; what is weak; what you did not see.
