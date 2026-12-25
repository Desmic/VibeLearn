# Task ST4: the ride and the end, from the open seal to free play

Settled 25 December 2026 after two readers challenged it. One builder owns this stretch until it is good: light, ground, people, play, lens and sound. Paths are from `experiments/bellweather-arcade/` unless they start with
`docs/` or `_scratch_review/`. Find code by name. The four stretches together: `docs/briefs/STRETCHES-20261225.md`.

## Why
Desmic, 25 December: "let us first meet our target and avoid over-engineering things upfront." "So we should keep our creativity on top, both you and me." "it's not good to throw away all the things that we have right now."
23 December: "we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later". 19 December, on the wall of water: "So that people can do fun activities like surfing, next level kind of surfing on that."
23 December, on what follows the name: "I think free play would be good."

**Today** (stills only, from the checkout's own build after join step 3: `quality/jb1/step-3/1920x1080-ride-sheet.jpg`, `1920x1080-gate-lab-sheet.jpg`, `844x390-…`). The ride is the best minute in the level, and the rest on still water at evening is one of its most beautiful pictures. The Gate's face is there now, warm and strong, with its open books.
Around them it drops. The waiting kite is dark red against a red-brown hall, half behind Zip's head. A bare olive hill and a patchwork of tiled land fill the sky of the ride and stand behind the Gate. From the rest he is carried up into hard blue noon, past the undersides of rocks, back to where he began; about a second after the set-down the white takes him, and a minute later he is left holding a name on a screen, for good.

Read first: `docs/THE-STORY.md` 3, 5 and 7; `docs/RESPECT-THE-PLAYER.md`; `docs/YEAR-4000.md` 1 and 3; `TASK-JB1-NOTES.md` (its last part), `TASK-LW1-NOTES.md`, `TASK-RD1-NOTES.md`, `TASK-GT2-NOTES.md`, `TASK-OR1-NOTES.md`, `TASK-FR1-NOTES.md`. Paintings 34 and 35.

## Where the stretch begins and ends
- **Begins** when the seal gives: `onSealOpen` in `src/first-run.ts` calls `wallBuild` (`src/run/wall-way.ts`). The seal and its opening are ST3's.
- **Then** his thing waits, comes, he rides (`src/city/wall-ride.ts`: leap, ride, calm, rest, ashore), lands; `toGate`, `ask`, `lastPicture` (`src/run/gate.ts`); `src/lab-scene.ts`.
- **Ends today** at the game's name, phase `end`, the player held. It should end in free play, which is yours.

## Comes in with the join (build on it)
- **In since step 3:** RD1's wall way (his own word goes out over the edge and waits; only the stick pushed toward it gets him on; RD1-R9 was to give the line Enter at once, yet in JB1's step-3 walk Enter was still refused for about 13 s), LW1's ride and its lens, GT2's Gate and lab, OR1's isle. LT1's ride, evening and Gate light since step 2.
- **Step 6:** JG1's leap. **Step 7:** SV1 writes `src/first-run.ts` too: free play goes in after it.
- **ST1 on his first day:** FR1's far shore stands (his few lines in `court-place.ts`; the shore itself is yours); the ride's light in a file of your own; the score wired once for the whole level.

