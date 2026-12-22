# Code review CR3a, 23 December 2026: the play and the run

Model: Claude Opus 5.6 (claude-opus-5-6)

**Nothing was watched.** Nothing was run, built, timed or played: every fault below comes from reading the code.

Range: `d8fe79e..1a7e0b3`, plus the files as they stand at `1a7e0b3` (the later commits up to `12ae1bd` change only documents).
Committed text only, not the working tree. Paths are under `experiments/bellweather-arcade/`; line numbers are those of `1a7e0b3`.

"Certain" means followed through the code from cause to effect. "Likely" means one link depends on the browser or on timing.
"Older" marks a fault whose lines were there before `d8fe79e`; it is listed because neither CR2 nor `qa/found-20261222.md` has it.

## Faults, worst first

| id | file and line | what goes wrong, and when | how sure | smallest mend |
|---|---|---|---|---|
| CR3a-01 | `src/city/play.ts:596-597`, `stones()` `:635-650` | **Typing "open the door" at the shut door carries him through it.** After the loss, a word he lacks falls as letters, but within 3.8 m of the gap it becomes stepping stones. The gap is at z -12.8 and the door's block starts at z -10.8, so standing at the shut door counts. There is no check that the door is open. Five letters or more reach across (5 x 1.15 m against 5.4 m). "open the door" is eight, as "the" is dropped. He hops from where he stands, over the first stone behind the door, to the far side. The door stays shut and unsolved, its puzzle is skipped, and the gap is spent. A shorter word lays its stones behind the door and says "Some of a bridge." Older (PF2; SW3 added the lens). | certain | In `dropLetters`, take the `stones` branch only when the door is solved. |
| CR3a-02 | `src/city/play.ts:1102-1116` | **At the shut door each thing is also judged at the gap behind it.** `checkProblems` goes on to the next place after a failure, and the two reaches overlap. (a) "leaf", a word the court gives him, does not open the door (its `flies` works out near .3, .5 is needed). It is painted from a carrying thing, so `carries` is 1, which answers the gap: he rides the leaf over the shut door and skips it. (b) A thing that answers neither counts as two failures and is sent to try both places, so GI1's mark, meant for the third failure (`QUIET.markFrom`), comes on the second making. The overlap is older; the count and the try are new (GI1). | certain | In the loop, skip the gap while the door is unsolved, as `tickProblems` already does at `:1185`. |
| CR3a-03 | `src/city/play.ts:719-729` and `:1424`; `src/first-run.ts:290-298`, `:694` | **A ride after his words come back flies him from the seal to the court, and can break the Gate scene.** The loop's centre is fixed in the court, (1, 1.5). At the seal he is about 50 m from it, and he is swept there within a quarter of the 9 s. It starts when he says "ride", or by itself when he walks onto a made thing that carries (a boat, a cloud). A thing that does not carry, ridden by the word, ends .6 of a turn round that 50 m circle, over open sky. Then `toGate()` begins (9 s after the seal, or 4 s after his first words have rested) and does not end the ride. While a ride holds him, `move()` puts him back on its path each frame, over the crossing's walk and the teleport to the Gate. The Gate's shots play without him. When the ride ends he is back near the seal, walking toward a mark about 100 m off. | certain that it follows; how often a player rides in those seconds is not known | End the ride in `toGate`, as `settle()` does (`:888`). Centre the loop on where he stands when he is far from the court. |
| CR3a-04 | `src/city/play.ts:1339-1346` with `:459-460` | **A row from the wheel is judged twice, the first time without what its other pieces lend.** `makeRow` makes the thing, and `made()` asks the places about it at once. Only then are the lent properties added and the places asked again. A right row, such as a star and a kite where only the star's light answers, can first be refused (the thing hops as if it had failed), then accepted. A wrong row counts as two failures, and at the door as four with CR3a-02. The two calls are older (AG1); the failure count that makes them show is new (GI1). | certain | Lend before asking: skip the two checks in `made()` for a row, and keep those at `:1346`. |
| CR3a-05 | `src/city/play.ts:125` and `:1339`; `src/first-run.ts:633` | **After the seal, making something with the wheel does not count as his first words.** The run hears him only through `api.onSaid`, called in `say()`. `makeRow` never calls it. A player who uses the wheel gets the thing, but the place keeps holding its breath: no near shot, no release, and the sound stays hushed until the longer silent wait ends. Older (WO1). | certain | Call `api.onSaid` in `makeRow` when `phase === 'all'`. |
| CR3a-06 | `src/city/play.ts:1404`, `leftIn` `:1124-1126` | **CR2-02's mend was taken back, and the comment still promises it.** LN1 first asked the things made in the shell again once it opened, then marked them all as `leftIn` so a leftover bell would not clear the dark by itself (TS3-D6). Now nothing made in the shell is asked again by itself, for good. A lamp left standing beside the dark does nothing until he acts on it. That may be the intent for bells; for a light it is what CR2-02 described. The comment on `:1403` ("a right answer still standing there counts") is wrong. | certain; whether it is wanted is a design choice | Correct the comment. If lights should count, call `checkProblems` when he comes near a place for things that light or burn. |
| CR3a-07 | `src/city/play.ts:1254` with `:1262` | **A word bead hidden under speech still takes the tap.** LN1 hides a bead that lies under a line being read. `onDown` measures the distance to every bead and does not look at `visible`. A tap within 36 px puts a word he cannot see on his line, and the touch goes no further. Beads hidden by `hushed` do the same. New (LN1). | certain | In `onDown`, skip a bead that is not `visible`. |
| CR3a-08 | `src/city/play.ts:819` | **A thing that catches Mira's page while he rides another thing stays frozen in the air.** `caught()` gives the catcher its own movement back only when nobody is riding at all. It is left `owned`, which nothing later changes. New (LN1). | certain | Test whether he rides this one: `riding?.m !== C.m`. |
| CR3a-09 | `src/city/pieces-place.ts:201`, `:214`, `:308` | **A cancelled touch on his chest opens the wheel by itself.** The hold ends only on `pointerup`; the file does not listen for `pointercancel`. When the phone takes the touch away (a system gesture, a notification), the hold keeps counting and fires at .35 s. Older (AG1). | likely: rests on the browser sending `pointercancel` there | Listen for `pointercancel` and clear `hold` and `down`. |
| CR3a-10 | `src/city/play.ts:1138`, `:1148` | **The bridge that sags and the bird that lifts the latch run at the screen's rate, not the game's.** Each step adds 1/60 s per screen frame. On a 120 or 144 Hz screen they go at two or more times the speed, and they carry on while the game is paused. Older (PF2). | certain | Drive both from `tick(dt)`. |
| CR3a-11 | `src/city/play.ts:684-685` | **"Bigger" said while the thing is still growing gives it too large a body.** The radius is multiplied by the new size over the size at that instant, which mid-growth is small. A thing half grown ends with twice the reach it should have, so it can answer or bump from too far off. Older. | certain; small | Scale by the size it was growing to (`m.grow?.to ?? now`). |
| CR3a-12 | `src/city/play.ts:286`, `:288` | **For the next worker: "twelve birds" makes twelve but records one.** `facts.count` takes `r.count`, while the number made also takes `m.count`. An answer that asks for three would fail. It does not bite now, because the number words are not among those he can use after the loss. New (LN1's number words). | certain; latent | Record the number that is made. |

## Questions (not shown to be faults)

1. **How long does "bigger" or "a hundred" take in one frame?** `act('bigger')` tries a place, shrinks by .88 and tries again, for
   each of up to 24 members (`play.ts:681`); a hundred of something is placed in one go. It looks like a stall. Not timed.
2. **The end of the slow re-tidy in the court** (`src/city/court-place.ts`, LD1). The restyling ran on a timer, partly because a
   material can be swapped after its mesh loads. It now runs on arrivals and once as the first picture is drawn. A swap after that,
   with nothing arriving, keeps its old look. No such swap was found.
3. **Time by the wall clock.** `holdTongues` (`src/painted-life.ts`) and the near shot in `first-run.ts` use `performance.now()`,
   so a pause eats them. Is that acceptable?
4. **Words asleep on their things** (`play.ts`, `gather`) are still weighed as obstacles for dropped letters though almost unseen.
   Meant, or a leftover of GI1's fading?

## Already in hand

- CR2-06 and CR2-07 are open there, and CR2's question 3 (number keys between the seal's exchanges) still stands in the code.
- The rows of `qa/found-20261222.md` met on the way are not repeated.

