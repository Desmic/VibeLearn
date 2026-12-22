# Task TS3: a right guess said early is answered by the world

22 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md`.
Keep `experiments/bellweather-arcade/TASK-TS3-NOTES.md`; write the model you run as at its top.

## Why

TS2 found it today (`TASK-TS2-NOTES.md`; ledger row TS2-D4 in `experiments/bellweather-arcade/qa/found-20261222.md`):
shut in the Warden's shell, a player who works out that the bell is the way and says "bell" at the thin
place **before the gardener has spoken** only sees letters drop. The word is lent by the gardener's line,
and that line waits until the page's words have been picked up. TS2's own script failed three times at each
size this way. The player who thinks fastest is the one turned away, with nothing to tell them why.

Desmic, 22 Dec: lines and things "treat players with respect"; "explaining them in story or visuals/ sounds is
good"; "no amount of rule should hinder our creative freedom" (`docs/RESPECT-THE-PLAYER.md`: nothing there is a
rule). The story fact that stays: Zip has lost his words and can only say what he has gathered or been lent
(`docs/THE-STORY.md`). So the answer is not to let the word work from nothing. It is for the world to hear him
try.

## What to build

1. **See it first.** Bring the moment back on a build of the tree as it stands: shut in, go to the thin
   place, say "bell" before the page and before the gardener. Stills at 844x390 and 1920x1080.
2. **The world answers the early guess.** One good idea, yours to better: he tries the word he lacks, the
   letters fall, and the old bell beyond the shell answers the sound of them, or the gardener, who heard him
   reach for it, turns and says his line now, so the word is lent at the moment the player wanted it. Whatever
   you choose, the player who guessed right should feel heard within a breath or two and be able to open the
   shell without being sent round the court for no reason they can see. No caption, no hint text, nothing
   that explains. If the page's words are needed for the story's sake, let the try make the page matter (a
   glance, its light) instead of blocking in silence. Say what you chose and why.
3. **The same for any other right word said too early on the way** (the dark, the door, the gap), if you
   find the same refusal there. Name each one you find even if you do not mend it.
4. **The lens in the shell, seen again now the camera task is in** (CM1, commit `430cf79`): TS2-D1 (the far
   side at 844 loses the opening after a turn), TS2-D2 (behind a pillar or in a passer-by's hair at 1920),
   TS2-D3 (the lens outside the shell as it opens). Run TS2's eight-place look (`tools/probes/ts2-look.mjs`)
   on your build at both sizes; mend what is still there if it is in the shell's own code, else write the row.

## Whose files

Yours: `src/city/trap-place.ts`, the gardener's and the page's part of the shell in `src/first-run.ts` and
its data in `src/worlds/first-words-run.ts` / `first-words-inward.ts`; mark every changed line "(task TS3)".
Held by others today, keep out: `src/city/play.ts`, `src/dream/*` (LN1); `src/hud-world.ts`,
`src/kit/air-letters.ts`, `src/film/lab-first.ts` (SB1); boot, loaders and warm-up (LD1); the signs and marks
GI1 is changing (ask yourself before touching a sign: it is probably GI1's). A reworded or new spoken line is
allowed if the scene needs it (RP1's notes show the level's voice); a voiced line reworded goes silent, so
leave voiced lines as they are.

## Hard rules (the environment brief has the rest)

- No git changes, no voice generation, no subagents, no outside services, nothing downloaded, no `npm install`.
- Move, never delete. Keep each file's line endings.
- Build your own copy (`tools/probes/ts2-build.sh` shows the pattern; make `ts3-build.sh`); look runs only
  (`VL_LOOK=1`), never a number from them; stop only processes you started, by their id.
- Checked by: `npx tsc --noEmit` clean, the build succeeds, the game starts, you watched it on the RTX at both
  sizes. Not run: the flow test, `npm run check`, benchmarks.
- A defect you find and do not fix gets an id `TS3-Dn`, the build, the time, the size and a still in your notes.

## Report

What a player who says "bell" early now meets, moment by moment, with stills at both sizes; that the
ordinary route (page, gardener, bell) still opens the shell; the eight-place look before and after; what you
could not see or hear.
