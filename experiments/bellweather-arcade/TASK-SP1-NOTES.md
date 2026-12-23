# Task SP1 notes

Model: Opus 5.6 (`claude-opus-5-6`). Part "Before the word" only (steps 1 to 3). Started 23 December 2026.
Steps 4 to 11 wait for the supervisor's word. Nothing under `src/` in the checkout has been touched.

## What there is (all run from `experiments/bellweather-arcade`; `S=../../_scratch_review/sp1`)
- `tools/split-closure.mjs` (the mover) and `tools/split-closure-table.mjs` (the table: every name's part, the lines cut by hand, types by hand).
  `node tools/split-closure.mjs --from $S/before --to $S/after --types --map $S/map.json`. It writes nothing when anything is unplaced.
  `--from . --dry` tries it on the checkout as it stands: run this first on the day.
- `tools/sp1-lines.mjs` proof 1 (lines, frozen or spread `$`, setters), `tools/sp1-data.mjs` proof 2, `tools/sp1-objects.mjs` proof 3,
  `tools/sp1-trace.mjs` proof 4 (compares), `tools/sp1-corners.mjs` proof 5. Each one's head says how to run it; 3 and 5 have `--compare`.
- `$S/trial.sh`: mover, line check, data check and type check in one go. `$S/sp1-copy.sh before|after` makes the copies (junctions inside: never
  remove them by recursion). Both copies stand and hold the files of 04:26 UTC, 23 December.
- `$S/map.json`: old name, old line, new file and line, who uses it, who writes it. `$S/lines.md`: the line check's remainder.

## Measured, 23 December, on play.ts 995c710961, first-run.ts 6a388b5a23, first-words-play.ts 45278e4096, first-words-run.ts dd4b1c223c
- The moved copy type-checks: `tsc` exit 0, no hand edits after the move.
- Names that cross parts: play 153 (32 `let`s, 20 with a setter), run 97 (40 `let`s, 29 with a setter).
- Line check: no faults. Not found word for word: 4 lines of play, 5 of run, 1 of the data, all of them split lines or an import list.
- Data check: 27 exports the same, one `PLAY_SOURCES`.
- Trace comparison of the two whole runs on disk: the five kinds the same.
- Intel lane, film to Gate, TS4's build b-71ee8481703f: WHOLE, 607 s (`quality/sp1/intel-try-ts4`).
- **The moved copy has never been built or started.** That is step 4 onward.

## Choices of mine
- `o` (the options) is on `$`; each part that needs it starts with `const o = $.o;` (it never changes). `fill` is on `$` too.
- `?pf2`'s place, not `onKey`'s, is where resume is built: `params` is declared between them. No listener changes place.
- first-run.ts line 278 holds veil state (core) and `labLines` (gate): one more split line than the brief lists.

## Next, on the word
Step 4. Before it, `--from . --dry`: a new function in either file stops the mover until it has a row.

## The Intel lane and the film (found in `quality/sp1/intel-try-ts4/timeline.txt`)
The run says WHOLE, but the opening film did not really play: board 1 at 0.4 s, 2 at 2.6, then straight to 5 at 5.5 and over at 7.9 s of the
game (on the RTX runs boards 3 and 4 come at 15 and 30 s, and he is handed over at about 61 s). Cause not looked into; the page also reported an audio
device error. The scene skipped its step order once (`refuse` to `between` to `give`, where the RTX recording has `refuse` to `give`), and three words were
met in another order (another build as well as another chip, so either may be why). So the Intel lane covers play to Gate, and the film needs a look slot on the RTX. Old and new must be compared on one lane.

## The day of the split (supervisor, 23 December: the machine move first, as a commit that moves and changes nothing)
`bash _scratch_review/sp1/split-day.sh <folder with the committed src> <checkout's game folder> <label>` does both halves, their checks and types, and
`tools/sp1-day.mjs` (the two splits differ by the unlanded lines only). Give it the whole committed `src/`, not the four files alone. It copies nothing into
the checkout: the files to copy are named in `day-<label>/committed-files.txt` and `working-files.txt`, and lie in `committed-new/src`, `working-new/src`.
If the checkout changed meanwhile it says so: the same command with `again` at the end does the checkout's half only (under ten minutes; the whole took about half an hour).
`places.md` in the same folder says where each unlanded line went.
- A row of the table for a name that is not in the files is printed and is no fault. A name without a row still stops it.
- Tried 23 December on `before` (as committed) and the checkout: ALL GOOD (`day3.txt`). Rows added for WL1 and QM1: spanning, placeWhole, placeLog,
  noteAt, gateOff, gathering, stoodAt, stillAt, stillFor, gatherStanding, tickStanding, cMat, Stood (core); onIt (rides).
- Three seeded faults (a lost line, a moved line, a changed line) were all caught.

## The two probes, on TS4's build, Intel lane
- Objects: ran twice (`quality/sp1/objects-ts4-1`, `-2`). Children of play (90, after the loss 98) and of the scene (137) the same and in the same order. TS4's
  copy was rebuilt between the two, which the key list caught (two new keys).
- Corners, first go (`quality/sp1/corners-ts4`): 38 of 44 steps happened, no page errors. Missed: the boat he walks onto (a boat floats over his head), the door and
  the water (the say line opens by itself and the walking keys were typed into it). Mended; the three cases again: `quality/sp1/corners-ts4-b`:
  the door 5 of 5, the lily read. The first lock cannot be played from `?pf3=inward` (no words are offered there): taken out, the whole run has it.

## Found and left alone
- SP1-D1: the opening film on the Intel lane (above).
- SP1-D2: a carrying thing he walks onto should take him for a ride (play.ts, the tick), if it is within 0.6 m of the ground. Boat, cart, wagon, sled, train and raft
  all have `floats` 0.5 or more and hang in the air, so it never happened in the probe. Only seen on TS4's build; no carrying word was found that stands.
- A run's hold on the Intel slot was once not given back (`EPERM` on the rename in tools/probes/lib/player.mjs, 11:18): the next waiter frees it by itself.

## The day, first run (23 December, evening, on 27a6779)
- Committed half good: `_scratch_review/sp1/day-27a6779`, 28 files (4 old, 24 new), `committed-new: tsc exit 0`, lines and data without faults, bundled in memory
  without a missing export or a circle. Never started. The long report: `_scratch_review/sp1/report-day.txt`.
- The checkout's half stopped on new names of QM1 and MF2; rows added (listed in the report), and the dry run goes through. `split-day.sh` now type-checks each half
  before the next one begins (syntax checked only).
- Next: wait for the supervisor's word "again", then the same command with `again` at the end. After the move: objects and corners on the new code, beside `quality/sp1/`.
- Owners after the split (supervisor, 23 December): RD1 does the wiring of the wall ride in `src/run/return.ts` (LW1 builds the ride); QM1 holds the play's core,
  `src/city/play-ctx.ts` and `src/level.ts` for other workers' marked lines once the second landing is in.
- `tools/sp1-start.mjs`: three starts in one hold of the Intel lane (first word, Warden, Gate), every console error and warning kept. Run on the committed half:
  `_scratch_review/sp1/day-27a6779/start-a.txt`, `-b`, `-c`; its build is `day-27a6779/committed-new/out` (public and node_modules there are junctions).
- Started 23 December, 19:20 to 19:31, RTX, High, alone on the card (the Intel lane was taken): bird made and standing, the Warden's scene begun, the Gate asked and
  his answer begun. 0 errors and 20 warnings in each start (the same in all three: shader compiler notes, a loader's deprecation, one 13-word sentence). Not compared
  with an unsplit build. Not reached by these starts: the loss, the page, the open problems, the pool, the seal, his voice's return.
