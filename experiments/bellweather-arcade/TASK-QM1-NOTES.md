# Task QM1 notes (23 December 2026)

Model: claude-opus-5-6 (Opus 5.6). Brief: `docs/briefs/task-QM1.md`. Build copy: `_scratch_review/qm1/game-a` (`tools/probes/qm1-build.sh`).

## Done (in the tree)
- Batch 1, first part (`_scratch_review/qm1/e1.py`, applied): AS1-R3, AS1-D1, WK1-R2, WK1-D9. Not seen yet.
- Batch 1, second part (`e2.py`, applied): CM2-R2. `gatherStanding` (a generator) and `tickStanding` gather what stands round him while nothing is made yet; frameShots weighs one side a frame (`detail.pick`), the lens sets out once the side is chosen. tsc clean 12:41.
- `e2b.py`, applied: each instanced lantern and bloom near him is asked by itself, and a line asks only what it comes near.
- BEFORE (b-8a64caad5468, 844x390, look run, `before844.txt`): frameShots' first call 464 ms in one frame at the first making; `barred` by itself 232 ms the first time (gathering and trees), 51 to 77 ms each later side.
- `e2c.py`, applied: `stoodSlow` keeps the gathering's steps over 4 ms (for the probe). tsc clean 14:45. Build b-c378eea89c83.
- Seen on the RTX at both sizes, build b-b939dc6d4aa0 (all of batch 1 but `stoodSlow`): `quality/qm1/batch1-made-things-*.jpg`, `batch1-first-making-*.jpg`, `before-first-making-844.jpg`.
- The first making's dearest call of frameShots, ms: before 464 (844, High), 380 and 48 at the answer (logic lane, cm2's copy b-ee53862123d5); after 10.1 (844), 6.3 (1920), 7 (logic lane).
- The same answer: `barred` asked from 96 lens places gives the same numbers in the old and new build (`parity-before.txt`, `parity-after.txt`).
- One tick of 228 ms seen once at 1920 BEFORE he said anything: is it the gathering? `slow1.txt` (logic lane) says which step.
## Found, not mine
- QM1-D1: "gravestone" as the first word at 844x390: the lens looks at the paving, Zip's head out of the picture (batch1-made-things-844.jpg, s-01-gravestone). By reading: frameShots' "nothing fits" branch, `pitch = Math.min(aTop - vf * .44, ...)` (task LN1) is made for what flies; for a thing lower than his head aTop is under aHead. Suggested: `Math.max(aTop, aHead) - vf * .44`.
- QM1-D2: a gravestone (1920x1080, b-b939dc6d4aa0) is in the picture after "many" and in no still after "bigger", though it still stands in the list and its box grew 5.5 to 6.6 m (glow card counted). At 844 High it stands behind Zip, already after "many" (corrected by the review: not missing). In the logic run it is seen after "bigger". Cause not found. Suspect: the new place a grown thing is given (play.ts, `a === 'bigger' && placed()`, tasks PL1 and WL1) puts it behind the bed's wall or behind Zip. `batch1-gravestone-close.jpg`.
- The dog: legs in mid-step in the close crops at 844 (`batch1-dog-close-both.jpg`, 1st and 3rd), sits when he stops.
- Batch 1 handed back 15:10. `slow1.txt` (logic lane, only which step of the gathering is slow) was still queued: read it first on resuming; mend that step if it is the gathering.
## Drafted, not applied
- Batch 2 `e3.py`, batch 3 `e4.py` (apply in that order: `python _scratch_review/qm1/ed.py _scratch_review/qm1/e3.py`), each once the batch before has landed.

