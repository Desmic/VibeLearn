# QM1: review for landing (24 December 2026)

**Verdict: land with notes. It must land together with WL1, WK1 and CM2.** Their lines share hunks, and in places single lines, with QM1's. Nothing found stops the landing. One mend for the next round: a grave word still shrinks when the player says "smaller".

By reading only. Nothing was built or run.

## What I read
- `TASK-QM1-NOTES.md`, `docs/briefs/task-QM1.md`, `_scratch_review/qm1/report-batch2.txt`.
- Whole diffs of the 12 source files whose marks name QM1, and of `tools/probes/qm1-make.mjs`.
- For the dependencies, the diffs of `kit/utter.ts`, `first-words-lexicon.ts`, `kit/letter-creature.ts`, `first-words-made.ts`, `kit/compile.ts`, `kit/lens-glide.ts`, `kit/marks.ts`, `facade.ts`.
- The working copies of `play-making.ts`, `play-rows.ts`, `play-loss.ts`, `play-guesses.ts`, `play-ctx.ts` whole; `play.ts` and `play-page.ts` in large part.
- The new probes `qm1-b2.mjs` and `qm1-b2.sh`.

## Files safe to stage whole (every hunk is QM1's)
| File | What it holds | With the other tasks' lines absent |
|---|---|---|
| `src/city/play-guesses.ts` | @@ -133: a tapped ghost word goes on the say line, no longer sends | compiles and works alone |
| `src/city/play-loss.ts` | @@ -1, @@ -39: a line the guard is quiet about is closed, not set in white letters. The unmarked import is part of it | alone; `guardOf` is committed |
| `src/city/play-page.ts` | @@ -18, -39, -71, -105, -125: a still word does not chase the page; the scene keeps his eyes; page size and height. The unmarked lines are part of it | alone |
| `src/city/play-problems.ts` | @@ -1, -129, -261, -300, -311: bird in the air, frozen light, gap reach 2.5, pale mark. The unmarked line drops the unused `HOLO` import | alone; `stirMade` and `MADE_MOVES` are committed |
| `src/city/play-rides.ts` | @@ -40: `$.sight` | needs QM1's own `sight` in play.ts and play-ctx.ts |
| `src/city/play-rows.ts` | @@ -45: still body for the ghost of a row | needs QM1's own fifth argument of `creatureFor` |
| `src/worlds/first-words-play-making.ts` | @@ -30: two town lines moved to a list `alive` | alone |
| `src/worlds/first-words-play-problems.ts` | @@ -17: lily reach 1.6 to 2.1 | alone |
| `tools/probes/qm1-make.mjs` | @@ -22: a longer window for the gaps | alone |
| `tools/probes/qm1-b2.mjs`, `qm1-b2.sh` | new probes | alone |

## Files shared with other tasks
These three can go in whole only when QM1, WL1, WK1 and CM2 are all cleared.

**`src/city/play-making.ts`**
- QM1 alone: @@ -24, -32, -48, -71, -164, -174, -254, -265.
- Mixed QM1 and WL1: @@ -5 (`bodyOf` is QM1's, `Spot` WL1's), @@ -109 (makeCreature; the same lines carry both), @@ -148 (`twin` is QM1's, the placing WL1's), @@ -198 (start of `act()` is QM1's, `kept` WL1's), @@ -231 (one line carries both).
- @@ -109 also needs WK1's `still` option. @@ -164 (`made`) calls `$.isGrave`, which is WL1's line.

