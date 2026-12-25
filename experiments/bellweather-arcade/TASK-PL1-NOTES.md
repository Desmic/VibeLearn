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
| CR3b-04 | partly | at 28 things he answered 4 of 5 on the RTX (`after1-844x390-limit`: 1, 1, 1, 0, 1), 5 of 5 on the Intel chip (before 0 of 5). I first wrote 5 of 5 (PL1-R15). The one miss: see "Follow-up" |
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

## Follow-up (23 December, after the landing; review-PL1.json and the supervisor's answers of 15:15)
Builds: `b-b71498e951a2` (12:24, before the follow-up edits), `b-ed46f74da7e2` (15:43, with them). Own source edits: `src/city/pieces-place.ts` only.

**Which build each sheet in `quality/pl1/` shows**
- `before-*`: b-50d03f74ada1. `after-01-02`, `after-03`, `after-06`, `after-P09`: b-377320926d25 (the first pass; in `after-03` the cloud never lets him go: superseded). `after-P10`, `after-all-1920x1080`: b-38616adb9ee7.
- Taken again (PL1-R14), all b-b71498e951a2, RTX: `after2-01-02-the-door-and-the-long-word-844x390.jpg`, `after2-03-the-ride-and-the-gate-844x390.jpg` (he is set down and the cloud leaves him), `after2-06-the-star-by-the-dark-844x390.jpg`, `after2-P09-enter-early-and-late-844x390.jpg`.
- New looks, same build: `look-the-edge-after-a-ride-*.jpg` (both sizes), `look-the-bird-takes-the-page-1920x1080.jpg` (the game's clock held for each still), `look-enter-late-1920x1080.jpg`, `look-a-tower-catches-the-page.jpg` (NO tower catch in it, see PL1-D4).

**PL1-R15, the one miss.** The probe's count, not the game. In `after1-844x390-limit` the machine ran slow: the third and fourth makings were 1.84 s of game time apart (25.84 and 27.68), and a making of his body lasts 2.1 s. `making()` starts his gesture afresh, so it never went off and on, and the probe counts only off-to-on. By reading and timing: that run did not log the calls. Run again with every call logged: 5 of 5 on the RTX and 5 of 5 on the Intel chip, each call found him free and left him making. No mend needed.

**The wheel that did not open.** Not the window's focus: in the rerun (`f1-844x390-aloud`) it did not open either and no focus was lost. Hold 1 fell while the near shot had the lens; hold 2 took a moment (`snap`) in place of the wheel; 3 and 4 fell in the next near shot. In the first run two holds also fell on frames of 260 to 809 ms: a hold counted game time (at most .05 s a frame). Shown: with each frame made 250 ms longer, 4 of 4 holds of 560 ms opened nothing (b-b71498e951a2, logic run). MENDED: a hold counts real time, at most .25 s a frame. After (b-ed46f74da7e2, logic run, `h1L-844x390-blur`): 4 of 4 opened at that same slowness, 4 of 4 without it.

**PL1-D1.** Made to happen (b-b71498e951a2, logic run): a long kite that runs, at the gap. For 2.2 s of the ride the run held it down: he rode 2.3 to 4.1 m above it instead of a steady 3.2. A bridge that runs carried him over; its own path was not judged. MENDED in `tickMovers`: what a ride, a bridge or the page has taken is no longer run (`taken`, `ranTo`).

**For QM1 (play.ts and first-words-play.ts; not tried in a build)**
- PL1-D3: `PLAY_SOURCES`, row 'lily': `reach: 1.6` becomes `reach: 2.1`. Chosen over moving it: the lily stays in its bed and he can stand 1.9 m off.
- PL1-D4: `tickPage`, both lines with `hp.y + C.m.body.height * .9`: `hp.y + Math.max(C.m.body.height * .9, sizeAt(C.m).hi + .25 * pageS)`. No still: at 844 the tower stood too far off ("Nearly."), at 1920 the boat took the page.

**Seen, not mine**
- PL1-D5: at the seal's edge (2.7, -35.9) plain orange and brown boxes stand between the lens and him. At 1920x1080 they hide him for seconds after a ride, at 844x390 they fill a third of the picture. There before any ride (`look-the-edge-after-a-ride-*.jpg`, first still).

**Not seen yet at 15:59 (all but the tower ended by 17:11, see "Third round")**: the PL1-D1 mend itself (ride, bridge, page), at either size; QM1-D2 (the grown gravestone) measured; what the boxes of PL1-D5 are; a tower catching the page. A blur inside a key hold was not really tested: he could not speak at that moment, so the hold was refused anyway.
Queued on b-ed46f74da7e2, do not rebuild `game-a` before they end. Logs in `_scratch_review/pl1/`: `h2L.log` (logic: runrow, runspan, runpage, grave), `h1-844x390.log`, `h1-1920x1080.log` (runrow, runspan, runpage), `h2-844x390.log`, `h2-1920x1080.log` (grave, snag2; at 844 also edge). Read: `RUNROW while it carried him` (mended = one steady height; the "also ran" count reads a flag the mend itself sets, PL1-R21), `GRAVE`, `BY THE LENS`.
QM1-D2 by reading: the new place comes from `placeInView` (play-place.ts, WL1), which knows the canopy, the gate, the people and his other things, but no wall, bed or bowl: it can choose a spot behind the bed. PL1's words in that loop only set the size (`was`). But the loop in play.ts also takes the last place when nothing fits (`to < was * 1.35`), however bad.
Type check: one error, `src/film/cast.ts(335,184)`, not mine; none in my files.

**Read at 16:25 (logic run `h2L`, 844x390, b-ed46f74da7e2)**
- PL1-D1 mended for the bridge (he sat a steady .86 m over it) and the page (the kite goes straight for it, never runs, the page is caught). The kite's ride: that run broke off at the door after one frame of 13.4 s; asked again as `h3L`.
- QM1-D2, cause found (`quality/pl1/look-gravestone-bigger-behind-him-logic.jpg`): "bigger" moves the gravestone from (-1.97, 2.57), beside him in the picture, to (-1.39, 1.81), straight behind his back. It is drawn, only hidden by him. After "many" it had not moved and was in the picture. No place scores under 4 here (the first making scored 5.64), so the loop shrinks to 1.35 times and takes the last place. Mend for play.ts, `act`, not tried, just after the `for (;; to *= .88)` loop, inside the same braces: `if (!airy(t.props) && placeFor(A, sizeAt(m, to), t.props, m.holder.rotation.y).bad >= 4) { const h = m.slide?.to ?? m.place ?? m.holder.position; spotTo = { x: h.x, y: h.y, z: h.z }; to = was * 1.8; }` (it grows where it stands).

## Third round (24 December, the supervisor's message of 03:17). Model: Claude Opus 5.6 (`claude-opus-5-6`). No window, no build: nothing here has been run
**The runs that ended after 15:59** (b-ed46f74da7e2, RTX, 844x390 and 1920x1080; numbers from the logs, no sheet was made of the PL1-D1 mend)
- PL1-D1: on the running kite he sat 3.03 to 3.23 m over it, on the bridge .86 m; the running kite caught the page. The steady height and the caught page are the proof.
- The gravestone, "bigger" (loop as it was before WL1's line): it slid from (3.2, 5.51) to (-1.89, -8.14) at 844, 14.6 m off, and to (7.8, 1.57) at 1920, 6 m off, and grew 1.2 times. "many" did not move it.
- PL1-D5, the boxes by the lens at the seal's edge: the nearest are parts of `inward-fisher`, `inward-heron` and `inward-boat`.
- A tower catching the page: still never seen (1920: the page was loose to the end).

**Review rows** (`src/city/pieces-place.ts`, `tools/probes/pl1-look.mjs`)
- R16, R20 mended: each run keeps its own list of who still runs and where it left each (`running`); only the one that is taken leaves it, the others run on and get their mode and home back at the end. `ranTo` is gone.
- R19 mended: one mover a thing; "running" again on one that runs turns it and starts its time again.
- R17 half mended: `held` is asked for in `PiecesOpts`; until play-rows.ts gives it, the chase, the catch and the moves at the door and gap are not known to the run. Line for play-rows.ts, in the `buildPiecesPlace({ ... })` options, before `line: o.line`:
  `held: m => $.riding?.m === (m as unknown) || $.chaser?.m === (m as unknown) || $.catcher?.m === (m as unknown) || $.moves.some(V => V.m === (m as unknown)),   // (task PL1, R17)`
- R18 mended (`placeLog?.`). R21: agreed, wording corrected above and in the probe's print.

**WL1's line in play-making.ts**: PL1's `was` and the 1.35 floor are kept; it stays where it stands from a score of 6 (PL1 proposed 4) and grows 1.35 times there (PL1: 1.8). Between 4 and 6 it still goes to the best place seen, and the cost does not count how far off that is.
