# Task ST3: a quiet pool worth stopping at, and a seal that answers what you make

Settled 25 December 2026 after two readers challenged it. One builder owns this stretch until it is good. Paths are from `experiments/bellweather-arcade/` unless they start with
`docs/` or `_scratch_review/`. Find code by name. The four stretches together: `docs/briefs/STRETCHES-20261225.md`.

## Why
Desmic, 23 Dec: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later". 25 Dec: "let us first meet our target and avoid over-engineering things upfront",
and "it's not good to throw away all the things that we have right now. We should work with the things that make sense going forward." On a boss, 12 Dec: "you speak into mic or type, create objects even spells and fight the boss, boss also has these abilities" (`docs/DUEL-OF-WORDS.md`).

**Today** (joined build 1, stills only, before the new light and without QI1). He walks between two thick brown boards to a flat teal disc and stands beside a bald green dome that is meant to be a frog. The idea is lovely: he listens to a quiet place and finishes its sentences.
But floating lines, three gold circles, a big ring round Zip, a chain of beads, a list of words and dots on the floor all come at once. It is the level's most confusing minute, and no fresh player has solved it. Then the seal: a second puzzle of the same kind, nearly the same framing for two minutes,
nothing the player has learned to make counts, and at the end the disc slides down and is gone.

Read first: `docs/STORY-AND-WORLD.md`; `docs/THE-STORY.md` 3, 4 and 6; `docs/THE-WHOLE-GAME.md` 2.11; `TASK-IN1-NOTES.md`, `TASK-QI1-NOTES.md`, `TASK-DU1-NOTES.md`, `docs/YEAR-4000.md` 1, 3 and 5, `docs/DUEL-OF-WORDS.md`.

## Where the stretch begins and ends
- **Begins** when the gap is crossed: `crossed()` in `src/city/play-guesses.ts` calls `inwardPlace.enable()`. First bridge (z -21.4 to -25.6), pool (middle 2.5, -31.5), second bridge (z -37.4 to -42.6), the seal's isle (2.5, -44.3), the seal (z -47.7).
- **Ends** when `win()` in `src/city/seal-place.ts` calls `onSealOpen`. The gap and the landing's near edge are ST2's. Voice back, kite and the ride are ST4's. The arranging game with pieces is ST2's.
- **Pictures:** `quality/jb1/walk-1920-b0d3578-3.jpg` (s-67 to s-72), `-4.jpg` (s-73 to s-77), `walk-844-pool-1.jpg`, `walk-844-rest-2.jpg`, `walk-844-rest-seal-1.jpg`. **Starts:** the play address with `film=0&pf3=inward` or `film=0&pf3=seal`.

## Comes in with the join, step 5 (do not build these again)
- **IN1:** heron, boat, fisher with rod and float, lily, a frog made of its own four living letters (the dome goes), one fish, the sleeper who points back, the lodge (in place of the stone tower with its red tiles), red planting, help after misses, lines kept off Zip's body.
- **QI1** (after IN1): folded stone bank, warm paving, clear water with a floor (kerb and smeared ground go), the seal's paving going grey, its face, colour coming back when it is won. The two have never been seen together.
- **In:** LT1's `pool` and `seal` light. **Step 6:** ZP1 (Zip looks behind him at "You again"), JG1's leap.
- **PS1's opening shot exists:** a cut to a wide behind him, 5 s, left at his first step (`src/run/return.ts`, `RUN_RETURN.opened`).

## What to build: biggest first
### 1. Coming to the pool, it is one beautiful picture
- **Start now, before IN1 (half a day): the bridges are light, not planks.** Side boards .65 m tall, brown in the light, wall in the walk (s-67) and cut across the seal's picture (s-72). They become the teal deck between two thin cream ribbons about a hand high, curling at both ends, still easy to walk between on a phone.
  In `bridges()` in `src/city/city.ts`, their own edge height and colour for `INWARD_WAY.bridges` only: the loop shares one edge colour with every bridge in the town, so leave `CITY_LOOK.bridgeEdge` alone. The same edge for the bridge beyond, in `src/city/inward-place.ts`. Do not research why the cream went brown if the low edge already shows the water.
- **Then, with IN1 and QI1 in, look first.** If the picture holds, this part is done and the time goes to part 3.
- **Should be:** Zip dark against lit water with a floor you can see; heron, boat and fisher each clear of the others; one quiet red.
- **Smallest change:** numbers in `src/worlds/first-words-quiet-isles.ts` and `src/worlds/first-words-pool.ts`, and the pool's light. The walkable stone from z -46 to -56 is yours (`src/city/quiet-isles.ts`); ST4 needs it so the way past the seal does not catch his feet.
- **Done when:** the still from the end of the first bridge shows the pool's floor, no kerb, no dome and no boards, at both sizes.

