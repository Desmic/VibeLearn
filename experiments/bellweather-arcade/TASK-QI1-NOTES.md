# TASK QI1 notes: the two quiet islands

Model: Claude Opus 5.6 (`claude-opus-5-6`). Started 23 December 2026, evening. Brief: `docs/briefs/task-QI1.md`, WAVE3, SWARM. Scratch: `_scratch_review/qi1/`.

**Nothing here has been seen in the game.** The pictures are of a bare page in software drawing: no post, no moods, no city behind, stand-in figures.

## Files

- `src/worlds/first-words-quiet-isles.ts`: the plan as data. `src/city/quiet-isles.ts`: `buildQuietIsles()` and `sealSurface()`.
- `tools/probes/qi1-wire.py <copy>/src [--check]`: the lines for `city/inward-place.ts` and `city/seal-place.ts`. Goes in **after** `in1-wire.py`. Writes nothing if one place is missing.
- `tools/probes/qi1-copy.sh`: today's checkout in `_scratch_review/qi1/game-a` with IN1's lines, then mine, then the type check (`_scratch_review/qi1/tsc-copy.log`). No build.
- `tools/probes/qi1-page.ts`, `qi1-plan.mjs`, `qi1-sheet.py`: the bare page and its two sheets. Rebuild: `node E:/Projects/VibeLearn/_scratch_review/qi1/all.mjs all both sheet`.

## Where it stands

- Step two is written: the mends, the wire script, the shots. Sheets of the bare page: `quality/qi1/pool-plan.jpg`, `seal-plan.jpg`. **No build and no game stands behind them.**
- Types: exit 0 on a copy of the checkout of 24 Dec about 01:00 with IN1's lines and then mine (`_scratch_review/qi1/copy.log`).
- Wires: 12 places in `inward-place.ts` and 5 in `seal-place.ts`, each found once after `in1-wire.py` as it is on 24 Dec about 01:00 (18 and 2 places). IN1 still changes that script: run mine with `--check` first.
- Known weak, to judge in the game: the sweep on the seal's island is short and red just where his grey begins (it may read as a stain rather than a brush stroke: `QUIET.sweep.lines[1]`); the moss between the slabs is a soft smear close by; what the painted leaf shade and the shine on the wet stone become under the game's own light.

## The two ideas (agreed by the supervisor, 23 Dec 23:52)

- **Pool:** held in the lee of one long unfinished fold of pale stone with red planting grown into its crease; open on the east to the wall of water; you can see to the bottom.
- **Seal:** the keeper's crooked courses turn square, equal and grey as you walk toward it. The same fold stands there again and again: planted and leaning by the bridge, a sheet with one crease past the bench, flat and equal on both sides of the seal. When the seal gives way the colour comes back (`thaw(1)`); the squares stay square.

## Step two: what changed on the supervisor's mends

- (a) The paving is no longer cream crazy paving. Long uneven slabs in courses, each cut on its own slant, some cut once more from corner to shoulder; six warm tones side by side, violet joints, broad strokes along the course, cool patches metres wide, broken leaf shade in violet, and the court's sweep (its colours are read from `COURT_GROUND.sweep`, so GP1's rework of them comes along). Round the pool the courses run round the water.
- (b) His squares: one cool flat grey, darker than the keeper's stone, no strokes, no leaf shade, dark joints without moss, each a little lighter or darker. The sweep goes grey there and comes back with `thaw(1)`.
- (c) The fold by the seal's bench is a flat sheet with one sharp crease (`sheet: true`).
- (d) The pool fold ends sooner and lower (tip at 1.275 half-turns, 2.2 m), so there is air between its point and the seal's rings from the bank.
- Wet stone at the pool's edge: dark violet with broken glints, about .3 m wide, ragged; dry and pale above.

## Measured (the rock, pressed level, from the page; `_scratch_review/qi1/heights.log`)

