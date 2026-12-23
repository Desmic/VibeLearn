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
- QM1-D2: a gravestone (1920x1080, b-b939dc6d4aa0) is in the picture after "many" and in no still after "bigger", though it still stands in the list and its box grew 5.5 to 6.6 m (glow card counted). At 844 High it is in no still after "many" nor "bigger". In the logic run it is seen after "bigger". Cause not found. Suspect: the new place a grown thing is given (play.ts, `a === 'bigger' && placed()`, tasks PL1 and WL1) puts it behind the bed's wall or behind Zip. `batch1-gravestone-close.jpg`.
- The dog: legs in mid-step in the close crops at 844 (`batch1-dog-close-both.jpg`, 1st and 3rd), sits when he stops.
- Batch 1 handed back 15:10. `slow1.txt` (logic lane, only which step of the gathering is slow) was still queued: read it first on resuming; mend that step if it is the gathering.
## Drafted, not applied
- Batch 2 `e3.py`, batch 3 `e4.py` (apply in that order: `python _scratch_review/qm1/ed.py _scratch_review/qm1/e3.py`), each once the batch before has landed.
