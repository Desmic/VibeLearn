# TASK DU1: the seal answers back

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-DU1.md`.

**State: step one accepted on paper by the supervisor. Step two, first piece: the tide's three shapes are drawn (`src/city/seal-contest.ts`), to be looked at on a phone's size before the round is built on them.** The round's clock, things and writing are not written yet.

## Done
- `src/worlds/first-words-seal-contest.ts`: rules, clocks, what the seal writes, three voice lines. Nothing imports it yet.
- `tools/probes/du1-table.mjs`: prints `quality/du1/table.txt`. From `experiments/bellweather-arcade`:
  `node --experimental-strip-types tools/probes/du1-table.mjs` (words and cards from JN1's built copy, rules from the source file; `--root <out>` for another build).

## The round
"The tide takes everything", done. Pale water comes over the paving and goes home, and the seal writes on its face what it took. **If it goes home with nothing, a band goes out.** Two bands here; the third is the duel's last exchange.
- Three shapes: **low** (always first), **high** (a wave a little higher than what beat it last), **pull** (bare stone, everything slides to the seal; comes when he rode the last one).
- Kite, boat and lily each fail against exactly one shape: kite against high, boat against pull, lily against low. So the answer that worked is not the next answer.
- Heron and door have natures of their own now (`NATURE`, by what a thing does with water; it holds for a stork or a gate too). A heron wades: the low water is shallower than its legs are long, and he sits on its back; against the other two it is a bird. A door opens: the low water pushes it open and comes through; the wave slams it and holds it shut; in the pull he hangs out straight on its handle.
- The boat's line at the pool ("The tide takes the boat home.") is the planted hint, and the only line that has "home", which the second lock wants, so whoever has solved the pool has `boat` (read from the lines, not tried in the game).
- The weak place is that a tide goes out again. Not said by anyone.
- What stands on the paving stays and counts with the newest thing. A lily the low tide has watered stands grown, and holds him the next time.
- What the tide took may come back spelled otherwise: reed as deer, leaf as flea, star as rats. `TIDE.turns = {}` turns it off. It is the seal's doing, not the player's, but it is near LH1's idea.
- A lost tide costs nothing but the walk back from (2.5, -41.2). A lost duel afterwards does not bring this round back: the two bands stay out.

## The tell, and the seconds a player has (worked out from the data, nothing timed yet)
Low hisses out along the floor and laps at the seal's foot. High stands up, and its shadow runs over the stone and over him. Pull: the water that lay over the whole paving draws back into the seal first.
- The tell takes 5 s and the water needs about 2.6 s more to a player standing where the bridge ends (he is 4.6 m from the seal's foot): **7.6 s for one who does nothing.**
- From the moment the say line or the wheel opens, everything runs at a quarter, and with the line open the water stops before his feet for up to 25 s. A player who needs 2.5 s to see it and open the line then has 5.1 s left, which is 20 s, and the 25 s: **about 45 s to make one word on a phone.**
- Why I think that is enough: the words are 4 or 5 letters, or one touch on the wheel. How long a person really takes to type one on a phone has not been measured; the first play-test should.
- **From a failure to the next try:** he is set down 1.2 s after the water has him and can make something at once; the next tell begins when the tide is home, 3.2 s after. No line, no fade, no walk back: he is set down on the paving.
- Off the paving it waits for ever. Each loss lengthens the tell, up to double.
Turn by turn: the same rules with the water standing still at the end of its tell until he has made something.

## After failures (`OFFER`)
Three losses in a row: Mira's page, lying by him, does what would help (on a low or high tide it floats, over the pull it lifts on the wind). Four: the tide stops before him for 5 s with nothing stopping it, then comes on: the Warden's own doing. No line about either.

## New facts (the supervisor lists them for Desmic; kept OUT of the story pages until he has played it)
- The seal's water mixes up letters: what it takes may come back as what the letters spell now (reed as deer, leaf as flea, star as rats). Shown on the seal's face first: the word in its old order, the letters changing places in the ink (1.2 s), the new word standing (0.9 s), then the thing arrives on the next tide. Behind `TIDE.turns`; not built yet.
- What the seal has taken it can give back.

## On QI1's ground (its plan and code read, 24 Dec; not seen together)
QI1's paving is flat at the ground's height, so floor, sheet and wave stand on it. Three things of mine do not fit its outline yet:
- **South.** Its stone ends 1.8 m south of the island's middle (z -42.5, 4.65 m from the seal's foot). My water and wet stone go on to 6.3 m at up to the paving's width and would hang in the air on both sides of the bridge. The rock underneath ends there today too, so it may show in my sheet already. Mend: past 4.65 m only as wide as the bridge can be walked (1.1 m each side), the rest falls over the edge.
- **Sides.** The folds' lips come in to about 2.8 m from the middle on the west and the north-east; my water is 3.55 m wide each way and would go through them. Mend: 2.8 m.
- **Colour.** The pull's wet stone is dark on its grey, which should help. The high wave has nearly the blue of the wall of water beside it: look at its outline there first.
All three are mended in `seal-contest.ts` (02:48), on paper: not seen on QI1's ground.

## The first sheet (24 Dec, 02:47, RTX, build b-c73e84229658, body v5): `quality/du1/shapes-844x390.jpg`
- High cannot be taken for anything else. Low and pull are clear once they run.
- **Fault:** the pull's tell began as a pale film over the whole paving, which is what the low tide looks like when it comes. Now the stone is dark with its lines from the first moment, the film over it dark and thin with one white line at its edge.
- **Fault:** the wave was a glowing block: bleached (its colours were written for the eye and used as light), level on top, cut off at both sides. Now the colours are turned into light first, it falls away to both sides and is a little clear, so that he is seen in it.
- **Fault:** the low sheet was a slab with cut sides. Now it has the paving's outline and foam at its sides.
- The mended shapes have to be looked at again on the RTX before the round is built on them.

## Wiring, for the files since the split
- `python tools/probes/du1-wire.py <copy>/src` (any copy under `_scratch_review`, so JB1's too; refuses the checkout). Six places: four in `src/city/play-guesses.ts`, two in `src/city/play.ts`. `--check <src> [<folder>]` writes nothing into that src.
- `node tools/probes/du1-types.mjs` type-checks today's checkout with my lines in it, on a text copy in `_scratch_review/du1/game-a/check`.
- 24 Dec, 00:24, today's checkout: 6 of 6 places found once; with my lines in, the type check has no errors (`_scratch_review/du1/types.log`). Not built, not started.
- No other script in `tools/probes` that I searched for these texts looks for them. Not run in JB1's order.

## Shots for the joined run (JB1)
The mended shapes: this is the look that decides them. Needs `du1-wire.py` in the order (anywhere) and, for the ground, QI1.
- Address: the first level's own with `film=0&music=0&voices=0&pf3=seal&contest=1`, High; 844x390 and 1920x1080. Body: the build's own (v5).
- Steps, as in `tools/probes/du1-shapes.mjs`: wait until he is past the pool (phase `words`, z < -30), close the say line, walk to (2.5, -42.6), close the line again, face (2.5, -47), wait 1.5 s.
- Nine stills, the player's own camera, each 0.9 s after `__vlPlay.contest.tide.set({ id, part, k, height })`: id `low` (height 0), `high` (2.5), `pull` (0); each at `gather` .45, `gather` 1, `run` .5. Then `tide.set(null)`.
- One more, `high` at `run` .5 from the side (lens about (6.5, 1.6, -41), looking at (2.5, 1.2, -45)): is there water beyond the stone, does the wave stand off from the wall of water.
- Without `contest=1`: one still at the same place, to see that nothing of mine is there.
- The duel does not begin in a run with `contest=1` until `__vlPlay.contest.skip()`: a run that also wants the duel leaves `contest` out or calls it.
- The round itself (a kite over the low water, a boat on the wave, a loss) is not written; its shots follow here.

## Next (step two)
1. Look at the mended shapes (nine stills above). If two can still be taken for one another, change them first.
2. The round in `src/city/seal-contest.ts`. `seal.ready` is wrapped already (the `ghostsOn` half is kept). Still to do in the copy: shorten `SEAL.exchanges` to the last one; put out the two OUTER bands (`lights[1]`, `lights[2]`): the duel puts out `lights[cracks]` from 0, and `lose()` in the seal's file lights all three again.
   `$` names: `$.contest` is given by `play-guesses.ts`.
3. Watch for: the thing's own body motion and the gust (`mode = 'owned'` while the tide has it); letter blocks settle to .42 of their size after 5 s with nobody near, and are then lower than the low sheet; `inTheWay` moves flying things ahead of him.
4. One logic run (three players), then its look shots through JB1's joined build (v5 is the default body since 23:53).

## Not settled
- `many` alone with nothing made gives five flowers, `tiny` alone a tiny bridge, `long` a noodle: the play's guesses, not mine.
- The rows where the height decides use the play's idea of a kite's height (2.1 m); to be checked against the real one when it is built.

## Lines for the core
`$.things` (promised) and `$.blocks` on `PlayCtx` in `src/city/play-ctx.ts` (QM1, told).

## Shots for CM2 (wishes, not needed for the first try)
Low and a little to his side while the tide gathers, so that its depth is read against his legs; the seal's face held for the 3 s in which it writes.

## Where Zip should react
The water gathering (looks at his feet); each loss (what he does, no line); the empty tide (waits for the end of the sentence with the seal).
