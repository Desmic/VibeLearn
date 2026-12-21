# Task WO1: the whole way from the Warden's trap to the Gate, played and made to hold

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-WO1-NOTES.md`.

## Why

- Desmic reviews "only once we have a full experience in form of first level that is the floating city". The
  level's second half has never been played end to end since the arranging game went in.
- The design (`docs/THE-WHOLE-GAME.md` section 2.11, the table "The first level, read this way"): the take, then
  inside the trap, then the way north (the gap, the dark way, the door), the quiet place by the water (three
  locks), the seal that answers in the Warden's voice, and the space opens on the Gate. Its last row says what is
  missing: "his speech coming back as it opens, so the first thing said aloud afterwards is felt".
- Brief AG1: "the dome lifts off the court and the way north is as built." Worker AG2's notes
  (`TASK-AG2-NOTES.md`): after the shell opens there is "no shell, no seal, one page on the ground", and nobody
  walked on to the Gate. Worker OA1 (`TASK-OA1-NOTES.md`, tenth pass): "`run=gate` no longer reaches the Gate
  since AG1: the run stays in the court", and the Gate isle is never cleared of the old game's notice boards.
- Desmic on the Warden: "He purposefully gives an opening in that puzzle so that it can be solved." A way out
  that opens on nothing breaks that promise.

## What to build, in order (finish and look at each part before the next)

1. **Play it and write down every break.** From the end of the Warden's scene (the shortest honest start: the
   scene's own shortcut, then the game's own input, never a teleport past a step) through the trap, one way out at
   the seam, north over the gap, the dark way, the door, the pool's three locks, the seal, the Gate and the lab
   lines. Live, muted, on the RTX at High, at 844x390 and at 1920x1080. For each step: did it come, how long it
   took, a still, and what the player had to go on to know what to do next. This list is the "before"; put it in
   your notes before changing anything.
2. **Make the chain hold**, each break mended at its cause: the shell opening leaves the way north as built, the
   seal is there and answers, the seal opening leads to the Gate, the isle is cleared of the old game's things
   (`clearIsle` in `src/first-run.ts`), the ending comes. Where the arranging game and the older route disagree
   about who owns a step (the page, the seal, the phase in `first-run.ts`), settle it one way and say which.
3. **His speech comes back, and it is felt.** When the space opens, words work again. The first thing he says
   aloud afterwards must land: by sound, light, the camera and his face (the expressions in
   `src/zip/zip-expressions.ts`), as a film would do it. No card, no count, no reward, no line that explains it.
4. **The test shortcut `&run=gate` reaches the Gate again**, so later look checks see the Gate as the real run
   delivers it.
5. **Play it again** the same way as part 1 and write the "after" beside the "before".

## Constraints

- Directed like a film (`docs/DIRECTING.md`): the inner story is never a mechanic, meter, reward, unlock or goal.
  "Live in the game": nothing that reads like a website card or button.
- Not this task: the look of the wheel, the water, Zip's model, the sound mix, frame-time work.
- Astra has uncommitted edits in `src/opening-film.ts`, `src/hud-world.ts`, `src/guide.ts`,
  `src/kit/inward-ring.ts`, `src/kit/air-letters.ts`, `src/kit/soundscape.ts`, `src/film/film-sound.ts`,
  `src/city/seal-place.ts`, `src/city/inward-place.ts`, `src/worlds/first-words-film.ts`, one block in
  `src/city/play.ts`, and leave to change one shot in `src/first-run.ts` (the first making's `faceNow`). It may be
  working while you are. Read a file again just before each edit, change only the lines your fix needs, and
  never restore a file from git. SH1 has `src/main.ts`: keep out of it.
- Data in `src/worlds/`, reusable code in `src/kit/` (kit names no game content). Keep each file's line endings.
- No git changes, no subagents, nothing downloaded, no calls to outside services, no voice generation, no
  `npm install`. A reworded voiced line goes silent: do not reword voiced lines.
- Temp files and build copies under `_scratch_review/wo1/` on drive E. Before moving or removing any folder, look
  for links inside it (a build copy's `node_modules` is a link to the game's own). Remove nothing.
- One game window at a time by `_scratch_review/gamelock` (others share it): wait if held, release yours by
  renaming to `gamelock-done-<time>-wo1`, never move a lock you did not take. Close every browser you open and
  close no program you did not start.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and the way watched on the RTX at
  both sizes. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

The step list before and after (came or not, seconds, still), each break with its cause and the fix, how the
returning speech is shown, what a player has to go on at each step, what you never saw (motion at true speed,
sound), every file you touched.
