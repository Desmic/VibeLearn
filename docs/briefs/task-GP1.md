# Task GP1: painted ground

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then sections 4 and 5 of `docs/briefs/WAVE3-20261223.md` (the machine tonight, handing back). Notes: `experiments/bellweather-arcade/TASK-GP1-NOTES.md`. Paths below are relative to `experiments/bellweather-arcade` (`docs/` and `_scratch_review/` are at the repo's root); line numbers are those of the evening of 23 December, so find things by name.

## Why

Desmic, the evening of 23 December (`docs/DECISIONS-20261210.md`, near the end): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later". And on 19 December, in the same page, on the city and nature: "So in the year 4000, we would honor the nature because we are not separate from it."

The gap is the ground, on the lock-in board (`docs/reviews/AAA-BAR-20261223.md`, package 11; the critic's entry graphics-4 and the second agent's check of it are in `docs/reviews/aaa-20261223/`, `critic-graphics.md` and `refute-graphics.md`). The ground fills the bottom third of the screen all the time, and near the lens it is large plain slabs with little wear and thin broken dark lines. The court's stone does have painted tones and some broken shade already, so this is about the near ground more than the whole floor.

Look at `quality/wk1/01-elephant-1920.jpg` and the first frame of `quality/ct1/quiet-morning-1920x1080.jpg`. Then at the foreground of painting 34, the agreed look (`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`): a dark road, one red sweep, broken sunlight. Painting 37 (`37-play-height-chatgpt-20261218.jpg`, same folder) shows the same ground at the player's height, with a puddle and fallen leaves.

## What the player gets, most felt first

1. **One bold shape underfoot.** The first time the ground is the player's, a single brushed sweep starts near the lens, runs past Zip and pulls the eye into the court. It has a dry, broken edge and the stone shows through it. It reads on a phone at a glance.
2. **Stone somebody painted.** Close to the lens there are brush marks, slabs that differ, edges worn round, a paler line where people walk. Nothing there is a flat sheet, and nothing buzzes.
3. **Sun broken by leaves** across the near ground, in large calm pieces, so Zip runs from light to shade.
4. **Wet places that hold the sky.** A few, where water would lie: by the channel, under its spill, in a worn hollow. As he passes, blue and crimson slide across them.
5. **Fallen leaves** from the great tree, thick in a corner and few in the open. If it comes cheaply, some stir when he runs through.

## What exists to build on

**Where the ten metres are.** The court is x -9 to 9, z -12 to 10, its floor at y .13, north is -z. Zip starts at `FIRST_RUN.start` (`src/worlds/first-words-run.ts`: x -1.2, z 5.6, turned a little) and looks north into the court. The lens is behind him, so the ground from him back toward z 9 fills the bottom of the picture too. The water channel crosses just ahead of him at about z 4 (`COURT_GARDEN.stream`, `src/worlds/first-words-court-garden.ts`), with stepping stones and a spill from the pool.

**What the floor is made of** (`buildWorld`, `src/facade.ts:199-248`): a navy base, a pale floor, 143 thin tiles in five tints (top at .13), and `buildPaving`'s promenade slabs (`src/paving.ts`, top at .132). Then `restyleAll` in `src/city/court-place.ts` recolours them as things load:
- `restyle(m, 'paving')` (`src/city/court-paint.ts:687`) turns the stone cream and sand by world position, and gives shade a rose tint. Its colours are `OA_PALETTE.paving` in `src/worlds/first-words-city.ts`.
- `courtLightPath` (`src/city/way-dress.ts:405`) hides the old promenade strip and lays pale setts with an inlay of light in its place, on the same outline.
- One tint of tiles is hidden (`OA_LIGHT_PATH.redLayer`).

**Much of this look was built once, and part of it is still drawn.** `dressStone` (`src/facade.ts:206`, by WF1 on 18 December) paints one red brush sweep with worn edges, cool slate and wet glints across both sets of slabs, in the shader, by world position. `hideRedPath` (`way-dress.ts:45`) removes only the red. The slate tint and the wet glints still run on the tiles, after `restyle`'s cream in the shader (read in the code, not switched off and compared): the lilac stone in the stills looks like that slate over the cream. So wet marks and a cool stone are there to strengthen, move or replace, and paint added in these materials will be tinted unless it comes later in the shader. The history matters: on 21 December the supervisor, applying Desmic's question whether a thing makes sense in the year 4000, found that the red runner "reads as a hotel carpet" (`docs/STATE.md`). That was the supervisor's judgement of a clean strip, not Desmic's word on a sweep of paint. What was left of the red later showed as loose wedges between slabs. So a sweep that runs whole across every layer, and looks brushed onto this stone, avoids both faults.

**The dark dashes** are WL1's and are not mended at 844x390. WL1 lowered the top of the navy base by .05 m (in the working tree, not yet landed), which cured a flickering slab but not the dashes; its probe `tools/probes/wl1-look.mjs`, part `floor`, asks what lies under the dark pixels. That run was still queued at 17:39. Look for its answer at the end of `TASK-WL1-NOTES.md` and in `_scratch_review/wl1/` (`report-round3.txt` has the state at 17:39) before you choose a method; if it is not there yet, choose without it and say so. A single painted surface over the stack might end them. Paint added in the existing materials' shaders avoids a new layer but keeps the stack. The choice is yours; say why.

**Light and strokes** (`src/painted.ts`, TQ1's):
- `installPaintedShading` gives every lit material `vlWorldPos` and the brush texture `vlStrokeTex`.
- `COURT_LIGHT` (110) is the broken leaf shade, only inside the court and only under two fixed circles. The near one is centred on x -5.4, z 5.8 and gone by 4.7 m (moved along the sun's slant), so the right half of the near ground has none. Shade of your own can fill that; where the two meet it would darken twice.
- The whole-frame stroke filter does nothing within about 5 m of the lens at 1080 lines, so brush marks near the lens have to be in your paint.

**To borrow:** `paintAtlas`, `cardGeometry` and the falling `oa-petals` in `court-paint.ts`; `styledWater` (`src/kit/styled-water.ts`) for how water takes the sky, though a puddle may need only a painted answer to the angle of view.

**Things that touch the ground:**
- Thin things already lie millimetres above it: Zip's soft contact spot (y .131, so any new surface above that hides it: `contactY0` in `src/main.ts`), the shade round the beds (`bedShadows`, .015 up), the light path (a depth offset of -2). A new layer can hide them or flicker with them, so look at Zip's feet and the light path in your copy.
- `court-place.ts` hides meshes named `leaf-cards` near the great tree, and `OA_FAR.hide` (`first-words-city.ts:845`) lists name beginnings that are not drawn from the Gate. Pick your names with that in mind.
- The film's ripple (`src/kit/ground-ripple.ts`) lifts plates that wear a picture of the ground taken from above, so your ground should look right from above too.
- Words, letters and made things stand on this floor and are read against it.
- The shadow map is drawn once and kept, so leaves that move should not cast into it.
- Zip's v5 body had pale thighs that melted into sunlit stone (ZM1 is darkening them). Ground a step darker behind him helps.

## What starts now, and what waits

**Now, touching nobody's file:**
1. `src/city/ground-paint.ts` with one clear entry, for example `buildGroundPaint(...)`, and its data in `src/worlds/first-words-ground.ts`: the sweep's line and width, colours, where it is wet, where leaves lie, how dark each part is. Keep the darkness as plain numbers, because LT1 will want to turn them.
2. The patch alone on a small page, beside the paintings' foregrounds, from the play lens's height and angle. `tools/assets/propview/main.ts` shows how to have the game's light and paint without the level. It leaves out the leaf shade (the fifth argument of `installPaintedShading`, `court`, has to be true) and High's post passes, so its colours are near the game's and not the same. Lay the patch at its real court coordinates, because the shade and the strokes go by world position. Its `shoot.mjs` draws in software, so write your own shooting script (`tools/probes/gp1-page.mjs`) for Chrome on the RTX. Its `vite.config.mjs` builds to `/tmp` unless `PROPVIEW_OUT` is set, so point yours into `_scratch_review/gp1/`. The page on the RTX takes a turn like any look (`node tools/lock.mjs look gp1 -- <command>`): bring several versions and both sizes to one run, the sweep in red and in at least one other colour among them.
3. The patch in your own build copy, `_scratch_review/gp1/game-a`, by `tools/probes/gp1-build.sh` and `gp1-wire.py` (patterns: `wl2-build.sh`, `wl2-wire.py`). The wire edits the copy's `court-place.ts`, and its `facade.ts` if your method needs it, with a switch on the address so before, after and the sweep's colours come from one build: the colour is better chosen in the game's own picture than on the page. `openGame` in `tools/probes/lib/player.mjs` with `query: { film: 0, zip: 'v5' }` starts at the hand-over with the body that is about to be the default. `restyleAll` runs more than once while things load, so yours should bear that. One look run at each size.

Then stop and report, with the exact lines for each owner.

**Waits, each on the supervisor's word:**
- Laying it into the court: WL1's third round landed (its first rounds are in; it still has lines open in `facade.ts` and `court-paint.ts`), then the order with WL2, which is next in the same files.
- The final values: LT1's plan of light comes first. It decides how dark the foreground is and where the bright spot falls. Its brief (`docs/briefs/task-LT1.md`) proposes the near paving at about 35 to 40 of 100 in grey, where the court's bottom third measures 70 today and painting 34's 36: a compass, not a pass mark. Until it lands, work in today's morning (`src/worlds/first-words-moods.ts`) and call your values provisional.
- Any change to the leaf shade in `src/painted.ts`: write the line for TQ1.
- The leaf's final outline: PT1 is drawing the great tree's leaf (`src/kit/painted-foliage.ts`). Use one of your own until then, easy to exchange.
- The rest of the court, then the way beyond it, once the first ten metres are liked.

## Files

- **Yours, all new:** `src/city/ground-paint.ts`, `src/worlds/first-words-ground.ts`, `tools/assets/groundview/` (the page), `tools/probes/gp1-*`, `quality/gp1/`, `TASK-GP1-NOTES.md`, `_scratch_review/gp1/`.
- **Read, never edit:** `src/city/court-place.ts`, `court-paint.ts`, `way-dress.ts`, `src/facade.ts`, `src/worlds/first-words-city.ts` (WL1, then WL2); `src/paving.ts`; `src/worlds/first-words-court-garden.ts`; `src/kit/styled-water.ts` (WL1); `src/kit/ground-ripple.ts` (HA1); `src/painted.ts` (TQ1); `src/worlds/first-words-moods.ts` (LT1); `src/worlds/first-words-run.ts` (QM2, then the split); `src/main.ts` (one package at a time).
- **Neighbours' ground:** the two quiet islands are QI1's, the Gate's isle OR1's. FG1 is giving Zip a real shadow, which will fall on your ground.

## Decided already, and not yours to decide

- The supervisor: the ten metres at the hand-over come first; the court's files stay WL1's until it lands; the light is LT1's. The supervisor picks the sweep's colour from your page and the stills of your copy.
- Yours: the sweep's line, the brush, how much wear, water and leaf, and the method. How the sweep meets the light path's inlay is yours to try and propose.
- Nothing here waits for Desmic.

## What to show

JPEG sheets in `quality/gp1/`, at 844x390 and 1920x1080:
- the patch on its page beside the foregrounds of 34 and 37, with the colour versions, and once small and grey to show whether the shape still leads (this one first: it can be judged before the copy is built);
- from the copy, before and after from the same spots: the first view after the hand-over, one close to the ground, one with Zip in sun and one in shade, a made thing or a word standing on it, and the ground from above;
- the dashes at 844x390, before and after.

Say plainly what was not seen: motion (shimmer and crawling show only when moving), Medium and Low, any cost in milliseconds, and that everything came from a page or a wired copy in today's light, before LT1's.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.
- **The sun may move.** LT1 decides where the sun stands and may turn it at the hand-over. FG1's shadow, GP1's painted shade and PT1's light through the leaves take the sun's direction from outside (the mood's
  `sunDir`), and none keeps an angle of its own. FR1's shore takes its haze and hour from the wall's own `uHazeCol` and `uLight`, so a quieter wall quiets the shore too. GP1 keeps how dark each part of the ground is as plain
  numbers in `src/worlds/first-words-ground.ts`, for LT1 to set.
- **Zip's shadow on the painted ground.** GP1's ground receives shadows (`receiveShadow`, a lit material that goes through `installPaintedShading`), so FG1's moving shadow can fall on it. If FG1 chooses the way that hooks each
  material, FG1 names the call and GP1's ground material is given to it like any other; the other way needs nothing from GP1.

If something in this brief cannot be done as written, stop and report instead of working around it.
