# Task FR1: the far shore

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then
`docs/briefs/WAVE3-20261223.md`, sections 2, 4 and 5 (his words of the day, the machine tonight, how to hand back; where it differs from this brief, this brief is newer), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-FR1-NOTES.md`. Paths are relative to `experiments/bellweather-arcade`;
line numbers are from the evening of 23 December, so find things by name.

## Why

Desmic, 23 Dec, typed (`docs/DECISIONS-20261210.md`): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first,
little details we can add later". On painting 34, 18 Dec (same page): "this was agreed upon". The bar (`docs/START-HERE.md`, section 1): "Beauty, wonder and awe are the biggest aspect."

The gap is from the lock-in board (`docs/reviews/AAA-BAR-20261223.md`; the critics' full pages are in `docs/reviews/aaa-20261223/`), Graphics 3, "The distance
falls apart": the hill above the wall of water is a patchwork of pale tiles, and the clouds are piles of round balls. The hill is in the first view and
fills the sky on the wall ride. The world critic, separately: it "reads as pale tiles", not as land where people live.

## What the player gets

Most felt first; each is worth having alone.

1. **From the hand-over, a shore where people live.** Above the bright edge of the water, land climbs into the sky: terraces with lit fronts and shaded
   undersides, crimson trees in masses, folded pale roofs, dark cypresses, small warm windows. The near edge is clear. Higher and further along it goes
   quieter and bluer until it is air. Nobody could say where it ends, and no grid shows.
2. **From the ride, the same place overhead.** High on the wall he passes close under it: trees with leaves, houses with sides, a waterfront. It
   holds up at that distance and still reads as the shore he saw from the court.
3. **Signs of life,** if the first two are good: a few lights that come and go, a thread of falling water, their colour in the water below.
4. **Clouds that look brushed,** after the hill: broad torn masses with a lit side, in place of heaped balls.

## What exists to build on

**What the hill is.** Two things laid over each other:
- *The land* is only paint: the top half of one curved sheet, in the fragment shader of `src/kit/lake-wall.ts` (`FRAG`, from the comment "the far shore: painted
  terraces" to the line `c = mix(c, tone, land)`). By the code, the patchwork comes from there: `pick` chooses one of three tones for each cell 110 m long and
  12 m high, with hard edges.
- *The town* is `buildShore` in `src/city/court-paint.ts:336`: instanced meshes named `oa-shore-*` (painted fronts from `facadeGeometry`, halls, trees, cypresses).
  `src/city/court-place.ts:365` calls it once the small models have loaded. Its data are `OA_WALL` and `OA_SHORE` in `src/worlds/first-words-city.ts:597` and `:613`.
- The town covers only the middle 30% of the wall's length (`spread: .3`) and thins out up the slope; the land runs on without it, so there the tiles stand bare.
  `quality/wk1/01-elephant-1920.jpg` shows that end: the lens in the court looks south, the wall on its left. (It is from 09:21, before WL1 softened the top edge; the tiles are still there.)
- There is little air: `OA_WALL.haze` is .3 and the town's own haze .12.

**The shape.** The bend's radius is 215 m, the sweep 3 radians, and the shore starts halfway up it. The land begins about 140 m above the walk, almost
upright, and curls back overhead to about 370 m. `buildLakeWall` hands back what you need to place things (`window.__vlLakeWall` at run time): `at(u, v, lift)`,
`upAt(v)`, `frameAt(u, v, lift, yaw, k, out, upright)`, `farPatch(material, haze)` and `opts`. `upright` stands a house with its back to the land, so its
front shows from the court. Things truly standing on the land show only their roofs from there. The ride sees them from another side, so try both early.

**A way in without editing the wall.** `lakeWallAddOns` in `src/kit/wall-spray.ts` is a list of functions run on the wall as it is built. `src/kit/falling-sheet.ts`
uses it to rewrite part of the sheet's shader in place; you can do the same to the land. Push your function before the wall is built (at import, as `court-paint.ts:29` does).
Three lines in that shader are anchors for others, so leave them standing: "// the far shore: painted terraces following the curve" (`falling-sheet.ts:33`),
"// haze: with distance, toward the edges and up into the sky" (`src/city/wall-ride.ts:171`) and `gl_FragColor = vec4(c, alpha);` (`wall-ride.ts:176`).
The ride builds its near water from the finished fragment shader, the sheet's uniforms and its defines, with a vertex shader of its own: a new varying in your
patch would stop that water compiling. New uniforms are fine.

**Worth knowing.**
- The camera's far plane is 650 m. Past it, `farPatch` draws everything at one depth, so far pieces no longer sort among themselves: draw order decides.
- `src/city/play.ts:418` walks the scene for things that stand near him, and skips `lake-wall-sheet` by name. A mesh bent by its shader has false positions there.
  Real positions avoid that.
- WL1 has made two changes here. The land's top now thins into the sky (`lake-wall.ts:148`), and LW1 saw from the wall that the straight cut edge is gone (LW1-D2).
  The small trees' bare grey was tinted red (`court-paint.ts:395`), but the flat grey lumps in the front row were still there (LW1-D1,
  `quality/lw1/fault-LW1-D1-still-there-1920x1080.jpg`): those trees are seen from the back.
- The small models are `public/props/place/place-shell-mini.glb`, `place-hall-mini.glb` and `place-tree-mini.glb`, made by `authoring/place/build_place.py`.
- Horizon clouds: `src/kit/horizon-clouds.ts`, whose `atlas` paints each cloud from round puffs. The clouds nearer by are in `src/kit/cloud-sea.ts`, and `src/main.ts:910` puts its puff material on
  the meshes named `cloud-masses`. Which of the three the board's balls are is not known; find out.
- The wall's haze colour and hour reach it through `wall.tick` (called by `tickWall` in `court-place.ts`). `farPatch` hands the haze on to your materials by itself, but not the
  hour, and `wall.haze` can only be set, not read. Both live on the sheet's material: `uniforms.uHazeCol` and `uniforms.uLight` of the mesh `lake-wall-sheet`
  (`fallingSheet` and `nearWater` reach that material the same way). Share those uniform objects and your shore follows the day.
- The opening film shows the same wall, at dawn and at dusk (`src/opening-film.ts:207` takes the level's own wall when there is one; `quality/ha1/still-2-rivers-49.00.jpg`
  has the pale tiles over the court). Your shore will be in those shots too.

**The paintings** (`authoring/concepts/out/`): `34-wind-print-habitat-chatgpt-20261217.png`, right side, and `35-water-wall-chatgpt-20261218.jpg`, left and top. In both
the shore is a narrow, broken line of folded roofs and crimson trees with warm lights below, climbing beside the water. Behind it is blue air, not a hillside. Across the
top of both, a second town hangs upside down: crimson crowns, and blue faceted undersides ending in points. Whether ours becomes such a line, or stays land that dissolves sooner, is yours to find.

## What starts now and what waits

**Now, touching nobody's file:**
1. *The shape, without a game window.* Lay out the shore on the wall's own curve in Blender, with the lens at the hand-over (52 degrees tall; he stands at
   x -1.2, z 5.6, yaw -.35, `FIRST_RUN.start`) and one lens high on the ride. Put the still beside the paintings' crop.
2. *The shore in the game's own drawing.* `src/city/far-shore.ts`, one entry `buildFarShore(wall, parent, options)` that hands back `tick` and `dispose`, its places and colours in
   `src/worlds/first-words-far-shore.ts`. Show it first on a small page of its own: the wall, the sky colour, your shore, and the paintings' crop beside it. The page is a browser window too,
   so it takes a look turn, but it loads in seconds.
3. *In your own build copy,* wired by `tools/probes/fr1-wire.py` (pattern: `jn1-wire.py` and `jn1-build.sh`; only the copy's files change): the old town and tiles off, yours on, with an address switch
   back to the old one for pairs. One look run from the court and one from the ride.

Then stop and report, with the exact lines for the swap in your notes.

**Waits:**
- Replacing the hill in the game: WL1's round, then the supervisor's word on whose hand puts your lines into `court-place.ts` (WL2's brief has that file and `court-paint.ts` after WL1).
- The final haze and the hour of light: LT1, the light plan of the whole level. Until then use what the wall is given today, and write down what the shore wants from the air.
- The clouds: after the hill has been judged, and after WL1 (`horizon-clouds.ts` carries its mark). You may propose their look now in a still.

## Files

**Yours, new:** `src/city/far-shore.ts`, `src/worlds/first-words-far-shore.ts`, `authoring/far-shore/`, `public/props/far-shore/` (only if you make models),
`tools/probes/fr1-*`, `quality/fr1/`, `TASK-FR1-NOTES.md`, `_scratch_review/fr1/` (build copy `game-a`). No existing file is yours.

**Read only:**
- WL1: `src/kit/lake-wall.ts`, `falling-sheet.ts`, `horizon-clouds.ts`, `src/city/court-paint.ts`, `court-place.ts`, `src/worlds/first-words-city.ts` (WL2 has the last three after it).
- LW1: `src/city/wall-ride*.ts`, `src/worlds/first-words-wall-ride.ts`.
- LT1: `src/worlds/first-words-moods.ts`, `src/kit/sky-mood.ts` (WL2's brief still names them; they are LT1's).
- `src/kit/wall-spray.ts` and `src/kit/cloud-sea.ts`: to call and read. `src/city/play.ts`: QM1, then SP1. `src/main.ts`: one package at a time.
- PT1 is making the plants near the player (`src/kit/painted-foliage.ts`). Look at its leaf shapes if they exist, so far and near trees are one family; do not wait for them.

## Decided already, and not yours to decide

- The supervisor: the hill comes before the clouds, FR1 builds beside the old hill, and the haze follows LT1.
- The board: the water itself is at the bar. Its colour and fall stay; lights in it (part 3) are a touch, handed over as a proposal.
- The ringed moon stays where it is. `docs/WORLD-BIBLE.md` (the town court, "Where the eye goes") plans a view with it: "the arch frames the far Spire and the ringed moon together". It
  hangs to the south-west, away from the wall.
- The green hill of the town that stands in the water near the wall's end (LW1-D6) is another thing and stays; the ride turns back before it.
- Nothing here waits for Desmic. The first parts need no Meshy credits; if you come to want a generated model, say which and why in your report (194 are left, and he is asked before any are spent).

How it looks, how much of it there is and how it is made are yours.

## What to show

- The Blender still or page still beside the crops of paintings 34 and 35.
- From the game, at 844x390 and 1920x1080, High, muted, old and new in the same light: the hand-over; the view that showed the bare tiles in `01-elephant-1920.jpg`; one wide
  still beside painting 34. `tools/probes/wl1-look.mjs` has lenses for the first and the last (`VIEWS`: `court`, `wide`; also `courtwide`, and `shoretop`, close on the shore's edge).
  It has none for the bare tiles, so set that one in your own probe.
- From the ride, both sizes: low on the water, high under the shore, and in the air. `tools/probes/lw1-look.mjs` shows the way in (`film=0&wallride=1&ride=wait`); `window.__vlRide.ride.seat.set(a, b, way, speed)`
  puts him high at once (the shore is near b 281; the ride turns him back by b 262).
- One still at dusk or in drained light, to see that the shore dims with the wall.
- One still on Low, to see that it is the same place drawn cheaper, and the count of draws and triangles, old and new.
- Say plainly what was not seen: shimmer and popping at true speed, frame rate, a real phone, the shore under LT1's light.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.
- **The sun may move.** LT1 decides where the sun stands and may turn it at the hand-over. FG1's shadow, GP1's painted shade and PT1's light through the leaves take the sun's direction from outside (the mood's
  `sunDir`), and none keeps an angle of its own. FR1's shore takes its haze and hour from the wall's own `uHazeCol` and `uLight`, so a quieter wall quiets the shore too. GP1 keeps how dark each part of the ground is as plain
  numbers in `src/worlds/first-words-ground.ts`, for LT1 to set.

If something in this brief cannot be done as written, stop and report instead of working around it.
