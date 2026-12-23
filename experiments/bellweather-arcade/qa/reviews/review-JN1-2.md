# JN1: review for landing (24 December 2026)

**Verdict: land with notes.** The new files can land together with, or after, PT1's two foliage files. Nothing in the game calls them yet: they are wired only by `tools/probes/jn1-wire-split.py`, on a trial copy. The lexicon stays out of this landing. Mend defects 1 and 2 before the wiring goes in.

This review was made by reading only. No type check, no build, no game window.

## What I read and looked at

- `TASK-JN1-NOTES.md`, the earlier review `qa/reviews/review-JN1.json`, the index of changed files, and the diffs of the lexicon, `sfx.ts` and `utter.ts`.
- Whole: `src/city/join-place.ts`, all 14 files of `src/city/joins/`, `src/kit/joins.ts`, `src/kit/merged-parts.ts`, `src/worlds/first-words-joins.ts`, `first-words-foliage.ts`.
- In part: `src/kit/painted-foliage.ts` (the tree builder).
- The play files the wiring touches: `play-rows.ts`, `play-making.ts`, `play-problems.ts`, `play-rides.ts`, `play-loss.ts`, `pieces-place.ts` whole; `play.ts`, `play-page.ts` and `trap-place.ts` only where the anchors are.
- Probes: both wire scripts, both build scripts, `jn1-look.sh`, `jn1-dry.mjs`, `jn1-play.mjs`, `jn1-strip.py` whole. `jn1-joins.mjs` to line 90. `jn1-sheet.py` only its header lines.
- All ten picture sheets in `experiments/bellweather-arcade/quality/jn1/`, part of `joins-first.txt`, the second half of `joins.txt`.

## The special points

**The lexicon.** JN1's lines are 138 to 149 of `src/worlds/first-words-lexicon.ts`: a comment and eleven rows of names. WK1's third round starts at 150. Both sit in one hunk, `@@ -135,6 +135,40 @@`, so it cannot be staged for one task alone. Every other changed hunk in the file is WK1's. No JN1 source file needs these rows to compile. Its notes ask for only 138, 139, 141 and 142 for now.

**The player's own two things.** Yes. The pieces come from the player's wheel. No list of results is offered. A ghost shows the result before it is made, and no text explains it. Zip's 16 lines are reactions.

**Two things with no listed join.** Never silence and never an error. One of 12 general ways joins them, and the last ("built") takes anything. With the ten first, star + kite gives a clear kite with a star inside.

**Grave words.** No row of the table holds one, and the wheel cannot hold one today. But the deeds do act on a grave word that stands nearby: defect 1.

**The oak.** Its crown turns about [0, 2.6, 0], which now lies inside the lower crown (lower boughs start at about 1.7 m). In the court fall nothing is stretched, so nothing should show. Over the gap the trunk is stretched and the crown is held to its shape about that point. By my reckoning the boughs stay inside the trunk and no gap opens, but lower leaves reach back over the last part of the trunk, near where Zip lands. This is arithmetic, not sight. The stills show the older ball-crowned oak. Nobody has seen PT1's oak in this scene.

**The ten of 38 that do not play fully.** Feather, parrot, star that pours, lily pads, frog, pillow, round bird, milky way, snow, brook. They fail quietly: `join-place.ts` line 121 keeps only the acts that are written, so the thing is made and answers places, and only its special act is missing. None is among the ten that land first, so a player meets them only with `?joins=all`.

## Files

