# Task LT1: the light plan of the whole level

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules),
then `docs/briefs/WAVE3-20261223.md` and `docs/DIRECTING.md`. Notes: `experiments/bellweather-arcade/TASK-LT1-NOTES.md`. Paths are
relative to `experiments/bellweather-arcade`; line numbers are from the evening of 23 December, so find things by name.

## Why

Desmic, 23 Dec, typed (`docs/STATE.md`, "The order of work"): "also we need to lock in for AAA level graphics, world, feel, art
design and gameplay first, little details we can add later". `docs/START-HERE.md`, section 1: "Beauty, wonder and awe are the biggest
aspect." And `docs/DIRECTING.md`, point 6 (Claude's working page, from Desmic's direction, and his to overrule): "Light and colour are the script. Scenes are composed like the paintings. The day's light is
the arc of the level."

The gaps:

- "No order of dark and light" (`docs/reviews/AAA-BAR-20261223.md`, Graphics 1; `aaa-20261223/critic-graphics.md` and
  `refute-graphics.md` beside it). Everything is bright at once and the eye has nowhere to land. Painting 34 uses the same loud
  colours, with a dark foreground, a quiet distance and one runner you see first. So the colours are not the fault; their order is.
  The project's own look sheet asked for the same order (`docs/skills/bellweather-look.md`, section 4, "one focal point", "three value groups").