## Batch 2 (23 Dec, from 17:55; batch 1 landed in 27a6779)
Corrections to batch 1's words: "choosing the side no longer stops the picture" (not "no longer freezes": QM1-R1, R5); the dog is seen stepping at 844x390 only (R13); a FOLLOWING "many" is what no longer multiplies, a number in the same line still does (R7, stays by the supervisor's word); a build of mine holds everybody's lines (R9).
- `slow1.txt`: steps of the gathering of 53.8 (lake-wall-sheet), 44.7 (walk), 20.5 ms. None near the one 228 ms tick, which stays unexplained.
- QM1-R1, the cause: kit/compile.ts draws a coming thing with copies of its paints; finish() hands the thing its own back, programs nobody had asked for, built in that frame (after844/timeline.txt line 366: built 2, Skin#147, 974 ms). The gate watches what is added and what is changed, not a swap. Mend: `twin()` (the thing's own paints on a tiny copy, added as it starts to come) and `tickWarm()` (kite, dragon, star, house brought that way before he has said anything).
- Applied: `e3b.py` (e3.py without its PL1-R10 item, plus the review's list), `e3c.py`, `e3d.py`. tsc clean 18:16. Not done: MI1-D2 (waits). WL1's `kept` line untouched.
- PL1-R10: CM2's line in tickLow is in for both it and WL1-R14; `atDoor` (e3.py) only if a bell still covers the doorway.
- Looks: `node tools/lock.mjs look qm1 -- bash tools/probes/qm1-b2.sh 844x390` and the same with 1920x1080; logs and stills in `_scratch_review/qm1/b2-844`, `b2-1920`.
- HOLD since 18:40 (the split): no edits to play.ts, first-run.ts, first-words-play.ts, first-words-run.ts until the supervisor sends the map and places.md. Batch 3 (`e4b.py` = e4.py + CM2-R15) is type-clean in a side copy (`_scratch_review/qm1/dry3`), NOT in the checkout; it goes into the new part files after the map.
- When the looks have run: report in `_scratch_review/qm1/report-batch2.txt`, one short message to the supervisor.
- Since 18:35 game-a/src holds batch 3's two files (type check only); game-a/out is still batch 2's build b-d46fe4ac7ccd.
- `e4c.py` (after e4b.py): AS1-R31 (a standing thing held from its foot up, the lens out to 7 m over open ground; QM1-D1's mend kept) and AS1-R38 (the width of a flier's circle in closeOnBoth). In dry3 only; type check in `tsc5.txt`. AS1-R5 (shadows of tree and house) left for SV1: play.ts has no clean way to ask for the shadow map again.
- 20:40, the supervisor's next items. `e5.py` (after e4c.py; type check `tsc6.txt`): still words get the still body (WK1-D5); grave words (graveOf) one, full size, never shrunk to fit, no making sound, no burst, no reaction of his body.
  My design for "Zip stays near": he is NOT walked (the player walks him; "never steer the player" stands over the first making's shot). His head stays turned to the word (`tickStayBy`) until he is walked half a metre, or something else is made, or a scene begins. WL1 still has the placing (nobody stands before a grave word).
- Order when the split is in and places.md is here: e4b.py, e4c.py, e5.py, each old text looked up in the new part files.
- The supervisor accepted the design for grave words as written (he is not walked; his head stays turned): apply `e5.py` as it is. R20 stays out if CT1's answers come first.
- After the split, also: expose the letter blocks as `$.blocks` on PlayCtx in src/city/play-ctx.ts (DU1 and LH1 read that one name); MW1's lines for src/city/play-making.ts come to me or SY1, the supervisor says which.
- 22:10, logic run over (build b-d46fe4ac7ccd, Intel, Low, 844: behaviour only; sheets `_scratch_review/qm1/l-lost.jpg`, `l-rest.jpg`). All parts but `script` were cut at my 420 s limit (now 900 s), most after their work was done.
  Seen: gravestone alone stays one after many and ride; a dragon beside it takes many (12) and the ride; a half-typed line closes at the loss and "...I'm still in here." comes; Hindi stands as four whole blocks, Russian as six; the bell opens the door with an older bell gone by; "wonderful" is crossed in 5 s; the mark over the door comes at the third miss only.
  To check in the look runs: at the door only OPEN is seen once the blocks land, DOOR falls behind or into the purple flower bed (both words are seen in the air). The page part got no stills (one frame of 11.6 s on the Intel chip building 23 programs, 120 first draws, when many things were sent at once; then the still timed out): page and bird are NOT seen.
- 24 Dec, about 00:30: batch 3 is in the split files (`_scratch_review/qm1/e6.py`, `put.py`; before: `before-b3/`), with CM2's onemove.py. Left out, CM2's move replaces them: CM2-R14, CM2-D3, CM2-R15, AS1-R31. The burst: one test `alone` in made(). act()'s reach for an older thing 6 -> 9 m. Batch 2's looks read: `_scratch_review/qm1/report-batch2.txt`.
  Next: the letters' row at the shut door ends behind the flower bed (PL1-R4); look at the gravestone (first, bigger), grave and still words, a house, two kites, the one move, "many" with a dragon near at 844, in the joined build. MW1's lines at its landing. No run of mine is waiting.
  Shots for the joined run (RTX, High, 844x390 and 1920x1080; `title=0&film=0`): first word gravestone / a house / two kites / red kite / bird, stills at 1, 2, 3, 5 and 8 s; then "bigger" after gravestone; dragon, gravestone, then "many"; `pf2=lost`: "open the door" at the shut door.
- SB3 ghost (a trial for the joined build, the supervisor's word): the line that sent a tapped ghost word at once is out of `src/city/play-guesses.ts` (onDown). The swap two lines above still sends (a bead of the last sentence picked, then any word, a ghost too): left as it was. SB3's keyboard calls: `src/kit/say-line.ts` 219 and 221. SP1's moments are not in the checkout yet.
