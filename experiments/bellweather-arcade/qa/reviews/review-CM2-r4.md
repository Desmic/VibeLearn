# CM2: review for landing (24 December 2026)

**Verdict: land-with-notes.** The camera files can land on their own. CM2's lines in `src/city/play.ts` and `src/city/play-ctx.ts` must land with QM1. No defect found blocks landing.

None of the five last mends has been seen on the running game: CM2-D4, D5, D6, D7 and the thinner mist. Their sheets (`quality/cm2/r4-fault-*.jpg`) show the faults, not the mends. The notes say the same.

## What I read
- The notes, the brief, every diff whose INDEX line names CM2 (of `hud-world.ts` only the hunk list and its CM2 line), and the three diffs of CM2's known probes.
- `close-in.ts`, `lens-glide.ts` and `occluders.ts` whole. The parts of `main.ts`, `court-scene.ts`, `play.ts`, `play-making.ts`, `dream.ts` and `facade.ts` around the changes.
- The probes `cm2-both`, `cm2-rate` and `cm2-shell`. The five r4 sheets, as contact sheets.
- By reading only. Nothing was run.

## Safe to stage whole
- `src/kit/close-in.ts`: every hunk is CM2's; the unmarked lines are part of the same change.
- `src/kit/lens-glide.ts`: all CM2's. The "CM1" on one added line is old.
- `src/kit/half-garden.ts`: three lines, the mist.
- `src/court-scene.ts`: all CM2's. AS1, TS4 and SN1 there are only references.
- `src/occluders.ts`: all CM2's. SM1 there is old.
- `tools/probes/cm2-ground.mjs`, `cm2-walk.mjs`, `cm2-what.mjs` (known files, no marks inside, all CM2's), and the new `cm2-both.mjs`, `cm2-rate.mjs`, `cm2-shell.mjs`.

The three kit files name nobody and no place of this game in what I read of them.

## Stage by hunk
**`src/main.ts`** (UI1, ZM1 and PH1's text in other hunks; no hunk is mixed). CM2's hunks, by their old line:
- `@@ -98`: the `LensGlide` type import. Its only mark is the old "(task CM1)". Without it the type check fails.
- `@@ -596`: `pinT`, `roomPin`, `crowdT`, `crowdUp`.
- `@@ -622`: `pastPier`, `pierAt`.
- `@@ -651`: the pinned lens.
- `@@ -678`: `crowdUp`, `pierLim`.
- `@@ -1128`: `settleFolk`.
- `@@ -1205`: the call of `settleFolk` in `render()`. **It carries no mark at all.** A tool that stages by mark will miss it, and the CM2-R12 mend then does nothing.
- `@@ -1417`: `seeSpeaker`.

**`src/facade.ts`**: `@@ -412` and `@@ -437` are CM2's. `@@ -198` is WL1's. **`@@ -437` carries no mark.** Left out, the pole moves and the sails and their cord stay hanging at the old place.

**`src/city/play.ts`** (QM1, WL1 and others). CM2's one move, laid in by QM1 from `onemove.py`:
- `@@ -219`: mixed CM2 and QM1 (tickLow, the warm twins, the types of `detail`, `MAKING.arrive`).
- `@@ -246`: mixed CM2 and QM1. CM2's lines there carry no mark (`bothFrom`, `far * .6`); the circle's room on the same line is QM1's (AS1-R38).
- `@@ -310`: CM2's block. Its unmarked lines are plainly the same change. The limit `c.far` answers QM1-D3.
- The other places where "CM2" is written (`@@ -264`, `-282`, `-420`) are QM1's work on CM2's findings.
- WL1's lines are in other hunks, not in these three.

**`src/city/play-ctx.ts`**: `@@ -80` is mixed: CM2's types (`near`, `far`, `arrive`) and QM1's `twin`.

## Keep out for this task
- `src/hud-world.ts`: the one CM2 there is a reference in SB3's work.
- `src/run/early.ts`: QM2's. It calls CM2's `seeSpeaker` with `?.`, so either may land first.

## Does it stand on what is committed
- The camera files use no name that only another task's unlanded line adds. `settleFolk` reads `__vlPlay.glide`, which is committed.
- The `play.ts` and `play-ctx.ts` pieces need QM1.

## Defects
None blocks landing.

1. **fix-next-round, `src/main.ts:1455` (`seeSpeaker`).** It turns the player's view and `facadeMoveYaw` at once and does not ask whether he is walking. The walk takes its direction from `facadeMoveYaw` (line 889). Case: the player holds "forward" and somebody behind the lens answers. The same push now points up to about 160 degrees another way, and he turns round. The story's own turn (`ease`, line 1123) refuses while he walks, for this reason. It only happens once QM2's line in `early.ts` is in.
2. **fix-next-round, `src/city/play.ts:282` and `src/city/play-making.ts:178`.** The lens now stays in the player's own view for the start of the first making, and all through it where nothing nearer holds both. These two places still start the "way back" move, with its .5 m rise, whether or not the lens ever left. Case: he makes a kite and opens his line again two seconds later. The lens rises and sinks half a metre for nothing. Line 351 has the needed test (`detail.from`); these two do not. It belongs to the CM2 and QM1 pair.
3. **fix-next-round, `src/main.ts:717` (`pierLim`, the D4 mend).** The kept distance is let go only by walking or dragging. Case: he stands at the closed door with the lens held in, and `seeSpeaker` turns the view, the pinned lens slips round, or a scene sets him elsewhere. The old limit holds in the new view until he takes a step.
4. **nit, `src/city/play.ts:372` to `447`.** The older two-sided shot can no longer be reached: the block before it always returns. `MAKING.answer` is unused, and QM1's mend at line 425 (QM1-D1) sits in the dead part.
5. **nit, `src/court-scene.ts:310`.** "Sharp for 5 s after something is made" starts from `offer()`, which `first-run.ts:324` calls 1.1 s late and only in the first play. A thing made beside a talk after the loss still goes soft.
6. **nit, `tools/probes/cm2-both.mjs`.** See below: it prints numbers and can never fail.
7. **nit, `src/kit/close-in.ts:72` and `:101`.** Two old comments now stand over the wrong thing (`spare`, `flat`).

## The last mends, as far as reading goes
- **D4**: the limit can only shrink while he stands still, so the sawing cannot repeat. Sound, but for defect 3.
- **D5**: no place more than 120 degrees round is chosen. `lens-glide.ts` takes the long way only when the short one is over about 124 degrees, so the 207 degree swing should not come back. The price: with the lens in front of him, some talks will not bring it in at all.
- **D6, D7**: the resting head and the fixed choice are used everywhere the lens is placed, and in the staged shot.
- **Mist**: half as wide, about half as strong, lower. It changes every bed that uses this mist.

**Is `cm2-both.mjs` real?** It loads the real `close-in.ts` as it is on disk and drives it, so its numbers are real.
- D6 and D7 (nodding, swaying head) are truly exercised.
- D5 is not. The widest turn is measured only in the open, where the shorter way is never shut. It does not join the glide, which is what went the long way round.
- It checks nothing against a limit and always ends well, so somebody must read the numbers. The figures in the notes were not re-run.

## Standing points
- No new spoken lines, no reworded lines, no new facts about the world or a person, no new button.
- The bench's lamp and its two sails stand about a metre further along the bench.
- CM2-D4 to D7 have no row in `qa/found-20261222.md`.

## Not verified
- D4 to D7 and the mist on the running game.
- That the type check passes, with or without QM1.
- `seeSpeaker` in play; the one move with QM1's later lines (the runs used CM2's own copy of `play.ts`).
- That the notes' numbers from the probes are right.
- Whether git already knows the notes and the sheets: status.txt does not cover them.

## Second reader

By reading only. Nothing was run. CM2-D4, D5, D6, D7 and the thinner mist have not been seen on the running game by anybody.

1. `src/main.ts:1455` (`seeSpeaker`): **holds.** It guards against a drag, an override, a directed shot and a running hand-over, not against walking. It sets `facadeMoveYaw`, and `move()` (line 889) turns the held push by that. Dormant until QM2's line in `run/early.ts` lands.
2. `src/city/play.ts:282` and `src/city/play-making.ts:178`: **holds.** Both start the way back with `MAKING.over` (.5 m) whenever there is a `detail`, also when `detail.from` was never set. Line 351 has the test. With no turn to make, the glide still adds its rise.
3. `src/main.ts:717` (`pierLim`): **holds.** Only `moveAmount>0` or `dragging` resets it. A view turned by `seeSpeaker`, or a set-down through `cameraUpdate(1)`, keeps the old limit until a step. It is mild: the limit is never under 2.4 m.
4. `src/city/play.ts:372` to `447`: **holds.** The block at 361 to 371 always returns. `MAKING.answer` is only named in a comment.
5. `src/court-scene.ts:310`: **holds.** `madeT` is reset only in `offer()`, called 1.1 s late and only in the 'play' phase (`first-run.ts:324`).
6. `tools/probes/cm2-both.mjs`: **holds.** It loads the real `close-in.ts`, and its spec equals `COURT_CLOSE_IN`, so the numbers are real. It compares nothing with a limit and always ends well. D6 and D7 are exercised. D5 is measured in the open only, without the glide and without the staged side step.
7. `src/kit/close-in.ts:72` and `:101`: **holds.** The comments stand over `spare` and `flat`. Nothing in play.

### Files to land whole
- `close-in.ts`, `lens-glide.ts`, `half-garden.ts`, `court-scene.ts`, `occluders.ts`: no added line belongs to another task. No diff is a whole-file line-ending change. Imports are unchanged. The three kit files name nobody and no place of the game in code.
- `cm2-ground`, `cm2-walk`, `cm2-what`, `cm2-both`, `cm2-rate`, `cm2-shell`: all CM2's.

## Staging risks
- `src/main.ts`: `@@ -1205` has no mark and `@@ -98` only the old CM1 mark. Both must go in by hand. All CM2 hunks there are clean of UI1 and ZM1.
- `src/facade.ts`: `@@ -412` and `@@ -437` go together. `@@ -437` has no mark and uses `at`, which `@@ -412` declares. `@@ -198` is WL1's.
- `src/city/play.ts`: hunks `@@ -219`, `-246` and `-310` need more than QM1. QM1's `tickWarm` in `@@ -219` uses `readFree`, which comes in on the import line of hunk `@@ -1`. That line also imports `graveOf`, which only WK1's unlanded line in `src/worlds/first-words-lexicon.ts` exports (line 193), for WL1's `isGrave`. So as the file stands, QM1, WL1 and WK1 land together, or the import line is split by hand.
- `src/city/play-ctx.ts`: `@@ -80` is CM2's types and QM1's `twin` on neighbouring lines. Same group.

## Missed
1. **fix-next-round, best mended with this landing: `src/facade.ts:443` with `src/worlds/first-words-city.ts:658`.** The two cloth sails on the bench's lamp were hidden on purpose: `OA_PALETTE.hideAt` is `[-4.2, 1.8, 5.6]`, and `city/court-place.ts:162` hides vertex-coloured meshes whose middle is within .6 m of it. CM2 moved the sails to x -6.64, 2.4 m away, so they are no longer hidden. The old toy-like pinwheels are back in the court, close to the first scene. The sheets agree: in `r1-talks-1920` the pole is bare; in `r4-hand-making-talks-1920` (t 61 to 66) and `-844` (t 35 to 39, 76 to 80) red and white sails hang on it. Mend: `hideAt` to `[-6.64, 1.8, 5.6]`. Neither the notes nor the first review says it.
2. **fix-next-round: `src/court-scene.ts:282` with `src/kit/close-in.ts:12` (D5 is not closed on the way out).** The 120 degree limit is asked of the unstaged place. The staged shot then steps the lens to the side, 2.6 m for the man with the glass flowers (`first-words-court-acting.ts:134`) and 1.3 to 1.6 m for the others. At about 2 m from Zip that can add tens of degrees. When the talk ends, the hand-over starts from there; past about 124 degrees `lens-glide.ts:56` may again take the long way round if the short one is blocked. Case: a place chosen near 110 degrees, staged further the same way, with a bed or a person on the short way. By arithmetic; not seen.
3. **nit: `tools/probes/cm2-both.mjs:3` and `cm2-rate.mjs:3`.** They write into and import from `_scratch_review/cm2/game-a/rest`, and `three` is found only through that build copy's `node_modules` link. Once the scratch copy is cleaned up they stop working. `cm2-rate` also needs `cm2-rest.mjs` run first, as its header says.
4. **note: `src/main.ts:1455`.** `seeSpeaker` may turn the view by up to about 160 degrees through the same hand-over, so it too may go the long way round where the short one is blocked. Dormant with defect 1.

Nothing found that must hold the landing.

Final verdict: land-with-notes. The camera files can land now, best with the one-number `hideAt` mend; the `play.ts` and `play-ctx.ts` lines wait for QM1, WL1 and WK1 together.
