# PB1: review for landing (24 December 2026)

**Verdict: land with notes.** The one change a player meets (the old stone gone) is small and sound by reading. The rest is code nothing calls yet. The wire script still has the fault JB1-D1: do not run it again before line 83 is mended.

## Read and looked at

- `TASK-PB1-NOTES.md`, `docs/briefs/task-PB1.md`, `_scratch_review/pb1/report-1.txt`, ledger row JB1-D1.
- Whole: `gap-way.ts`, `way-out.ts`, `gap-edge.ts`, `first-words-way-out.ts`, `pb1-wire-split.py`, `pb1-wire.py`, and the smaller probes.
- The diff of `speech-puzzle.ts`. Beside them, the play files the wire writes into: `play-rides.ts`, `play-problems.ts`, parts of `play.ts`, and `letter-blocks.ts`.
- Pictures: none. A search of `quality/pb1/` finds no file, and the notes name no sheet. PB1's own report says the work "HAS NEVER RUN" and that there are no stills.

## Files

Safe to stage whole:

- `src/speech-puzzle.ts`: one hunk, `@@ -48,9 +48,11 @@`, all PB1's. No mixed hunk. The test of the address is the same as `runMode` in `story.ts` line 174. `PILOT_STONE` is still exported; the mesh and the eye still exist, so the tick that scales the eye does not break.
- `src/city/gap-way.ts`, `gap-edge.ts`, `way-out.ts`, `src/worlds/first-words-way-out.ts`: new, wholly PB1's. They import only `sfx`, `glowTexture`, `Body`, `Block`, three.js and each other. The names I followed are in committed text.
- `tools/probes/pb1-*` (eight files): tools. Both wire scripts refuse to write outside `_scratch_review`. `pb1-wire.py` is for the play before the split and is only history now.
- `TASK-PB1-NOTES.md`, `docs/briefs/task-PB1.md` if not committed already (they are not in the status lists I was given).

Not PB1's, though it names PB1: `tools/probes/jb1-glue.py` (JB1).

## Defects

1. **Fix before the wire runs again.** `tools/probes/pb1-wire-split.py` line 83 still writes `ground: $.g`. `play.ts` line 96 calls `buildRides($)`, and `g` is made at line 104. A copy wired by this script stops at its start with "Cannot access 'g' before initialization" (JB1-D1). `gap-way.ts` is already right: it asks for a function (line 11) and calls it only in `frame`. The mend is one word in the wire: `ground: () => $.g()`. So far it lives only in JB1's joined copy.
2. **Next round.** `src/city/gap-edge.ts` lines 71 to 79: once he has stood still at the edge for about two seconds the lens is wholly the edge's own. Only his walking (line 71) gives it back. By reading, a player who stands there and turns the view sees nothing move until he takes a step.
3. **Next round, with WL2.** `src/city/way-out.ts` lines 93 to 100 hang the star dent and the two strips of light on the old door's leaf. `way-door.ts` line 67 hides that door. In a build with both, the dent, the strips at the 10 s help and the light a star throws round the door are not seen.
4. **Nit.** The dark's curtain shuts x -9 to 9 from z -6.3 to -4.6 (`first-words-way-out.ts` line 33) and is drawn as two more large smoke volumes on every tier. Its cost was never measured.

## Is it still a puzzle?

Mostly yes. Nothing here opens a place. A known idea does half, and insisting never gives in. The help is wind, light and birds first, then a passer-by at 60 s.

Two points for the owner:

- At 60 s the passer-by's words come close to the answer: "Old Teo used to carry a lamp through there" lends "lamp", which opens the dark; "There's a tiny gap under that door" lends "tiny", which opens the door. The player must still say it.
- At the gap any word of five or more letters he lacks still makes the crossing, and the hop plays itself (`WAY_OUT.gap.hop` is true). PB1's notes say so. This is the weakest of the three.

## Lines and facts

No voiced line was reworded in PB1's files. None of PB1's new lines is known to have a clip; the notes say so outright for the four said when the wind turns him back.

## Could not verify

