# Task QI1: The two quiet islands as a place

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then sections 2 to 5 of `docs/briefs/WAVE3-20261223.md` and `docs/START-HERE.md`.
Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-QI1-NOTES.md`. Paths are relative to `experiments/bellweather-arcade` unless they start
with `docs/` or `_scratch_review/`. Line numbers are of the evening of 23 December and move: find things by name.

## Why

Desmic, typed on the evening of 23 December (`docs/DECISIONS-20261210.md`, near the end): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first,
little details we can add later". The bar (`docs/START-HERE.md`, section 1): "Beauty, wonder and awe are the biggest aspect."

The gap is World 1 on the lock-in board (`docs/reviews/AAA-BAR-20261223.md`), "Past the door the world is not finished"; three of its five critics named it. Where the player stands still longest,
at the pool and then at the seal, there are plain boxes, a toy tower, a blank white disc and bare pink rock. IN1 has the boxes, the creatures and the new lodge. Nobody has the ground,
the banks, the planting, the depth of the water or the seal's surface. That is this package.

See it in `quality/cm2/r2-way-1920-b-658883c60b16.jpg`: the pool from 162 to 208 s, the seal after that. At 190.9 s the view already opens on the wall of water; that is worth keeping.

## What the player gets, most felt first

How it looks is yours; this is the aim. Each part is worth having by itself.

1. **A pool somebody made and has looked after for years.** The bank has a shape: a low place to kneel, a higher shoulder, a stone worn hollow where people sit. The stone is dark and shining where the water
   reaches it, pale and dry above. Things grow where they would, thick on one side and open on the other, so that he looks across the water to the wall of water beyond.
2. **Water you can see into.** Pale stone under the shallows, falling away to a deep blue-green middle, with something of the sky on it. The fish IN1 made has somewhere to swim.
3. **Ground that was laid and walked on.** Paving smoothed along the way people go, moss or low planting where they do not, instead of one sheet of pink rock from bridge to bridge.
4. **The seal's island: the same hands, then his.** The keeper's stone, planting and wear run up toward the seal, and near it they go plain. The seal's face gains a real surface, seen when it
   is silent and the light crosses it. When it speaks, its words are still the clearest thing in the picture.

## What exists to build on

**The two islands.** `INWARD_WAY` in `src/worlds/first-words-inward.ts:36` has every place. The pool: centre (2.5, -31.5), water radius 2.6, walked out to 5.6. He comes on at about z -26 and leaves at about
z -37. The seal: paving centre (2.5, -44.3), radius 3.5; the seal at (2.5, -47.7); the way on from z -48.6. A lost duel sets him back at (2.5, -38.4). The landing isle and the bridges are not in this package.
When the seal is beaten he walks on through the spot where it stood, so the middle of that line has to stay open.

**He walks on a level plane.** Everything from the water's edge out to 5.6 m, and the seal's paving, is walkable, and his feet stay at one height whatever is drawn there (`enable()` in `inward-place.ts`). A bank that rises where he
can tread swallows his feet. So a real rise needs either a place he does not go (past 5.6 m, or in the water) or a solid of its own: `addSolidCircle` and `addSolidBox` in `src/facade.ts:30` (narrow gaps between solids are closed by themselves). A few solids are fine if he can
still go all the way round and come close to everyone he can listen to: the frog (4.6, -28.8), the fisher (5.4, -31.0), the reeds (-.6, -35.0), the sleeper (5.3, -43.8), the lodge (-1.3, -46.6), and in the water the lily, the boat and the heron.
`reach` in `INWARD` and `SEAL` says how close. Three lights for the words he finds hang 2.3 to 2.7 m over the far half of the water (`INWARD.locks`), and faint lines of writing hang above each speaker: tall planting behind them can make them hard to read.

**The rock** is drawn by `src/city/city.ts` (`levelled`, 485) from two generated models. `pressFlat` (`src/kit/press-flat.ts`) brings their tops to y .118 wherever he walks and lets them rise back to dunes
within .9 m outside that. So a surface laid on top has almost no height to live in: expect flicker, and plan for it (a small depth offset, or thin stones with real edges). `warmRock` (`src/city/court-paint.ts:486`) gives the rock its cream and rose.

**The water** is made in `buildInward` (`src/city/inward-place.ts:174-177`): a flat disc 2 cm above the ground, `styledWater` with the look `QUIET_POOL_WATER` (`src/worlds/first-words-water.ts:31`), nearly opaque.
There is no basin: `pressFlat`'s `hollow` only leaves natural dips unfilled. Depth has to be made. Three ways: a floor drawn as if seen through the surface, shifting with the eye; an edge that
stands higher, with the water raised inside it (IN1's creatures, pads and rings all follow one `water()` height, set in the call its wiring makes; a high edge also hides the water from a low lens); or a real hole in the rock, which needs `city.ts`. The first two need nobody's rock.
A floor shows only through a clearer surface: `opacity` in the look is [1, .94], at depth and at the shore. `styledWater`'s `mask` says where it reads deep and where there is water at all (under about .1 nothing is drawn), and `paintField` on
`WaterMask` takes any shape, so neither the deep part nor the water's edge need be a circle. Painting only ever raises a mask's values: start a new mask, not today's round one.

**What IN1 has already built** (`src/city/pool-life.ts`, 221 to 237; data in `src/worlds/first-words-pool.ts`; in IN1's copy, not in the game): 46 rim stones from the water's edge to about 2.94 m, pads, reeds in the water's
edge, a tree at (-2.4, -34.8) that leans over the pool, falling petals, the fish and its shadow. `buildPoolLife` hands back `setting` (`rim`, `pads`, `reeds`, `tree`, `petals`), so any of them can be hidden by one line.
Its wiring also moves the lily to (1.2, -30.1) and hides the old round lip. IN1 is still at work: read `tools/probes/in1-wire.py` as it is when you start.

**The seal** is in `src/city/seal-place.ts:32-55`: `satin` and `bandM` are its two materials, `disc` its shallow face (rim radius 1.98, centre 2.4 m up), `pale` the soft whitening round it, `base` a dark spot on the
ground. Its words are dark ink about .5 m in front of the face, mostly in the upper half and up to 3.6 m wide. When it is beaten the disc sinks 5.4 m straight down through the paving.

**To borrow:** `paintBeds`, `leafCards`, `cardGeometry`, `paintAtlas`, `vine` in `src/city/court-paint.ts`; `bedShadows` and the folded octagon of `planters` (not exported) in `src/city/way-dress.ts`; `clearSight` in
`src/canopy.ts`, which lets tall planting give way when it stands between the lens and Zip; `lambertize` in `src/painted.ts` and `loadProp` in `src/kit/kit.ts` for models.
The new lodge is `public/props/way/seal-lodge.glb` (at (-1.3, -46.6), turned .8): one folded roof of pale shell, and the nearest thing to these islands' own architecture.
The look: `docs/skills/bellweather-look.md`; painting 34 (`authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`), with its dark foreground and quiet distance; painting 39 beside it for stone and water.

## What starts now and what waits

**Now, touching nobody's file:**

1. The plan as data in `src/worlds/first-words-quiet-isles.ts`: bank, floor, paving, wear, wet, planting, and what stays clear.
2. `src/city/quiet-isles.ts` with one entry, `buildQuietIsles(...)`, returning `{ root, tick(dt), dispose() }` and the solids a walking player should not pass through. The pool's bank and floor first, then the seal's ground.
   The seal's surface is a separate small function that returns a material or a face, so its owner can put it in with one line. `satin` and `bandM` are made inside `buildSeal`, so say which line takes it.
3. Seeing it without the level. If the geometry functions keep away from the page's `document`, plain node can run them (`tools/probes/in1-solve.mjs` shows the command for TypeScript) and write them out for a Blender
   still, with the pool's models and the lodge round them. Or a bare page in software drawing, as `tools/probes/ha1-kit.mjs` does; only that shows the real water. It loads its modules from a built copy's `out`, so make step 4's copy first if you go this way. Use the player's eye: standing height, from the bridge, across the pool, and toward the seal.
4. Your own copy, `_scratch_review/qi1/game-a`, with `tools/probes/qi1-build.sh` and `qi1-wire.py` (patterns: `in1-build.sh`, `in1-wire.py`). Run IN1's wiring first, then yours, so the creatures and the lodge stand in your place; your own script can put in the call, the water's look and the seal's surface there, and nowhere else. Type-check and build it. If IN1's script stops because a text it looks for is gone,
   somebody is mid-edit: wait and try again, and tell the supervisor if it lasts. IN1's script is not yours to mend.

**Stop and report here,** with the exact lines you need in other files.

**Later, each on the supervisor's word:**

| Part | Waits for |
|---|---|
| Your look run, from your copy | IN1's look run, and its answer on the boxes |
| The call and tick in `src/city/inward-place.ts`; the water's new look | IN1 holding that file (WL1's round first) |
| The seal's surface in `src/city/seal-place.ts` | TS4's round, then IN1 as the file's holder |
| Final edges of bank, step and wall | TN1's page of town shapes (`docs/TOWN-SHAPES.md`, with `quality/tn1/town-shapes.jpg`); until then keep profiles plain and easy to swap |
| Final brightness and colour | LT1 (`docs/briefs/task-LT1.md`), whose first part includes the pool |
| A real hole in the rock, only if the other two ways fall short | WL1, for `src/city/city.ts` |

## Files

- **Yours, all new:** `src/city/quiet-isles.ts`, `src/worlds/first-words-quiet-isles.ts`, `tools/probes/qi1-*`, `quality/qi1/`, `TASK-QI1-NOTES.md`, `_scratch_review/qi1/`; `authoring/props/quiet-isles/` and
  `public/props/quiet-isles/` if you model anything.
- **Read, not edited:** `src/city/inward-place.ts`, `pool-life.ts`, `src/worlds/first-words-pool.ts` (IN1); `src/city/seal-place.ts`, `src/worlds/first-words-inward.ts` (TS4, then IN1); `src/city/city.ts`, `court-paint.ts`,
  `court-place.ts`, `way-dress.ts`, `src/kit/styled-water.ts`, `src/worlds/first-words-water.ts` (WL1); `src/painted.ts` (TQ1); `public/props/way/` (AS2), `public/props/life/` (AS3).

## The borders

- **IN1** has everything alive or moving at the pool, and what stands in the water: creatures, boat, fisher, lodge, pads, reeds, the leaning tree, petals, and the rim stones as they are. **QI1** has what they stand on: the bank from the
  rim outward, the floor under the water and the water's look, the paving, the planting on land, and the seal's ground and surface. If your bank wants its own edge, draw it and ask IN1 for the line that hides `setting.rim`.
- **DU1** is to make a round of the seal's contest in which something the player makes decides the result. An open middle on the seal's paving gives it room.
- **GP1** paints the court's ground; these two islands' ground is yours. **PT1** makes one family of plants: build the planting so its leaves can be exchanged. **JG1** lists what a jump does at each place: your solids help it.
- **AF1 and TS4** have the Warden's figure and shell. The seal is his too. Today it is pale and very even with one faint red point, and a surface of the same family would tie the three together; how is yours.

## Decided already, and not yours to decide

Decided by the supervisor: one package for both islands; IN1 finds the cause of the boxes and QI1 does not mend it; the seal's ground and face stay plain enough to read the words on; the places, distances and walked circles of
`INWARD_WAY` stay for now, because the puzzle and the duel are laid out on them. If the place would be better with one of them moved, or with less floor to walk on, say so.

Nothing here waits for Desmic. A new spoken line or story fact about who keeps this place is a proposal for your notes.

## What to show

- **First part:** one JPEG sheet in `quality/qi1/`, from Blender or the bare page (say which), framed for 844x390 and 1920x1080: the pool from the bridge, from the bank at eye height, and across to the wall of water; the seal's island from the pool's side and from where he stands to argue;
  the seal's face silent, and with a long line of its words on it. Beside them the same views from the sheet named under Why, and small grey copies that show dark, middle and light.
- **After the look run:** the same moments in the game at both sizes, before and after, muted, on the RTX. `?pf3=inward` starts before the pool and `?pf3=seal` just past it.
- Say plainly what was not seen: the water moving at true speed, the islands in the game's own light, Medium and Low, the cost of the planting.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The seal's face.** QI1 makes a new surface for the face, rim and back (the materials `satin` and `bandM`). The three pale bands round it (`lights`) stay as they are, because the duel counts by them and DU1's round will too. The words stay the clearest
  thing on the face. Both packages write their lines for `src/city/seal-place.ts`; IN1 puts them in after TS4's round. QI1 keeps the middle of the paving open for DU1's round.

If something in this brief cannot be done as written, stop and report instead of working around it.