## What to build: biggest first
### 1. From the open seal onto the water, without a stumble; and one ride by hand
- **Should be:** his voice is back and the player can say something at once. It sails out and hangs against the turquoise wall, tugging. One push and he is gone.
- **Smallest change:** find what still refuses Enter after the seal (`wallQuiet`, `yieldQuiet` in `src/first-run.ts`; `canOpen` in `src/dream/dream.ts`, ST1's file) and let the line have it as soon as his voice is back. Then `waits`, `shot` in `src/worlds/first-words-wall-way.ts`. The hall fills the way to the water from where he stands, so move the waiting spot as well as the lens until water stands behind the thing, whatever its colour. If the way from the duel's end to the edge catches his feet, ask ST3 for the stone.
- **Before any paint: ride it yourself, by stick and by keys, with sound.** Every judgement so far is from stills. Does leaning carve? Does climbing cost and dropping pay? Is there one moment to aim for? JB1 found that a player who steers once and lets go is brought home in seconds and loses most of the ride: letting go should coast, not end it. Write three sentences. If a hand gets nothing, that comes before parts 4 and 6: the numbers are in `src/worlds/first-words-wall-ride.ts` and `src/kit/steered-seat.ts`.
- **Done when:** played from the duel's end, first try: a word, a push, the leap, with water behind the waiting thing at both sizes; and a second ride is wanted.

### 2. The end of the ride is his
- **Now:** the lanterns hang on a brown hoop; then he is lifted back through noon light to the same stone, and the white takes him by the clock.
- **Should be:** the same lanterns in the same places with nothing between them. The way home is a last joyous glide in the same evening, steered by him; or it is cut, and the ride sets him down by the Gate's light. Try the glide first; if it is not a joy in half a day, cut. Set down, he is the player's again, and he goes to the light when he goes.
- **Smallest change:** `buildLanternRing` in `src/city/wall-ride-company.ts`: the hoop goes, and that is all; painting 35 has these lanterns. The light: one evening from the rest to the Gate, in `src/worlds/first-words-light-ride.ts` (LT1 keeps `evening` until the Gate by the phase, yet the sky is hard blue in the step-3 still of the way home: find what overrides it).
  In `src/run/wall-way.ts` `landed()`: no `toGate` by time. In `src/first-run.ts` after a ride: his feet past `F.end.onto`, no clock (`RUN_RETURN.end`, `.aloud.silent` in `src/worlds/first-words-run-return.ts`; also answers GT2-R3). A player who stands still may stand still; the light at the end of the way is the pull.
- **Done when:** in one uncut take he rests among the lanterns, comes down in evening light, turns, looks back at the water as long as the player likes, and walks into the light by the stick.

### 3. The Gate and the last picture, as one painting
- **Now:** the face is good. The pictures round it are not yet: the town's tree stands dead centre behind him and a row of round bushes with pale balls across the middle; the patchwork land fills the right; Zip's legs are one dark blue; the last picture is as busy as the arrival.
- **Should be:** `quality/or1/isle-from-the-builder.jpg` in the game's own evening light: one crimson bough over a warm face, water to the right, a quiet dark foreground, the name on it.
- **Smallest change:** look again once FR1's shore stands. Then the shots in `src/worlds/first-words-run-gate.ts` (OR1 asks for the lens at x .1), the `gate` light, tones in `src/worlds/first-words-gate-isle.ts`; hide or lower the row of bushes. Zip's blue is ST1's part 7. Leave time for this part: people keep the last picture.
- **Done when:** the arrival, the question, the answer and the name are watched moving at both sizes, and the last picture could hang beside painting 34. Mira's page over the arch and the Gate's last look at the player stay in for Desmic to see; say so.

### 4. The land the ride goes past
- **Now:** the smooth olive hill, and the patchwork of farm tiles overhead.
- **Should be:** painting 34's thin living shore high on the water: folded roofs, crimson trees, then blue air; and one wild green place that looks loved.
- **Smallest change:** **plant the hill first, it is the bigger win.** Cast one ray through its middle on the ride sheet to name it, then PT1's leaves and a few crimson trees, or sink it for the ride. Then look at the new shore **from the ride**: its quay has big plain facets under the crest (`quality/fr1/step-2-draft.jpg`, bottom right). Smaller stones, or planting and water hanging over the lip (`src/city/far-shore.ts`, `src/worlds/first-words-far-shore.ts`).
- **Done when:** one whole ride has no still with a bare hill, tiled fields or plain lumps in it, and ST1 says the shore is right in the court's first view too.

### 5. The name, a line or two, then the city is his (after join step 7)
- **Now:** the name, then nothing (GT2-R2).
- **Should be:** the name stands about six seconds, then his joke and the makers, one line at a time in its letters; any push or key ends them. A white, quiet; then he is in the court in evening light with every word he met. He can say anything, ride anything, take the wall again. No line about it.
- **Smallest change:** after `lastPicture` (`src/run/gate.ts`), `teleport` to the court with the play as it is once his voice is back: the run's phase `after` and one mark that the Gate has been passed, so the Gate never calls by itself. Do not invent a new phase name unless that fails: light, music, sound and hands read the phase by name, and an unknown one silently gives noon and silence.
  ST1 gives you two lines: the evening in `lightNow()` for that mark, and one call that gives the town its morning voices back (`src/city/town-life.ts`: after the loss the people are held in their hurt pieces). Mira is not there. Keep it to the court and the wall; what is unfinished elsewhere shows.
- **Done when:** with no reload, a word is said in the evening court, it is ridden, and the wall is ridden a second time.

### 6. The water under him, toward painting 35
- **Now:** pale see-through ovals blur across the near water, the wake is even grey-white strokes, the wall one blue.
- **Smallest change:** in the near-water shader in `src/city/wall-ride.ts` and `WALL_WATER`, `WALL_WAKE`, `WALL_DROPS` in `src/worlds/first-words-wall-ride.ts`: draw the ovals out into thin foam along the flow (do not delete them: they carry the speed), deepen the troughs, let the crest glow where it is thin, break the wake's edges; the white zigzags on hard turns become torn spray. Keep his size, stance and speed.
  This touches the best minute in the level: keep the old numbers beside the new and compare moving, never by a still alone.
- **Done when:** laid beside painting 35 it holds, nothing on the water reads as a smudge, and it feels at least as fast.

### 7. The wall is heard (small)
- **Smallest change:** MU1's one line in `src/run/wall-way.ts` (second part of `tools/probes/mu1-wire.py`), or the music lands before he reaches the lanterns. The rest of the score is ST1's wiring. Record a ride, listen, send ST1 a number for the wall.
- **Done when:** the music opens as he climbs and comes home as he rests. Nobody has ever heard it: say so until a person has.

## Afterwards, not in this pass: a taste of his bare isle
Desmic, 23 December: "I need to look at it. While playing, so to make up my mind about it". It comes straight after parts 1 to 7 and hangs on free play, so the end keeps its pull. By the still water where the ride rests lies a small bare isle of pale stone, and beside it another, just as bare. He steps off; what he says there stays while the page is open; he leaves by getting back on. Nobody mentions either isle.
Two stones cut as `src/city/quiet-isles.ts` cuts its own, at `calm` in `src/worlds/first-words-wall-ride.ts`. Tell Desmic where to find it, or he will not meet it.

## Does it belong (the maker writes his own sentence again)
- **The thing he rides:** his own word, and a delight. **Riders on the wall:** people out for the joy of it, on boards they shaped for this water.
- **Lanterns at the rest:** someone set them there because evening on still water is lovely; they hold their own circle, as anything there can. **The far shore and the green place:** people who honour the wild live thinly along its edge and tend it because they love it.
- **The Gate, its books and path:** a being that loves to be given something to read; people come to be read to. **The ladder and basket:** somebody likes to sit up there and sing to one branch. **The lab's desk, mug and paper:** near our own day on purpose. Keep it plain.

## Lines
- Keep: Gate "What are you after?" Zip "I'll let you know." Gus "He's still learning. Once training ends, that stops." Pim "Don't tell him." None has a clip. No new line on the ride; the two unused ones in `VOICE_LINES` stay out.
- Credits, never voiced: "Made by Desmic and one very patient AI. No robots were harmed. A few were rebooted." (from `src/title.ts`) / "Desmic, creator" / "Claude and GPT, the agents who made this possible". Show Desmic the joke beside Mira's "one very patient": the echo may be lovely or may cheapen her line. His to say.

## Left for later (a line in your notes, no work)
New skins for the lanterns; figures under the far sails; the villages' lights running down the wall; the ladder as living shoots; leaves parting in a gust; one source for the title's and the end's credits; the licence names in full (needed before anything is published, and publishing is held); Continue on a finished game; passing the Gate by a hold; people on the Gate's isle; voices; other tiers.

## Files
- **You own:** `src/run/wall-way.ts`, `src/worlds/first-words-wall-way.ts`, `src/city/wall-ride.ts`, `src/city/wall-ride-company.ts`, `src/city/wall-ride-crest.ts`, `src/worlds/first-words-wall-ride.ts`, `src/kit/steered-seat.ts`, `src/kit/lake-wall.ts`; `src/city/far-shore.ts`, `src/worlds/first-words-far-shore.ts`;
  `src/run/gate.ts`, `src/worlds/first-words-run-gate.ts` (credit lines too), `src/city/gate-face.ts`, `src/worlds/first-words-gate-face.ts`, `src/city/gate-isle.ts`, `src/worlds/first-words-gate-isle.ts`, `src/island.ts`, `src/lab-scene.ts`, `src/title.ts`;
  `src/first-run.ts`, `src/run/run-ctx.ts`, `src/run/return.ts`, `src/worlds/first-words-run-return.ts`, `src/held.ts`; and `src/worlds/first-words-light-ride.ts` (voice, evening, gate) once ST1 has cut it out.
- **You need from others.** ST1: the shore's lines, `lightNow()`, the town's morning, a music number. ST3: stone from z -46 to -56. **Others need from you, in `first-run.ts`:** ST1 the glide in `start()`; ST2 the kites hidden near the door; ST3 the numbers of `opened`. Put those in first.
- **A line in a file you do not own:** write it in your notes under "Asked for": the file, the place, the exact text, what it does. The supervisor passes it on and the owner puts it in between two of his own savings. Anything longer goes in a file of your own, so the ask is one call. Meanwhile try it in your build copy.
- **JB1 is still joining.** Save only when he says a step is closed. Parts 1, 3, 4 and 6 can begin now. `src/first-run.ts` (parts 2 and 5) is written by his steps 4 to 7: a few lines between two closed steps, free play after step 7.

## Constraints, measure and report
- Compile, build, start the game, watch the changed scene on the RTX. Landscape only, no suites, no Meshy credits, no new character, no switches. The Warden's word on the monitor stays withheld. Mark changed lines `(task ST4)`; keep line endings; never commit or push. Notes in `TASK-ST4-NOTES.md`, stills in `quality/st4/`.
- `quality/jb1/step-3/` is the "before". At the end one uncut film from the seal's last exchange to free play, with the seconds without control counted from the light to the name, and stills of what changed at 1920x1080 and 844x390. Look at every one.
- One frame time on the wall, the game alone on the card: never measured in the joined level.
- Say what is not verified: music heard by a person, a thumb on a phone, Medium and Low, how the steering feels in Desmic's hands.
- **What this rests on:** stills, notes and code read by search. No planner or reader saw it move or heard it.

If a constraint cannot be met, stop and report instead of working around it. Put deviations, ideas and doubts under "Proposed changes" in your report; do not silently change the brief.
