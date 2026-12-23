# TASK TN1 notes: one architect for the town

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-TN1.md`. Started 23 December 2026, 21:10. Scratch: `_scratch_review/tn1/`.

**Nothing here has been seen in the game.** Blender stills only.

## Where it stands

- Step one accepted by the supervisor (23 December, about 23:00). Step two, the gate: both files are built and in `public/props/town/`; `src/city/town-shapes.ts` and
  `src/worlds/first-words-town-shapes.ts` are written; **nothing in the checkout calls them yet**. Sheets: `quality/tn1/court-gate.jpg`, `-phone.jpg`, `-town.jpg` (round g3).
- The gate is two folded sheets that lean together (`gate_stone` in `build_shapes.py`): each a wall that turns into a roof in one
  fold. Only the two big solids carry stone. The bells hang on threads in the front fold.
- Rounds: g1 (dark slits at the turn, blunt pane), g2 (those mended; the panes' bars came through the roof), g3 (bars end inside the stone).
- My two look runs were stopped in the queue before they opened a window (00:06, supervisor's word: shots go to JB1's run). My copy `_scratch_review/tn1/game-a` holds the g2 files.
- LT1 answered: keep the front in shade with burning edges, add no blue. Nothing to change. Their opening sun has since moved 4 degrees round and 3 lower; my stills have the old one.
- QI1 asked for six things. Four are in `docs/TOWN-SHAPES.md` now, "Smaller things" (worn place, raw end, planting along a crease, the Warden's touch). A fold along an arc exists as their own `fold()`:
  use that one. Triangles: the gate's phone copy has 1,752 for two sheets of 9 to 12 m, so a few hundred for a fold drawn in the game.
- Open: the game itself (JB1's run); HP1's corner; the rail as a file, if PB1 wants it.

## The gate, measured (exported files, local origin 1.1, .13, -4.4; `_scratch_review/tn1/g3-out.txt` has the whole table)

| | court-gate.glb | court-gate-low.glb |
|---|---|---|
| bytes | 475,256 | 146,776 |
| triangles (stone / lit gap / threads) | 8,248 (7,752 / 436 / 60) | 2,028 (1,752 / 216 / 60) |
| pictures | 2048 and 256 | 1024 and 128 |

- Materials `TownStone`, `TownLit`, `TownThread`: three draws. The stone spans x -3.39 to 9.00, y 0 to 8.80, z -3.50 to 3.30.
- Clear width at the walls, 1 m up: 5.3 m (z 0), 5.6 m at its front edge, 5.4 m at its back; 3 m up it is 4.7 m. Overhead: 3.9 m at the front edge, 5.4 m in the middle,
  4.9 m at the back. The old arches were 4.44 m wide and 3.5 m high.
- Both sides are open to the light but for the two walls (z -.9 to 1.0 on the west, -.9 to .9 on the east, 1 m up). The old side openings were .95 m each.
- **Where stone and solid differ.** The feet match the two big solids within .03 m. Higher up the walls sweep out over the paving: at 1.8 m the west wall stands .35 m
  out of its solid to the south and .19 to the north, the east wall .17 both ways and .21 into the way. His head can touch stone there, his feet cannot.
- **Solids with no stone any more:** the two bell posts (x -.25 and 2.75, z -2.1) and the two old canopy posts (x -1.03 and 3.2, z -8.14; `facade.ts`, hidden since P1-K2).
  The bell posts' line is under "Lines for placing"; the canopy posts' solids need their owner.
- **The dark's box is not hidden.** It ends 1 m behind the walls (z -6.3), and reaches .77 m into the east wall. In Blender with a flat stand-in its back and its top edge show.
- `PLAY_LIMITS.gate` (`first-words-play.ts:86`), which keeps made things away from the bells, still fits the bells. For the gate's own outline: `at: [1.25, -2.1], r: 1.7, h: 3.2`
  becomes `at: [1.25, -2.4], r: 3.3, h: 3.7`, but that also stops things being made under the roof, so I leave it to its owner.

## For HP1

Roof tops over the court's floor (add .13 for world y) at x, z in the game. These replace the first draft's, and will be told here when they move:

| x, z | -1.3, -4.4 | 1.1, -4.4 | 1.1, -1.9 | 3.6, -4.4 | 5.1, -4.4 | 5.1, -2.4 (lower roof) | 6.7, -4.9 | 8.1, -5.0 | 9.2, -5.2 |
|---|---|---|---|---|---|---|---|---|---|
| top, m | 4.90 | 5.60 | 3.97 | 6.19 | 6.56 | 4.08 | 7.15 | 7.77 | 8.36 |

The upper point is at x 10.1, y 8.93, z -5.2; the lower roof's at x 9.1, y 6.0, z -5.0. Your sheet (x 6.5 to 15, z -3.6 to -1.3) passes in front of both points,
**but its north-west corner can meet my roofs** (measured 24 December, 00:45; an earlier line here said 1.5 m apart, which was only true of the points):

| x | roofs' front edge, z | roofs' heights, y |
|---|---|---|
| 6.5 to 7.5 | -3.03 | 4.65 to 7.73 |
| 7.5 to 8.5 | -3.61 | 5.05 to 8.16 |
| 8.5 to 9.5 | -4.49 | 5.71 to 8.63 |

Between x 6.5 and 7.5 my front edge lies up to .57 m inside your outline's depth. Boxes, not the true shapes: check your sheet there. Keeping it south of z -2.9 west of x 7.5, or starting it at x 7.6, clears it.

## For LT1

The gate's colours are painted into its picture (no gloss, no metal, no bump): the light is all yours. The sheet's own colours before the brush:

| | in the sun | in shade | under the roof |
|---|---|---|---|
| pale stone | #fbdcae to #f6cba2 (peach) | #ad97cc to #7c84c0 (lilac to blue) | |
| red roof | #f4693a to #e63f2c | #b3233f to #6e2a5c | #6e2a5c to #ea9a7c, wine at the front lip |

- Shards of coral cover about a fifth of the pale stone, lilac another fifth. The shut-in corners are painted toward #33264f.
- `TownLit` (the gap between the roofs) glows by itself: `gap.bright` .95, down to .18 while the way is dark.
- Your opening sun (46 round, 30 up) stands behind the gate: from the court its front is all in shade and only the edges burn. It lives by the sky's fill and by the lit gap.
  At 74 round, 40 up the west wall is full peach and the roof reads red. I like both. Seen in Blender with your sun's angle and colour only.

## Against PT1's new crown (worked out from both plans, `_scratch_review/tn1/crown.py`; nobody has seen the two together)

- Lens taken at (-1.9, 2.2, 10.2), about the first view. **Nothing of the gate is hidden.** The leaves begin 2.7 degrees above its long upper point (19.0 up against 21.7)
  and 5.5 above the roof over the walls: a narrow band of sky, the crown over the roof like a second one. From (-3.4, 2.2, 8) the gap is 3 degrees; from the pool the point is clear of leaves.
- **The great hall** (84 m, at -56, 14, -42; the painting's pagoda) is about a fifth behind leaf from there, a half from the pool side; its roofs still show over and beside the crown.
  The other three halls: 0 to 9 %. **The 20 m shell at (-52, 14, -54) is about nine tenths hidden** from the first view, and 83 % from the two other places.
- Over the gate itself the leaves' lower edge comes about .4 m above the roof at (0, -6) and (2.6, -7); at the west corner about 1 m. No bough goes through the stone.
- Counted with each bough's outer half as a band of leaf 3.2 m wide, from .6 m below the bough to .55 above it, so the holes in the crown count as covered.

## For FM1 and WL2

- FM1's bells shot (lens at -.6, 1.42, -6.1 toward 1.05, 2, -2.2): the walls stand at x below -1.2 and above 3.3 there, so the bells and the two people at (0, -3.55) and
  (2.05, -3.35) are free of stone by the plan. `bell-frame`, `Bell0` to `Bell4` and the three `oa-bell` are not touched.
- WL2: the opening runs from x -1.24 to 3.43 at its narrowest, its middle at 1.1 (the old arches had the same middle, and .2 m less width); overhead 3.9 to 5.4 m, so the 3.3 m door stands whole in it.
  The bells' ribbon beam goes, and with it what `saying-bell-frame` hides.
- WL2's five swifts lose their wall (the old south face at z -2.8). Five flat places that can be seen from the court, on the exported stone
  (`at`, `out`; each holds a patch .5 by .6 m; places are on the stone's face, none seen with a bird on it):
  `[-1.78, 3.33, -3.56] [-.90, .42]`, `[-1.68, 3.93, -3.48] [-.93, .36]`, `[-1.59, 3.33, -2.82] [-.99, .06]` on the west wall's outside;
  `[3.34, 3.13, -3.70] [-.59, .77]`, `[3.15, 3.73, -3.64] [-.66, .70]` on the east wall's inner corner, which leans 15 degrees over them. More in `_scratch_review/tn1/perches-out.txt`.

## Lines for placing: `python tools/probes/tn1-wire.py <copy>/src [--check]`

- **`src/city/court-place.ts`** (after WL1's): the import; `buildTownGate(root, darkBlock, { low, stands })` beside `buildArcade(...)`, whose group is hidden once the stone stands;
  `townGate?.tick(dark, time)` beside `arcade?.tick(...)`. When the gate is accepted `buildArcade` and `OA_ARCADE` can go; until then the old one is what stands if the file never comes.
- **`src/worlds/first-words-court-kit.ts`**: `BELL_FRAME_PLACES` becomes empty (the ribbon beam and its two posts; the vines on the posts go with them by themselves).
- **`src/story.ts`**: the two bell posts' solids go.
- PT1's and LT1's lines are no longer in this script: they come by their own.

## Shots for the joined run (JB1; both sizes, 844x390 and 1920x1080)

Address: `film=0&zip=v5&pf3=dark&met=bell,egg,star`. Ready when `__vlTownGate.gate.group.visible` is true and `__vlPlay.phase` is `words`. `tools/probes/tn1-look.mjs` holds the same steps as code
(`goTo`, `face`, `say` are `lib/player.mjs`'s). "Old" is `__vlTownGate.gate.group.visible = false; __vlTownGate.old.group.visible = true`, and back.

| still | he stands at (x, z) | looks toward | light, state | what I look for |
|---|---|---|---|---|
| 1 first view, morning | -1.2, 5.6 | .3, -4 | `__vlLight.hold('morning')`, 2.5 s | the silhouette against the light; the sky between roof and crown |
| 2 the same, old gate | same | same | same | the before |
| 3, 4 first view, day, new and old | same | same | `hold(null)`, 9.5 s | peach and lilac facets, not chalk |
| 5 from the west | -2.5, 3.2 | .4, -4 | day | the turn from wall to roof |
| 6 tree and stall | -2.5, 3.2 | lens to -5, -4 | day | the west wall beside the stall's awning and the crown |
| 7 from the east | 5.6, 1.2 | 1.5, -4 | day | HP1's stone beside the points |
| 8 before the bells | 1.25, .2 | 1.2, -5 | dark still there | do the dark's flat sides show |
| 9 under the bells | 1.25, -2.0 | north | dark | threads meet the roof; no post stops him |
| 10, 11 the dark's edges | -.3, -2.3 and 3.1, -2.3 | north | dark | light between the dark and the stone |
| 12 after the word `star`, 1.8 s | 1.7, -1.9 | 1.7, -5 | cleared | the lit gap comes up |
| 13 inside | 1.6, -4.4 | 1.7, -9 | cleared | the lens under the roof, the stone thinning in front of it |
| 14, 15 from behind, new and old | 1.4, -9.2 | 1.3, -4 | cleared | the roof from the way |

## For PB1: the rail at the gap

The shape stands in `rail()` of `build_shapes.py`: a broad leaning blade at each bay's end, one slim blade between, off the middle; bays of 1.4, 1.6 and 1.4 m.
There is no file of it in the game yet, so your two spans stay on the kit's `rail` for now. When the file is made the call is the same two spans with
another name, and nothing of yours moves:

```
{ piece: 'town_rail', end: 'town_rail_end', from: [-3, -11.86], to: [1.2, -11.86], y: .235, bay: 1.4 },
{ piece: 'town_rail', end: 'town_rail_end', from: [3.8, -11.86], to: [8.72, -11.86], y: .235, bay: 1.6 },
```

The end piece is the one that lifts and runs out to a point; it belongs at x 1.2 and is turned round at x 3.8, so the two points open the gap.

## How to rebuild

- `node tools/probes/tn1-run.mjs <name> build_shapes.py sheet_shapes.py [quick] [only=rail,lamp]` waits its turn at the Blender gate, writes the stills to
  `_scratch_review/tn1/<name>/` and the sheet to `<name>.jpg`; the good one is copied to `quality/tn1/town-shapes.jpg`.
- Rounds: p1 (soft, salmon, creases lost), p2 (folds and reds right; legs came through the roofs, the house's three sails too close), p3 (those mended).
- Drawing one still takes seconds. Starting Blender took 2 to 4 minutes on the full machine, and the wait for a turn up to 20.

## Lines for the older pages (for the supervisor)

`docs/WORLD-BIBLE.md`, lines 114 to 121, in place of the heading and the first three bullets (keep "The Warden's geometry" and "Proportion of shapes"):

```
### Shapes: the town is folded by the wind; the Warden speaks in rules
- **The fold** (23 December, `docs/TOWN-SHAPES.md`, from Painting 34). A sheet folded once, one side curling, one end run out to a
  point toward the water. It is the roof, the leg, the wall's end, the rail, the planter and the lamp. This replaces the bell
  flare, the ribbon and the open vowel of 10 December.
