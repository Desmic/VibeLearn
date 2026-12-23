# MF2: review for landing (24 December 2026)

**Verdict: land with notes.** The code does what the notes claim, as far as reading and the stills can tell. It needs no other unlanded task. The one real risk is in the staging: `stage.py MF2 go` would silently drop five of MF2's own changes, because their lines carry no mark. Stage as set out below.

## What I read
- `TASK-MF2-NOTES.md`, `docs/briefs/task-MF2.md`, ledger rows MF2-D3 to R30 in `qa/found-20261222.md`.
- Whole diffs: first-run, run/warden, first-words-run-warden, people-acting, real-people, world-walk, painted-life, living-patterns, hud-world, zip-v3, mf2-scene, probes/lib/player.
- The full current text of warden.ts, first-words-run-warden.ts, people-acting.ts, real-people.ts, world-walk.ts; the scene's part of first-run.ts; Mira's part of painted-life.ts; the leg and hand solvers in motion-layers.ts; `tools/landing/stage.py`; mf2-face and mf2-walk-time.
- Sheets looked at: round3-scene, lake-side, less-motion, arch-back (both sizes), mira-court-lids-844, feet-1920.

## Staging
`stage.py` cuts with no context lines (`-U0`) and leaves out every hunk without a mark. The line numbers below are in the working copy.

