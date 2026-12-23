# MW1: review for landing (24 December 2026)

**Verdict: land with notes.** The two new source files and the change to `compile.ts` may land now. Nothing in the game calls the new code, so the player's game does not change. The defects below matter when the lines are wired in, not at this landing.

Judged by reading only. Nothing was run.

## What I read and looked at

- `TASK-MW1-NOTES.md`, the brief `docs/briefs/task-MW1.md`, `_scratch_review/mw1/report-1.txt`, `run.log`, `check2.log`.
- Whole: `src/kit/made-look.ts`, `src/worlds/first-words-made-look.ts`, `src/kit/compile.ts` and its diff, all eight `tools/probes/mw1-*` files.
- Around it: `city/play-making.ts` and its diff, `city/play-loss.ts`, `kit/thing-world.ts`, `city/living-sounds.ts`; parts of `city/play.ts`, `kit/letter-creature.ts`, `kit/word-body.ts`, `dream/dream.ts`, `kit/small-sounds.ts`, `quality.ts`, `main.ts` and three's own `Object3D.js` and `Box3.js`.
- The four sheets in `quality/mw1/`.

## The special points

- **The one mark** is a brush stroke: pale heart, teal edge, dark rim. It is drawn inside the thing's own paint, or as an underline beneath a word's letters. There is no extra mesh.
- **Does every made thing get it, on every tier?** Not quite.
  - No tier switches it off.
  - Left out on purpose: grave words, words that only stand there, and parts that are halos, eyes or small lights.
  - A letter-bodied joined thing does not pass through yet (the notes say so).
  - On Low the wired line comes out too thick (defect 1).
- **Can weight push anybody or block the way?** No, as far as reading shows. The drop, squash, drift and hop move only an inner drawing group (`made-look.ts` 156 and 181-189). The wire sets the body on the ground at its full size at once. It moves no person, and neither does the landing: light things beside it only hop in the picture. Where a thing stands is still chosen by the play's own code, which MW1 does not change.
- **SD1's sound.** Both sides agree. SD1: `madeSound(material: Material, how?: Arrives): () => void`, with `Arrives { lands; force; length }` (`living-sounds.ts` 195, `small-sounds.ts` 28). MW1's wire passes `{ lands: a.land, force: a.force, length: a.length }` and keeps the returned stop as `made.hush` (wire line 63). The old second thud is gone from the wire; the "From SD1" part of the notes still says it is there.
- **Grave words.** The wire returns early for them (line 37): no light, mark, landing, making sound or sparks. They still grow in the old way.
- **The two unmarked lines in `compile.ts`** are MW1's: the `float yN = ...` shader line (`compile.ts` line 68, which uses `uDir`) and the first line of the `compileObject` signature. Both are written out word for word in `mw1-compile.py`.
- **`compile.ts` without the new options** draws as before, by reading: the direction defaults to straight up, the seconds to the look's own, and the paint is swapped as it was.

## Files

Land whole:

| File | Why |
|---|---|
| `src/kit/made-look.ts` | New, MW1's. Imports only `three`. Names no place or person of this game. |
| `src/worlds/first-words-made-look.ts` | New, MW1's. Uses types from `made-look.ts` and `Material` from `sfx.ts`; `Material` is not in the sfx diff, so it is committed. |
| `src/kit/compile.ts` | Known file. All six hunks (@@ -63, -106, -116, -141, -179, -233) are MW1's. No other task's lines. |
| `tools/probes/mw1-build.sh`, `mw1-check.sh`, `mw1-compile.py`, `mw1-look.mjs`, `mw1-mark.mjs`, `mw1-page.ts`, `mw1-run.sh`, `mw1-split-wire.py` | New, MW1's tools. |
| `docs/briefs/task-MW1.md`, `TASK-MW1-NOTES.md`, `quality/mw1/*.jpg` | Papers and sheets. |

No mixed hunks. No whole-file line-ending change in the diff. No secret seen.

## What it needs from others

The source files need nothing unlanded. Only the tools do:

- `mw1-page.ts` imports `kit/merged-parts.ts` and `worlds/first-words-joins.ts` (JN1) and `kit/word-body.ts` (SY1), all unlanded. The type check covers `src` only, so this does not break it; the sheets cannot be redrawn from the committed tree until those land.
- `mw1-split-wire.py` line 31 imports `graveOf`, which exists only in WK1's unlanded lines of `first-words-lexicon.ts`.
- `mw1-build.sh` and `mw1-check.sh` call JN1's and JB1's scripts.

## Defects

1. **Fix next round. `tools/probes/mw1-split-wire.py` line 54: the stroke is too thick on Low.** The picture's height is worked out as `innerHeight * min(devicePixelRatio, 1.5)`. Low draws at .5 to .9 of a CSS pixel (`src/quality.ts` line 54). On a phone at 844x390 with a pixel ratio of 1.5 or more, on Low, the least half-width is asked for as about 5 drawn pixels where 1.7 to 3 are right. On small or far things the stroke is then up to 1.7 to 3 times too thick (up to its cap). That is a different picture on a lower tier. The renderer's own drawing height would be right.
2. **Nit. `src/kit/made-look.ts` lines 197 and 164: a thing lost while still arriving jumps to full paint first.** `leave()` sets its clock to 1000 and starts from "all painted". State: he says "house", opens the line and types, and the loss comes within a second. The half-painted house snaps to whole, then goes. The loss's own line is in the wire only.
3. **Nit. `src/kit/made-look.ts` line 158: the foot is measured against out-of-date parents.** The box is taken before the holder's place has been worked out, then `worldToLocal` uses the fresh one. For a new painted thing the foot is off by the ground's height (.13 m on the court, more if he stands on a letter). A squash then shifts it by a few centimetres at most. The headless page stands everything at 0, so it could not show this.
4. **Nit. `mw1-split-wire.py` lines 4, 63 and 81: `?mark=0` is not quite "as before this task".** The sound is still SD1's `madeSound`, and the loss still starts .3 to 1.5 s in, where it was .6 to 2.1 s. A before-and-after on that switch compares pictures only.

I looked for the "value read before it is made" fault in the wire script. I found none: `marks` is set while the making part is built and is read only when something is made; the dust rings are built on first use.

The script's places were checked by eye against today's `play-making.ts`, `play.ts`, `play-loss.ts` and `dream.ts`, and they are there. MW1's own check passed at 00:32 and 00:47, before batch B8 was committed.

## The sheets

- `leave.jpg`: duck, dragon, house and "elephant" turn from paint to pale light from one end, then vanish, and the stroke goes last, over 1.2 s. Bears out the notes. A few specks are left near the ground at .80 s under the duck and the house.
- `arrival.jpg`: today's arrival above the new one for five things on one clock; the feather is done by about .7 s and drifts, the house lands at about 1.4 s with a ring of dust. Bears out the notes.
- `mark.jpg`: the stroke reads on all five things just after making at 844x390. At rest it is faint: nearly lost on the star, and quiet on the dragon and the duck.
- `ideas.jpg`: today's things and the three ideas. The seam does strike the word through, as the notes say.

All four are software drawings on MW1's own page, and say so. None is the game.

## Not verified

- **Never seen in the game.** The look run was still waiting in the queue at 02:22. There are no game pictures at 844x390 or 1920x1080.
- True speed, the sound together with the picture, a real phone, and the cost of many marked things (the shader keeps a `discard` at rest).
- That the types still pass after batch B8, and that the wire still goes in after it.
- Whether `TASK-MW1-NOTES.md` and `quality/mw1/` are already known to git: the status lists do not cover those folders.
- The loss's new line, and MI1's half-made thing held pale, are wire lines for other owners and have not been seen.

## New story facts and lines

None. No spoken line is added or reworded.

## Second reader

Judged by reading only. Nothing was run.

