# Task ST2: the loss is felt, and the way out is his own doing

Settled 25 December 2026 after two readers challenged it. One builder owns this stretch until it is good. Paths are from `experiments/bellweather-arcade/` unless they start with
`docs/` or `_scratch_review/`. Find code by name. The four stretches together: `docs/briefs/STRETCHES-20261225.md`.

## Why
Desmic, 23 Dec: "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later".
25 Dec: "let us first meet our target and avoid over-engineering things upfront." "So we should keep our creativity on top, both you and me."
21 Dec (`docs/THE-STORY.md`): "What he loses is his ability to speak." "He purposefully gives an opening in that puzzle so that it can be solved."

**Today** (stills only). The Warden is the strongest thing in the level: pale, huge, ringed, and the shell's arcs rising round the court are lovely. Then the loss does not show. Control comes back in the same bright festival with a hot red
runner, blooming beds, letters, a word in big gold cubes and a lamp all asking for the eye at once; only Zip is grey. An umbrella the player made crosses the old man's face in the one shot that is his. The dark is a violet blur over half the picture.
At the edge Zip says "That goes all the way down." and we see bushes and boards; then the crossing carries him.

Read first: `docs/STORY-AND-WORLD.md` (section 5: the Warden and Mira); `docs/THE-STORY.md` 4 and 7; `docs/THE-WHOLE-GAME.md` 2.11; `docs/DIRECTING.md`; `docs/YEAR-4000.md` 1 and 3; `TASK-JB1-NOTES.md`, `TASK-AF1-NOTES.md`, `TASK-PB1-NOTES.md`, `TASK-JG1-NOTES.md`.

## Where the stretch begins and ends
- **Begins** at step `stop` of `RUN_WARDEN.steps` (`src/worlds/first-words-run-warden.ts`, `src/run/warden.ts`): the making stops and Mira's line hangs.
- **Then** steps `come` to `free`; the shell (`src/city/trap-place.ts`, the arranging game in `src/city/pieces-place.ts`, `PIECE_TRAP`); `PLAY_PROBLEMS`: dark (z -3.4 to -6.3), door (z -11.2), gap (z -12.8).
- **Ends** when `gapWay` says he has arrived on `PLAY_GAP_FAR` (z -19.5) and `onCrossed` fires. The next page and the walk to the pool are ST3's; everything before `stop` is ST1's.

**Evidence** (older than the new light; no still of the loss exists since f64ee1c, so look again before trusting a fault):
[A] `quality/jb1/walk-1920-b0d3578-2.jpg` and `-3.jpg` (s-34 to s-67); [B] `quality/jb1/walk-844-rest-1.jpg`, `-rest-2.jpg`, `walk-844-film-3.jpg`; [C] `quality/ct1/after-the-loss-1920x1080.jpg`, `quality/wl2/r1-door2-1920.jpg`.