### 2. A newcomer understands what to do: one voice, one circle, one thing for the hand
- **Now:** s-69, s-70, `walk-844-rest-2.jpg` s-38 to s-40: words pile over Zip and the boat; "i fish at dawn" is drawn twice; the lock "frog" lies over the seal's disc.
- **Should be:** each line rises just over its speaker, one at a time. One gold circle at a time stands against plain sky or water; the next comes when the first is answered. His ring, the beads and the list are there only while they are the thing to touch.
- **Smallest change:** `INWARD.locks[].at` in `src/worlds/first-words-inward.ts`; the hanging lines (`PRE`, `tickPres`) and what shows when, in `src/city/inward-place.ts` and `src/kit/inward-ring.ts`; the pool's lens in `lean`, `src/worlds/first-words-run.ts`.
  If the stretch still feels long with the seal in place, take out one of the three locks rather than relight all three.
- **Done when:** in a still at 844x390 you can point to the speaker of every line, no circle touches the seal, and **one person who does not know the answers has tried it once** and could say what they were doing. Not a test programme: one short try, written down as it went.

### 3. The seal answers what you make (DU1's round; the only change here that alters play)
- **Now:** a critic saw the seal beaten by touching two speakers. DU1's round is written and type-checks and has **never been started**: water comes over the paving in three shapes, and a kite, boat or heron the player makes decides who is left standing.
- **Should be:** the player makes a thing from the words he has gathered, sees it hold or fail in a funny way, and tries another. Two tides sent home, then one exchange of words.
- **How:** begin the day IN1 and QI1 are in. Its six hook places are lines in ST1's `src/city/play-guesses.ts` and `play.ts` (exact text in `tools/probes/du1-wire.py`): ask early, and try them in your build copy meanwhile. No `contest=1`: it is in and on, or it is out. Then play kite, boat, heron and one loss.
- **Its water must look like water.** `quality/du1/shapes-2-844x390.jpg`: the pull (bottom row) is clean and readable; the high wave (middle row) is a see-through blue slab over Zip and would be the least finished thing in the level. Paint it as the real wall of water is painted. If it cannot look like water in a day, use only the low tide and the pull. Look once at how the water meets QI1's stone at the south edge and the sides (mended on paper).
- **Give it a stop.** One day to start it and see it. If a made kite is not fun after two days, take the lines out again, keep the three exchanges of words, and spend the time on parts 4 and 6.
- **Done when:** in one recording a made kite lifts Zip over the water, the water goes home and a band on the seal goes out, and you want to try another word. If it stays, one line in `docs/FIRST-LEVEL-BUILD.md` ("three exchanges", Claude's own number) is out of date: tell the supervisor.

### 4. The seal gives way, and you feel it
- **Now:** after his last line the disc slides down in about 3 s with a burst of sparks; the next still is a building and a bare bridge (s-75).
- **Should be:** the last band goes out, one held breath, the circle opens from its middle, and the wall of water stands bright behind it while colour runs back over the paving toward Zip.
- **Smallest change:** the `open` part of `src/city/seal-place.ts` (from the middle instead of a slide), timed with QI1's `thaw(1)`. The wide shot is PS1's: tell ST4 which numbers of `opened` you want. Keep the moment `onSealOpen` fires: ST4 counts from it, and his first picture begins where yours ends. Judge the two as one recording.
- **Done when:** the opening is the brightest moment since the loss, Zip is in the picture for it, and the player's hand is free again soon.

### 5. Zip minds
- **Now:** he shows no feeling at a circle or when one opens.
- **Should be:** he leans to listen, lights up when he knows, winces when he misses.
- **Smallest change:** the calls that exist (`__vlZipLook`, `__vlZipV3.express`) from `src/city/inward-place.ts` and `src/city/seal-place.ts`, after seeing what ZP1 already does. Rings on the water when a circle opens only if his body is not enough.
  Listen to the pool's and the seal's music once ST1 has it in, and send him a number for each.
- **Done when:** with the sound off, you can tell from his body which guess was right.

### 6. The seal's isle has one subject (after part 3 is decided)
- **Now:** a brown box bench in front of the seal all through, side boards, one lens for everything (s-71 to s-74).
- **Should be:** Zip dark before a pale face, nothing between. The sleeper rests on a ribbon seat grown from the terrace's edge, to one side. The lodge keeps its tall gold window, the warmest light beside the Warden's blank disc: leave the model alone, and move or turn it only if it crowds the seal once you have seen it there.
- **Smallest change:** the seat in `src/city/pool-life.ts` (not `seatOf('bench')`; the player's own word "bench" stays as it is); word size on the face in `src/city/seal-place.ts`; the lens in `lean.seal`: one for the last exchange if the contest stayed (low, Zip small, the last band alight), or three that differ if the three exchanges stayed.
- **Done when:** nothing stands between the lens and the face, and the last exchange looks like a last exchange.

## Does it belong (the maker writes his own sentence again)
- **Two narrow bridges:** somebody who wants quiet makes the way to it narrow; of light, because light is lovely underfoot. **The pool:** kept by the people who come to listen; the bank is stone that was asked to fold.
- **The sleeper and the lodge:** healthy, with nothing yet to get up for; the seat rose to fit. A plain seat, not a throne: the Warden's rest must not look like a holiday. Behind it somebody loves a small warm room with books, and leaves the door open.
- **The fisher:** loves one fish never caught, so the rod is a jewel and there is no hook. **The seal:** the Warden's; circles and equal steps are his hand.

## Lines
No line here changes; the small voices of the pool are its charm and none explains anything. Zip is silent on purpose: his voice is gone. None has a clip. DU1's three for the seal come with part 3.

## Left for later (a line in your notes, no work)
- The fisher's lily pad that dips when the fisher shifts: a treat if a day is left. The pool's boat: take the lamp's glow off and let its prow turn slowly to whoever comes, in passing; show it with the rest.
- The sleeper's voice direction; reloads at the pool and seal; DU1's list of words by nature and its table; Medium and Low; `guesses=1`; the town halls' brown undersides.

## Files
- **You own:** `src/city/inward-place.ts`, `src/city/seal-place.ts`, `src/city/pool-life.ts`, `src/city/quiet-isles.ts`, `src/city/seal-contest.ts`, `src/city/city.ts`, `src/city/zip-notices.ts`; `src/kit/inward-ring.ts`, `src/kit/inward-rules.ts`, `src/kit/inward-help.ts`, `src/kit/seal-duel.ts`;
  `src/worlds/first-words-inward.ts`, `-pool.ts`, `-quiet-isles.ts`, `-seal-contest.ts` (all `src/worlds/first-words-…`), `src/worlds/first-words-run.ts` (`lean`; the rest only spreads the others' data), and `src/worlds/first-words-light-pool.ts` once ST1 has cut it out;
  `authoring/props/way/build_seal_lodge.py` with `public/props/way/seal-lodge.glb`; `authoring/props/life/build_boat.py` with `public/props/life/boat.glb`.
- **You need from others.** ST1: DU1's six places in `play-guesses.ts` and `play.ts`; two music numbers. ST4: the numbers of `opened` in `src/worlds/first-words-run-return.ts`; the code that reads `lean` in `src/first-run.ts`, only if part 6 needs more than numbers.
- **A line in a file you do not own:** write it in your notes under "Asked for": the file, the place, the exact text, what it does. The supervisor passes it on and the owner puts it in between two of his own savings. Anything longer goes in a file of your own, so the ask is one call. Meanwhile try it in your build copy.
- **JB1 is still joining.** The bridges can be written now and saved when he says a step is closed. Everything else waits for step 5 (his scripts write `first-words-inward.ts`, `inward-place.ts` and `seal-place.ts`).

## Constraints, measure and report
- Compile, build, start the game, watch the changed scene on the RTX. Landscape only, no suites, no Meshy credits, no new character or story fact. Mark changed lines `(task ST3)`; keep line endings; never commit or push. Notes in `TASK-ST3-NOTES.md`, stills in `quality/st3/`.
- Before and after from the checkout's own build, 1920x1080 and 844x390: end of the first bridge, a line in the air, the seal, the opening. One recording from the gap to the open seal, with its seconds: a newcomer should not sit still here for five minutes.
- One frame time at the pool and one at the seal at the end, the game alone on the card: the water's floor has never been timed.
- Say what is not verified: sound heard by a person, real phones.
- **What this rests on:** notes, stills and code read by search. No planner or reader saw the game move or heard it, and nobody has seen DU1's round run.

If a constraint cannot be met, stop and report instead of working around it. Put deviations, ideas and doubts under "Proposed changes" in your report; do not silently change the brief.
