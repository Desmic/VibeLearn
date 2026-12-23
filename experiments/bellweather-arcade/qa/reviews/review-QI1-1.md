# QI1: review for landing (24 December 2026)

**Verdict: land with notes.** The new files are safe to commit, but only together with (or after) GP1's data file `src/worlds/first-words-ground.ts`. Nothing in the game calls them yet. Three things should be mended before the wire goes into the game for good: a near-closed way round the pool's west side, squares that stay grey after the seal is won, and a saved game that never gets its colour back.

By reading only. No program was started.

## What I read and looked at

- The notes, the brief, `quiet-isles.ts` and `first-words-quiet-isles.ts` whole, `qi1-wire.py`, `qi1-copy.sh`, `qi1-page.ts`, `qi1-plan.mjs`, `qi1-sheet.py`.
- What they join: `inward-place.ts`, `seal-place.ts`, `in1-wire.py`, `sv1-wire.py`, `play-return.ts`, `styled-water.ts`, the solids in `facade.ts`, `first-words-ground.ts`, parts of `court-paint.ts`, `painted.ts` and `glyphs.ts`.
- `_scratch_review/qi1/copy.log`: both wires found every place (IN1 18 and 2, QI1 12 and 5) and the type check ended 0. It is the worker's log; I did not run it again.
- Sheets `quality/qi1/pool-plan.jpg`, `quality/qi1/seal-plan.jpg`, `quality/jb1/walk-844-pool-1.jpg`, `quality/jb1/walk-844-seal-1.jpg`; and `_scratch_review/jb1/joined.txt`.

## Files

No changed known file carries this task's mark, so there are no hunks to split.

| File | Reason |
|---|---|
| `src/city/quiet-isles.ts` | New, wholly QI1's. Needs `COURT_GROUND` (GP1, not committed). Its other imports are in committed files. |
| `src/worlds/first-words-quiet-isles.ts` | New, wholly QI1's. Data only; needs `QUIET_POOL_WATER`, which is committed. |
| `tools/probes/qi1-wire.py` | New tool. Refuses anything but a build copy; writes nothing if one place is missing. |
| `tools/probes/qi1-copy.sh`, `qi1-plan.mjs`, `qi1-sheet.py`, `qi1-page.ts` | New tools. `qi1-page.ts` imports IN1's `pool-life.ts`; `qi1-copy.sh` runs `in1-wire.py`. The type check covers only `src`, so neither breaks it. |
| `docs/briefs/task-QI1.md` | New, the brief. |
| `TASK-QI1-NOTES.md` | The notes. Outside the status lists I was given, so its git state is not known to me. |

The two sheets in `quality/qi1/` are not in the status lists either. Whether such sheets are committed is the supervisor's habit to apply.

## The wire script

Read for values used before they are made: none found. `quiet` is made after `root` and `g`; `pond` after `quiet`; `takeOver` comes after IN1's `life`; `surface` is made before `disc` uses its two materials. Its anchors are IN1's text, so it must run after `in1-wire.py`.

## Defects (none blocks landing: nothing calls this code yet)

1. **The way round the pool's west side nearly closes. Fix next round.** `src/city/quiet-isles.ts:258`, the five solids of the high bank. `src/facade.ts:75-80` treats a round solid near the edge of a walk circle as a pocket and lays a low invisible mound along that circle's edge. The pool's walk is sixteen small overlapping circles (`inward-place.ts:346`), so that edge runs across the path. By hand: the mounds reach out to about 5.0 to 5.05 m from the pool's middle near angle .985 half-turns, and the fold's lip stops him at about 5.16 m. That leaves about a tenth of a metre for his centre, on the side the red sweep leads him along. The east side stays open, so nobody becomes unreachable. The guard that skips these mounds (`extraFloor`) is set only for the old crossing (`main.ts:1140`), not in the city level. Walk it, or print `solidsNear(-1.6, -31.5, 2)`, before trusting it either way.
2. **His squares stay grey after the seal is won. Fix next round.** `src/city/quiet-isles.ts:128` mixes each slab's own colour to plain grey when it is built, and `:152` does the same to the joints. `thaw(1)` only takes off the shader's tint, so where his share is 1 there is no warm colour left to return to. The sweep, the folds and the planting do come back. The sheet's "after it has given way" picture agrees: the squares are still grey. The notes say the colour comes back.
3. **A saved game past the seal keeps the grey ground. Fix next round.** See SV1 below.
4. **Nit.** The notes give IN1's marker as "goes in after `in1-wire.py`", but JB1's build 1 left QI1 out, so nobody has seen the two together.

## The special points

