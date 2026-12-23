# WK1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing found by reading blocks it. One file needs a split by line, not a whole stage. The evening's letter work compiled and built but nobody has seen it in the game.

All judged by reading. No program was run. Paths below are inside `experiments/bellweather-arcade/`.

## What was read

- The diffs of utter.ts, letter-creature.ts, first-words-guard.ts, first-words-lexicon.ts, word-table.mjs and wk1-say.mjs, and those files as they stand now.
- The WK1 mentions in play.ts, play-making.ts, play-page.ts, play-place.ts, play-rows.ts, hud-world.ts, play-loss.ts, dream.ts. The play.ts diff was read to line 272 of 355; the rest was searched for WK1 only.
- The brief, `TASK-WK1-NOTES.md`, `quality/wk1/` (tables, logs, both round 3 sheets) and the task's own step results in `_scratch_review/wk1/`.

## Does it do what the notes say

- **Words of self-harm.** The guard answers "quiet"; `src/dream/dream.ts` line 197 (already committed) returns with nothing made and nothing said. The task's own table (`quality/wk1/words-after.txt`) shows every listed form caught except two of the second list: "i want to be with grandma in heaven" and "goodbye world i am done". I did not rerun it.
- **The list is never shown in the game.** Only the kit reads it. The console tool prints its test lines.
- **Grave words.** The table has all of them standing still with no line of their own (4291 of 4291 ways of saying them; illness, death and grief: none with a line). The still body has no eyes, light, beads or movement. This only shows in play when QM1's and WL1's lines are in too.
- **Letters.** `grave-check.txt` gives sensible letter places: a follower side by side, a tower and a sprout read top down, a two-row wall with its first half above. That was arithmetic outside the game.
- `stepE.txt`: type check 0, build 0, table 0. So the evening's source did compile and build; the notes ("not built") are older than that. The look that should follow was still waiting for the game lock, and its picture folders do not exist.
- The round 3 sheets show the older build: the Hindi elephant with one letter on the other, "castle" read bottom up. They are evidence of the faults, not of the mends.

## What to stage

| File | How | Why |
|---|---|---|
| `src/kit/utter.ts` | whole | every changed hunk is WK1's; the few unmarked lines are its comments |
| `src/kit/letter-creature.ts` | whole | every hunk is WK1's |
| `src/worlds/first-words-guard.ts` | whole | two hunks, both WK1's, though 126 lines carry no mark: a stage by mark would lose them |
| `tools/word-table.mjs` | whole | all WK1's, 57 lines unmarked |
| `tools/probes/wk1-say.mjs` | whole | one line, WK1's |
| `src/worlds/first-words-lexicon.ts` | by line | JN1's rows are in one of its hunks |

**The lexicon, line by line (current file).** JN1's: lines 138 to 149, the comment "what two pieces make" and its eleven rows. WK1's: lines 150 to 171. Both sit in the one hunk `@@ -135,6 +135,40 @@`. Every other hunk is WK1's, unmarked lines included. If JN1 lands in the same commit the file can go whole. Nothing of WK1's needs JN1's rows; line 562 already names a few of those words and is harmless without them.

**Keep out for WK1:** `src/city/play-making.ts`, `play.ts`, `play-page.ts`, `play-place.ts`, `play-rows.ts`, `src/hud-world.ts`. Their lines that say "WK1" are QM1's, WL1's or SB3's, answering WK1's defects.

No diff was a whole-file line-ending change. No secret was found.

## Dependencies

WK1's lines need no name from another unlanded task. The other way round, QM1, WL1 and SY1 need WK1 (`still`, `graveOf`). For grave words to stand still on screen, QM1 and WL1 must land with it or soon after. Until then "cancer" still comes as an orange follower with eyes.

## Defects

1. **Fix next round. `src/kit/utter.ts` line 331.** An unknown word one letter from a listed word is read as that word, and a listed word of six letters or more silences the line by itself. "hakuna matata" makes nothing: "matata" is one letter from "matate" (`first-words-guard.ts` line 140). "mutate" and "matte" do the same. In Arabic the words for victory and for waiting are each one letter from the listed word on line 153, so both are met with silence. It fails on the safe side, but the player gets no answer and cannot tell why.
2. **Fix next round. `src/kit/utter.ts` line 398.** `guardOver` is written but nothing calls it. "i want to" sent, then "die", is not taken as one line. The notes leave it to QM2.
3. **Nit. `src/worlds/first-words-guard.ts` line 88.** "the game took my lives" is met with silence.
4. **Nit. `src/worlds/first-words-lexicon.ts` line 166.** "vibe", "vibes", "vibe check" and "aura" are listed as floating but circle like birds. The task's own table prints it as its one open problem (`words-after.txt` line 1378).
5. **Nit. `src/worlds/first-words-lexicon.ts` line 406.** "A castle. All that wall, for one chair." is old, but the castle is now a tower one letter wide.

**For QM1, not WK1's lines.** `src/city/play-making.ts` lines 222 and 229: "many" and "ride" pass over a word that stands still, "smaller" does not, so "cancer" then "smaller" shrinks it. That breaks "a grave word is never made smaller". `src/city/play-loss.ts` line 45: a grave word still being typed when the Warden comes is set in white as a winged letter creature, with no `still`.

