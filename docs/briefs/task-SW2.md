# Task SW2: a dropped word stays readable

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-SW2-NOTES.md`. Read `TASK-SW1-NOTES.md` and `TASK-CS2-NOTES.md`
(same folder) first: this task sits between them.

## Why

- Desmic: "all things should feel as part of the game where you never leave immersion"; "The gameplay should be
  fun, or else we fail." A word the engine could not make falls as letter blocks. Reading that word is the joke
  and the lesson; if the player cannot read it the moment is lost.
- CS2 laid the blocks for the player's own view. The supervisor's look at
  `experiments/bellweather-arcade/quality/cs2/sheet-b17-blocks-844.jpg` and `sheet-b17-blocks-1920.jpg` found, at
  844x390: BRIDGE and KITE read, LANTERN does not. His spoken line ("Just letters. Blocks of them. Well, blocks
  are something.") is painted across the row; Zip stands in front of the middle letters; a pink streamer crosses
  it; KITE lands so near the lens that its letters are cut by the frame's edge. At 1920x1080 he stands before
  LANTERN's T.

## What to mend, in order (finish and look at each before the next)

1. **Speech keeps off a freshly dropped word.** SW1 gave speech placement a list of taken ground
   (`src/hud-world.ts` `avoid()`, the wheel's `region()` in `src/city/pieces-place.ts`). Add the newest dropped
   row's screen rectangle to it while the word is fresh (the play's own `view` time in `PLAY_STONES`,
   `src/worlds/first-words-play.ts`), so a line glides clear of it as it does of the wheel. Older, settled rows
   do not count.
2. **The word is laid where he is not.** The row is chosen in `src/city/play.ts` (`dropLetters`, CS2's weights).
   Zip's own body on screen, and the edge of the frame, must cost a placement enough that a whole word is seen
   beside him, not behind him or cut by the lens, at both sizes, for words of 4 to 7 letters.
3. **Nothing of the scene crosses it by accident.** Find what the pink streamer is (the report says it comes
   from the "long" sign) and either lay the row clear of it or have the placement count it.
4. If there is time: at 1920x1080 "I'll let you know." writes itself a second time when the Gate's near shot
   returns to the wide (`&run=gate`). A line already said must not be written again by a change of shot.

## Constraints

- Edit only inside `E:\Projects\VibeLearn`; temp files under `E:/Projects/VibeLearn/_scratch_review/sw2/`.
- No git commands that change anything, no subagents, no outside services, nothing downloaded, no
  `npm install`, no voice generation. Deleting is not permitted on this PC: move, never delete.
- One game instance at a time: take the game lock (`mkdir E:/Projects/VibeLearn/_scratch_review/gamelock`),
  release it by renaming to `gamelock-done-<time>-sw2`; never move a lock you did not take. WT2 shares it:
  batch your runs. Close every browser you open; never the owner's own Chrome or the server on port 8062.
- Runs are landscape, muted, on the RTX, at BOTH 844x390 and 1920x1080.
- Do not touch WT2's files: `src/city/court-paint.ts`, `src/kit/styled-water.ts`, `src/kit/wall-spray.ts`,
  `src/kit/water.ts`, `src/kit/falling-sheet.ts`, `src/worlds/first-words-water.ts`, `src/court-garden.ts`.
- Numbers are data (`src/worlds/`); kit files (`src/kit/`) name no game content, comments included. Keep each
  file's line endings; if a write fails, read the file back before retrying.
- Reuse CS2's probes (`tools/probes/cs2-make.mjs`, `cs2-sheet.py`, `cs2-build.sh`, `cs2-run.sh`) by copying them
  to `sw2-*`; do not edit CS2's.
- Cost: no more than +0.2 ms a frame on the main thread while a word is fresh; say the number.
- Checks: `npx tsc --noEmit`, the build, and looking at the running scene. Not the flow test, `npm run check`,
  kit tests or benchmarks.
- If a constraint cannot be met, stop and report; do not work around it.

## Report

Per item: what the player sees at each size, with a sheet path; the three test words (BRIDGE, KITE, LANTERN) and
one 4-letter and one 7-letter word of your choosing, each whole and readable or not, said plainly; cost before
and after; files touched; what is weak; what was not seen (true-speed motion and sound cannot be judged by you).
Write the exact model you run as at the top of the notes.