- The pool's rock top reaches about 6.0 m from the pool's centre to the west, 5.4 to the east, 6.7 at the bridges; a shelf runs round it about 1 m lower.
- The seal's rock top is smaller than its walk circle (r 3.5): from the centre (2.5, -44.3) it reaches 1.7 m south, about 3.2 east, 3.7 west. The bench at (5.3, -43.8) stands at its very edge. So the paving there is a terrace with a built edge going down .85 m to the rock's shelf.

## Third round, 24 December (after `qa/reviews/review-QI1-1.md`; by reading, no window; model `claude-opus-5-6`)

- **R1, the pool's west side.** The high bank's five solids now have their middles 2.4 m from the pool's centre, where no walk circle reaches, so `facade.ts` lays no mound for them. The crease sheet by the seal's bench had the same fault in small (its middle solid lay .05 m inside the seal's circle) and is moved out by .1.
- **R2, his squares.** The stone keeps the keeper's colour; how light it is as his is a third number beside it (`aLook.z`), laid over the colour in the shader and gone with the thaw. The joints likewise: moss and earth come back.
- **R3, R4.** `openBeyond()` thaws. After a win it goes on fading over 3.2 s; from a save or RD1's shortcut it is there at once.
- **R5.** The data file's comment is true now.
- The bare page's sheets (`quality/qi1/*.jpg`) are from before this round.
- Test of the walk: `_scratch_review/qi1/walk/` (`run.mjs`, then `node -r ./stub.cjs walk.cjs old|new`): the game's own `facade.ts`, IN1's walk circles, my solids. No other solids are in it (the things at the pool, the bench, the lodge).
@@WALK@@

### DU1's numbers on my ground (read in `_scratch_review/du1/next`)

- Right: middle (2.5, -44.3), stone to z -42.5 on the bridge's line, bridge 1.1 m each side, water to z -43.25.
- (2.5, -42.85) is stone, flat, .35 m inside the south edge, with the bridge (from z -42.6) behind it. The water stops .4 m before his middle, his own radius is .34: he can turn and step to either side, and back onto the bridge. It is close; if his toes look wet, the water should stop at -43.35 rather than he be moved back.
- `side` 2.8 is a half width in x, my 2.8 is a distance from the middle. On the north-east, at z -46.2, the water goes about .3 m in under the sheet's overhanging lip and stops at its foot. That is how water would lie. The high wave there is worth a look.

## Shots for the joined run (JB1)

Wires: `in1`, then `qi1` (JB1's order has it so). High, `zip=v5`, muted, 844x390 and 1920x1080. The first level's own address with `film=0`, plus:

| No. | Address and place | What | Answers |
|---|---|---|---|
| 1 | `&pf3=inward`, at (2.4, -25.2) looking north | still | can one see at once where the way goes round the water? |
| 2 | (.9, -27.6) toward the seal | still | air between the fold's point and the rings |
| 3 | (3.6, -28.1) looking down into the water | still | wet edge, ledges, fish |
| 4 | (-1.2, -31.2) looking east over the water | still | does the planting cover the foot of the picture? |
| 5 | **walk the west side both ways**, stick held: (.6, -27.6) → (-1.4, -29.5) → (-1.7, -31.5) → (-1.4, -33.6) → (.9, -36) and back | motion, 6 s each way, his place logged | R1: never stopped; do strokes, leaf shade or joints shimmer? |
| 6 | from (-1.7, -31.5) push west into the lip, then east into the high bank | 2 stills, `solidsNear(-1.6, -31.5, 2)` | stopped by what is seen; feet neither sunk nor floating |
| 7 | `&pf3=seal`, at (2.5, -36.8), then (2.5, -41.6) | 2 stills | lodge, sweep and folds: does the sweep read as a stroke or a stain, do the two flat folds read as grey boxes? how much of the lodge's door does the west fold hide at 844? |
| 8 | (2.4, -44.6), silent, twice 5 s apart; then with a line on the face | 3 stills | light on the marks; is the line the clearest thing? |
| 9 | win the seal | stills before, 1.5 s in, 5 s after, from (2.5, -42) looking north | R2: **slabs and joints** warm again, squares still square |
| 10 | reload a save made past the seal; then RD1's shortcut | 1 still each, same place as 9 | R3, R4: warm from the first frame |
| 11 | `&pf3=seal&contest=1`: low tide at its farthest, seen from (2.5, -41.6) and from the side at (6.5, -41); then a lost tide | 3 stills | water stops short of the south edge; he stands dry at (2.5, -42.85) and can turn |
| 12 | as 1 and 7 on Low | 2 stills | same look, drawn cheaper |

Console: `quiet-stone`, `quiet-floor`, `quiet-plant`, `seal-face` compile without a warning. Draw calls at the pool with and without the wire. When the game runs alone: the pool's frame time at shot 3 on Medium and on Low (the floor's look into the depth takes up to 12 steps a pixel and has never been timed).

## For others

- **IN1:** `quiet.water` replaces `pond` (ticked as now, ripples as before), at ground + .02 and open inside 2.25 m of the middle, so the fish keeps its room (1.95). `quiet.takeOver(life.setting)` hides `setting.rim` only; pads, reeds, tree and petals stay. `quiet.solids` go to `addSolidCircle` when the way opens.
- **SV1:** since 24 Dec my wire puts the thaw into `openBeyond()`, which a restored save calls, so SV1 needs no line of its own. A second `thaw(1, true)` does no harm.
- **DU1:** the face stays the cap it is: about 1.9 m in radius, its middle 2.4 m above the ground at (2.5, -47.7), facing south. The marks are laid by position on the face, so it may be scaled. The paving is flat at the ground's height. The folds' lips come in to 2.95 m from (2.5, -44.3) on the west and 2.8 m on the north-east (corrected 24 Dec; I had written 3 m). Your tide over the paving lies best at ground + .02; the slabs' tops are within .007 of the ground.
- **GP1:** my paving begins where the bridges end: pool z -25.4 and -37.6, seal z -42.6. Nothing of mine lies on the bridges or the landing isle, so your last hairs may run on past z -12 as you proposed; mine begin dry at (2.4, -24.9), .36 half wide, and I read only `COURT_GROUND.sweep.colors` and `.use` from your data. My stone's tones are my own (`QUIET.stone.slabs`): when yours are settled, compare them side by side in the joined run.
- **LT1:** painted leaf shade lies on the pool's near bank round (1.4, -26.3), radius 3, for the dark foreground you missed; it takes sun away through the painted light's own `vlLit`, so your shade colour fills it. How much: `QUIET.leafShade.take`. Nothing overhead throws it.
- **JG1:** the fold's lip at the pool is .36 to .5 m high and worn for sitting; the tall side is up to 2.2 m. The lip is a solid, so a jump onto it needs a floor from its owner.

## For TN1: what I needed from the town's hand and did not find

- **A fold on a curve.** `sail` and `limb` want their crease lines given point by point. For a wall that goes round something I needed "this section, along this arc", with the section changing on the way (lip, crease, tall side, curl), and so built `fold()` in code.
- **A worn place.** Nothing says how a hand's or a sitter's wear looks on a fold: how deep, how pale, where the pale line stops.
- **The end that was never finished.** The shapes page says some folds here are never finished; there is no picture of how a raw end looks (cut face, thickness, tool marks). Mine are plain cut faces.
- **Planting along a crease.** `bush` is a ball at a point; I needed a drift that follows the crease and thins out toward its ends.
- **The step from the town's fold to the Warden's.** Same section, taken from living to ironed flat. If he touches more of the town later, one shared way of doing it would keep it recognisable.
- **Triangle budgets** for a fold drawn in the game rather than in Blender.

## For LT1: the wished moods

- **Pool:** morning in a sheltered place. Warm sun low from the left over the fold, its shade long and violet-blue on the paving; the water the brightest cool thing; the sun on the pale ledges under it.
- **Seal:** the same sun but thinner, whiter and flatter toward the seal; no warm bounce near it. Colour returns with `thaw`.

## Next

- After JB1's joined run: judge its stills, then the numbers in `first-words-quiet-isles.ts`.
