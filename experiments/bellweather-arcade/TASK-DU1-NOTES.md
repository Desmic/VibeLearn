# TASK DU1: the seal answers back

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-DU1.md`.

**State, 24 December: the round is written and type-checks with the game; it has never been started.** The mended shapes have not been seen either: their look run and a logic run wait in the lines. If a shape fails there, it is changed before anything else.

## Done
- `src/worlds/first-words-seal-contest.ts`: rules, clocks, what the seal writes, three voice lines. `src/city/seal-contest.ts` imports it.
- `tools/probes/du1-round.mjs`: three players against the built round (logic lane), every word typed. Not run yet.
- `tools/probes/du1-table.mjs`: prints `quality/du1/table.txt`. From `experiments/bellweather-arcade`:
  `node --experimental-strip-types tools/probes/du1-table.mjs` (words and cards from JN1's built copy, rules from the source file; `--root <out>` for another build).

## The round
"The tide takes everything", done. Pale water comes over the paving and goes home, and the seal writes on its face how it ended. **If he is still standing there when it has gone home, a band goes out.** It never takes what he made (DU1-R6): it soaks a thing, turns it over, carries it a little way and sets it down, and the thing counts the next time. "The tide takes you. It leaves the frog." Two bands here; the third is the duel's last exchange.
- Three shapes: **low** (always first), **high** (a wave a little higher than what beat it last), **pull** (bare stone, everything slides to the seal; comes when he rode the last one).
- Kite, boat and lily each fail against exactly one shape: kite against high, boat against pull, lily against low. So the answer that worked is not the next answer.
- Heron and door have natures of their own now (`NATURE`, by what a thing does with water; it holds for a stork or a gate too). A heron wades: the low water is shallower than its legs are long, and he sits on its back; against the other two it is a bird. A door opens: the low water pushes it open and comes through; the wave slams it and holds it shut; in the pull he hangs out straight on its handle.
- The boat's line at the pool ("The tide takes the boat home.") is the planted hint, and the only line that has "home", which the second lock wants, so whoever has solved the pool has `boat` (read from the lines, not tried in the game).
- The weak place is that a tide goes out again. Not said by anyone.
- What stands on the paving stays and counts with the newest thing. A lily the low tide has watered stands grown, and holds him the next time.
- **A lost tide sets him down on dry stone, at (2.5, -42.85); there is no walk back** (DU1-R3). The water comes no farther than z -43.25. It does not come again until he walks into its reach or makes something, so who does nothing is never swept twice.
- After two tides sent home the round sets `done` itself and the duel begins with its last exchange only (DU1-R2). `skip()` is for probes. A lost duel does not bring this round back: the two outer bands stay out.
- What wades or opens by nature is a list of words (`NATURE`), the one place where a word and not its card decides. A property on the card would mend it.

## The tell, and the seconds a player has (worked out from the data, nothing timed yet)
Low hisses out along the floor and laps at the seal's foot. High stands up, and its shadow runs over the stone and over him. Pull: the water that lay over the whole paving draws back into the seal first.
- (Worked out before the water's reach was shortened to 3.9 m; to be worked out again from the logic run.) The tell takes 5 s and the water needs about 2.6 s more to a player standing where the bridge ends (he is 4.6 m from the seal's foot): **7.6 s for one who does nothing.**
- From the moment the say line or the wheel opens, everything runs at a quarter, and with the line open the water stops before his feet for up to 25 s. A player who needs 2.5 s to see it and open the line then has 5.1 s left, which is 20 s, and the 25 s: **about 45 s to make one word on a phone.**
- Why I think that is enough: the words are 4 or 5 letters, or one touch on the wheel. How long a person really takes to type one on a phone has not been measured; the first play-test should.
- **From a failure to the next try:** he is set down 1.2 s after the water has him and can make something at once; the next tell begins when the tide is home, 3.2 s after. No line, no fade.
- Off the paving it waits for ever. Each loss lengthens the tell, up to double.
Turn by turn: the same rules with the water standing still at the end of its tell until he has made something.

## After failures (`OFFER`)
Three losses in a row: Mira's page, lying by him, does what would help (on a low or high tide it floats, over the pull it lifts on the wind). Four: the tide stops before him for 5 s with nothing stopping it, then comes on: the Warden's own doing. No line about either.

## New facts
None left. The mixing of letters ("reed" back as "deer") is withdrawn: it was a way of taking what he made. `TIDE.turns` is gone. The three voice lines are unchanged.

## On QI1's ground (its plan and code read, 24 Dec; not seen together)
QI1's paving is flat at the ground's height, so floor, sheet and wave stand on it. Three things of mine do not fit its outline yet:
- **South.** Its stone ends 1.8 m south of the island's middle (z -42.5, 4.65 m from the seal's foot). My water and wet stone go on to 6.3 m at up to the paving's width and would hang in the air on both sides of the bridge. The rock underneath ends there today too, so it may show in my sheet already. Mend: past 4.65 m only as wide as the bridge can be walked (1.1 m each side), the rest falls over the edge.
- **Sides.** The folds' lips come in to about 2.8 m from the middle on the west and the north-east; my water is 3.55 m wide each way and would go through them. Mend: 2.8 m.
- **Colour.** The pull's wet stone is dark on its grey, which should help. The high wave has nearly the blue of the wall of water beside it: look at its outline there first.
All three are mended in `seal-contest.ts` (02:48), on paper: not seen on QI1's ground.
Numbers taken from QI1's data (DU1-R1), for the next joined build to prove; if QI1 changes one, `PLACE` changes with it:
- the island's middle (2.5, -44.3): `QUIET.seal.at`. The stone ends 1.8 m south of it, z -42.5: `paving.south`. In `PLACE`: `ahead` 2.85, `south` 4.65 (metres from the seal's foot, z -47.15).
- the folds' lips at 2.8 m from the middle: their radius 3.3 less `lipIn` .5. In `PLACE`: `side`.
- the bridge walked 1.1 m each side: `INWARD_WAY.path2`. In `PLACE`: `bridge`.
- mine, resting on those: the water's reach 3.9 (z -43.25) and the set-down at z -42.85, .35 m inside the stone's south edge.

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
- With the round built in, set `__vlPlay.contest.byHand = true` before placing the tide by hand, or the round moves it. `skip()` goes straight to the duel.
- The round itself: type `kite` on the paving (he hangs from it over the low water), then `boat` (he rides the wave), and in another run `frog` (a loss: both set down, the seal writing). A strip of six over the 2.8 s after `contest.playing` turns true.

## Next
1. Judge the nine stills of the mended shapes.
2. Build the round (only when no run of mine waits) and run `du1-round.mjs` once. Then its look shots, through JB1's joined build.
3. Watch for: letter blocks settle to .42 of their size after 5 s with nobody near, and are then lower than the low sheet; `inTheWay` moves flying things ahead of him; how he stands on or hangs from a thing is by the thing's measured size and needs an eye.

## Not settled
- `many` alone with nothing made gives five flowers, `tiny` alone a tiny bridge, `long` a noodle: the play's guesses, not mine.
- The rows where the height decides use the play's idea of a kite's height (2.1 m); to be checked against the real one when it is built.

## Lines for the core
`$.things` (promised) and `$.blocks` on `PlayCtx` in `src/city/play-ctx.ts` (QM1, told).

## Shots for CM2 (wishes, not needed for the first try)
Low and a little to his side while the tide gathers, so that its depth is read against his legs; the seal's face held for the 3 s in which it writes.

## Where Zip should react
The water gathering (looks at his feet); each loss (what he does, no line); the empty tide (waits for the end of the sentence with the seal).