1. **Stroke width, `mw1-split-wire.py` line 54: holds, and is wider than reported.** The shader measures in drawn pixels (`made-look.ts` 38, 63), so the height must be the drawn one. Low draws at .5 to .9 (`quality.ts` 54): 1.7 to 3 pixels are right where about 5 are asked for. Medium may go down to .8 (`quality.ts` 58), so there it can be up to 1.9 times too thick as well. High may go up to 2 (line 59), where it would be a little too thin. Wire line only.
2. **`made-look.ts` line 197, lost while arriving: holds.** `leave()` puts the clock at 1000, so light and paint jump to whole. The same jump also drops the drawing group to its rest place at once (line 182): up to .42 m for a heavy thing, up to .85 m for a drifting one on the ground.
3. **`made-look.ts` line 158, the foot: holds, small.** `pose` is new and has never had its place worked out when the box is taken, so the box is in the thing's own space. `worldToLocal` then takes the holder's height off. On the court (.13 m) the squash shifts the thing by a few centimetres at most.
4. **`?mark=0`, `mw1-split-wire.py` lines 4, 63, 81: holds.** `arrive` returns false, but `madeSound` and the loss's new .3 to 1.5 s start stay.

### Special points

- The one mark: a brush stroke in the thing's own paint, or under its letters. No tier test anywhere in `made-look.ts`. Left out: halos, eyes, small lights, grave words, words that only stand there.
- Weight pushes nobody. Everything moves the inner `pose` group only. The wire sets the body on the ground at once and does not choose its place. No way is blocked by MW1 that was not blocked before.
- Sound: `madeSound(material, how?)` returns a stop; `Arrives { lands, force, length }`. The wire passes the same names. `living-sounds.ts` and `small-sounds.ts` are not in the status list, so both are committed.
- Grave words: `arrive` returns before anything is drawn (wire line 37). No weight play.
- `leave.jpg`: paint goes to pale light from the far end, the stroke goes last, over 1.2 s. As the notes say.

### Files

- `compile.ts`: all eight added lines are MW1's. The two unmarked ones are written out in `mw1-compile.py` lines 11 and 12. No other task's line, no whole-file line-ending change. With the options left out, the direction is straight up and the sums are the old ones.
- `made-look.ts` imports only `three`. `first-words-made-look.ts` imports types from it and `Material` from `sfx.ts`; `Material` is not in the sfx diff, so it is committed, and all its eight names have a landing. Both should pass the type check against the committed tree.
- The wire's places are still in today's `play-making.ts`, `play-loss.ts`, `play.ts`, `play-ctx.ts` and `dream.ts`, by eye. No value is read before it is made.

## Staging risks

- `src/kit/compile.ts`: safe whole. The only known file changed.
- `tools/probes/mw1-split-wire.py`: a tool. It writes an import of `graveOf`, which is only in WK1's unlanded lines (lexicon diff line 98). Do not run it on a tree without WK1.
- `tools/probes/mw1-page.ts`: imports JN1's and SY1's unlanded files. Outside the type check (`tsconfig.json` includes `src` only), so it breaks nothing, but it cannot be bundled until they land.
- `TASK-MW1-NOTES.md` and `quality/mw1/`: not covered by the status lists. Add them by name.

## Missed

All in wire lines or papers; none holds this landing.

- `mw1-split-wire.py` line 64: the stroke of the wrong thing wakes. The line goes in straight after `let t = lastMade!`, before `play-making.ts` line 224 may change `t` to the older thing beside him. State: a dragon, then "coffin", then "ride": the dragon is ridden, its stroke does not wake.
- `mw1-split-wire.py`, the loss: the newest thing, frozen white, is treated in two ways. A painted one loses its stroke, because `whitenObj` (`play-loss.ts` 94) clones the paint and a clone drops the shader hook. A word made of letters keeps a teal and cream stroke, because `whiten` changes only the letters' colour. Look at both in the joined run and choose one.
- `TASK-MW1-NOTES.md` lines 102 to 106: "From SD1" still says the second thud and `sfx.made` are in the wire. They are gone.

**Final verdict: land with notes.**
