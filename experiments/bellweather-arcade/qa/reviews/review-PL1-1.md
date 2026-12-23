# PL1: review for landing (24 December 2026)

**Verdict: land-with-notes.** Two small mends in one source file, plus the task's own probe. Everything else that carries a "PL1" mark in the diffs is another task's work on lines PL1 landed earlier.

## What was read
- `TASK-PL1-NOTES.md`, `docs/briefs/task-PL1.md`, the PL1 lines of `docs/briefs/task-QM1.md` and `TASK-QM1-NOTES.md`, `_scratch_review/qm1/report-batch2.txt` (its PL1-R4 line).
- Whole diffs: pieces-place.ts, play-page.ts, play-making.ts, play-problems.ts, play.ts, first-words-play-problems.ts, pl1-look.mjs. Only the PL1-marked lines of the diffs of play-place.ts, dream.ts and hud-world.ts.
- Sources: pieces-place.ts, play-rides.ts, play-rows.ts, word-place.ts, most of play-page.ts, parts of play-making.ts and play-problems.ts.
- PL1's run logs `_scratch_review/pl1/h1-844x390.log`, `h1-1920x1080.log`, `h2-*.log`, `h3L.log` (some of these only searched).

## What PL1 has unlanded
1. **A running thing is let go when a ride, a bridge or the page takes it** (PL1-D1). Before, the run went on holding it down.
2. **A hold on his chest or on Space is counted in real time**, at most .25 s a frame. Before, on a slow phone a half-second hold opened nothing.
3. The probe `pl1-look.mjs`: more segments.

Does it do what the notes claim? By reading, yes for a row that makes one thing. The notes say the D1 mend was not yet seen on the RTX. Its queued runs have since ended, on the RTX, build b-ed46f74da7e2, at 844x390 and 1920x1080. All three cases (kite, bridge, page) say "frames in which it also ran 0". He sat 3.03 to 3.23 m over the kite and a steady .86 m over the bridge, and the page was caught. Those are numbers from the logs. I did not look at the stills.

