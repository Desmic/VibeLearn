# Task PT1: painted foliage, the great tree first

Worker: Claude Opus 5.6 (`claude-opus-5-6`). Started 23 December 2026, evening. Brief: `docs/briefs/task-PT1.md`, in two steps by the supervisor.
Reports, with the exact lines for every other owner: `_scratch_review/pt1/report-1.txt` (step one), `report-2.txt` (step two).

## What there is

- `src/kit/painted-foliage.ts` (kit): `buildPaintedTree`, `buildPaintedMasses` (hedge, bed), `massMarks` (the unseen `oa-canopy-body`), `leafOutline`.
- `src/worlds/first-words-foliage.ts` (data): the leaf, the paints, the wind, tiers, `GREAT_TREE`, `PF_OAK`.
- `tools/probes/pt1-page/` and `pt1-shoot.mjs`: the trees by themselves, headless with software drawing. It stays open and takes further lists from
  `_scratch_review/pt1/job.txt` ("quit" ends it). `pt1-sheet.py` makes the sheets.
- `tools/probes/pt1-wire.py`, `pt1-build.sh`, `pt1-look.mjs`: the lines for `court-place.ts` in one build copy (`_scratch_review/pt1/game-a`), and the look at it.
- Sheets: `quality/pt1/`.

Choices: a leaf is a real folded shape, not a card. Everything is grown in code; the old trunk and its roots go. Pads of leaf sit above the bough ends so the boughs stay in
sight. No angle of its own for the sun: the scene's first directional light. One shadow: the tree casts into the sun's own map, nothing is baked.

## For OR1 (the crimson tree at the Gate)

Your plan's own boughs and pads go straight in; nothing to export from Blender. `rs` is your `r` list, `pads` your `pads`. Your first bough is the trunk.

```ts
import { buildPaintedTree } from '../kit/painted-foliage';
import { GREAT_TREE, PF_CRIMSON, PF_DETAIL } from '../worlds/first-words-foliage';
const O = GATE_ISLE_PLAN.trees.old, at = GATE_ISLE_PLAN.arrangements[GATE_ISLE_CRIMSON].planted[0].at;
const tree = buildPaintedTree({ ...GREAT_TREE, at: [at[0], GATE_ISLE_PLAN.y, at[1]], seed: 5, leaf: PF_CRIMSON,
  trunk: { path: O.boughs[0].pts, r: [.6, .33], flare: 1.0, roots: 5 },
  boughs: O.boughs.slice(1).map(b => ({ path: b.pts, r: b.r[0], rs: b.r, sides: [], pad: 0 })), pads: O.pads,
}, { detail: PF_DETAIL[quality().tier], name: 'gate-tree' });
parent.add(tree.root); // and tree.tick(dt) each frame, for the leaves that let go
```

`wind` comes with `GREAT_TREE`; the clock is the game's own. For the lens to see past it, `patch: { leaf: m => { clearSight(m, 'shrink', ...) } }` as in `pt1-wire.py`.
Low plants: `buildPaintedMasses([{ at, r, way: 'drape', n, size: [.32, .46], heart: 1 }], PF_HEDGE, PF_WIND, { detail, name, seed })`
(`PF_BEDLEAF` for the crimson bed, `PF_FLOWERS` with `over: 1.24` for dabs of flower). It hands back a group since 24 December: one draw for the leaves, one for the dark hearts.

## For JN1 (the oak)

`PF_OAK` stands in `JOIN_OAK`'s own measures. With `crown` the boughs and leaves are one object of that name, turning about `at` (your `JOIN_PIVOTS.oak.crown`):

```ts
import { buildPaintedTree } from '../kit/painted-foliage';
import { PF_DETAIL, PF_OAK } from '../worlds/first-words-foliage';
const oak = buildPaintedTree(PF_OAK, { detail: PF_DETAIL[quality().tier], name: 'oak', crown: { name: 'crown', at: [0, 2.6, 0] } }).root;
oak.getObjectByName('crown'); // scale it, turn it: the trunk stays
```

It takes the place of `look('oak', JOIN_OAK)` in `kit.look`. Do not run it through `mergeParts`, and build it once before it is needed (it is grown on the spot).
The call is unchanged since 24 December, the oak is not: a short thick trunk, a heavier crown of lobed masses, and a leaf of its own with rounded lobes
(`PF_LEAF_ROUND`, in the look `PF_OAKLEAF`). Your pivot [0, 2.6, 0] now lies inside the crown's lower masses.

It has leaves in the wind and no falling ones. Lying on its side was not tried: the leaves keep their light, the wind then pushes along the oak's own axes.

## For LT1

Behind the leaves the sun gives coral, from the side deep crimson below and warm on top. Strength: `PF_CRIMSON.glow` and `.through`. Afternoon and dusk not looked at.

