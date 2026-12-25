# Task SP1 notes

## How to expose a name, and how to give it a setter (for everybody, after the split)
1. **Expose:** in the file that declares it, add `readonly name: Type;` to the interface at the top (`PlayMaking`, `RunWarden` ...; the core's is `PlayCore` in `play-ctx.ts`, `RunCore` in
   `run-ctx.ts`) and add it to the `return { ... }` at the end of the builder: a function or `const` as `name`, a `let` as `get name() { return name; }`. The core's list is `expose<PlayCore>($, {` in `play.ts`, and `expose<RunCore>` in `first-run.ts`: always the `get` form there.
2. **Setter, only when another file writes it:** beside the getter `set name(v) { name = v; }`, and take `readonly` off in the interface.
3. **Use:** `$.name` in every other file, the bare name in its own (`$.nRows++` works). Never `const { name } = $`, never spread a part, never hand a `let` over as plain `name`: it freezes, and `tsc` says nothing.

Good to know: one name can be given once only (a second one stops the game at start: "two parts give ..."). A part is built at a set place: at the top of a builder (outside functions) a `$.name` of a part built
later is still `undefined`, and a core name declared further down throws. Inside functions called later all of them are there. The sign that a checkout is split: `src/run/run-ctx.ts` exists.

Coming with other landings (supervisor and `docs/reviews/JOIN-LIST-20261223.md`, 23 December; not done here):
- JN1: gives `joinPlace`, `asks`, `makeNamed`, `rowAt` (`play-rows.ts`); needs `addThing`, `member`, `made` (`play-making.ts`) and `door` (`play-problems.ts`, a `let`: the `get` form) exposed, and the one setter for
  `lastMade` (`play-making.ts`; MI1 and CT1 use the same one). One line in `say`, before the `makeCreature` line.
- MI1, CT1: `nRows`, `rowWords`, `saidWords` (written in `play-rows.ts`), `hers` (written by the api in `play.ts`), `halves`, `frozen`, `falls`: each needs getter and setter.
  `frozen` is on `$` already: a `const` list in `play-loss.ts`, read only. Who only pushes to it needs nothing; who gives it a new value turns it into a `let` with getter and setter there; nobody declares a second one.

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

## The checkout's half (23 December, 22:50 to 23:14)
- `_scratch_review/sp1/day-27a6779/working-new`: 28 files, all names placed, `tsc` exit 0, the two splits differ by the unlanded lines only. Hashes: `working-sha256.txt`; where each unlanded line went: `places.md`.
- `split-day.sh` ends "NOT GOOD" for two false alarms of my checkers: `sight` is written in `play-rides.ts` 43 through a chain with a comment in it, which `sp1-lines.mjs` does not see; `run/keeping.ts`
  (SV1) copies ids filtered out of `PLAY_SOURCES`, not the array. Never built or started.
- Second landing: the nine import marks go back; the doubled comment above `end` is cut in the run's return and gate data.

## The second landing: the announcements (written 24 December, 00:00; ready, not yet in the checkout)
`node tools/sp1-moments.mjs --src src --new ../../_scratch_review/sp1/land2/new --write` puts it in; without `--write` it only says what it would do. It works by
exact text, each piece of which must stand once in its file: if one does not, nothing at all is written. So it is safe on files others have changed since, and refuses a second go.
17 files: `src/kit/moments.ts` and `src/level.ts` (new), and lines marked `(task SP1)` in 13 split files and 2 data files (which only lose a comment line).

How to use it: `import { LEVEL, LIVE } from '<up>/level'`; `const off = LEVEL.on('solved', ({ place, how, thing }) => ...)`; `LEVEL.change('mayLeave', yes => yes && done)`; `LIVE.play`, `LIVE.run`.
A telling is heard at once, inside the function that tells it. A listener that throws is reported once for each name, and the level goes on. Told with no data unless given here:

| Moment | Told by | Good to know |
|---|---|---|
| `said {text}` | `say` (play-making), `makeRow` (play-rows) | After `onSaid`, so `firstAloud` comes before the `said` it belongs to. Not for what he says with his ring open |
| `made {thing, row}` | `made` (play-making); for a row `makeRow`, once it has what its pieces lent it, before its acts | Before the places and the page are asked, so before a `solved` it causes |
| `acted {thing, act}` | `act` (play-making) | `ride` only if the ride began; `rideBegan` comes first |
| `lost`, `regained` | `lose` (play-loss), `regain` (the api in play.ts) | `lost` comes before `step {drain}` |
| `met {word}`, `heard {words, who}` | `meet`, `hear` (play-problems; `hear` has a fourth argument `who`, may be left out) | **Words met at the pool and the seal are not told**: those files add to `met` themselves |
| `pageLoose`, `pageCaught {how, word}` | `loosePage`, `caught` (play-page) | |
| `pageRead` | `tickSources` (play-problems) | Just after its word's `met` |
| `stopped {place}`, `tried {place, thing, why}` | `tickProblems`, `checkProblems` (play-problems) | `stopped` each time he comes back; `why` may be null |
| `solved {place, how, thing}` | `solve` (play-problems), `stones` (play-rides, `thing` null) | |
| `crossed`, `rideBegan {thing}` | the end of the crossing, `startRide` (play-rides) | The ride over the gap is told as a ride too |
| `rideEnded {why}` | `tickRide` ('end'), `settle` ('scene'), `lose` ('loss') | |
| `playTick {dt}` | last in the play's tick (play.ts) | Not while the play is held (the scene) |
| `started {from}`, `step {id}`, `sceneOver`, `sealOpen` | first-run.ts | `step` after its shot and line; `sceneOver` after `step {free}` |
| `voiceBack`, `firstAloud` | `regainSpeech`, `aloud` (run/return) | |
| `leaving`, `gate`, `gateAsks`, `gateAnswered`, `labOver` | run/gate | No `labOver` with `?lab=0` |

Asked, last of all conditions: `take {text}` (false; in `say` only, not for the wheel's rows), `pageMayLoose`, `wardenMayCome`, `mayLeave` (true; again every frame until yes). The later starts
(`?pf3`, `run=gate`) set things straight: what they skip is not told (`run=gate` tells `voiceBack`, `started`, `leaving`, `gate`).
- Also in it: the import marks (eleven lines, since two old lines were split between files) and the doubled comment above `end`.
- Checked: `tsc` exit 0 on a copy of the checkout of 23:58 with the landing in it (`_scratch_review/sp1/land2/src`, log `tsc.log`); five small checks of `moments` (`land2/test.mts`). Never built or started.
  By 00:09 four of the files had changed in the checkout (`play-making`, QM1's lines, read; `play-rows`, `play-problems`, `play.ts`, not read): the dry run there still finds every place
  (`land2/dry-checkout.log`); not type-checked with those changes.
- **Not in it: the cut of the ticks and of `start`** (the brief's steps 7 and 10). Until they are cut these promised names do not exist: `$.start`, `$.sealOpened`, `$.saidAloud`, `$.resumeAt`, `$.tickGroundPage`
  and the other new `$.tick...` names; nor does `src/run/resume.ts`. `$.come`, `$.ask`, `$.toGate`, `$.regainSpeech` and the rest are there.

## Shots for the joined run (nothing queued; from `experiments/bellweather-arcade`, `<out>` = the joined build's `out`)
The probes use only the running game (`__vlPlay`, `__vlRun`), so they need no change for the split. No stills needed: they compare lists and states. Either lane.
- Objects: `node tools/sp1-objects.mjs --root <out> --out quality/sp1/objects-joined`, then `node tools/sp1-objects.mjs --compare quality/sp1/objects-ts4-2/objects.json quality/sp1/objects-joined/objects.json`.
- Corners: `node tools/sp1-corners.mjs --root <out> --out quality/sp1/corners-joined`, then `--compare` with `quality/sp1/corners-ts4/corners.json`; for the boat, the door and the water with `corners-ts4-b/corners.json`.
- Read with care: the baselines are TS4's build of 23 December. The joined build holds many other changes, so a difference is a question, not yet a fault of the split.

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
