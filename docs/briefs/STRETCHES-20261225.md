# The first level in four stretches

25 December 2026. Written by a planner (Opus 5.6) from the four briefs, the two readers' challenges, and a look at the newest stills. It plans; it makes no rules. When JB1's join is done, four builders each own one stretch of the level end to end:
its light, ground, people, play, camera and sound. Done means seen in the build Desmic plays, at 1920x1080 and 844x390. The target is one whole first level at the quality of a top game, from the film to the lab.

## The four stretches

| Stretch | Brief | Starts and ends | Its first three things |
|---|---|---|---|
| **ST1 the arrival and the court** | [task-ST1](task-ST1.md) | The film's hand-over, to the cut on Mira's "one very patient" | 1. The first view is a painting: Zip clear on a pale warm floor, water a third. 2. The first thing he says into being is one clear, joyous picture. 3. Lantern and umbrella worth asking for again |
| **ST2 the loss and the way out** | [task-ST2](task-ST2.md) | The making stops, to his feet on the far side of the gap | 1. The court is emptied and quiet, and one warm thing pulls. 2. You see the drop and walk your own word over it. 3. The Warden's pictures are clean and do not drag |
| **ST3 the pool and the seal** | [task-ST3](task-ST3.md) | The far side of the gap, to the seal giving way | 1. The pool is one beautiful picture, reached over bridges of light. 2. A newcomer understands: one voice, one circle, one thing for the hand. 3. The seal answers what you make |
| **ST4 the ride and the end** | [task-ST4](task-ST4.md) | The open seal, to free play after the name | 1. From the seal onto the water without a stumble, and one ride by hand. 2. The end of the ride is his: one evening, his own walk to the Gate. 3. The Gate and the last picture as one painting |

**What runs through all four.** Saying a thing into being is the game's pleasure. It has three great moments: the first word (ST1), the crossing (ST2), the seal (ST3). They matter more than any prop. The other two threads are how his feet feel (ST1 puts FT1's walk in, after join step 6, for everybody)
and music and quiet (ST1 wires the score once for the whole level; then a person listens to one whole walk).

**When each can start.** Join steps 2 and 3 are in (`f64ee1c`, `cfab1ba`). JB1's landing refuses if the checkout moved while he worked, so nobody saves into `src` until he says a step is closed.

| Now, saved between his steps | After step 4 | After step 5 | After step 6 | After step 7 |
|---|---|---|---|---|
| ST1's first half day, then its parts 3, 1, 2, 7. ST4's parts 1, 3, 4, 6. ST3's two bridges | ST1's part 6 (Mira) | ST3's parts 1 to 6, the seal's contest begun at once. ST1's part 5 | ST2, all of it. ST1's part 4 (his feet) | ST4's part 5 (free play) |

**ST1's first half day unblocks the others:** the far shore's lines, the old man upright, the arrival post gone, the light plan cut into one file per stretch, the score wired once.

## Files more than one stretch needs, and their one owner
Each brief has its full list; no file stands in two. If you need a line in a file you do not own, write it in your own notes under "Asked for" (file, place, exact text, what it does). The supervisor passes it on; the owner puts it in. Anything longer goes in a file of your own, so the ask is one call.