**Stage whole (every changed line is MF2's):**
| file | reason |
|---|---|
| src/first-run.ts | one place, the walk; all marked |
| src/worlds/first-words-run-warden.ts | stage numbers and the shots `back`, `walk`, `seen`; all marked |
| src/people/people-acting.ts | the `offer` pose, and its recorded clip taken out |
| src/people/real-people.ts | all MF2's; the MR1 mark is an old one. **By mark, line 433 (the R14 mend) would be dropped** |
| src/kit/world-walk.ts | all MF2's. **By mark, line 45 (the D5 mend itself) would be dropped, and only its comment would land** |
| tools/probes/mf2-scene.mjs | MF2's own probe |
| tools/probes/mf2-face.mjs, mf2-walk-time.mjs | new, MF2's own |
| TASK-MF2-NOTES.md, quality/mf2/round3-*.jpg | notes and evidence |

**By mark: src/run/warden.ts** (shared with QM2). Hunks by the `@@` line of the saved diff:
- MF2: `-28`, `-103`, `-117`, `-204`, `-212`, `-242`.
- QM2: `-78`, `-86` (the lifted words, SB3-R5 and SB3-R13). No hunk mixes the two.
- Three MF2 lines have no mark and must be added by hand:
  - line 31, `readonly walkAt: number;`
  - line 264, `get walkAt() { return walkAt; }` in the returned object. Without lines 31 and 264, first-run.ts does not compile, and `walkAt` is undefined, so she never sets out.
  - line 250, `word-carrier-(bud|bloom)` in `glowNames`. Without it the R23 mend is lost: the glare by Zip's face comes back.
- Simplest: put `(task MF2)` on those three lines first, then stage by mark.

**Not MF2's, although named in the task or the index:**
- src/painted-life.ts: lines of QM2, CT1 and TS4. "MF2" appears only in ledger ids (MF2-R2, MF2-D3).
- src/kit/living-patterns.ts and src/zip/zip-v3.ts: ZM1's (MF2-R27).
- src/hud-world.ts: mostly SB3's (MF2-R11).

No diff shows a whole file changed by line endings.

## What a commit will hold
Every name used exists in committed text. `reachTwoBone` and `GAZE` are in `kit/motion-layers.ts`, which has no diff. `shotSubject`, used by mf2-face, is on an unchanged part of the game's cue data; occluders.ts itself has a diff I did not read, and only the probe depends on it. MF2 needs no other task. QM2's walking speed for Mira (painted-life.ts, MF2-R2) makes her steps better, but MF2 works without it.

## The three open rows
- **MF2-R17 (her feet hidden by the low wall): mended in the stills.** `stage.near` is 6.4 (was 6.9). In round3-lake-side at both sizes her boots stand on the paving in `between`. By the numbers the lens is still past the wall (z about 11.1), so it is a narrow margin. The notes' R17 line speaks of the `walk` shot, where her soles are below the picture; that is a different, small matter.
- **MF2-R18 (what it costs her hardly shows): unchanged and open for Desmic.** `parting` is still smile .2, browSad .9. The notes say the brow shape in the model is too weak to show it, whatever the number.
- **MF2-D5 (half-made pose kept): mended in code.** `world-walk.ts` line 45 always compares a bone's matrix. Things that are not bones are still compared only when flagged. Cost by the notes: about a quarter of a ms a walk.

## Defects
1. **Fix at staging** · src/kit/world-walk.ts:45, src/people/real-people.ts:433, src/run/warden.ts:31, 250, 264: MF2 lines with no mark. `stage.py MF2 go` leaves them out. The result does not compile, or loses the D5, R14 and R23 mends.
2. **Nit** · src/run/warden.ts:220: "she is before him .7 s before the light, whatever the way" does not hold for a long way. When Zip stands at about z 4.8 or less, her way is the full 3.2 m and takes 3.5 s. She can set out only at 50.0, so she arrives at 53.5, .1 s before the light (53.6), and her arms are open only at about 54.6. They are still open well before the cut at 55.8.
3. **Nit** · src/worlds/first-words-run-warden.ts:62: from the lake side the top of the Warden's hood is cut by the picture's edge in `walk` (round3-lake-side, both sizes, 50.4 to 55.6). His mask is whole. The notes say it "all but touches".
4. **Nit** · src/worlds/first-words-run-warden.ts:70: the comment sends the reader to first-run.ts; that code is now in run/warden.ts.

## Standing points
- No spoken line was added or reworded, so no voice goes silent. No new fact about the world or a person. Mira's gesture changed: both arms open, low and wide, in place of one hand reaching.
- The kit file names no person or place of this game. No button, no portrait work, no text that explains what was seen.
- The player loses nothing new. The taking of Zip's words (`drain`) is the committed scene's own, untouched here. MF2 only sets Zip back to z 6.4 across a cut when he stood nearer the lake.
- No secret found.

## Could not verify by reading
- That it compiles, and that the build after the split of first-run.ts plays the same: every still is from b-2efc3251218e, made before the split.
- Anything in motion: her walk, the arms opening, the cut between the two looks, and whether her feet jump a little as the less-motion pose is set on the ground.
- Her rear foot in `between` with normal motion: in round3-feet-1920 it still looks tipped toe-down to me, with no dark shadow under it. The notes read it as standing on the paving.
- The bright glare at the left edge of her own near shot (`own`, 42.6 to 45.4). It is still there in the round 3 sheets; I could not tell what makes it. The notes claim no glare only for 46.3 to 49.4.
- Mira's new face in the morning: no still exists. The court and lids at 1920: the run was still waiting in line at 01:14.
- The timing numbers for world-walk.ts.

## Second reader

1. **Holds** (staging trap, not a fault in the working copy) - warden.ts 31, 250, 264; real-people.ts 433; world-walk.ts 45. `stage.py` cuts with `-U0` and keeps only hunks that carry a mark. Each of these five lines is a hunk of its own (an unchanged line stands between it and the nearest marked one) and has no `task MF2`. first-run.ts 360-361 reads `$.walkAt`, which only warden.ts gives.
2. **Holds, nit** - warden.ts 220. `walkAt = max(sceneT, 53.6 - .7 - secs)`. With Zip at z 4.8 or less her way is 3.2 m, `secs` is 3.5, and the start is held at 50.0. She arrives at about 53.5, not 52.9. The `offer` pose is full 1.1 s later. Still before the cut at 55.8.
3. **Holds, nit** - first-words-run-warden.ts 62. In round3-lake-side-844 (50.4 to 55.6 s) the top of the hood is cut by the picture's edge. The mask is whole.
4. **Holds, nit** - first-words-run-warden.ts 70. The comment says first-run.ts; the code (`awayIn`) is in run/warden.ts 255. The comment only.

### Staging risks
- src/run/warden.ts: by mark, after marking lines 31, 250 and 264. QM2's hunks (glyph size, `lift`, `onBeforeRender`, `tickLifts`) are separate; no hunk mixes the two.
- src/run/warden.ts again: `stage.py go` builds the index copy from HEAD each time, for one task. If QM2 and MF2 land in one commit, running it for one and then the other keeps only the second. Stage both in one go (the whole file, if QM2 is cleared: the diff holds only these two tasks' changes), or commit between them.
- src/first-run.ts and src/run/warden.ts must go in the same commit. TASK-MF2-NOTES.md ("Lands with me") leaves first-run.ts out of its list. Without it she stops walking and offering: warden.ts no longer sets `stepping`, only first-run.ts 360 does.
- src/people/real-people.ts, src/kit/world-walk.ts, src/people/people-acting.ts, src/worlds/first-words-run-warden.ts, src/first-run.ts, tools/probes/mf2-scene.mjs: every changed line is MF2's. Safe whole. The MR1 mark in real-people.ts is an old one on a rewritten import.
- src/painted-life.ts, src/kit/living-patterns.ts, src/hud-world.ts, src/zip/zip-v3.ts: keep out of MF2's piece. I read painted-life.ts: its "MF2" is only in ledger ids; the lines are QM2's, CT1's and TS4's. For the other three I saw only the index line and the first review.
- No diff I read is a whole-file line-ending change.

Imports: `reachTwoBone` and `GAZE` are in kit/motion-layers.ts, which has no diff. `PEOPLE_PLANTS` and `HOLD` are on unchanged lines of people-acting.ts. `shotSubject` is on an unchanged line of occluders.ts. `openGame` and `takeLock` are in the committed player.mjs. `saying-bell-frame` comes from kit/sayings.ts, `kit:<piece>:<material>` from kit/kit-pieces.ts, neither changed. MF2 depends on no other unlanded task.

### Missed
- TASK-MF2-NOTES.md, "Lands with me (third round)": src/first-run.ts is not in the list, though it holds three MF2 lines (360, 361, 363).
- The two-task overwrite in stage.py, above.
- Nit, comments: first-words-run-warden.ts 17 and first-run.ts 363 still say she holds "her hand" out; it is both arms now.
- Possible, not shown, by reading only: warden.ts 249 `unseen` keeps whatever layer a thing has at that moment. If kit/program-gate.ts is holding the thing just then (layer 1<<30), that hidden layer is what is put back, and the thing stays undrawn. MF2 now uses `unseen` on more things (the bloom, the light deck, the signs). They are normally built long before the scene, so it is unlikely. `unseen` itself is already committed. No reason to hold.

Ledger rows, by the code now: R17, `stage.near` is 6.4 and her boots are in the picture in `between` at 844 from the lake side; the lens (4.7 m out, about z 11.1) is still past the low wall. R18, nothing changed, waits for Desmic. D5, closed for bones only (world-walk.ts 45).

No spoken line is reworded. MF2 adds no loss to the player: `lose()` in step `drain` is the committed scene's; MF2 only sets Zip back to z 6.4 across a cut.

Could not verify: that it compiles; anything in motion or by ear; anything on a build made after the split. In round3-feet-1920 (41.2 and 41.8 s) her rear boot still looks tipped, toe down, with no dark shadow. I did not open lake-side-1920, less-motion-1920, arch-back or mira-court-lids.

**Final verdict: land with notes** - mark the three lines of warden.ts, land first-run.ts with it, and stage warden.ts for QM2 and MF2 together if both go.