## Files
**Stage by mark**
- `src/city/pieces-place.ts` (PL1; the other unlanded lines are TS4's):
  - only PL1: `@@ -141`, `@@ -161`, `@@ -177`, `@@ -256`.
  - `@@ -184`: ONE line (`let hold ... none = 0`, line 202) holds both tasks' change. It can go with PL1: TS4's `none` is then an unused number, which does no harm. TS4 cannot land without this line.
  - `@@ -194`: PL1's is the `onDown` line (218); the two lines after `if (p) { sfx.snap()` are TS4's.
  - `@@ -309`: PL1's is the `hold.t +=` line (329); the `flash`/`none` and `wheel.glow` lines are TS4's.
  - `@@ -96` is TS4's only. No added line in the file is without a mark.

**Stage whole**
- `tools/probes/pl1-look.mjs`: its 37 added lines carry no mark, but the file is PL1's own and all of them are its follow-up segments.
- `TASK-PL1-NOTES.md`: PL1's own notes (the status list does not cover this folder, so I cannot say whether it is changed).

**Keep out: PL1 has nothing of its own there**
The index names PL1 because another task rewrote a line PL1 landed earlier, and the old mark stayed on it.
- `play-page.ts`: every hunk is QM1's (PL1-R1, R3, R6, R9, D4, and WK1-R3).
- `play-problems.ts`: PL1-R2 and the longer reach at the gap are QM1's.
- `play-making.ts`: the `tellZip` line is QM1's; the `was * 1.35` line is WL1's.
- `play.ts`: the PL1 marks are on QM1's, WL1's and CM2's rewrites (town speech, the word at the shut door, the tick line).
- `first-words-play-problems.ts`: the lily's reach 1.6 to 2.1 is QM1's.
- `play-place.ts` (WL1), `dream.ts` (QM2), `hud-world.ts` (SB3): PL1 is only named.

## Depends on
PL1's game lines use only names that are committed or in the same hunks. One probe segment (`grave` in `pl1-look.mjs`, line 45) reads `__vlPlay.placeLog`, which exists only on an unlanded WL1 line (`play.ts`, the `api` object). Without WL1 that one segment stops with an error. The game is not touched, so this need not hold the landing.

## Defects
1. **fix-next-round. `src/city/pieces-place.ts:177`: the rest of a flock is left hanging.** Row "many, kite, running" at the gap with the door open. The run sets all twelve kites to `owned` (182). The gap is asked .8 s later and the ride starts 1.2 s after that, about 2 s into a 3.4 s run. `taken` then removes the run at once, and the ride gives back only the first kite (play-rides.ts:104). The other eleven stay `owned`, and `kit/thing-world.ts:57` skips such bodies: they hang still in the air. Before this change the end of the run gave all of them back. Mend: where the run is dropped, give every member except the taken one its mode and home back, as line 190 does.
2. **fix-next-round. `src/city/pieces-place.ts:156`: PL1-D1 is still open for a row with "many".** Once the run has begun, `taken` also asks `o.busy()`, and `busy` (play-rows.ts:52) knows rides and hops, not the page's chase or catch, nor the move over the shut door. A plain row is asked before the run's first step, so it works. With "many" the asking comes .8 s later. Row "many, kite, running" while Mira's page is loose, or at the shut door ("latch"): the first kite is moved by the run and by the chase (or the latch move) together until one of them ends.
3. **nit. `tools/probes/pl1-look.mjs:45`**: the `placeLog` read above; `p.placeLog?.slice(-2)` would do.
4. **nit, there before this task. `src/city/pieces-place.ts:165` and `179`**: one run is queued per member and each run moves every member, so twelve running kites go twelve times as fast.

## PL1-R4, what remains
QM1 mended part of it, in `play.ts` `placeWord`: at the shut door the places are counted from 2 m behind him. The row no longer falls behind the door; it lies beside him on the court floor. **Still open:** the end of the row is behind the purple flower bed. QM1's look shows "OPEND" at 844 and "OPENDO" at 1920 of OPENDOOR, and BEL and WONDER are cut short too. So the word can be read in the air but not once it lies there. One thing for whoever takes it up (QM1's line, not PL1's): `findPlace` measures "not at his feet" (`P.apart`, word-place.ts:66) from the moved point, so at the door that guard no longer protects the ground round him.

## Standing points
- No spoken line is added or reworded by PL1. No new facts of the story. Nothing explains what the player saw.
- No button added, no kit file touched, no game data in code.
- No key, token or address seen in what I read. No file with all its lines changed.

## Not verified
- Nothing was run and no type check was made. Defects 1, 2 and 4 are from reading only.
- The stills of PL1's last runs, and any picture of the D1 mend: there is no sheet of it in `quality/pl1/`.
- The hold on a real slow phone. The notes show it on a PC with frames made 250 ms longer (4 of 4 opened).
- A tower catching the page (PL1-D4, QM1's mend): PL1's last run at 1920 shows the page still loose to the end.
- Whether PL1's lines work beside TS4's in one build.

## Second reader

Task PL1, 24 December 2026. By reading only; nothing was run.

1. **A flock is left hanging (`src/city/pieces-place.ts:177`): holds.** `many` adds its members at once (play-making.ts:246), so the run's first step sets all twelve to `owned` (182). The gap is asked .8 s later (play-rows.ts:41) and the ride starts 1.2 s after that (play-rides.ts:140), inside the 3.4 s run. At the next step every queued run of that thing is dropped. The ride's end gives back only its own member (play-rides.ts:104). thing-world.ts:57 skips the rest, and I found nothing that gives them back. New with this change. Not a reason to hold: it needs one certain row at one place.
2. **Two hands are still possible for a row with `many` (`pieces-place.ts:156`): holds.** After the run's first step `taken` needs `o.busy()`, and that (play-rows.ts:52) knows nothing of the chase, the catch or the move over the door. No worse than before this change.
3. **The probe reads `placeLog` without a guard (`tools/probes/pl1-look.mjs:45`): holds, nit.** `placeLog` is only on WL1's added line in play.ts. Only the segment `grave` stops.
4. **Twelve runs each move twelve members (`pieces-place.ts:165`, `179`): holds, nit.** There before this task.

## Staging risks
- `src/city/pieces-place.ts`: the marks are as the first review says. Line 202 holds PL1's `at?` and TS4's `none`; staged with PL1, `none` is an unused variable, and tsconfig.json has no rule against that. Lines 213, 331 and 332 are TS4's and need line 202. PL1's own lines use no name from another task's unlanded lines.
- `tools/probes/pl1-look.mjs`: a known file, not a new one. Its 37 added lines have no mark, but all belong to PL1's follow-up. No whole-file line-ending change. Its import (`openGame`, `takeLock` from `lib/player.mjs`) does not rest on an unlanded line. `__arcade.hold` and `makingShot` do not either.
- `TASK-PL1-NOTES.md`: PL1's own. Its "Not seen yet (15:59)" paragraph is out of date: the RTX runs have ended.

## Missed
- **fix-next-round, `src/city/pieces-place.ts:155-156` and `194`: the mend does not work the second time the same thing runs.** `ranTo` is never cleared when a run ends. State: a kite was made with "running" and its run is over; Mira's page is loose; the player makes a row of "running" alone, which acts on the last thing made (play-rows.ts:36). `checkPage` sets the kite `owned` for the page. But `ranTo` still holds the old place, so `taken` asks `busy()` instead of looking at `owned`, and that is false. The run and the page both move the kite: PL1-D1 again, with no `many` in the row. Mend: `ranTo.delete(M.t)` where a run is dropped or ends. No worse than before this change.
- **Evidence, for the notes.** "Frames in which it also ran: 0" counts `facts.running`, which the mend itself sets to 0, and only while he rides. In the page run he never rode, so its 0 says nothing. What does support the mend is the steady height (3.04 to 3.18 m and 3.03 to 3.23 m over the kite, .86 m over the bridge) and that the page was caught, at both sizes.
- **PL1-R4, what remains:** as the first review says. QM1's report has "OPEND" at 844 and "OPENDO" at 1920; the row's end is behind the purple flower bed. That is QM1's line in play.ts, not in this landing.
- PL1's lines to be landed add no spoken line, explain nothing the player saw, and do not turn a puzzle into a pick. No secret seen.

**Final verdict: land-with-notes.** The four defects hold, one more was found, and none is worth holding the landing for.
