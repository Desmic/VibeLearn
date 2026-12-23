# Task AS1: made things worth making

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the
shared rules). Notes: `experiments/bellweather-arcade/TASK-AS1-NOTES.md`. Paths below are from `experiments/bellweather-arcade`.

## Why

Saying a word and seeing the thing is the heart of this game, and the thing is the cheapest-looking part of the picture.
Desmic, 12 Dec: "imagine minecraft but with words, magical no limit, funny, fun, immersive"
(`docs/DECISIONS-20261210.md`). 7 Nov: "beautiful, awe inspiring, inspiring emotions". 18 Dec, on what people
create: "we love the things that work, that is really cool, and also beauty" (both in `docs/WORLD-IN-DESMIC-WORDS.md`).

It answers three gaps in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md` (search the titles):

- "The things he does make are balls, boxes and cones": 58 of the 67 looks are lists of primitive parts.
- "The most wished-for things have no shape of their own": the game itself offers "dragon", and it arrives as a row of
  blue letters. Letters for an unpainted word are the agreed design; the commonest wishes deserve better.
- "'Flower' ... makes almost nothing visible": read in the code, never confirmed on screen.

## What the player gets, most felt first

1. **A dragon.** She says it and something with weight and a temper is in the air over the court, wings working. "Bigger"
   swells it towards 11 m across, or as large as still stands whole in the picture; "many" makes a dozen; "ride" puts Zip on
   its back. She will try all three in the first minute.
2. **A dog.** It trots after Zip, and sits or fidgets when he stops. Someone should want to keep it.
3. **A flower that is there** when she says "flower".
4. **The common ones, made to belong:** cat, bird, fish and kite, then tree, house, moon and boat. Desmic has said
   that a "boat, lanterns etc. feel out of place for a magical and technologically advanced world set in year 4000", so
   these can be that world's own idea of a boat or a house. One finished thing is
   worth more than four half ones, so stop wherever the time runs out.

What can be seen from this part alone: the flower, in the real game, at once. The dragon and the dog, in their sheets and in
your build copy; they reach the player when WK1 has wired the words, and their parts move there after SP1.

They share the picture with a painted town. Look at Painting 34 (`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`:
bold faceted planes, rich darks, coral, turquoise, and a small golden beast running on the right) and at sheet 42
(`42-everyday-things-chatgpt-20261219.png`, same folder: its kite, bell and bridge).

A suggestion for your eye, not a decision: what Zip makes could have a look of its own that is his. He is a pearl body of
countless small motes (`src/kit/cell-motes.ts`, `cell-skin.ts`; read only). A hint of that in the things he makes could
tie them to him, if it sits well beside the town.

## What exists to build on

- `src/worlds/first-words-dream-words.ts`: `DREAM_LOOKS` (from line 261) says how each thing looks, as `{ parts }`,
  `{ maker }` or `{ prop, height }`. `THINGS` (from line 155) says what it does.
- `src/dream/dream.ts`: `loadProp` (line 84) loads `/props/<prop>.glb` through the shared Draco loader, so a prop called
  `made/dragon` needs no new code. `buildThing` (line 260) copies it with `clone(true)`, scales it to `height`, tints it
  with `recolour` (line 252) and sizes it. What follows from that:
  - `clone(true)` does not copy a skinned model properly. Separate named parts, each with its pivot at the joint, do work
    (a wing in two or three pieces, a tail as a chain); overlaps hide the seams.
  - `recolour` tints every material, eyes too. Put a `keep` custom property on materials that should hold their colour
    (exported with `export_extras=True` it arrives as `material.userData.keep`) and note the small change `recolour` would
    need. The tint moves the material's own colour, which multiplies a map or vertex colours: "red dragon" on a strongly
    blue body goes dark, not red. Try a few colours on it.
  - Every model listed in `DREAM_LOOKS` is loaded as the play starts, needed or not, so file sizes add up. A word whose
    model is missing or not loaded yet appears as a plain box.
  - This path does not call `lambertize` (`src/painted.ts:459`), which gives other models the painted shading. Compare in
    a still. If it matters, write down the change.
- `src/kit/made-things.ts`: `MAKERS` (line 26) and `buildParts` (line 256). The flower is `MAKERS.bloom`: its blossoms are
  built at scale .01 and only `userData.live` grows them, which neither `dream.ts` nor `src/city/play.ts` calls. Build
  them full size and let the live loop start its own growing; the pool's lily uses the same flower. The kite's string and
  tail motion is lost the same way.
- `src/city/play.ts` (read only) shows how a thing behaves:
  - Things face +x, stand on y = 0, in metres. The play frames Zip as a box 1.9 m high (line 212).
  - `act` (line 753) is bigger, many and ride. `startRide` (line 801) seats him at 0.92 of the thing's whole height, so
    raised wings or a high head at rest leave him floating over its back. `tickRide` also shrinks what carries him to
    about 1.15 m in radius. No need to bend the dragon's shape to this: add an empty named `Seat` where he should sit, which
    the later riding task (RD1) can use, and note how he sits until then.
  - While it carries him, or goes for Mira's page, a thing's `mode` is 'owned' and its `speed` reads 0 (`src/kit/thing-world.ts:57`),
    so wings driven by speed alone would stop in mid-air.
  - `tickPlaces` (line 231) beats the bird's wings by mesh order: `PLAY_FLAPS` (`first-words-play.ts:92`) turns the third
    and fourth meshes about x. A new bird needs its wings in those two places until that changes. The same bird also
    perches on a sign (`play.ts:1120`, wings still, built once as the sign is: if the model were not loaded by then, a box would
    stay there). Look at it in your copy before you list the word.
- `src/kit/compile.ts`: every made thing is traced in light as it appears, and `compileObject` walks all its triangles on
  the main thread, once for each copy when she says "twelve dragons". Spend triangles where they show.
- Script examples: `authoring/props/build_skiff.py` (named parts, vertex colours, export) and `authoring/place/build_place.py`
  (textured, Draco). `authoring/props/README.md` has the older habits; its 4,000-triangle budget is a phone figure, not a
  ceiling on the dragon. Report your counts.

## What starts now, and what waits

**Now, without a file in other hands:**

- The models, their scripts and Blender stills.
- The data file, the flower, and a small function in `src/kit/made-things.ts`, `stirMade(obj, moves, state)`, that moves a
  model's named parts (wings, tail, legs, head) from time, speed and mode. The kit file names no game content: which parts
  move, and how, is data.
- One look in the game at the end, when a window is free. "Dragon" and "dog" are not things in the word table until task WK1
  lands, so add them in your build copy's source only (`_scratch_review/as1/game-a`), not in the checkout, along with the
  `stirMade` call: an entry in `LEX` and one in `THINGS` for each, your looks in `DREAM_LOOKS`, one line in `tickPlaces`.
  The build script copies `src` over the copy each time (pattern: `tools/probes/cm2-build.sh`), so let `as1-build.sh` put
  these lines back after copying. Once WK1's word file imports yours, the entries are there already: have the script leave them out.

Stop and report there.

**Later:**

- After WK1: the words reach your models in the real game.
- After SP1 splits `src/city/play.ts`: one line in `tickPlaces`, after the `frozen` check:
  `stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed: b.speed, mode: b.mode, phase: b.phase })`. Until then the models
  stand in a still pose, so make that pose alive by itself.
- After PL1 and SB3: any small change you noted for `src/dream/dream.ts`.

**The data file, agreed with WK1: `src/worlds/first-words-made.ts`.** You write it; WK1 imports it and never edits it. It
imports only types (WK1's word file imports it, so anything more would go round in a circle), and exports:

- `MADE_LOOKS`: word to look, in the shape `DREAM_LOOKS` takes (`{ prop: 'made/dragon', height }`). WK1 spreads it over
  `DREAM_LOOKS`. List a word once its GLB is in `public/props/made/` and you would show it to a player.
- `MADE_THINGS`: word to `ThingSpec` (`src/kit/utter.ts:19`), for new words only, `look` set to the word. List it together
  with its look: a thing without one is drawn as a crate, which is worse than its letters. A dragon as `carry` with `moves: 'fly'`
  flies and can be ridden; a dog as `prop` should read as a follower from its word.
- `MADE_MOVES`: word to moving parts, for `stirMade`.

Write this file first, even with its three tables empty, so WK1 can build against it. WK1 spreads the two tables and gives each
word in `MADE_THINGS` its entry in the lexicon by a loop, so a word you list later reaches the player with no edit of WK1's.

## When Blender is not enough

There is no generator for this task now: the supervisor has about six generations left on one service and will ask Desmic
about more. A dragon scripted by hand may not reach the bar, and saying so is a good result. For anything you judge too
weak, do not list it in `MADE_LOOKS`. Write instead, in `authoring/props/made/generator-requests.md`: the prompt for a
reference picture, the prompt for the model, the pose, which parts must come apart, the size, and what your own attempt
got wrong (keep its still). The supervisor runs it.

## If a second worker joins

The split is by thing. You keep what lives or flies: dragon, dog, cat, bird, fish, kite, flower. The second could take what
stands or shines: tree, house, moon, star, boat, cloud, bridge, with `authoring/props/made-standing/`,
`public/props/made-standing/` and `src/worlds/first-words-made-standing.ts` (same three exports, other names). You would spread
that file's tables into yours, so WK1 still imports one file. Until you are told of one, all of it is yours, in the order above.

**Shapes for joined things (JN1).** JN1 is writing what two pieces make together. The models it wants will be listed in
`TASK-JN1-NOTES.md` under "Models for AS1" (name, size in metres, a sentence of picture, what moves or glows). They come after your
own list, on the supervisor's word. Each becomes `public/props/made/<name>.glb`; JN1's own table names it, so it needs no
entry in `MADE_LOOKS`.

## Files

- **Yours:** `src/kit/made-things.ts`; new: `src/worlds/first-words-made.ts`, `authoring/props/made/`,
  `public/props/made/` (with `PROVENANCE.json`: for each file its script, tool, origin and licence, "project-owned" for what
  you made), `quality/as1/`, `tools/probes/as1-build.sh`, `tools/probes/as1-look.mjs`, `TASK-AS1-NOTES.md`, and the build
  copy `_scratch_review/as1/game-a`. The old game's `src/story.ts` also calls the makers in `made-things.ts`.
- **Read only:** `src/worlds/first-words-dream-words.ts` and the other word files (WK1); `src/dream/dream.ts` (PL1, SB3);
  `src/city/play.ts` and `src/worlds/first-words-play.ts` (PL1, WL1 and others, then SP1); `src/first-run.ts` and
  `src/main.ts` (several); `src/zip/`, `src/kit/cell-*.ts` (ZM1); `src/kit/kit.ts` (WL1).
- The town's own creatures, boat and loaf are task AS3's (`public/props/life/`); yours are the ones Zip makes.
- Where Zip should react to a thing, and how, goes in your notes for his own task.

## Decided already, and not yours to decide

Decided by the supervisor: Blender only, as a separate background process with `-t 4`
(`"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -t 4 --factory-startup --python <script> -- <args>`);
the dragon and dog first; the data file's name and exports. How the things look is yours to judge. Whether more
generations are bought is Desmic's.

## What to show

- For each thing, one JPEG sheet from Blender in `quality/as1/`: front, side, three-quarter and from behind and above (the
  player's view), lit like the court, beside a 1.7 m figure, and small, as it is on a phone. For the dragon and dog, add a
  strip of the parts moving. Put the dragon beside a crop of Painting 34 and say where it falls short.
- A table of triangles, parts, materials and file size.
- One full look run at 844x390 and one at 1920x1080, muted, `VL_LOOK=1`: dragon, bigger, many, ride, dog, flower, then the
  rest. `tools/probes/ln1-play.mjs` already takes a list of words (`--words "dragon@6,bigger@5,..."`). Check that things
  appear at all on the logic lane (`VL_CHIP=intel`) first. `npx tsc --noEmit` clean on the checkout.
- Say plainly what was only seen in your build copy, and that speed, sound and a real phone were not judged.

If something in this brief cannot be done as written, stop and report instead of working around it.
