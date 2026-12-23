# Task PT1: one family of plants

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/briefs/WAVE3-20261223.md`, sections 2, 4 and 5 (his words of the day, the machine tonight, how to hand back; where it differs from this brief, this brief is newer), then
`docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-PT1-NOTES.md`. Paths are relative to
`experiments/bellweather-arcade`, except `docs/` and `_scratch_review/`, which are at the root of the repo. Line numbers are from the evening of 23 December, so find things by name.

## Why

Desmic, 23 December (`docs/DECISIONS-20261210.md`, near the end): "also we need to lock in for AAA level graphics, world, feel, art design
and gameplay first, little details we can add later". Of painting 34, 18 December (same page): "this was agreed upon".

That evening's check against a top game (`docs/reviews/AAA-BAR-20261223.md`, PT1; `_scratch_review/sup/aaa/refute-art.md`, "The plants come from several hands too") found:

- The great tree is one solid lump. Painting 34's tree has open branches, sharp leaves and sky between them.
- Round it stand hedge balls with dots, pink ball trees, jar-like plants and ragged beds. They come from several hands and fill as much
  of the picture as the buildings. In the painting every plant is made of the same sharp leaf.

Look at `quality/wl1/wide-against-painting-34.jpg` first (the painting is on its left), then
`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`.

## What the player gets

Most felt first; each is worth having alone.

1. **A great tree to look up into.** Dark boughs reach out over the court and can be followed with the eye. Leaves lie along them in flat, layered sprays with
   pointed edges, and sky and turquoise water show between. The same crimson, in the same place: still the first thing remembered.
2. **A tree the wind goes through.** A gust crosses it bough by bough, the tips flutter, a leaf lets go. Today only the falling petals move.
3. **Hedges and hanging green from the same hand.** The lip of the court is leaves with a direction and an edge, not balls.
4. **Beds with a shape.** A few large masses with a dark side and a light side, where one leaf can be read near the lens, as in the painting's lower corners.

## What exists to build on

**How the tree is made today**
- `OA_PLACE` (`src/worlds/first-words-city.ts:725`) stands it at (-7.0, .43, -4.1), yaw -.4, 15 m wide; by its file it is about 8.8 m tall and 7.7 m deep.
  `src/city/court-place.ts:358` builds it: `buildBells`, then `leafCards` (not on Low), then `fellOldTree`.
- The model is `public/props/place/place-tree.glb`. `reshadeTree` (`src/city/court-paint.ts:97`) repaints it and, once the painted crown stands, discards
  its leaves and every limb outside a narrow cone round the trunk (line 137). **So the boughs are thrown away.**
- `leafCards` (line 182) then puts 11 solid balls (`oa-canopy-body`) where they were, "no light through it as holes", under 2,400 cards of
  round blossom (`ATLAS.blossom`). **That is the lump.** It followed painting 39's soft crown; painting 34 is the one agreed on.
- **What goes if you leave `leafCards` out:** it also sets the flag (`oaHide`) that hides the model's own leaves, cuts its far limbs and sinks its roots under the paving, and it makes the
  falling petals (`oa-petals`, moved by the `tick` it returns). Without it the old Meshy crown comes back. In your copy, either let it run and hide its bodies and cards, or set the flag and make your own petals fall.
- Zip starts at x -1.2, z 5.6, yaw -.35 (`FIRST_RUN.start`, `src/worlds/first-words-run.ts`), with the crown at the top left of the picture. That is the first view.
- Two more trees in `OA_PLACE`, far off, and the hanging isles keep the model's own leaves. They are not part of the first piece; say if they look wrong beside yours.
- Colours, sun direction and counts: `OA_TREE_LOOK` (`first-words-city.ts:799`). `crownMat` (`court-paint.ts:155`) has a good idea to keep: sun coming through the leaves and at the rim.

**What can be borrowed**
- `canopyMaterial` and `clearSight` in `src/canopy.ts`: leaves near the lens, or between it and Zip, shrink away one by one. The crown once filled the
  picture on the walk to the bell (AV4-N01), so yours wants this too. `canopyMaterial` also lights each leaf by the crown's shape, which stops flicker.
- `src/kit/wind.ts`: `WIND`, one clock already ticked by the game (on your own page you tick it), and `windify`, which sways each card about its own foot, with gusts that travel. The boughs need a slower sway of your own.
- `leafAtlas` (`src/vendor/leafAtlas.ts`) and `paintAtlas` (`court-paint.ts:34`): painted leaves drawn on a canvas. Neither has the painting's
  pointed, folded, maple-like leaf; make that one.
- `tree` in `src/world.ts:71`: the old game's tree of bark tubes and leaf cards. A worked example, not the look.

**Who else reads the crown**
- The balls are found by the name `oa-canopy-body`. `crowns()` in `src/city/play.ts:189` (the name is in `src/worlds/first-words-play.ts:85`) keeps things from being made inside the leaves, and
  `src/city/zip-notices.ts:143` (name in `src/worlds/first-words-zip-notices.ts:146`) turns Zip's eyes to the tree. RD1 and HP1 lean on them too. Both readers take any `InstancedMesh` of that name and read only its
  matrices and bounding sphere, so by the code an unseen one (`visible = false`) goes on working. Hand back your leaf masses as places and radii so that one can be filled from them.
- Three bells hang in the crown (`OA_TREE_BELLS`, line 792), people sit on a bench under it (`OA_BENCH`, line 638), and the ground round the trunk is kept clear. A bough above each bell would be right.
- The name `leaf-cards` is hunted down and hidden by `court-place.ts`; use another. Children of the court's root whose names begin with a word in `OA_FAR.hide` (`first-words-city.ts:845`: `oa-bed`, `oa-petals`, `oa-vine` and others) are not drawn from the Gate.

**The other plants**
- Hedge balls: the lip of `buildCourtBody` (`court-paint.ts:836`), 150 icosahedra with small round blooms, `OA_COURT_BODY.lip`.
- Beds: `paintBeds` (`court-paint.ts:276`) with `OA_BEDS`, `OA_BED_FLOWERS`, `OA_SHRUB_SPOTS`, `OA_BED_PAINT`. `way-dress.ts:177` uses it for the Gate's isle too. The jar-like plants
  are probably its `ATLAS.leaves`, six fat ellipses; that was read in code, not checked in a picture. Climbers: `vine` (line 759).
- Reeds, and a small tree of blossom balls on a floating rock: `src/kit/half-garden.ts`. The small round trees on the lake's garden isles are `oa-isle-trees` (`buildLakeLife`, `court-paint.ts:639`). The pink ball trees at the left of the wide picture were not traced; name their source if you find it.

**The shadows.** The game draws its shadow map once and again only when Zip has gone far or the sun turns, so moving leaves leave their shadow still. Open boughs will
let real light onto the paving. The painted leaf shade there is separate: two fixed circles in `COURT_LIGHT` (`src/painted.ts:110`), neither centred on this tree. If the two disagree, write down what you would change.

## What starts now and what waits

**Now, touching nobody's file:**
1. The leaf, the way it gathers into a spray, and the boughs, in `src/kit/painted-foliage.ts`, with this level's tree as data in `src/worlds/first-words-foliage.ts`.
   One clear entry, for example `buildPaintedTree(spec)`, handing back `root`, `masses` and `tick(dt)`. Grown in code or modelled in Blender is your choice.
   Whether the old trunk stays, and how dark the wood is, is yours too.
2. The tree alone on a small page of its own, beside the painting's tree, at both sizes. `tools/assets/propview/main.ts` shows how to have the game's light and paint
   without the level; its `shoot.mjs` was written for the cloud (software drawing), and its
   `vite.config.mjs` builds to `/tmp` unless `PROPVIEW_OUT` is set: point yours into `_scratch_review/pt1/`, because drive C is nearly full. Shape can be worked out with no window: Blender stills, and the tree in flat black to see where the sky comes through. The page
   on the RTX takes a turn like any look (`node tools/lock.mjs look pt1 -- <command>`), so bring several versions to one run.
3. The tree in your own build copy: `tools/probes/pt1-build.sh` and `pt1-wire.py` (pattern: `wl2-build.sh`, `wl2-wire.py`). The wiring needs only the copy's `court-place.ts` (line 358), where the old crown is hidden too.
4. One piece of hedge and one bed corner from the same leaf, on the page. Then stop and report, so the leaf is looked at before it is everywhere.

**Waits, on the supervisor's word:**
- The swap in the court, then hedges, beds and climbers: WL1's landing, then WL2's round. Both have `court-place.ts` and `court-paint.ts`. Write the exact lines in your notes.
- Reeds and the rock's tree: WL1 and WL2 for `half-garden.ts`, CM2 for `src/court-garden.ts`.
- The final edge where plants meet stone: TN1's page of shapes (`docs/TOWN-SHAPES.md`, with `quality/tn1/town-shapes.jpg`), not written yet. Look whether it has come before you settle the leaf; do not wait for it. Until then start from `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md`,
  line 51: "Cut a triangle with one curling side", for "a roof, a leaf, a cuff and a cast shadow".

## Files

- **Yours, all new:** `src/kit/painted-foliage.ts` (kit code: it names no game content), `src/worlds/first-words-foliage.ts`, `tools/probes/pt1-*`,
  `quality/pt1/`, `TASK-PT1-NOTES.md`, `_scratch_review/pt1/`; and `authoring/props/foliage/` and `public/props/foliage/` if you model anything.
- **Read, not edited:** `src/canopy.ts`, `src/kit/wind.ts`, `src/vendor/leafAtlas.ts`, `src/world.ts`, `tools/assets/propview/`, `public/props/place/`.
- **Others':** `src/city/court-place.ts`, `court-paint.ts`, `way-dress.ts`, `city.ts`, `src/kit/half-garden.ts`, `src/worlds/first-words-city.ts` (WL1, then WL2);
  `src/court-garden.ts` (CM2, then WL2); `src/city/play.ts` and `src/worlds/first-words-play.ts` (QM1, then SP1); `src/city/zip-notices.ts` and `src/worlds/first-words-zip-notices.ts` (ZP1); `src/painted.ts` (TQ1); `src/worlds/first-words-moods.ts` (LT1);
  `src/main.ts` (one package at a time).

**Neighbours.** OR1 plants the Gate's isle and builds its crimson so that your leaf can replace its own; QI1 plants the pool's bank. So let the kit
take shape, colours and places as data. HP1 may put a high place beside the crown, not on its boughs. On Low `leafCards` is not called, so the tree there has no painted crown. TQ1's brief has it write
lines for WL2 that bring the leaves back; the supervisor will settle that with yours, so say what a cheaper copy of the same tree looks like. GP1 paints fallen leaves on the ground: give it your leaf's outline. FR1 looks at your leaf for the far shore's trees, so near and far are one family.

## Decided already, and not yours to decide

- The supervisor: the great tree first, then hedges and beds; its place and colour stay, its shape changes. Painting 34 leads where it and painting 39 differ.
- Nothing is generated outside for this. 194 Meshy credits are left and Desmic is asked before any are spent; the first parts need none.
- Nothing here waits for Desmic. Leaf, boughs, density, movement and timing are yours.

## What to show

- The tree alone beside the painting's tree, in colour and in flat black, at 844x390 and 1920x1080.
- From your copy, one look run at each size, old and new from the same places: the first view of the court, under the crown looking up, the walk to the bell, the wide view of `wide-against-painting-34.jpg`,
  and a strip of a gust. `tools/probes/wl2-look.mjs` shows how to stand Zip and place the lens.
- The hedge and the bed corner on the page. JPEG sheets in `quality/pt1/`.
- Triangles, draws and leaf cards, old and new, as counts only.
- Say plainly what was not seen: movement at true speed, frame rate, flicker in motion, Medium and Low, evening light. Note where Zip might react, and to what.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The queue at `src/city/court-place.ts`.** Seven packages of this batch need lines there: TN1 (the gate), PT1 (the tree), GP1 (the ground), FR1 (the shore), OR1 (the isle's
  import), HP1 (the high place) and LT1 (a light of its own for the wall of water). It is WL1's, then WL2's. Nobody of this batch edits it in the checkout, unless the supervisor gives one of them the file
  for its own lines. Each writes its lines exactly, found by name and not by line number, and says which old call they replace; they go in one package at a time.
- **The sun may move.** LT1 decides where the sun stands and may turn it at the hand-over. FG1's shadow, GP1's painted shade and PT1's light through the leaves take the sun's direction from outside (the mood's
  `sunDir`), and none keeps an angle of its own. FR1's shore takes its haze and hour from the wall's own `uHazeCol` and `uLight`, so a quieter wall quiets the shore too. GP1 keeps how dark each part of the ground is as plain
  numbers in `src/worlds/first-words-ground.ts`, for LT1 to set.

If something in this brief cannot be done as written, stop and report instead of working around it.
