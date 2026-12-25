# Task ST1: the arrival and the court, a morning you would stay in

Settled 25 December 2026 after two readers challenged it. One builder owns this stretch until it is good. Paths are from `experiments/bellweather-arcade/`
unless they start with `docs/` or `_scratch_review/`. Find code by name; line numbers may have moved. The four stretches together: `docs/briefs/STRETCHES-20261225.md`.

## Why
Desmic, 23 December: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later".
25 December: "let us first meet our target and avoid over-engineering things upfront." "So beauty, usefulness, things that they love, because there's no limit
to the amount of energy and materials they have." "it's not good to throw away all the things that we have right now. We should work with the things that make sense going forward."

**Today** (from stills only). The film is strong, and so are the crimson tree, the folded gate and the wall of water. Then the player gets control and the picture falls
apart: people cut off fill the near left, faces stand there twice, a crook like a desk lamp stands in front, and Zip is dark on a dark violet floor. The first word is the
game's promise, and in the still we have the red kite vanishes against the red tree behind a planter, with Zip's feet cut off. "Lantern" gives a brown post with a pagoda cap, twelve times.

Read first: the "Now" block of `docs/STATE.md`; `docs/STORY-AND-WORLD.md`; `docs/THE-STORY.md` 2, 3, 6 and 7; `docs/YEAR-4000.md` 1 and 3; `docs/RESPECT-THE-PLAYER.md`; paintings 34 and 39 in `authoring/concepts/out/`; `quality/jb1/step-2/`;
`quality/jb1/walk-1920-b0d3578-1.jpg` and `-2.jpg`; `quality/fr1/step-2-draft.jpg` ("The court today": the older court, whose floor read better); `TASK-FT1-NOTES.md`, `TASK-MU1-NOTES.md`.

## Where the stretch begins and ends
- **Begins** at the film's hand-over: `finish()` in `src/opening-film.ts` fires `onDone`, and `start()` in `src/first-run.ts` glides the lens to the player's view. Phase `play` (`src/run/morning.ts`).
- **Ends** when `come()` makes the phase `scene`: after join step 4 that is the cut on Mira's "one very patient". The Warden's scene is ST2's; the film before the scarf is the film's.

## Comes in with the join (build on it)
- **In since step 2:** LT1 light, FG1 light on figures, PT1 tree, GP1 ground, TN1 gate and shapes, TQ1 tiers.
- **Step 4:** MI1 (Mira's minute; the Warden only on the player's own word; `settle()` in `play-loss.ts`), CT1 (the town answers what is made).
- **Step 5:** SY1 talk, JN1 two things joined, MW1 weight and landing, **WL2, which takes the old boards off the bells by its own line at `buildSayings` in `src/main.ts`: do not touch that line before it is in.**
- **Step 6:** JG1 leap and glide, HN1 hands, ZP1 Zip noticing, HP1 the high place.

## First half day: small things the others wait for
1. FR1's far shore: its few lines into `src/city/court-place.ts` (text in `tools/probes/fr1-wire.py`, without its `shore=old` switch). ST4 owns the shore itself. Set your first view only after it stands: it changes the top right corner.
2. The glass-flower man kneels and stands upright (`KneelFix` both turns in place of `StoopTend`, `src/worlds/first-words-court-acting.ts` ~139; white hair and raised hand kept). ST2's best shot needs him.
3. The arrival post goes (`src/story.ts` ~946-956, `berth` in `src/worlds/first-words-story.ts`): it crowds ST2's door. A small worn 14 set in the paving keeps the hint of the one before; nobody mentions it.
4. The light plan's scenes go into one file per stretch, in the same order, spread back into `src/worlds/first-words-light-plan.ts`: `first-words-light-loss.ts` (warden to gap, ST2), `-light-pool.ts` (pool, seal, ST3),
   `-light-ride.ts` (voice, evening, gate, ST4). No number changes. After that each builder tunes his own light without asking.
5. MU1's score, once, for the whole level (part 8, first step).

