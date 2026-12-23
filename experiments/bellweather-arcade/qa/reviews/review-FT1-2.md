# FT1: review for landing (24 December 2026)

**Verdict: land, with notes.** What is left to land is two tools (the wire script and its test), with the notes and one redrawn sheet. No game file changes, so the player's walk stays as it is. By reading only; nothing was compiled or run by me.

## Read and looked at
- `TASK-FT1-NOTES.md`, `docs/briefs/task-FT1.md`, `qa/reviews/review-FT1-1.md`, `_scratch_review/ft1/report-2.txt`, `takes4.log`, `wired/move-today.txt`, `move-joined.txt`, `m.txt`.
- Whole: `src/kit/stride.ts`, `src/worlds/first-words-stride.ts`, `src/zip/zip-motion.ts`, `src/city/leap-place.ts`, `tools/probes/ft1-wire.py`, `ft1-move.mjs`, `ft1-motion.patch.txt`, `ft1-lib.mjs`, `ft1-body.mjs`, `jg1-wire.py`, `jb1-glue.py`.
- `src/main.ts` lines 74, 293, 315 and 820 to 891. `TASK-JB1-NOTES.md`, the end of `TASK-ZM1-NOTES.md`, the supervisor's `pass-on-20261224.txt`.
- Sheets: `quality/ft1/plot.jpg`, `quality/ft1/body.jpg`.