- "The day never moves" (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`): one sunny morning from the first word to the Gate, even after
  the loss.

## What the player gets

Most felt first; each is worth having alone.

1. **A first view with somewhere to look.** When the game is handed over, the near court lies in broken shade, the wall of water stands
   quiet behind, and Zip is the thing you see first.
2. **A pool that feels like another place:** cooler, stiller, the light on the water, Zip clear against it.
3. **A morning that is taken away.** The Warden comes and the colour goes out of the light. The court afterwards is not the court he had.
4. **A way that leads by light:** through the dark to a lit opening, and out.
5. **A world that opens again** when his words come back, the fullest light of the level, and then a late, low light at the Gate that
   makes the last picture.

## What exists to build on

- **The moods.** `src/kit/sky-mood.ts`: a `Mood` is the whole light (sun, sky, fill, haze, shade colour, rim, exposure, stars, lamps).
  `buildSkyMood` blends moods by distance to `FIRST_WORDS_MOOD_ANCHORS` (`src/worlds/first-words-moods.ts:65`), measured from the
  **camera**, not from Zip. The first level stands wholly in `morning`; `afternoon` and `dusk` exist and no place in it reaches them (the film borrows them, below).
- **The city lays its own values over these.** `cityMoods` (`src/city/city.ts:135`, called at `src/main.ts:899`) merges `CITY_MOODS`
  (`src/worlds/first-words-city.ts:500`) on top. So changing the morning sun in `first-words-moods.ts` does nothing in this level.
  A plan laid over the finished blend avoids both tables.
- **Who writes last.** `force(name, k)` is one slot on top of the blend. The opening film uses it (`src/opening-film.ts:124`, let go at
  224), and so does `src/city/word-weather.ts` (SY1). Your plan belongs under it, just before `if (forced)` in `blend`.
  Change the values of `cur` in place: the sky's uniforms hold its colour objects. `blend` only walks the keys the first mood has.
- **The film stands in the same court and the same light.** It leans on `afternoon` and `dusk` by name (`src/worlds/first-words-film.ts:37` and `:90`),
  so changing those two entries changes the film. A new sun for the hand-over also lights its last shots; `film: 0` skips them, so the join
  from film to play is something to look at once, or to name as not seen.
- **What follows the mood by itself:** the wall of water and the lake (`tickWall`, `src/city/court-place.ts:81`: their light is
  `sunIntensity / 3.4`, their haze comes from `mid` and `horizon`), the cloud sea, the city's air (`cityAir`, `cityAirFrom`, `cityAirMax`),
  its shadow strength (`cityShadow`), windows, lanterns and lamp pools (`lamps`). The sky is drawn as authored whatever the exposure, so
  lower exposure darkens the place and not the sky.
- **Two ties to know.** The wall of water is as bright as the sun is strong, so a quieter wall under a strong sun needs a value of its own in
  `court-place.ts`: write that line down for its owner. And the glow over the whole picture grows with `stars` and `lamps` (`bloomFor` in `tickMood`).
- **In `src/main.ts`:** the lights are made at 182 (fill), 183 (sun) and 185 (a weak cool light); `tickMood` (942) hands the
  mood to everybody, including `setPaintStyle` (952: shade, rim, glow in the haze).
- **In `src/painted.ts`:** `COURT_LIGHT` (110) is the leaf shade under the court's two crowns, only within 10 m by 16 m of its
  middle; the grade is at 257. In `src/worlds/first-words-look.ts`: the grade, the glow, and `heroFill` .16, Zip's own small light.
- **Trying values without a build:** `mood=afternoon` holds a mood; `moodset=morning.sunIntensity:2.6,morning.sunDir.2:-7` changes
  numbers (not colours) in the merged moods; `lookset=grade.curve:.4` does it for the look.
- **A lead on the first view.** The sun is at [-16, 9, 7]. At the hand-over the lens looks toward the gate, toward -z, so the sun is
  behind it and lights everything flat from the front. Ahead and to the left, as in the painting, it would throw the tree's and the
  gate's shade toward the player and edge Zip with light. Read from the code, not seen.
- **What turning the sun costs:** the kept shadow map is redrawn at most every half second (`main.ts:966`), the city's shadow and sky
  reflection are rebuilt too, so a visible slow turn can step. The scene's cuts are good places to move it.

## What starts now and what waits

**The scenes, as a first proposal.** Brightness is 0 to 100 in grey, median of the picture's bottom third / its top third, measured on small copies
of whole stills, lettering included. Painting 34: **36 / 53**, darkest tenth 20. The court at the hand-over
(`quality/ct1/quiet-morning-1920x1080.jpg`, first picture): **70 / 66**. After the loss, the pool and the seal, from one small picture each of
`quality/cm2/r2-way-1920-b-658883c60b16.jpg` (104.7, 173.5 and 213.9 s): **65 / 39**, **57 / 51**, **51 / 52**. In the court the painting's order is upside down.
The numbers are a compass, not a pass mark; your eye decides.

| Scene | Dark | Middle | Light | The one bright spot |
|---|---|---|---|---|
| Hand-over and morning play | near paving in leaf and gate shade, about 35 to 40 | people, gate, beds | sky; the wall of water calm, about 55 | Zip, edged with sun in a patch of light |
| The Warden comes | nothing deep: "it does not turn dark and spiked" | the whole court, drawing together as colour leaves | an even, pale sky | him; then Mira, when she steps out |
| After the loss, the shell | cool shade on the ground | emptied court | thin, pale sky | the warm light at the way out (TS4's) |
| The dark of the way | nearly all of it | Zip's edges; in `quality/ts4/r2-beyond-1920.jpg` only his ring can be found | the opening | the opening, then Zip in it |
| Door and gap | the arcade behind him | the door's stone | air beyond | the far side |
| The pool | rock and near bank | the wall, quieter than now | the water's surface | Zip against the water |
| The seal | the isle's edge | rock, lodge | the seal's face | Zip dark against the pale face; its words stay the clearest thing |
| His words come back | near ground only | the town, colour returned | sky and wall, the widest range of the level | Zip, then the wall that carries him |
| The Gate | planting and near path, almost silhouettes | arch | low gold sky and water | the old face |

Change any of it for a better picture.

**Now, in new files and your own build copy:**

1. **Without a window:** the scenes as data in `src/worlds/first-words-light-plan.ts` (only what differs from the place's own mood, how long the
   change takes, where or when it holds); the blending in `src/kit/light-plan.ts`, with no game names in it, entry `buildLightPlan(...)`; and a
   small script that makes grey thumbnails and prints dark, middle and light. Run it first on stills that exist, and paint your intended darks and lights
   roughly over a court and a pool still, so the composition is settled before a window opens.
2. **A light bench in the copy:** let the probe swap candidate values while the game runs, so one run shows several lights from the same spot. `tools/probes/lt1-wire.py`
   puts the hook into the copy's `sky-mood.ts` and the call into its `main.ts`; `jn1-wire.py` and `jn1-build.sh` are the pattern.
3. **The court at the hand-over and the pool,** before and after. `film: 0` in `openGame` starts at the hand-over; `pf3: 'inward'` stands
   him before the pool after the loss (`in1-look.mjs` uses it). Use `zip=v5`. These are two starts of the game, so let one probe open both under one hold, as
   `in1-look.mjs` does with `takeLock` (run it with `VL_LOOK=1`): one look run per size with every candidate and today's light ("before") in it, then one more per size for the choice.

The hour best follows where he is and what the player has done, not a clock, so that somebody standing still does not lose the morning; and a
later start (`run=warden`, `run=gate`) or a resumed game should find its own light. Until the split, read place from Zip's position and the
scene from `window.__vlRun.phase`. The `pf3` starts take the words away in the play alone, so check what the run's phase says there before you lean on it.

Then stop and report, with the other scenes as data not yet seen.

**Waits:**

- `src/worlds/first-words-moods.ts` and `src/kit/sky-mood.ts`: the supervisor's word (after WL1's round lands). Then the hook goes in for good.
- The moments: SP1. `LEVEL.on` (`src/level.ts`) will tell `step {id}` (`come`, `drain`, `gone`, `after` and `free` are steps of the scene), `lost`,
  `solved {place}`, `crossed`, `sealOpen`, `voiceBack`, `gate`. `LIVE.run` gives the state for a later start.
- The one line in `src/main.ts` that starts the plan (after 904): write it exactly; FG1 puts it in during its turn (last section).
- The dark: TS4, then PB1. The seal and pool as places: QI1 and IN1. The Gate: GT2 and OR1. Light them as they land. For the Gate, GT2 and OR1 ask for light from the lens's left or right, never from behind the Gate, or the folds of its face go flat.

## Files

**Yours, new:** `src/worlds/first-words-light-plan.ts`, `src/kit/light-plan.ts`, `tools/probes/lt1-*`, `quality/lt1/`, `TASK-LT1-NOTES.md`,
`_scratch_review/lt1/` (one build copy, `game-a`).

**Yours after the word:** `src/worlds/first-words-moods.ts`, `src/kit/sky-mood.ts`.

**Read only:** `src/main.ts` (turns: FT1, JG1, HN1, FG1, TQ1, SV1); `src/painted.ts`, `src/city/city-shadow.ts`, `src/city/gen-probe.ts` (TQ1; any
line there goes through TQ1); `src/worlds/first-words-look.ts` (propose, with numbers); `src/worlds/first-words-city.ts`, `src/city/city.ts`,
`court-place.ts` (WL1, then WL2); `src/city/word-weather.ts` (SY1); `src/opening-film.ts` (FS1); `src/first-run.ts` (QM2, then SP1);
`src/zip/` (ZM1); `src/people/` (MF2). If the near ground cannot be made dark enough by sun and shade alone, write down the smallest change `COURT_LIGHT` would need.

## Decided already, and not yours to decide

- The supervisor: LT1 is the one owner of the level's light. WL2's part 5 has moved here. Pages written earlier today (`WAVE3-20261223.md`, `task-WL2.md`, `task-SY1.md`) still name WL2 for the two mood files; this brief is the newer word.
- `docs/START-HERE.md`, section 3: "Best graphics on High, scaled down per tier", and "No automatic quality step-downs." Compose on High; TQ1 matches the other tiers once your first scenes have settled.
- The draining of people's colour (`src/people/real-people.ts`) and of the picture's edges round the Warden (`src/main.ts:587`) exists already. Look at your light together with it, so the colour is not taken twice.
- Nothing here is Desmic's alone to decide before you start. Whether the level's light is right is his verdict on the running game.

## What to show

- For the court and the pool, one JPEG sheet per size (844x390, 1920x1080): before, after, and
  `authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`, in colour, with small grey copies underneath and their printed numbers. Same place, same lens.
- On each "after": where your eye lands first, and whether a face and the words in the air still read.
- The plan's table as printed from the data, and your painted-over stills.
- Say plainly what was not seen: the change of light in motion, any speed, Medium and Low, every scene that is still only data.

## Shared with other packages

- **The light of the day and the turns of the sky.** `window.__vlMood.force` has one slot and the last caller wins. SY1's short turns of
  the sky use it and let go with `force(null)`. LT1's slow light through the day goes under it, in the mood the place itself gives
  (`src/worlds/first-words-moods.ts`, `src/kit/sky-mood.ts`, both LT1's after WL1 has landed), so a night that passes gives back the hour it was.
  (These are WL2's and SY1's words, with LT1 in WL2's place.)
- **FG1** puts people and Zip into the shade and takes the sun from you. Tell it the lowest sun you use; it tells you how dark a face gets.
- **FR1** takes the far shore's haze and hour from `wall.tick`, so it follows you. **GP1, QI1, OR1** paint surfaces; the final brightness is
  yours. Read what they ask for in their notes.

### With this batch

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.
- **The sun may move.** LT1 decides where the sun stands and may turn it at the hand-over. FG1's shadow, GP1's painted shade and PT1's light through the leaves take the sun's direction from outside (the mood's
  `sunDir`), and none keeps an angle of its own. FR1's shore takes its haze and hour from the wall's own `uHazeCol` and `uLight`, so a quieter wall quiets the shore too. GP1 keeps how dark each part of the ground is as plain
  numbers in `src/worlds/first-words-ground.ts`, for LT1 to set.
- **LT1's one line in `src/main.ts`.** LT1 writes the line that starts `buildLightPlan(...)`; FG1 puts it in during its own turn (FT1, JG1, HN1, FG1, TQ1, SV1), if LT1's files are in the checkout by then. If not, TQ1 does in the next turn.

If something in this brief cannot be done as written, stop and report instead of working around it.