## What to build: biggest first
### 1. The first view is a painting
- **Now:** `step-2/1920x1080-11-first-view.jpg` and the 844 one. Near people cut by the frame, faces twice, the water a strip, six pale words over the bells, "say anything..." far from Zip at 844.
- **Should be:** as painting 34: one dark shape near, **a small dark Zip clear on a pale warm floor**, one path for the eye to tree and gate, the water filling the right third.
- **Smallest change:** put today's still beside the older court in `fr1/step-2-draft.jpg` first and win back what was better there: the lighter warm floor under him, a fuller crown, a lens a little higher and wider. Then `start.zip` and
  `start.yaw` in `src/worlds/first-words-run-morning.ts`, the last keys in `src/worlds/first-words-film.ts`, the `morning` light, `src/worlds/first-words-ground.ts`, `src/worlds/first-words-foliage.ts`. Shade belongs to the near shape, never to the floor under the hero.
  Move the near group back and recast the doubles in `src/people/town-people.ts` (move people, do not thin the crowd; the film uses the same cast, so watch the landing once). The gardener loses the wordless `Watering` clip and most of her stoop by numbers.
- **The invitation:** the offered words hang in one calm place against sky or water, clear of bells and stick, and the line sits by Zip (`src/city/play-guesses.ts`; the line's own place is in `src/kit/say-line.ts`).
- **Done when:** at both sizes nobody is cut by the near edge, no face is there twice, a third of the picture is water, and the eye finds Zip first.

### 2. The first thing he says into being
- **Now:** `step-2/1920x1080-13-first-word.jpg`: red on red, planter in front, feet cut. MI1-D14: after a long wait the lens can stand outside the terrace wall.
- **Should be:** the best three seconds of the morning: the letters, the thing growing, and Zip's joy, he and it whole in one clear picture with sky or water behind the thing. Any first word, not only a kite.
- **Smallest change:** where it is set down (`src/city/play-place.ts`, `placeFor`) and where the lens goes (`MAKING` and the shot under it, `src/city/play.ts`): prefer the side where the thing stands against water or sky; never through a solid; keep his feet in.
- **Done when:** kite, dragon, bell and one odd word are each a picture you would send to a friend, at both sizes.

### 3. What his words make is worth asking for again
- **Now:** `1920x1080-29-lantern.jpg`; walk sheet 1, s-17 to s-22. Kite, dragon, boat, house and cloud are good: keep them.
- **Should be:** **lantern:** a live light in a round skin of colour, no post; it bobs after Zip like a duckling, low, behind and to his sides, warms the ground and faces; twelve are a small flock that never fills the lens.
  **Umbrella:** ribs, a pale stem, a curled handle; it opens with a pop and tilts over whoever is under it.
- **Smallest change:** `lantern` and `umbrella` in `DREAM_LOOKS` (`src/worlds/first-words-dream-words.ts`), their moves in `src/worlds/first-words-made.ts`. If code shapes fall short, a Blender script in `authoring/props/made/`. Stop when these two delight.
  The bridge's shape is ST2's, in a file of its own; you add the line that loads it.
- **Done when:** say "lantern", then "a dozen", and walk to the gate: they come along and light the way.

### 4. His feet (after join step 6)
- **Now:** one pace, no weight: the feel critic's first point (`docs/reviews/AAA-BAR-20261223.md`). Every stretch is walked with it. FT1's walk is written and tried only on a page.
- **Should be:** he gathers speed, leans, plants, turns and stops with weight; walk, jog and run by how far the stick is pushed.
- **Smallest change:** FT1's lines in `move()` in `src/main.ts` (`tools/probes/ft1-wire.py`), on without a switch, together with the gait blocks of `tools/probes/ft1-motion.patch.txt` in `src/zip/zip-motion.ts` (not its "stop" blocks). Neither goes in without the other.
  Known to be open: letting go at half stick slides his foot. Look at it moving, from the side too.
- **Done when:** you like running round the court for a minute doing nothing. Desmic can try it before that: `tools/probes/ft1-page.html` opens by a double-click. Tell ST2, ST3 and ST4 the day it goes in.

### 5. The court has nothing left over in it
- **Now:** the empty brown bed Zip can stand inside, the crook with two kites, an orange cloth ending in a square navy cut, thin slivers at the gate's feet, a pale cone of light on the path.
- **Smallest change:** plant the bed with PT1's leaves (`src/kit/made-things.ts`, `src/story.ts` ~465); it opens a little with each thing he says, and gets a solid. The crook goes, and its two kites hover and tug by themselves (`src/facade.ts` ~383-450).
  The planter is reshaped into a seat only if it still stands in the view after part 1. Find cloth, slivers and cone by hiding things in the running game (start at the old arch's feet, `src/worlds/first-words-city.ts` ~703, and `authoring/props/town/build_court_gate.py`).
  Keep cloth, crumbs, cup and the half-painted wing: a lived-in place is not a leftover.
- **Done when:** a slow turn from the start and a walk to the gate show no bare soil, no crook and no cut edge.

### 6. Mira's minute is directed (after join step 4)
- **Now:** walk sheet 2, s-25 to s-33: her back for most of the reading, a black thorny stair behind her, a lantern in front, her last line across the stair.
- **Should be:** three pictures: the page and her hands; her face as she reads, water behind; the two of them small by the lake for the last line, quiet air around it.
- **Smallest change:** shots in `src/worlds/first-words-mira.ts` and `src/city/mira-welcome.ts`. What he made glides out of her frame by the same move ST2 writes on `settle()`; you call it. The stair, once HP1 is in: pale coral stone as the gate, more curl, less spike (`HIGH_FORM.look`, `src/worlds/first-words-high-place.ts`).
  Time once how long a player who has made his six things waits for her. In the old walk it was about 100 s; if it is still long, let her come sooner (`src/worlds/first-words-morning-clock.ts`). Without the player's own word the Warden still never comes (Desmic, 23 December).
- **Done when:** played once with ten things made first, her face is seen while she reads and nothing stands on her last line.

### 7. Zip and the tree hold their paint in the shade
- **Now:** `844x390-zip-in-shade.jpg`: one dark blue all over. JB1 found on 25 December that his legs are as blue in full sun at the seal, so it is not only the tree. Trunk and boughs are smooth plastic brown.
- **Smallest change:** `tools/probes/jb1-blue.mjs` first. Suspects: FG1's edge or multiply; the deep paint `#0b3a50` in `ZIP_PLACES` (`src/worlds/zip-hero-look.ts`). Change the one number that does it. Then bark near black with burning edges; the tree's bells bronze with one lit side (`buildBells`, `src/city/court-place.ts`).
- **Done when:** from sun through shade to sun, pearl, gold and scarf stay his, and nobody would say he changed colour.

### 8. The morning is heard, and one person walks on water
- **The score:** `tools/probes/mu1-wire.py` lists the lines for `src/worlds/first-words-sound.ts`: put in, on for the whole level, no switch and no mask, one chooser (`runScore`). The Gate's old theme goes with it. The one line in `src/run/wall-way.ts` is ST4's. ST3 and ST4 listen and send you a number for `RUN_SCORE.mix`.
  In the morning it lies under speech and bells, thins for Mira's last line and stops dead as the Warden comes. Nobody has heard any of it: record one walk, send it to Desmic, and call it good only after a person has.
- **The town:** one stroller, then the child, crosses the channel on the water itself, a ring of light under each foot; nobody remarks on it (`src/city/town-life.ts`, `src/worlds/first-words-town.ts`).
- **Done when:** the recording has no gap at control and every word is clear; and standing still a minute, you see one thing you would like to be able to do.

## Does it belong (the maker writes his own sentence again)
- **Planted bed:** the court keeps it because it opens for new words; it was sung up, never dug. **Lantern:** kept for company; a word in a skin. **Umbrella:** kept for the drumming of rain.
- **The two kites:** they like the wind there, and people like looking up. **The worn 14:** somebody was fond of the one who was to come; it is worn because people step round it kindly.
- **Mira's page:** she likes paper because it can be lost and caught. **High stair:** a song somebody climbed, left standing for the view. **Watering can:** she could ask for rain; she likes the weight.

## Lines
| Where | Old | New | Clip |
|---|---|---|---|
| `src/worlds/bellweather-lines.ts` ~19 | "That bell plays one tune. Has done for years." | "That bell plays one tune." | no file. Its direction hangs on the exact text: change it in `src/worlds/first-words-voice.ts` ~243 too |
| same, the answer | "Same tune every hour. Safe, I suppose." | "I sang it another. It was very polite about it." | **has one (b07ba69e.mp3): goes silent** |
| passing talk, new | | "We'd worked out what it's all for. Then she laughed, and we lost it." | none |
| passing talk, new | | "I finished it. It's perfect. I've been sitting in front of it for a week." | none |
| passing talk, new | | "Eleven years we've argued where that bench should face. Don't you dare settle it." | none |

"Again! Do it again!" (`src/worlds/first-words-play-making.ts`): after step 4, listen whether anybody still says it; if so, cut it. At most one of the new lines in a walk through the court, so the town does not turn wise.

## Left for later (a line in your notes, no work)
Lamps on crooks, yellow discs, banners without poles; the page folding into a bird; bell, star, tower, tree and table; loaves that differ; the stall as a maker's bench; Mira's small ledger rows. New townspeople (Meshy credits), Thistle, IM1, FM1, new clips, Medium and Low beyond one look, tools, suites, saves.

## Files
- **You own:** `src/main.ts`; `src/story.ts`, `src/worlds/first-words-story.ts`; `src/facade.ts`; `src/opening-film.ts`, `src/worlds/first-words-film.ts`; `src/run/morning.ts`, `src/run/morning-clock.ts`, `src/worlds/first-words-morning-clock.ts`, `src/worlds/first-words-run-morning.ts`;
  `src/city/play.ts`, `play-ctx.ts`, `play-making.ts`, `play-page.ts`, `play-place.ts`, `play-guesses.ts`, `play-rows.ts` (all in `src/city/`) and `src/worlds/first-words-play.ts`, `-play-making.ts`, `-play-page.ts`, `-play-guesses.ts`; `src/kit/say-line.ts`, `src/dream/dream.ts`, `src/kit/made-things.ts`;
  `src/worlds/first-words-dream-words.ts`, `src/worlds/first-words-made.ts`; `src/city/mira-welcome.ts`, `src/worlds/first-words-mira.ts`; `src/city/town-life.ts`, `src/worlds/first-words-town.ts`, `src/people/town-people.ts`, `src/worlds/first-words-court-acting.ts`, `src/worlds/bellweather-lines.ts`, `src/worlds/first-words-voice.ts`;
  `src/city/court-place.ts`, `src/city/court-paint.ts`, `src/court-garden.ts`, `src/worlds/first-words-court-garden.ts`, `src/worlds/first-words-court-kit.ts`, `src/worlds/first-words-city.ts`, `src/worlds/first-words-ground.ts`, `src/worlds/first-words-town-shapes.ts`, `src/worlds/first-words-foliage.ts`, `src/kit/painted-foliage.ts`, `src/worlds/first-words-high-place.ts`, `src/city/festival.ts`;
  `src/worlds/first-words-light-plan.ts` (with `lightNow()`), `src/worlds/first-words-sound.ts`, `src/worlds/first-words-score.ts`; `src/worlds/zip-hero-look.ts`, `src/zip/zip-motion.ts`, `src/kit/stride.ts`, `src/worlds/first-words-stride.ts`; `authoring/props/town/`, `authoring/props/made/` and their models.
- **You need from others:** ST4: the glide in `start()` in `src/first-run.ts`, if the new first view asks for it. ST2: the glide-aside move in `src/city/play-loss.ts`.
- **A line in a file you do not own:** write it in your notes under "Asked for": the file, the place, the exact text, what it does. The supervisor passes it on and the owner puts it in between two of his own savings. Anything longer goes in a file of your own, so the ask is one call. Meanwhile try it in your build copy.
  You own the most shared files, so read the asks to you each time you save, and put them in first: three people wait on you.
- **JB1 is still joining.** Save into `src` only when he says a step is closed; his landing refuses if the checkout moved. The first half day and part 3 can be written now and saved between his steps 3 and 4; parts 1, 2 and 5 between steps or after 5; 6 after 4; 4 after 6.

## Constraints, measure and report
- Compile, build, start the game, watch the changed scene on the RTX. Landscape only, no suites. No Meshy credits. Mark changed lines `(task ST1)`; keep line endings; never commit or push. Notes in `TASK-ST1-NOTES.md`.
- Done means seen in the checkout's own build. For each part a before and after of one place, 1920x1080 and 844x390, in `quality/st1/`; look at every still. At the end one recording from the scarf to the Warden and a plain paragraph on how it plays.
- Say what is not verified: sound heard by a person, phones, Medium and Low.
- **What this rests on:** stills, sheets, notes and code read by search. No planner or reader saw the game move or heard it.

If a constraint cannot be met, stop and report instead of working around it. Put deviations, ideas and doubts under "Proposed changes" in your report; do not silently change the brief.