- **SV1 and `thaw(1, true)`.** It is said in one place only: QI1's notes, line 55. It is done nowhere. `src/city/play-return.ts:55` opens the seal without it, `sv1-wire.py` does not mention it, and SV1's own description of `restoreOpen()` (its notes, lines 34 and 114) leaves it out. The win path calls `thaw(1)` through QI1's wire at `sfx.lift()`, which a restored game does not pass. Simplest mend: put the call in `openBeyond()` in QI1's wire, since both paths go through that.
- **DU1's three misfits.** They are real against QI1's numbers, and DU1 has taken all three as its own to mend. South: QI1's stone ends 1.8 m south of the middle, DU1's water goes on to 6.3 m. Sides: the sheet's lip comes in to about 2.75 m, DU1's water is 3.55 m wide each way. Colour: the high wave is close to the blue of the wall of water. QI1 needs no change.
- **JB1-D5, the green half-round: not QI1's.** `joined.txt` lists the wires in build b-0d357857aa24 and `qi1` is not among them. The seal's stills from the walk show the bare rock and the old white disc, which agrees. QI1 also makes no dome. The likeliest source is the frog: the shape stands about where the frog is, (4.6, -28.8), and the frog's line "wake me at..." hangs over it. That is a guess from a small still; it goes to IN1. I could not make out the string of yellow lights as a thing at the pool's rim.

## The sheets

- `pool-plan.jpg`: a bare page with stand-in figures: warm uneven slabs round a clear pool, a red sweep on the west, a long pale fold planted red, a dark wet edge. It bears out the notes on the pool.
- `seal-plan.jpg`: warm crooked slabs turning to square grey ones before the disc, rows of faint marks on the face where the light crosses, and words that read clearly over it. It bears out the notes except that the squares stay grey after the win. The sweep does read as a stain, as the notes fear, and the flat folds beside the seal read as plain grey boxes.

## The owner's standing points

Nothing here speaks, takes Mira, advances the story or puts anything on the screen. The tiers draw the same picture; Low only gets a coarser sweep picture and cheaper water. No third-party asset is added. No secret was found.

## Not verified

- That anything here compiles or runs today; I rely on the worker's log of about 01:00.
- The islands in the game: light, post, moving water, flicker between the slabs and the rock, feet on the slabs.
- The cost, above all the pool floor's shader on phones: it is the same on every tier and was never timed.
- Defect 1 is worked out by hand, not walked.
- Whether IN1's wire still leaves QI1's places as they were, after any later change.

## Second reader

By reading only. No program was started.

1. **The pool's west side nearly closes (`src/city/quiet-isles.ts:258`): holds.** Worked out again from `facade.ts:75-80` and `inward-place.ts:346`. The high bank's solids at .824 to 1.076 half-turns lie inside the small walk circles, so each lays a mound along its circle's edge. The mounds' tails stop his centre out to about 5.0 m near angle .986; the fold's lip solids stop him from about 5.16 m. About .15 m is left. The guard `extraFloor` is set only under `labId === 'crossing'` (`main.ts:1133-1140`), so it does not help here. Not walked.
2. **His squares stay grey after the win (`quiet-isles.ts:128`, joints `:152`): holds.** `tone.lerp(flat, his)` puts the grey into the vertex colour; `uThaw` only takes off the shader's own mix. The sheet's "after it has given way" picture shows grey squares; only the sweep and the plants change.
3. **A restored open seal never thaws (`src/city/play-return.ts:55`): holds.** `thaw` is called nowhere in `src`, and in one line of `qi1-wire.py` (line 44, inside `win()`). SV1's text for `restoreOpen()` (its notes, lines 34 and 114) leaves it out. The mend in `openBeyond()` is sound: `win()` reaches it through `onWon` (`play-guesses.ts:46`), and both restore ways call it.

## Staging risks

- `src/city/quiet-isles.ts`: line 6 imports `COURT_GROUND` from GP1's new `src/worlds/first-words-ground.ts`. That file has no imports. Commit it before or with this one, or the type check of the commit fails.
- `src/worlds/first-words-quiet-isles.ts`: none. Its two imports are in files with no open changes.
- All other imports of `quiet-isles.ts` (`styled-water`, `glyphs`, `court-paint`) are in committed text. `court-paint.ts` has an open diff, but it only removes three lines of the shore trees and touches none of the names used.
- `tools/probes/qi1-page.ts` and `qi1-copy.sh` need IN1's files to run. `tsconfig.json` covers only `src`, so they cannot break the type check.
- No known file carries QI1's lines, and there is no line-ending change to worry about.

## Missed

- `tools/probes/rd1-split-wire.py:44`: RD1's shortcut to the seal's opening also calls `openBeyond()` without `win()`, so the ground would stay grey there too. The same mend covers it. (Note, does not hold the landing.)
- `src/city/quiet-isles.ts:12` area and `src/worlds/first-words-quiet-isles.ts:10`: the data file's own comment says "When the seal gives way the colour comes back". That is not true of the squares until defect 2 is mended. (Note.)
- JB1-D5: not QI1's; I agree. `joined.txt` has no `qi1` in its wires. In `quality/jb1/walk-844-rest-2.jpg` (s-37 to s-40) the green dome stands where the frog stands (4.6, -28.8). The "string of yellow lights" looks like the foot of Zip's own ring: the same row of dots lies at his feet in s-37, and in the older ts4 still on QI1's seal sheet, where there is no dome. So the ledger's second note joins two things. What makes the dome was not found by reading.

The wire script was read for a value used before it is made: none found. HN1's wire also edits `inward-place.ts`, at another place; the two do not meet.

DU1's three misfits (south, sides, colour) are in DU1's notes, lines 39 to 44, as DU1's own to mend. QI1 needs no change for them.

**Final verdict: land with notes, together with or after GP1's `first-words-ground.ts`; mend the three defects before the wire goes into the game.**