## The special questions
1. **Is `src/kit/stride.ts` changed against the commit? No.** It is in neither `INDEX.txt` nor `status.txt`. The same holds for `first-words-stride.ts`, the patch file, `ft1-lib`, `ft1-plot`, `ft1-page` and `ft1-body`: all landed in B7. Both mends the notes claim are in the file (line 70: what a wall held is over once he stands; line 74: let go while coming round, he rests first).
2. **Does the patch file say "take the gaits, leave out the stop blocks, fit the plant to .22 s"? No.** Lines 1 and 2 say only that blocks headed "stop" are the planted stop and that the others work without them. The advice to leave them out, and the .22 s and .48 m, stand only in `TASK-FT1-NOTES.md` ("For ZM1"). No planted stop fitted to .22 s exists anywhere yet.
3. **Do the gaits cure the slip? Not wholly.** Let go in the middle of the stick (cm a landing, mean and most): today 23.7 and 36.3; whole patch 51.5 and 92.9; gaits only 30.4 and 50.8. Leaving out the stop blocks takes away the worst, but it is still worse than today, and a sole goes 5.5 cm under the ground.
4. **ZM1 has since landed its own mend of FT1-D1** (`stride: 0` in `zip-v3.ts` 96; the hips' lift in `zip-motion.ts` 86, 87 and 159). By reading, every old text of the patch still stands exactly once in `zip-motion.ts`. The gaits have not been measured on top of ZM1's mend.

## What of FT1 is still unlanded
- `ft1-wire.py` and `ft1-move.mjs` (this landing).
- The walk itself in `src/main.ts`: not in the checkout. It exists only in joined copies, where JB1's glue turns it off unless the address has `stride=1`.
- The gaits in `src/zip/zip-motion.ts` (ZM1's file): not taken. A planted stop for a .22 s stop: not made.
- SD1's footsteps, which follow the new speeds: land them with the walk.

## Files
Land whole:
- `experiments/bellweather-arcade/tools/probes/ft1-wire.py`: new, all FT1's. Writes only under `_scratch_review`.
- `experiments/bellweather-arcade/tools/probes/ft1-move.mjs`: new, all FT1's. Imports `three` and node's own modules; reads the two committed stride files.
- `experiments/bellweather-arcade/TASK-FT1-NOTES.md` and `experiments/bellweather-arcade/quality/ft1/body.jpg`: FT1's. The status files do not cover these folders, so I cannot say whether they differ from the commit; if they do not, staging them does nothing. The notes end with a short section by SD1, addressed to FT1.

Keep out:
- `src/city/zip-notices.ts`: ZP1's. It carries FT1's mark only on its import of the speeds (line 17).
- `_scratch_review/ft1/`: scratch.

Changed known files with FT1's lines: **none**, so there are no hunks to split. Nothing of FT1's sits beside the held play files.

## The wire script, read against `main.ts` as committed
- Every place it looks for is there once, by reading.
- **No value read before it is made.** `stride` and `walkTop` go in just before line 315. All their readers are function bodies, or the building of the leap just before line 1006. That is not the JB1-D1 kind of fault.
- `?stride=0` keeps today's lines and today's 3.15.
- With JG1: the leap takes off with his real speed, because `leap-place.ts` line 106 reads it from how far he moved. `carry` gives it back on landing.
- The recorded runs of `ft1-move.mjs` say "all as meant" (32 checks on today's file, 30 on the joined one, which is the older run). Flat ground, one wall, no camera, no leap.

## Defects
None blocks this landing.
- **Fix next round.** `TASK-FT1-NOTES.md` line 76: the address for the joined run's shots has no `stride=1`. In JB1's joined build the new walk is off without it (`jb1-glue.py` line 25). Anyone who follows the notes photographs today's walk and takes it for the new one. (JB1's own `jb1-own.mjs walk` does set it.)
- **Fix next round.** `TASK-FT1-NOTES.md` lines 49 to 73 and 93 describe his body before ZM1's landed mend. Line 57 calls the switched-off stride "the mend of FT1-D1"; it is off already. Line 72 says that without the gaits his feet are off the ground; ZM1 measured them touching at 4.8 m/s. The "today" and "body as it is" columns are out of date, and ZM1 would weigh the gaits against a body that no longer exists. Run `ft1-body.mjs takes` again first.
- **Fix next round.** `tools/probes/ft1-motion.patch.txt` lines 1 and 2: no warning on the "stop" blocks. Whoever takes the file without the notes gets the 51.5 cm slip.
- **Nit.** `tools/probes/ft1-wire.py`: the step back on to walkable ground (`main.ts` 889, two uses of 3.15) keeps the old pace, though the brief asks to change them together. Put where he cannot stand, he is walked off at 3.15 m/s and then runs at 4.8.
- **Nit.** `tools/probes/ft1-move.mjs` line 25 on: it opens the walk with an empty address. On a `main.ts` wired through JB1's glue the walk is then off, and the test reports BAD for a sound file.
- **Nit.** `quality/ft1/body.jpg`: its top line is cut off at the right edge ("which is not in the gar"). `ft1-body.mjs` line 46 holds a shorter one; the sheet was not drawn again.

## Sheets
- `plot.jpg`: speed and place for six moves, today in grey and new in blue. It bears out the notes: about .3 s to the run, .2 s to a stop, a plant and return when thrown round. It says itself that nobody has felt it.
- `body.jpg`: stick figures of v5's bones for six moves, today against new. It bears out that the stop is acted and that the run has a stride of its own. The "new" rows show the whole trial body, stop blocks included, which nobody is to take as it stands; the "today" rows are from before ZM1's mend.

## What must be seen on the running game
With `stride=1`, at 844x390 and 1920x1080, filmed at 30 pictures a second (FT1's shots 1 to 8):
1. Run: does a sole touch, does the clip look hurried, does the camera keep him in place?
2. Let go from the run and from half stick: does he slide on planted feet?
3. Thrown right round: no running backwards.
4. The city's real walls and rails, slopes, and the shell's wall: no kick on leaving.
5. A tap ends on its mark; a note board stops him.
6. The leap out of a run and the landing with the push held: no pause.
7. A card, a scene and a ride leave him no speed.
8. The steps' sound at both paces.
Then Desmic's thumb. Only that accepts it.

## Not verified
- No compile, no run, no `--check` by me. FT1's clean type checks are from just after midnight, before B8.
- The leap's two lines were type-checked by FT1, never run by it.
- Lines 74 and 315 of `main.ts` and the walk were read; the rest of that file was not.
- Whether the notes and `body.jpg` differ from the commit.
- No key, token or address seen. No whole-file line-ending change, as no known file changed.

## Second reader

FT1, 24 December 2026. By reading only: nothing compiled, nothing run.

- **Notes line 76, no `stride=1` in the address: holds.** `jb1-glue.py` line 25 turns the test into `get('stride')!=='1'?null`, and `TASK-JB1-NOTES.md` line 5 says the walk is off without it. Shots 1 to 7 at that address show today's walk, and shot 8 (`stride=0`) would then compare today's walk with itself.
- **Notes lines 49 to 73 and 93, his body before ZM1's mend: holds.** `zip-v3.ts` 96 has `stride: 0`; `zip-motion.ts` 85 to 87 and 159 raise his hips. ZM1 measured a foot near the ground 37% of the time at 4.8 m/s (`TASK-ZM1-NOTES.md` 243), so line 72 is out of date. The first table's "today" and "body as it is" columns are too.
- **`ft1-motion.patch.txt` lines 1 and 2, no warning on the "stop" blocks: holds.** They say only that the others "work without them". `takes4.log` line 7 bears out the numbers: today 23.7 (36.3), whole patch 51.5 (92.9), gaits only 30.4 (50.8). The file itself is already committed and unchanged.
- **`ft1-wire.py` line 51, the step back on to walkable ground at 3.15: holds (nit).** Both uses in `main.ts` 889 stand before the text the wire replaces. `docs/briefs/task-FT1.md` line 43 asks to change them together.
- **`ft1-move.mjs` line 25 on, the empty address: holds (nit).** With JB1's glue `stride` is null there, he goes at 3.15, and the 4.8 check says BAD.
- **`quality/ft1/body.jpg`, top line cut off: holds (nit).** I looked: it ends at "which is not in the gar". The rows themselves do say "new (trial body)".

## Staging risks

- `tools/probes/ft1-wire.py`: new, all FT1's. Python's own modules only. It refuses to write outside `_scratch_review`. No value is read before it is made: `stride` and `walkTop` stand before `const keys` (line 315), and their readers are function bodies or the building of the leap, later in the file. Its default is the opposite of the joined copy's: run directly, the new walk is ON; through `jb1-glue.py` it is OFF.
- `tools/probes/ft1-move.mjs`: new, all FT1's. Imports `three` and node's modules, and reads the two committed stride files. It must be given a wired `main.ts`; on the checkout's own file it stops with "not found".
- `TASK-FT1-NOTES.md`, `quality/ft1/body.jpg`: not covered by the status files, so I cannot say whether they differ from the commit. The notes end with SD1's section, addressed to FT1; it may land with them.
- `src/kit/stride.ts` and the patch file are in neither `INDEX.txt` nor `status.txt`: unchanged against the commit. Nothing depends on an unlanded task.

## Missed

- `tools/probes/ft1-wire.py` line 60, for the running game: on landing he is given his speed from the air even when nothing is pushed. `leap-place.ts` line 42 then plays the standing landing (`LeapLand`). By a sum, a touch-down at 5 m/s would carry him about .5 m on while he acts a landing on the spot. The notes' shot 7 only lands with W held: add a landing with the push let go. Not run by anybody.
- `src/worlds/first-words-high-place.ts` line 68, `HIGH_GUESS.walk: 3.15`: the notes (line 90) name it as left at the old pace, and the review does not list it among what is unlanded. Settle it with the wiring.
- The review's state paragraph says "about 30 cm in the best trial version". That is the gaits-only body. `takes4.log` line 7 gives 18.3 cm mean (43.6 most) for the new walk with his body as it was, in that same move. All these numbers are from before ZM1's landed mend. Reword before it goes into STATE.md.
- Not a fault: the gaits need `Sprint` among his clips, and `main.ts` 293 already hands it over.

**Final verdict: land, with notes.** Two tools, a notes page and a sheet; no game file changes.