| File (under `experiments/bellweather-arcade/`) | Owner | Who asks, for what |
|---|---|---|
| `src/worlds/first-words-light-plan.ts`, with `lightNow()` | ST1 | ST4: the evening in free play. The scenes themselves move to `first-words-light-loss.ts` (ST2), `-light-pool.ts` (ST3), `-light-ride.ts` (ST4) |
| `src/worlds/first-words-sound.ts`, `src/worlds/first-words-score.ts` | ST1 | ST2: one call for the loss's sounds. ST3, ST4: a number for their own music |
| `src/city/court-place.ts`, `src/city/court-paint.ts` | ST1 | ST4: the far shore's lines (day one). ST2: the drained amount, `oa-court-lip` below the door |
| `src/worlds/first-words-court-kit.ts`, `src/worlds/first-words-court-acting.ts` | ST1 | ST2: one canopy post; the old man upright (day one) |
| `src/story.ts`, `src/worlds/first-words-story.ts` | ST1 | ST2: the arrival post gone (day one) |
| `src/worlds/first-words-dream-words.ts`, `src/worlds/first-words-made.ts` | ST1 | ST2: the line that loads its bridge (`first-words-dream-bridge.ts`, ST2's) |
| `src/city/play.ts`, `play-making.ts`, `play-page.ts`, `play-guesses.ts` | ST1 | ST3: the contest's six places |
| `src/city/town-life.ts`, `src/worlds/first-words-town.ts`, `src/worlds/first-words-voice.ts` | ST1 | ST2: aftermath rows, two directions. ST4: the town's morning back in free play |
| `src/main.ts`, `src/zip/zip-motion.ts`, `src/kit/painted-foliage.ts` | ST1 | Anybody, by one line |
| `src/city/play-loss.ts` (`settle()`) | ST2 | ST1: calls the glide-aside move in Mira's minute |
| `src/city/play-rides.ts`, `src/city/pieces-place.ts`, `src/kit/piece-wheel.ts`, `src/worlds/first-words-pieces.ts`, `src/hands.ts` | ST2 | Nobody today |
| `src/city/quiet-isles.ts` | ST3 | ST4: stone from z -46 to -56 |
| `src/city/city.ts`, `src/worlds/first-words-run.ts` | ST3 | Nobody today |
| `src/first-run.ts`, `src/run/run-ctx.ts` | ST4 | ST1: the glide in `start()`. ST2: the kites hidden near the door. ST3: the code that reads `lean`, if numbers are not enough |
| `src/run/return.ts`, `src/worlds/first-words-run-return.ts` | ST4 | ST3: the numbers of `opened` |
| `src/kit/lake-wall.ts`, `src/title.ts`, `src/held.ts` | ST4 | Nobody today |

Two seams are judged as one picture by both owners: the film's end into the first view (the film's last keys are ST1's), and the seal opening onto the wall of water (ST3 into ST4).

## What all four leave out for now, and why
- **His bare isle:** Desmic wants to try it, and it is the largest single thing; it hangs on free play, so it comes straight after ST4's seven parts.
- **New townspeople, new models from Meshy:** his yes is needed for credits, and what we have can be moved, straightened and repainted.
- **New voice clips:** lines may still change; a clip made now is likely to be made twice.
- **The idle morning (IM1), the town's film (FM1):** more content for a morning whose first view does not hold yet.
- **The whole planted edge at the gap, village lights on the wall, new lantern skins, the ladder as shoots, the lily seat, wing lamps:** lovely details; nobody would name them in a first play.
- **Medium and Low, phones' speed:** High first; the lower tiers are High drawn cheaper.
- **Saves, reduced motion, pad details, odd answers, tools, suites:** they serve players who do not exist yet.
- **Licence names in the credits:** needed before anything is published, and publishing is held until he says so.

## For Desmic
Nothing here stops the work. Four things are his, and each is easiest to answer by playing:
1. **The bare isle.** "I need to look at it. While playing, so to make up my mind about it" (23 December). We will tell him where to find it.
2. **The music.** Nobody has ever heard the score. He gets one recorded walk first.
3. **The seal as a contest of made things.** His own wish of 12 December: "you speak into mic or type, create objects even spells and fight the boss, boss also has these abilities". If a made kite is fun, it stays; he is the one to say.
4. **The credits.** "Desmic as the creator ... Claude and GPT as the agents who have made this possible" (23 December). His old joke, "one very patient AI", echoes Mira's last line, "one very patient". He sees them side by side.

He can try the new walk today: `experiments/bellweather-arcade/tools/probes/ft1-page.html`, a double-click.

## What this rests on
Stills, notes and code read by search. Nobody who planned or challenged these briefs saw the game move or heard it. Most walk sheets are older than the new light, so each builder looks again before trusting a fault. Not read whole: the audit's own pages, WHOLE-LEVEL-GAPS and WHOLE-LEVEL-PLAN, most worker notes, the defect ledger.