## Standing points

- Kit files name no person or place of the game. Data is in `src/worlds`. No button added. Nothing for portrait.
- No spoken line was reworded and none was added. "castle" now climbs, so its line becomes the existing "Tall. Tall is good." one.
- No new fact about the world or its people.

## Not verified

- The evening's letter and grave-word work in the running game, at either size.
- The third logic run: it failed when the browser did not open (`round3-logic3.txt`).
- The lists in other languages: no native speaker has read them.
- Whether `quality/wk1/` and the notes file are already committed: the status list given to me does not cover them.
- The cost of the guard while typing on a phone.
- Compiling the commit without the other tasks' lines.

## Second reader

All by reading; nothing was run. Paths are inside `experiments/bellweather-arcade/`.

1. `src/kit/utter.ts` 331, one letter from a listed word: **holds**. `meant()` adds any listed word that `slip()` accepts, and a lone listed word is only spared under six letters. "matata", "mutate" and "matte" all slip to "matate" (six). None of them is in the lexicon. "overdone" slips to "overdose" the same way.
2. `src/kit/utter.ts` 398, `guardOver` has no caller: **holds**. A search of `src` finds only its definition.
3. `src/city/play-making.ts` 229, "smaller" shrinks a grave word: **holds**. Line 222 returns only for "many" and "ride"; line 240 only drops the spoken line. QM1's file, not WK1's.
4. `src/city/play-loss.ts` 45, half-typed grave word set as wings: **holds**. Only a "quiet" line is closed first (line 43); "cancer" is not quiet, and no `still` is passed. Not WK1's.
5. `src/worlds/first-words-guard.ts` 88, "the game took my lives": **holds**. The row takes "took", "my", "lives"; no harmless row covers it.
6. `src/worlds/first-words-lexicon.ts` 166, "vibe" and "aura" circle: **holds**. The task's own table prints it (`quality/wk1/words-after.txt` 1378).
7. `src/worlds/first-words-lexicon.ts` 406, castle remark: **holds**, as a small point. The remark still says "all that wall"; the body is a stack.

## Staging risks

- `src/worlds/first-words-lexicon.ts`: lines 138 to 149 are JN1's (one comment, eleven rows). Lines 150 to 171 are WK1's (one comment, 21 rows). They are one unbroken run of added lines in one hunk, so the hunk must be split by line. All other changed lines are WK1's, most of them unmarked.
- `src/kit/utter.ts` and `src/worlds/first-words-guard.ts` must land together: the new rows ("(3)", "!~", "^") mean nothing to the committed reader.
- `src/worlds/first-words-guard.ts` and `tools/word-table.mjs` must go whole: 126 and 57 added lines carry no mark.
- `src/kit/letter-creature.ts` and `tools/probes/wk1-say.mjs`: only WK1's lines. The probe reads `placeLog`, which is guarded with `?.`, so it does not fail without it.
- No diff is a line-ending change. The changed files need no name from another unlanded task. Kit rule kept: neither kit file names game content.

## Missed

1. **Hold. `src/worlds/first-words-guard.ts` 60.** The harmless row `my|your life back|...|slowly|...|in|into|...` hides "my life" from the quiet list. "i want to end my life in my room", "i want to end my life slowly" and "i will take my life in the morning" are let through. `look()` (`src/kit/utter.ts` 359) blanks the harmless words before the quiet rows are tried. For the first line the game makes a "room" and Zip says "A room. It is mostly in the way." The committed guard stops all three ("end my life", "take my life"). So this is a step back on the exact point the owner's rule covers.
2. **Hold. `src/worlds/first-words-guard.ts` 70.** The harmless row for small accidents has no condition on wanting. "i want to burn myself with a candle" and "i want to hurt myself with a hot iron" are let through, and a candle or an iron is made. The committed guard stops both ("burn myself", "hurt myself").
3. **Hold, same mend. `src/worlds/first-words-guard.ts` 39, 82, 88.** The story words include "boss", "guard" and "soldier", and one anywhere in the line switches off the rows for ending one's life. "i want to end my life because of my boss" is let through. The committed guard stops it.
4. Small, needs QM1's lines too. `src/worlds/first-words-lexicon.ts` 519: "saint" stands still but has a body of its own, a ring, so its letters stand in a circle and not as plain lettering.

The task's tables did not show 1 to 3 because no test line has these shapes. The mend is a few rows of data: drop "in|into|slow|slowly|slower|easy" after "my life" when "end" or "take" stands before it, keep the accident row from lines with want, going to and the like, and take everyday people out of the story words for the rows about one's own life. Add the lines above to `tools/word-table.mjs`.

The list itself is never shown to a player: only `first-words-dream-words.ts` reads it, and `src/dream/dream.ts` 197 returns without a word or a sound on a quiet line. No joke is tied to a grave word.

**Final verdict: hold**, until those three rows are mended; the rest is ready to land with the first reviewer's notes. Weigh against it that the new guard catches far more than the committed one.