Safe to stage whole (all new, all JN1's; paths from `E:/Projects/VibeLearn/experiments/bellweather-arcade/`):

- `src/city/join-place.ts`: builds the ghost and the thing and steps its deeds. Two small bits on lines 126 and 128 carry WL1's mark (the turn of a placed thing); they need nothing of WL1's to compile.
- `src/city/joins/answer.ts`, `count.ts`, `crow.ts`, `flock.ts`, `fold.ts`, `grow.ts`, `hatch.ts`, `more.ts`, `small.ts`, `swallow.ts`, `throw.ts`: the acts.
- `src/city/joins/deed.ts`: what an act is given. `join-sound.ts`: their sounds. `read-row.ts`: reads the player's row.
- `src/kit/joins.ts`, `src/kit/merged-parts.ts`: the rule for joining, and merging parts into few meshes. No game content.
- `src/worlds/first-words-joins.ts`: the table, looks and lines. One line carries AS1's mark; it stands alone.
- `tools/probes/jn1-build-split.sh`, `jn1-build.sh`, `jn1-dry.mjs`, `jn1-joins.mjs`, `jn1-look.sh`, `jn1-play.mjs`, `jn1-sheet.py`, `jn1-strip.py`, `jn1-wire-split.py`, `jn1-wire.py`: tools. The wire scripts write only under `_scratch_review`.

Keep out: `src/worlds/first-words-lexicon.ts` (above).

**Depends on PT1.** `join-place.ts` lines 22 and 23 import `buildPaintedTree` from `src/kit/painted-foliage.ts` and `PF_DETAIL`, `PF_OAK` from `src/worlds/first-words-foliage.ts`. Both files are new and unlanded.

`src/worlds/first-words-cast-sheet.ts` uses names of JN1's table (lines 142 and 143), so whoever lands the cast sheet needs JN1 first.

## Defects

1. **Next round, before wiring. A grave word can be made part of a joke.** `src/city/join-place.ts` line 86: `others()` gives every made thing, and nothing in `src/city/joins/` asks whether a word stands still. State: after the seal the player says "cancer", then makes star + fountain within 12 m. The well (`joins/small.ts` line 15) throws the word in, brings it back many, bigger or smaller, and Zip says "That's not what I put in." The rooster, thundercloud and telephone hop it, the dancing bell sways it, the thrown star can break it into letters (`throw.ts` line 21), the hole can take it if it is small (`swallow.ts` line 14).
2. **Next round, before wiring. The telephone and the well leave things behind when they go in the middle of their act.** `joins/answer.ts` line 25 hangs the receiver on the play's root, and the act gives no `end`. When the telephone is removed or stopped, `join-place.ts` line 153 calls only `end`. State: Zip has just picked up the receiver and the loss comes. `play-loss.ts` line 59 removes everything but the newest thing within about 2 s, and line 56 freezes the newest. The receiver stays in the air, and his look is not let go (`look3`). The same in `joins/small.ts` line 15: if the well is removed while it holds a thing, that thing stays shrunk to nothing and unmoving. The dry run does not catch the first: its loss runs never bring him near, and its "unmade" runs remove the telephone after 14 s, when the call is over.
3. **Nit. No guard if a grave word ever becomes a piece.** `src/kit/joins.ts` and `joins/read-row.ts` do not check for it, and the wiring's `joinBody` (`tools/probes/jn1-wire-split.py` line 47) makes letters without the "stands still" flag that `play-rows.ts` line 48 passes. Bell + that word would hang it with bells. Not reachable today.
4. **Nit. Ghosts are not thrown away.** `join-place.ts` line 118 builds new shapes at every change of the row, and the wheel's clearing does not free them. Turning pieces round for a long time makes memory grow. By reading; not measured.
5. **Nit. `tools/probes/jn1-wire.py` is out of date.** It looks for the play before it was split and gives no `laysBridges`, which `joins/deed.ts` line 19 now requires. It stops without writing. `jn1-build.sh` calls it, so that script fails too.
6. **Nit. The oak's pictures are out of date**, and the names on the wheel half cover the ghost (the notes say so; seen in `play-phone.jpg`).

**A known fault, looked for and not found.** The wire script reads about twenty names of the play while it is being built. In `play.ts` the rows are built at line 693, after `root`, `world`, `loose`, `blocks`, `kinds`, `measure`, `sideOn` and the rest exist. I found no read before its time. The anchors I checked by eye are there.

## The sheets

- `ten.jpg`: the ten first joins in the game, all readable; the sheep is plain balls on stick legs and the oak is the old one.
- `play-pairs.jpg`: bell + cloud and cloud + bell clearly give different things; sheep and Zip overlap in several stills.
- `play-dark.jpg`: a black hole with a fiery rim that ends as one small star, a starry umbrella for the reverse, and an owl very near the lens.
- `play-thrown.jpg`: the thrown star clears the dark, leaves a star-shaped hole in the door and carries him over the gap.
- `play-sky.jpg`: egg, comet, crane, shy star, star bird, dandelion, firework and star tree, mostly pairs outside the ten.
- `play-oak.jpg`: the old ball-crowned oak standing and fallen in the court, and the paper crane carrying him over the gap.
- `play-phone.jpg`: at 844x390 the ghosts read, except the faint star on a string.
- `joins.jpg`, `joins-all.jpg`, `joins-ways.jpg`: Blender drawings of the pairs, all 38 and ten general ways; they are not the game's look.

## For the owner: new lines and facts

- Sixteen lines for Zip: "…Oh no.", "Don't lean on it.", "Who's going to sit on it?", "It's for you.", "It thinks it's somebody.", "Sorry! Sorry. That was the small one.", "Nobody asked him.", "Which one of you is flying?", "Wait. Wait—", "Stop looking at me. …No, go on.", "Any minute now.", "All that, and it's ticklish.", "That's not what I put in.", "Leave it there.", "Five more minutes.", "Is somebody home?" None has a voice yet, so none went silent.
- The telephone's call is for the player: Zip holds the receiver out to the lens.
- The town's door has a star-shaped dent before a star is ever thrown at it, and the town closes the hole behind him (`joins.txt`).
- A well gives back what goes in, changed. A star in the dark drinks it. An egg hatches into birds. An acorn becomes an oak at once.

## Not verified

- Nothing was compiled, built or run for this review, and no new line endings were checked.
- The split wiring has been type-checked by the task, never built or played. All game stills come from the older wiring.
- Nothing was seen moving and no sound was heard, by the task or by me.
- PT1's oak in this scene, the oak with RD1's rides, the crane folding at the door, and many acts and general ways in the game.
- The unread parts of `jn1-joins.mjs` and `jn1-sheet.py`.

No secret was seen. A search of the `jn1-` probes and `src/city/joins/` for keys, passwords and addresses found none.

## Second reader

By reading only: no type check, no build, no game. The deeds are not wired into the committed play, so none of the play defects can reach a player from this landing. File paths are under `experiments/bellweather-arcade/`.

1. Grave words are not kept out of the others (`src/city/join-place.ts` line 86): **holds.** The filter tests gone, members and frozen, nothing else, and a newly made word is not frozen. One correction: with QM1's guard in `play-making.ts` `act()` (not landed), the well's "many" does not multiply a grave word; it passes to the newest other thing near Zip. The word is still thrown in, shrunk, and made bigger or smaller, and Zip still jokes.
2. The telephone and the well have no `end()` (`src/city/joins/answer.ts` lines 25-33, `src/city/joins/small.ts` lines 14-25): **holds, narrower than told.** The telephone fails only when it is the newest thing at the loss: it is frozen at once and its receiver stays in the air. If it is not the newest, its own tick puts the receiver back in half a second, before it is removed. The well fails only if it is removed while something is inside it (a thrown star, or the limit on things).
3. `joinBody` makes letters without the "still" flag (`tools/probes/jn1-wire-split.py` line 47): **holds as a note.** No path was found that reaches it today with a grave word.
4. Ghosts are not freed (`src/city/pieces-place.ts` line 137 takes the ghost out and frees only its label; `src/city/join-place.ts` line 118 builds it): **holds as a small note.** The main shapes are shared between ghosts. Only the copied small ones and the threads are new each time. The wheel treats every ghost so today.
5. `tools/probes/jn1-wire.py` is out of date: **holds.** Line 27 looks for the trap's import in `play.ts`; it now stands in `play-loss.ts` line 7. `tools/probes/jn1-build.sh` line 12 calls it, so that build stops with code 3. It stops loudly and writes nothing. `jn1-build-split.sh` is the one to use.
6. The oak's pictures are older than its leaves: **holds as a note.** `quality/jn1/play-oak.jpg` and `ten.jpg` show plain green balls, not PT1's painted leaves. By arithmetic the leaves reach about half a metre short of where he lands. Nobody has seen it.

## Staging risks

- `src/city/join-place.ts`: lines 22-23 import PT1's `src/kit/painted-foliage.ts` and `src/worlds/first-words-foliage.ts`. Both are new. Without them the type check fails. Land with or after PT1.
- `src/worlds/first-words-joins.ts`: `src/worlds/first-words-cast-sheet.ts` line 20 imports from it. If the cast sheet lands, this file must land with it or before.
- `src/worlds/first-words-lexicon.ts`: keep out. JN1's lines are 138 (a comment) and 139-149 (eleven rows). WK1's begin at 150 in the same hunk. No JN1 source needs them to compile.
- `tools/probes/jn1-wire.py`, `tools/probes/jn1-build.sh`: out of date (defect 5). Harmless; say so in the notes.
- No line-ending-only change was seen in the diffs read. The `join-place.ts` and `joins/` files were not compared with git's own settings. No secret was seen.

## Missed

All are for the wiring step, not for this landing.

- `src/city/joins/swallow.ts` lines 14-15: the hole has no `end()` either. Small things it is drawing in stay shrunk and held if it is removed first.
- `src/city/joins/crow.ts` line 10: the rooster climbs the tallest other thing. That can be a grave word, and it crows standing on it.
- `src/city/joins/grow.ts` line 42: the falling oak squashes what lies under it, a grave word too.
- `src/city/joins/throw.ts` lines 21 and 46: the thrown star breaks other things into letters, a grave word too.
- `tools/probes/jn1-dry.mjs` line 55: the loss is tried without Zip near the thing, and line 33 freezes everything at once, which is not what `play-loss.ts` lines 56-59 do. So the dry run could not find defect 2.
- Later joins only (not in the first ten): `src/city/joins/more.ts` line 45 leaves the look held at the loss; `src/city/joins/small.ts` line 31 (the dance) has no `end()`.

Checked and sound: the pair comes from the player's own row, the ghost shows the result, and nothing explains the join. An unlisted pair always joins by a general way, never silence or an error. No grave word is in the table. The oak's pivot at 2.6 m is inside the lower crown (boughs start at 1.7 m). The ten joins with an unwritten part drop it quietly, and none is in the first ten. The wire script's anchors in `play-problems.ts` and `pieces-place.ts` match today's text.

Not checked: the wire script's anchors in `play-page.ts` and `trap-place.ts`, and anything that needs the game running.

Final verdict: **land-with-notes** (with or after PT1's two foliage files; lexicon kept out; defects 1 and 2 and the hole's missing `end()` mended before the joins are wired in).
