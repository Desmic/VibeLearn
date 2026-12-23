# TASK PL1 notes: the play holds

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-PL1.md`.
Build: `bash tools/probes/pl1-build.sh` (one copy, `_scratch_review/pl1/game-a`). Look: `VL_LOOK=1 node tools/probes/pl1-look.mjs`.

## Log
- Read. First a build of the tree BEFORE my edits, to make the faults happen; then the mends in one pass.
- Mends written (every changed line `(task PL1)`): `src/city/play.ts`, `src/city/pieces-place.ts` (cancelled touch), `src/first-run.ts` (one line in `toGate`), `src/dream/dream.ts` (cancelled touch, Enter), `src/main.ts` (`free(shown)`, P09). Type-check clean 04:24.
- P09 cause: the first making's two-shot is the run's `shot`, and `free()` refuses the line while any shot has the lens (about 5 s with the glides). Mend: his own making's shot no longer refuses; opening the line lets the lens go back to him.
- P10: the catch in three beats (`CATCH`), the page never small in the picture (`dressPage`), a clear sky for it (`openSky`), voices held, Zip's eyes on it, his line after it.
- Waiting for a look slot since 04:0x (a timing run, vz1, holds the lock): the "before" runs first, then build and "after".

## Before (build b-50d03f74ada1, the tree as it stood before my edits): made to happen
Runs marked (logic) are on the Intel chip: they show what the game does, not how it looks.
- CR3a-01: "open the door" at the shut door: stones behind it, gap `stones`, door unsolved, he hops to z -19 (logic; `quality/pl1/before-01-...`).
- CR3a-02: (b) a star at the shut door: hint marks up at the 2nd making, should be the 3rd (logic). (a) by "leaf" could not be made: "leaf" cannot be got in the court (PL1-D3).
- CR3a-03: a cloud by the seal (z -36) carried him to the court within 1.5 s; the Gate's scene played while he rode over the sea (`before-03-...`).
- CR3a-04: a wrong row (bird, kite) at the dark: marks up at the 2nd row. CR3a-05: after a wheel making nothing of `aloud` followed (no music release within 8 s; the near shot seen then is the silence's own).
- CR3a-06: star left by the dark, shell opened, he stands at the dark: stays dark. CR3a-07: hidden bead "kite" went on the line.
- CR3a-08: the catcher was still `owned` 14 s on. CR3a-09: the wheel opened on a cancelled touch. CR3a-11: reach / size .96 against .3. CR3a-12: twelve made, count 1.
- CR3b-04: at 28 things his body answered 0 of 5 makings. P09: Enter refused twice, opened about 4.4 s after the send. P10: `before-P10-...`.
- CR3a-10 (rate of the sag and latch): read only, not looked at on a faster screen.

## After (build b-377320926d25)
Second build `b-38616adb9ee7` carries two repairs of my own first pass: a cloud that set him down took him up again for ever (`setDown`), and the page was larger than he is (now at most twice its size).

| row | status | shown by |
|---|---|---|
| CR3a-01 | mended | "open the door" falls as letters, door shut, walk stopped at z -10.5; with the door open a long word still carries him over (`after-01-02-...`) |
| CR3a-02 | mended | a star at the door: mark on the 3rd miss; case (a) by "leaf" not made to happen, before or after (PL1-D3) |
| CR3a-03 | mended | rides by the seal stay by it, he is set down where he got on; the Gate waits for it and plays whole (`after-03-...`) |
| CR3a-04 | mended | two wrong rows: no mark (before: marks at the second); a right row is taken at once |
| CR3a-05 | mended | a wheel making after the seal: near shot, music back, cadence (logic run) |
| CR3a-06 | mended | the star left by the dark clears it when he comes back, not before; the bell rings nothing (`after-06-...`) |
| CR3a-07 | mended | a hidden bead takes no tap, a shown one does. NOT made to happen on the old build: my first check tapped a bead that was showing |
| CR3a-08, 09, 11, 12 | mended | catcher hovers again; wheel stays shut; reach/size .3 = .3; twelve counts 12 |
| CR3a-10 | mended by reading | runs in `tick(dt)`; not looked at at another screen rate, nor in a pause |
| CR3b-04 | mended | at 28 things he answers 5 of 5 (before 0 of 5); all on the play's side, ZM1 has nothing to change |
| P09 | mended | Enter opens the line during the first making, the lens goes back to him |
| P10 | mended | `after-P10-...`; sound not heard |

TS4's early bell: still opens the shell and does not clear the dark (logic run, `ts4-look.mjs early`).

## New faults, not mended
- PL1-D1 (read only, `pieces-place.ts` tickMovers / `play.ts` tickRide): a row with the `run` moment at the gap has two hands moving the same thing.
- PL1-D2 (read only): the hop to the stones starts where he stands; from the side of the open door it may pass through the post.
- PL1-D3 (seen, builds b-50d03f74ada1): "leaf" cannot be got in the court. Its lily is at (5.4, 7.6), reach 1.6 m; no walkable ground lies within 1.6 m (`GROUND ... 0` in the run), he stops 1.9 m off at the flower bed. `PLAY_SOURCES` in `src/worlds/first-words-play.ts`: reach 2.1 or move it.
- PL1-D4 (seen, b-38616adb9ee7, 844x390): when a tower catches the page, the page sits half behind its roof.

## For CM2
No shot is needed for the page's catch. If one is wanted: a slow drift in, never a cut, while it is brought (about 2 s).