## Where it stands (23 December, 23:30)

- Step two's five changes are in the kit and the data, judged on the page only: `quality/pt1/great-tree-2.jpg`. High 59,746 triangles, Medium about 23,100, Low 13,256
  (no shadow, not speed). `first` page sheet of step one: `great-tree.jpg`.
- Build copy `_scratch_review/pt1/game-a` with the lines wired in: type check 0, build 0. The tree has not been seen in the game.
- The two look runs of 23:29 were withdrawn on 24 December before they started (supervisor); they left no pictures.

## The round after the supervisor's notes (24 December, after midnight)

In src only; the build copy still holds the tree of 23:28. Judged on the page only: `quality/pt1/great-tree-3.jpg`.

- Each pad is a solid cluster of cut lumps (`Lumps` in the kit) in the leaf's own four paints with leaf-sized dabs; leaves of about half the size lie on it and break its edge.
- Trunk about half again as thick, ribbed and turning, flat planes, warm brown with an ember edge on the sun's side; boughs taper from thick to thin; five low roots run out over the planter's edge.
- Hedge and bed: round clumps, small oval leaves, dark below and light along the top, dabs of flower. Oak: see For JN1.
- Counts (triangles, no shadow, no speed): High 72,012 (was 59,746), Medium about 30,000 by reckoning (`share` .48 since; it was about 39,900 at .8, not drawn again), Low 13,810 (was 13,256), oak on High 33,028 (was 22,626), OR1's tree on High 38,874.
- Still weak: the flower dabs are few and pale; bare facets show on the top mass of the oak; a leaf alone at a pad's edge is still a small star when one stands under it.

## From the neighbours (24 December)

- HP1: flowers stay low round (6.7, -2.5) in the east bed, where the climb to the high place starts. Nothing of this kit is planted there yet; it binds whoever plants that bed.
- One shade, read from the code and not seen: with the tree in, GP1's ground would show TWO. `court-ground-paint` takes the sun's shadow (`receiveShadow`) and also
  multiplies in its own painted leaf shade (`ground-paint.ts` 201 to 206) at the four `shade.falls` of `first-words-ground.ts` line 60. When the tree lands GP1's line becomes
  `shade: { bough: 4.6, high: 4.2, falls: [] }`: with no falls the painted gap is 1 everywhere and only the tree's own shadow is left. Not checked: whether every tier draws
  the sun's shadow map; a tier without it would need the falls kept.
- TN1 (from plans): the crown may leave only 2.7 degrees of sky over the gate's long point in the first view, and hides the shell at (-52, 14, -54). To judge on `first-*`
  in the looks; if leaf touches the point, trim the crown's north-west edge (the boughs of `GREAT_TREE` that end at [-7.2, 7.0, -3.6] and [-.4 to -3.6, 8.25, .5]).

## Shots for the joined run

For JB1 (`docs/reviews/JOIN-LIST-20261223.md`), once the line for `court-place.ts` is in (the first `edit` of `tools/probes/pt1-wire.py`, without the `__pt1` handle).
Address: the first level, `film=0&zip=v5&quality=high`, then the first two stills again with `quality=low`. Both sizes, 844x390 and 1920x1080.
Steps as `tools/probes/pt1-look.mjs` does them (clock held, sun by `__vlLight.hold(id)`):

1. `first-morning`, `first-gate`: Zip at x -1.2, z 5.6, yaw 0, pitch .2, zoom 3.4; the suns `morning` and `gate`.
2. `up-morning`: lens at [-1.4, 1.7, 3.0] to [-4.6, 6.6, -2.4].
3. `foot`: lens at [-3.4, 1.9, 1.6] to [-7, 1.6, -4.1]. Do the roots go over the planter's edge, or into it?
4. `bells`: lens at [1.2, 4.6, 2.2] to [-3.4, 6.2, -3.2]. Do the three bells hang from boughs?
5. `wide-gate`: lens at [9, 11, 20] to [-3, 3, -3].
6. `gust`: lens at [-1.2, 2.4, 9.6] to [-1.2, 5.2, -1], twelve stills .75 s apart.

## Next

Round three goes into JB1's joined build as it is. Do not rebuild and do not queue; the supervisor resumes this task with JB1's stills. Then, in this order:

1. (a) Each pad a clear light top and a darker underside, so the tiers read as shelves from the first view and from under the tree (there the underside is now the same
   crimson with dark flecks). (b) Fill the top tier: less sky through the middle of the crown. (c) The oak's top mass broken by its lobed leaf, no bare facets.
   The flower dabs may stay few.
2. On the stills look for: the gate's long point clear of leaf; bells hanging from boughs; one shade on the ground; High's glow on the backlit leaves; whether the gust
   is seen; the lens passing through the long bough; the roots against the planter; Medium, which has not been looked at.