## Looked at and found sound

- CR2-01, CR2-03, CR2-04 and CR2-05 are mended as described.
- Lines RP1 emptied (`''`) raise no empty bubble: `bark` in `play.ts` returns on an empty line, and `dream.ts` checks its own.
- The Warden's scene: the clock that waits for a line always goes on, and the scene's end gives the lens, the sound and the controls back.
- The seal's timers are guarded by its state. The shell lets go of its solids and the lens when it opens.
- The early right word in the shell (TS3) is heard by typing and by the fan.
- `gather-pieces.ts`: the picture that flies to his chest frees its shape and material, and the capture flag is put back even if the draw fails.
- `clearSight` is put once on each material in the court files (a second time would break its shader), and `hideRedPath` marks what it has done.
- The run's kite names cover both levels of detail, but only one is built per tier, so neither appears twice.
- `runScene.hold` is false from the end of the Warden's scene, so the play does run during the Gate (needed for CR3a-03).

## Read

- Whole: `src/first-run.ts`, `src/city/play.ts`, `play-place.ts`, `quiet-signs.ts`, `trap-place.ts`, `inward-place.ts`, `seal-place.ts`, `pieces-place.ts`, `src/dream/dream.ts`, `src/worlds/first-words-run.ts`, `first-words-play.ts`. Very long lines were cut in places.
- The diff: `src/story.ts`, `src/painted-life.ts`, `src/city/city.ts`, `court-paint.ts`, `court-place.ts`, `gen-probe.ts`, `paint.ts`, `way-dress.ts`, `src/kit/gather-pieces.ts`, `inward-ring.ts`, `letter-creature.ts`, `src/worlds/first-words-inward.ts`, `first-words-pieces.ts`, `first-words-dream-words.ts`, `src/court-scene.ts`, `src/guide.ts`.
- In part, to follow a cause: `src/main.ts` (move, seat, step), `src/kit/lens-glide.ts`, `word-kind.ts`, `program-gate.ts`, `sayings.ts` (its first 80 lines; unchanged in this range), `src/canopy.ts`, the first half of `src/dream/lamplight.ts`.

## Not read

- The other `src/worlds/first-words-*.ts` files that changed (among them city, sound, voice, court acting, film and lab).
- `story.ts`, `painted-life.ts`, `way-dress.ts` and the court files beyond their changed lines and what those call.
- Sound code: whether sound nodes are released was not checked.
- The A/B switches (`?x=0`) were not checked one by one.
- The `tools/` files, the task notes of these commits, and other workers' uncommitted edits.