## Comes in with the join (build on it)
- **Step 4, AF1 with CT1 and MI1:** Zip's reach and open mouth, the old man's hand coming down, both rings lit in one frame, the Warden closing the shell behind his hand and leaving over the lake, the page kept on Zip, the people's poses and lines after the loss, `settle()` for made things.
- **Step 5:** PB1 (a temper for each place, the dark as a curtain, the edge's gulls and mist, a looking-down lens, `gapWay`); RD1 (his own said bridge can be walked); JN1, SY1, MW1; WL2 (the winged door, its swifts; the old boards gone).
- **Step 6:** JG1 leap and glide, HN1 the hold on F and the pad, ZP1 Zip noticing. In already: LT1's scenes, TN1's gate.
- ST1 on his first day: the old man upright; the arrival post gone; the loss's light in a file of your own; the score wired once (it changes the swell of the closing shell: listen to it before adding a sound there).

## What to build: biggest first
### 1. The court is emptied, and one thing pulls
- **Now:** [A] s-58, s-59, [B] s-27: as bright as the morning; at 844 the thin place is small and far off.
- **Should be:** colour and warmth have left ground, cloth and flowers; the shell's pale light is the light. From the first second of control the thin place is the one warm, moving, **sounding** thing, with her page lying in it, and the letters at his feet are the one thing to touch.
  Each place that opens gives some colour back; the far side of the gap has most of it. Colder, never murky: Zip's scarf, the page and the beauty of the water stay, and faces and the way read on a phone.
- **The quiet belongs to this part.** At `stop` the morning's sounds leave one by one. After the shell has met there is almost nothing: his steps, and a warm hum at the thin place that grows as he nears. The people's voices come back near him, low. Each place that opens gives a sound back.
- **Smallest change:** numbers in `src/worlds/first-words-light-loss.ts` (`taken`, `emptied`, `dark`, `lit`, `gap`). If light cannot calm the runner and the beds, one `drained` amount driven from `src/city/play-loss.ts`; ask ST1 for the one place in `src/city/court-paint.ts` that reads it. Drain cloth and flowers first, the lake last. Sounds in a file of your own, one call from ST1 in `src/worlds/first-words-sound.ts`.
- **Done when:** a still at `free` beside the morning from the same spot: nobody would call it the same hour, and the eye goes to the thin place first, at both sizes; and one minute after `free` is quieter than the morning, with the hum in it.

### 2. The gap: you see the drop, and you walk your own word over it (after join step 6)
- **Now:** [A] s-66: no drop in the picture. s-67: he is already over. Any five letters make the crossing and it plays itself (`crossGap` in `src/city/play-rides.ts`; `WAY_OUT.gap.hop: true`).
- **Should be:** he comes through the door and the ground stops. Air, gulls below him, the far side small and warm. The player makes something out of the words he has gathered (or tries a word aloud and gets its letters), it lies out over the air, and the player walks him over it with the drop in view. Different words cross differently: a bridge springs, a boat or a kite is ridden and steered, a long word is walked letter by letter.
  A leap and a glide just make it. The deck forgives; falling short puts him back on the lip at once.
- **Smallest change:** `WAY_OUT.gap.hop` to false (`src/worlds/first-words-way-out.ts`); in `src/city/gap-way.ts` every solved answer is ground to walk on or a thing to ride. Tune PB1's edge lens so drop, answer and far side are one picture; keep the player's own lens while he walks. Then say the answers a player tries first, once each: bridge, kite, boat, one long word. Whatever solves the gap must carry him.
- **The said bridge** is one long folded sheet that runs out from his feet, curved, with rail-like folded edges so it is known as a bridge at a glance, a seam of light along it, a little too springy. Its shape goes in `src/worlds/first-words-dream-bridge.ts` (new, yours); ST1 adds the line that loads it. It must stay RD1's deck.
- **The edge:** the green lobes and red balls below the door are probably the court's planted rim, `oa-court-lip` and `oa-court-lip-blooms` in `src/city/court-paint.ts`: hide those names once to be sure, then ask ST1 for the change. The old posts, ropes and planks (`src/city/gap-edge.ts`) go, and **the same day** one grown bridge tip stands on each side,
  leaves stirring, leaning toward the other across the air: today the planks are the only hint of what to say, so the hint must not be missing for a day. `src/kit/half-garden.ts` already braids living branches: read it, use it. When his word lies across, the tips curl over and hold it. The larger planted lip waits.
- **Done when:** say "bridge", hold the stick forward, and he crosses on his own feet with the drop in view; let go half way and he stands there over the air.

### 3. The Warden's pictures are clean, and the scene does not drag
- **Now:** [A] s-41, s-53 to s-57: a made umbrella crosses the old man's face, a lamp glares beside him. The green see-through slab at the Warden's feet ([A] s-55, s-56) is the light bridge at the court's south edge. The player has no control for about 65 s, and one wide shot returns again and again.
- **Smallest change:** as the making stops, any made thing between a scene lens and its subject glides aside on the hush, about a second. Extend `settle()` in `src/city/play-loss.ts`; write no second mover. ST1 calls the same move for Mira's minute. The slab: `awayIn` in `src/run/warden.ts` already hides `kit:light_bridge` in the shots `back` and `walk`; add the shot it still shows in.
  Then watch the whole scene once with sound, after AF1. If it drags, take seconds out of held shots. Touch no line.
- **Done when:** the scene is filmed once with an umbrella and a lamp made near the old man, his face is clean, and you did not look at the clock.

### 4. In the shell, the hand knows what it can do (small; do it early)
- **Now:** F must be held to take his chest and nothing shows it, so a player on keys can be stuck (JB1-D8). It stops people, so do it as soon as step 6 is in.
- **Smallest change:** the ring already on his chest breathes when he is still and wordless, brighter toward the thin place; any first press warms it. It is `chestRing` in `src/kit/piece-wheel.ts`, driven by `wheel.glow(...)` in `src/city/pieces-place.ts`: one more value there. No text.
- **Done when:** somebody on keys, told nothing, gets out of the shell.

### 5. The door stands alone in its picture
- **Now:** [A] s-64, s-65: post, tall pole, banner, kites and planter crowd it; at 1920 the lens sees it edge-on, while at 844 ([B] s-33) the same door is seen from the front and is lovely.
- **Smallest change:** first the lens, so the door is seen from the front from the lit dark on. The post is gone by ST1. The pole is probably one of the two `canopy_post` rows in `src/worlds/first-words-court-kit.ts` (at -1.03 and 3.2, z -8.14): hide each once, then tell ST1 which one to move. The kites: `src/first-run.ts` already hides the group `Flight school` while his ring is open (`kitesAway`); ask ST4 to let that be true near the door too.
- **Done when:** walking from the lit dark to the door, nothing crosses it, and through the open door the seal's round disc is in view: that is where he is going.

### 6. The dark is a place, and the lens is not in it
- **Now:** [A] s-62, s-63: half the screen is fog and Zip stands in a corner facing us; the player cannot see where to go.
- **Should be:** a deep soft curtain that leans away from him, with a glint of the door's light through it, so you want to go in.
- **Smallest change:** look at PB1's curtain first. If it reads as a place, spend an hour on the fade near the lens and move on. If not: `darkVeil` in `src/city/play-problems.ts` and the `dark` numbers in `src/worlds/first-words-way-out.ts`. The lens stays behind him with the way in front, off the pillar.
- **Done when:** walking up to it, watched moving, you always see Zip and where he can go; and the light opening it is a good second.

## Does it belong (the maker writes his own sentence again)
- **The dark:** the people here love a cool, thick shade to nap in, and the straw hat is somebody's favourite, put down for a nap. Keep the hat.
- **The proud door:** everyone is fond of it because it has manners and taste. Keep "Rude." and "A door with taste."
- **The grown bridge tips:** two living branches somebody trained toward each other over the air because it is lovely to watch them meet; they met every morning. Now they are asleep, and closing over Zip's sheet is waking. Nobody says why they sleep.
- **The said fold:** Zip makes it in one breath, as a child makes a paper bridge, and it holds because he means it. **The Warden, his rings and the shell:** they fit; leave their shapes alone.

## Lines (in passing; two minutes)
| Who | Old | New | Clip |
|---|---|---|---|
| passer-by | "Old Teo used to carry a lamp through there. You could set your watch by him." | "Old Teo used to walk his lamp through there. It was afraid of the dark." (still lends `lamp`) | none |
| gardener | "Forty years I've stopped for lunch by that bell. I'm starving and I don't know why." | "Forty years I've had my plum by that bell. I'm still holding the plum." (still lends `bell`) | none |
| Zip, dark opens | "Light! The dark folds back." | "Morning." | none; its direction hangs on the old text: ask ST1 to change it in `src/worlds/first-words-voice.ts` |
| Zip, under the door | "Under it goes. Click. Good small thing." | "Good small thing." | none; the same |

The neighbour's "It opens? Since when?" keeps its words; its direction in `src/worlds/first-words-way-out.ts` becomes: the door has politely refused him all morning. The Warden's and Mira's voiced lines stay.

## Left for later (a line in your notes, no work)
The whole planted lip and grown bridge ends beyond one tip a side; rebuilding the dark in layers if PB1's works; a lens for the gardener's meeting; wind below the edge; saves, reduced motion, pad details, tools, tests, Low and Medium, small ledger rows.
For the supervisor, not to build: the Warden and Mira leave south over the lake, the way out leads north, and only her pages join the two. Is that enough?

## Files
- **You own:** `src/run/warden.ts`, `src/run/warden-leaves.ts`, `src/worlds/first-words-run-warden.ts`, `src/worlds/first-words-aftermath.ts`, `src/worlds/first-words-run-early.ts`, `src/warden-figure.ts`, `src/court-scene.ts`; `src/city/play-loss.ts`, `src/city/page-kept.ts`, `src/city/shell-says-no.ts`, `src/city/trap-place.ts`, `src/city/pieces-place.ts`, `src/kit/piece-wheel.ts`, `src/worlds/first-words-pieces.ts`, `src/kit/blank.ts`, `src/hands.ts`;
  `src/city/play-problems.ts`, `src/worlds/first-words-play-problems.ts`, `src/city/play-rides.ts` (`crossGap` and what he rides on foot; the wall's ride is ST4's own files), `src/city/way-out.ts`, `src/worlds/first-words-way-out.ts`, `src/city/gap-edge.ts`, `src/city/gap-way.ts`, `src/city/way-door.ts`, `src/city/leap-place.ts`, `src/worlds/first-words-leap.ts`, `src/kit/half-garden.ts`, `src/city/living-sounds.ts`;
  `public/props/way/way-door.glb` with `authoring/props/way/build_way_door.py`; new: `src/worlds/first-words-dream-bridge.ts`, your sound file, and `src/worlds/first-words-light-loss.ts` once ST1 has cut it out.
- **You need from others.** ST1: the bridge's line, the sound's call, the drained amount and `oa-court-lip` in `court-paint.ts`, a `canopy_post`, two directions, any aftermath row in `src/worlds/first-words-town.ts`. ST4: the kites near the door.
- **A line in a file you do not own:** write it in your notes under "Asked for": the file, the place, the exact text, what it does. The supervisor passes it on and the owner puts it in between two of his own savings. Anything longer goes in a file of your own, so the ask is one call. Meanwhile try it in your build copy.
- **Start after JB1's join step 6** (part 2 rests on the leap). Before that: the "before" stills, the bridge's shape and the tips, written but saved only when JB1 says a step is closed.

## Constraints, measure and report
- Compile, build, start the game, watch the changed scene on the RTX. Landscape only, no suites, no Meshy credits, no switches. Mark changed lines `(task ST2)`; keep line endings; never commit or push. Notes in `TASK-ST2-NOTES.md`, stills in `quality/st2/`.
- Before and after of the same places from the checkout's own build, 1920x1080 and 844x390: `free`, the old man's shot, the dark from 4 m, the door from the dark, the lip, mid-crossing. One continuous film from `stop` to the far side at the end; watch it moving.
- One frame time standing before the dark, the game alone on the card (its smoke was never measured).
- Say what is not verified: sound heard by a person, phones. One person who does not know the answers tries the shell once; say what they did.
- **What this rests on:** stills, notes and code read by search. No planner or reader saw the game move or heard it. That the lobes are `oa-court-lip` is read from code, not proven.

If a constraint cannot be met, stop and report instead of working around it. Put deviations, ideas and doubts under "Proposed changes" in your report; do not silently change the brief.