- **Uprights** stand on a broad foot, lean, and carry one crease that climbs across them. **Openings** are what the fold
  leaves open. Steps and angles are uneven.
- **Curves** belong to what moves or rings: bells, cloth, water, smoke, plants, paths of light, spoken words.
```

`docs/WORLD-BIBLE.md`, decision 4 (line 764):

```
4. **Shape language** (changed 23 December, `docs/TOWN-SHAPES.md`): the fold with one curling side for the town; circle, square and line for the Warden.
```

`docs/skills/bellweather-look.md`, section 3, "Shapes" (lines 74 and 75):

```
- **Shapes** (23 December: `docs/TOWN-SHAPES.md`): a sheet folded once, one side curling, one end run out to a point; broad leaning feet;
  uneven steps; openings are what the fold leaves open. Curves for what moves or rings. The Warden: circle, square, line, equal spacing.
```

The same file, section 9, question 3 (line 140):

```
3. Shapes: does it fold, lean and run out to a point, and is it still this town in flat black (or Warden geometry)?
```

`docs/FLIGHT-SCHOOL-AND-THE-THIEF.md`, the "Shape" row (line 51), at the end of its middle cell:

```
 (23 December: worked out for six things in [the town's six shapes](TOWN-SHAPES.md).)
```

## Read for step two

- `OA_PLACE` puts the great red tree at (-7, .43, -4.1), 15 m wide, and the kite stall at (-3.55, .43, -3.85), 3 m wide: the stall reaches x -2.05, over the
  west solid (x -2.30 to -1.23). The roof's low west end and the west leg have to live with both.
- The dark's box is wider to the west than the solids are: its side at x -.6 stands .63 m inside the west solid.