- Nothing of the way out has been seen or heard: motion, sound, the lens, the curtain, true speed, whether a new player understands it.
- PB1 reports 0 type errors on its wired copy. I ran no type check.
- BP1-D2, BP1-D4 and PL1-D2 are answered in code only. The rail across the doorway stays shut in the checkout until the wire's lines land.
- The wire's many text matches were not checked one by one against today's play files and the scripts that run before it.
- Line endings of the new files.

## Second reader

By reading only. Nothing was run, built or type-checked, and there are no pictures of this work to look at.

- **Wire line 83 (JB1-D1): holds.** `pb1-wire-split.py:83` still writes `ground: $.g`. `play.ts:96` calls `buildRides($)`; `const g` is at line 104. `gap-way.ts:11` and `:39` are right: a function, called only in `frame`. The mend is not made in the wire. When it is made, `jb1-mend.py` stops with "found 0 times", so its row must go in the same change.
- **The lens at the edge: holds.** `gap-edge.ts:71` looks only at his speed, and `:78-79` sets the lens from fixed numbers. At k = 1 nothing of the player's own view is left, so turning it shows nothing until he walks. It needs the wire to happen.
- **The dent and the strips of light: holds.** They are children of the old leaf (`way-out.ts:98-99`), and `way-door.ts:67` sets the whole old door invisible. It needs both PB1 and WL2 wired. The petals and the bird at the door are not on the leaf and still show.
- **The cost of the curtain: holds as a nit.** Two boxes about 14.1 m by 7.5 m by 1.7 m, ten steps with two noise reads each, on every tier (`first-words-way-out.ts:33`, `way-out.ts:73-80`). No number exists. The code does not prove it is slow.

## Staging risks

- `src/speech-puzzle.ts`: clean. One hunk, every added line marked PB1, no line-ending change. The test of the address matches `story.ts:171` and `:174`.
- `gap-way.ts`, `gap-edge.ts`, `way-out.ts`, `first-words-way-out.ts`: they import only three.js, `sfx`, `glowTexture`, the types `Body` and `Block`, and each other. The `sfx` calls and `glowTexture` are not in the added lines of the unlanded diffs of `sfx.ts` and `letter-creature.ts`. No dependence on another unlanded task was found. The four go together.
- `docs/briefs/task-PB1.md`: the first review says it is not in the status lists. It is: `status.txt` line 7, changed (" M"). No diff of it was prepared, so I read the file but could not see what changed. Look at its diff before staging.
- `TASK-PB1-NOTES.md` lies outside the folders the status list covers. Check whether git knows it.
- `pb1-wire-split.py` lands as a tool with a known fault. Do not run it before line 83 is mended.
- No key, token or address was seen in the files read.

## Missed

None of these reaches a player until the wire runs. All are for the next round.

1. **Grave words are played with for laughs.** `way-out.ts:218` (`wrong`) takes any thing. `play-making.ts:191` asks the places about grave words too (the ones WK1 and QM1 keep still and silent). In a wired copy, "cancer" or "coffin" said at the dark is swallowed, thrown out with a boing, and Zip can say "Not to its taste."; at the gap it may fall with "...Still going." `wrong` has no test for such a word, and `WayOutNeeds` gives it none.
2. **More than twelve things at the gap are never cleared.** `way-out.ts:163` moves only the first 12 members, but `:174` and `:178` clear the thing only at the last member of all. Numbers go to 24 (`first-words-play-making.ts:21`). "Twenty anvils": twelve fall and stay hidden for good, eight stand there, and the thing still counts.
3. **The help shows answers well before 60 s.** The first review calls the early help "wind, light and birds". At 25 s a bird flies over the door and away behind it (`way-out.ts:105`, `:194`), which is the door's `latch` answer. At 25 s six birds cross the gap in a line (`:196`), which is its `flock` answer. At 10 s a small light pushes the dark's smoke back (`:193`), which is its `light` answer. The player must still say the word, so nothing is solved for them. The owner should know it is shown, not only hinted.

## Final verdict

Land with notes: the one live change is sound by reading and the rest is not called yet; mend the wire, the grave words and the count of twelve before the way out is wired in.