**`src/city/play.ts`**
- QM1 alone: @@ -113, -264, -282, -368, -420, -512, -573, -588, -675.
- Mixed QM1 and WL1: @@ -78 (the getters: `twin`, `sight` are QM1's; `spanning`, `isGrave`, `placeWhole`, `noteAt` are WL1's; no line is marked).
- Mixed QM1 and CM2: @@ -219 (tickLow and `twin`/`tickWarm` are QM1's; `detail` and `MAKING.arrive` CM2's), @@ -246 (`bothFrom` and the small move are CM2's; the flier's circle, AS1-R38, is QM1's).
- CM2 alone: @@ -310. WL1 alone: @@ -1, -145, -172, -546, -635.

**`src/city/play-ctx.ts`**
- @@ -92 (`sight`) is QM1's. @@ -80 is mixed: `twin` is QM1's; `near`, `far` and `arrive` type CM2's move.
- @@ -6 and @@ -70 are WL1's, without a mark.

**`src/city/play-place.ts`: not QM1's.** Its one "QM1" is a defect number (QM1-D2) inside WL1's line. It goes with WL1.

No diff shows a whole file changed by line endings only.

## What it depends on
- **WK1.** `letterCreature({ ..., still: true })` at `play-making.ts:118`: the option `still` is only on WK1's added lines in `src/kit/letter-creature.ts`. Without it the types fail. `graveOf` (`first-words-lexicon.ts`, WK1) is needed through `isGrave`.
- **WL1.** `$.isGrave` (`play.ts:189`), used at `play-making.ts:123` and `177`; `$.placeWhole`, `$.noteAt`, `$.spanning` and the second argument of `placeAsk` stand on the same lines as QM1's.
- **CM2.** `detail.near`, `close.far` and `MAKING.arrive` in `play.ts`; QM1's types for them are in `play-ctx.ts`.

## The points I was asked to check
- **QM1-R1:** in the code (`twin`, `tickWarm`). The report gives 1031 to 636 ms at 844x390; the rest is unexplained.
- **WK1-R7:** in the code (`dropLetters`, letters of any script).
- **QM1-R2, WK1-R2:** `act()` looks for another thing within 9 m (`play-making.ts:222`). The fan still offers the words within 6 m (`play-guesses.ts:77`). Not seen running.
- **PL1-R4:** the start point is 2 m behind him at the shut door (`play.ts`, `placeWord`). By the report the row's end is still behind the flower bed.
- **QM1-D3:** open. CM2's small move, capped at the player's own distance, is meant to answer it. Not seen.
- **Grave words:** made once, at full size, as still lettering, with no sound, burst, joy or line. Size, tiny, glow and count are set aside (`!grave`), and WL1's `whole` stops the shrinking to fit. The eyes go only with WK1's option. **One way is left open: defect 1.**
- **SB3's ghost:** the sending line is gone. The swap at `play-guesses.ts:134` still sends, by the supervisor's decision.

## Defects
1. **Fix next round. `src/city/play-making.ts:221-236`.** `act()` holds back "many" and "ride" for a still word, but not "smaller". Say "grief", then "smaller" (or "tiny", "little", "shrink"): the word shrinks to 0.35 of its size with a pop, and again each time. The rule says a grave word is never made smaller. Mend: leave when `a === 'smaller' && $.isGrave(t.word)`.
2. **Fix next round (known). `src/city/play.ts`, `placeWord`.** At the shut door "open the door" lays a row whose end is hidden by the flower bed (OPEND at 844, OPENDO at 1920, by the task's own report).
3. **Nit. `src/city/play.ts:372-447`.** With CM2's move, `frameShots` always returns before the older choice of sides for a made thing. That older part no longer runs, and QM1-D1's mend (the `pitch` line) and the one-side-a-frame choice sit in it. QM1-D1 must not be called mended by that line.
4. **Nit. `src/city/play-making.ts:53` and `187`.** Two word lists of this game (painted last words; living things) stand in code, not in `src/worlds`.

## Story and lines
- No new spoken line and no reworded one. "Does it bite?" and "Oh, it has eyes." are only moved, and are now said of living things and letter creatures only.
- New behaviour for the owner to see: after a grave word Zip's head stays turned to it until he is walked half a metre, something else is made, or a scene begins.

## Not verified
- Batch 3, CM2's move and the ghost trial have never been built or seen, by the task's own word: only a type check at 00:37.
- Batch 2 was seen in a build from before the split, not in these files.
- "many" with a dragon near at 844; a house or two kites as the first word; the grave words; the gravestone as first word and after "bigger".
- "leaf" at the lily; full moon, top hat, beach ball, christmas tree as pictures. No sound was judged.
- I did not open the sheets.
- I could not see the committed text itself, only the diffs against it.
- No secret was seen in what I read.

## Second reader

By reading only. Nothing was built or run.

1. **Holds.** `play-making.ts:221-236`, "smaller" on a grave word. Line 222 stops only `many` and `ride`; line 229 then takes `was * smallerTo` (.35) with no test for a grave word, and line 240 plays the pop. "tiny", "little" and "shrink" said alone do the same (`PLAY_ACTS`).
2. **Holds, on the task's own report.** `play.ts` `placeWord`: the places are counted from 2 m behind him at the shut door, and nothing there knows of the flower bed. I cannot see the result by reading.
3. **Holds.** `play.ts:361-370`: `frameShots` returns inside `if (!detail.close)` (all paths but the one that sets `close`) or inside `if (detail.close)`. Lines 372 to 447 cannot be reached, so the QM1-D1 pitch line (425) does nothing.
4. **Holds (nit).** The two word lists are in code at `play-making.ts:53` and `:187`.

The special points, against the code:
- QM1-R1: `twin` and `tickWarm` are there. WK1-R7: `dropLetters` takes letters of any script. QM1-R2 and WK1-R2: 9 m in `act()`, 6 m in the fan. PL1-R4: partly. QM1-D3: open; CM2's move is capped at the player's own distance.
- SB3: the sending line is gone. The swap at `play-guesses.ts:134` still sends, as decided.
- Grave word when made: `!grave` on glow, tiny, size and count; `whole` in `placeWhole`; no eyes through WK1's `still`. True at the making, but see "Missed".

## Staging risks
- `play-guesses.ts`, `play-loss.ts`, `play-page.ts`, `play-problems.ts`, `play-rides.ts`, `play-rows.ts`, `first-words-play-making.ts`, `first-words-play-problems.ts`, `qm1-make.mjs`: every added line is QM1's. No whole-file line-ending change. Their imports (`guardOf`, `stirMade`, `MADE_MOVES.bird`) are in committed text.
- `play-rides.ts` and `play-rows.ts` need QM1's own lines in `play.ts`, `play-ctx.ts` and `play-making.ts`. If those three wait, these two wait. `first-words-play-making.ts` must also go with `play-making.ts`: alone, the two `alive` lines are never said.
- `play.ts`, `play-ctx.ts`, `play-making.ts`: whole only with WL1 (and its `play-place.ts`), WK1 (`letter-creature.ts`, `first-words-lexicon.ts`) and CM2. I agree with the first reviewer.
- `tools/probes/qm1-b2.sh` does not stand alone. Its last run calls the part `snag2` of `pl1-look.mjs`, which is only on unlanded, unmarked added lines there (PL1's follow-up). Without them that run stops with an error. The game is not touched.

## Missed
1. **Fix next round. `src/city/play-making.ts:183` with `src/first-run.ts:322`.** `made()` calls `onFirstMade` for a grave word too, and the run answers with `express('delight', .35)`. Say "grief" as the first word: Zip looks delighted for about 3 s. The review says there is no joy from Zip. Mend: a grave word does not ask for the delight.
2. **Fix next round. `src/city/play-making.ts:185` with `src/first-run.ts:324`.** `onMade` is also called for a grave word, and the court's people are offered it: in `src/court-scene.ts:309-317` somebody sitting near what was made stands and claps. Say "grief" near a sitter in the powerful minutes. Mend: not called for a grave word.
3. **Fix next round. `src/city/play-loss.ts:45`.** A half-typed grave word is set in white letters by `letterCreature` with plan `wings` and no `still`, so it has eyes. Have "grief" on the open say line when the Warden comes: `run/warden.ts:161` keeps it, `:200` puts it back, `lose()` draws it. QM1 edited the line above; the guard is quiet only about self-harm.
4. **Nit. `src/city/play-loss.ts:91`.** `settle()` brings every made thing down to .32 of its size for the Warden's scene, a grave word too.

1, 2 and 4 were so before QM1; none makes the game worse than what is committed. The state paragraph should not say that a grave word comes without any joy or answer.

## Final verdict
Land with notes, together with WL1, WK1 and CM2.
