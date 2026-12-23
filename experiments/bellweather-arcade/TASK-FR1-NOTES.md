# FR1: the far shore

Model: Opus 5.6 (claude-opus-5-6). Brief: `docs/briefs/task-FR1.md`, and the supervisor's word of the evening of 23 December: step one without a game window, then step two.

## Done: step one, 23 December
- `src/worlds/first-words-far-shore.ts` (data), `src/city/far-shore.ts` (`landIntoAir`, `buildFarShore`), `tools/probes/fr1-still.mjs`, `tools/probes/fr1-sheet.py`.
- **Look at** `quality/fr1/step-1-beside-painting-34.jpg`.
- **How the pictures are made.** `fr1-still.mjs` runs the game's own builder on the game's own wall in node and paints the triangles itself. No browser, no Blender (the brief's still in Blender was replaced by this: it tests the code that ships). Its light and air are a hand copy of the shader in `far-shore.ts`: change one, change the other. It has no bloom, tone curve or grade, and a plain water.
- The court stills are WL1's `courtwide` (build `d1`; its lens is fixed, so shore and still lie on each other). What stands before the shore was cut out by hand.

Run it again:
`node --experimental-transform-types --no-warnings tools/probes/fr1-still.mjs ../../_scratch_review/fr1/raw courtwide,courtwide844,alone,ride,crest`, then `fr1-sheet.py sheet` (its arguments are in the file).

## Choices
- **A living line, not a hillside.** Up to five terraces near the water, then gardens, then air. The painted land and the things on it thin into the sky itself, so there is no pale shape against the blue.
- **Everything leans .7 radians** from "up the bend" toward the bend's middle. The court sees fronts and a little roof; the rider sees the same houses over him.
- **Roofs are TN1's fold** (`docs/TOWN-SHAPES.md`): one crease, one side curling, one long point, a lit room where the sheet lifts.
- **Three halls with stacked red sails**, one to a village at most, are what the eye finds.
- **The waterline is a sum of sines** now, so the builder can stand things on it. The old one came from a hash that the graphics card and the processor compute differently. The water itself is untouched.
- **Depth past the far plane** is pressed into a thin band in order of distance, not put at one value. The band is narrow: far overlaps may flicker, look for it in step two.

## Step two, 23 December (the supervisor's answer: nearer the painting's thin, broken line)
- **Four villages, each round one hall** (x -930, -330, 350, 880), about a third of the line. Between them a low roof here and there, small companies of trees, bare quay; at five places (`bare`) nothing but the water's edge. Fewer things past 600 m.
- Few lit rooms: one or two broad panes to a house, three to a hall. Roofs nearly all point one way.
- Planting stands back from the lip by its own width, so none comes through the quay.
- The painted land under it thins from 6 m up (it was 34).
- Pictures: `_scratch_review/fr1/draft6.jpg` (newest data) and `quality/fr1/step-2-draft.jpg` (one small change older); drawn in node, not the game. High: 8 draws, 82,714 triangles there.
- Next: read `_scratch_review/fr1/look1-844.log` and `look1-1920.log` (each ends with `FR1 LOOK ENDED`), look at the stills in `look1-<size>/high` and `/low`, mend, then count the old shore.
- Own copy: `bash tools/probes/fr1-build.sh` (into `_scratch_review/fr1/game-a`, wired by `fr1-wire.py`). Look run: `VL_LOOK=1 node tools/probes/fr1-look.mjs <copy>/out <out dir> <size> high,low`. `old` as a third word gives the shore as it was, for the counts; not run yet.
- The run logs the shader's own words first (`SHADER said`, `PROGRAMS`), then views, clouds, light, walk, ride, then Low.

## For JB1's joined build (after WL1's round, in the turn PT1, TN1, GP1, FR1, OR1, HP1)
- `python tools/probes/fr1-wire.py --check <src>` writes nothing and says whether every place is there; without `--check` it writes into a copy under `_scratch_review`. **Not to go in before FR1 has judged `look1-844` and `look1-1920`.**
- It needs only `buildShore` in the import from `./court-paint` and the one `stats.shore = buildShore(...)` line; the split of 23:27 did not touch either file.

### Shots for the joined run (both sizes)
1. `film=0`: the court's first view, standing at (-1.2, 5.6), once everything is loaded. The same with `shore=old`.
2. `film=0`, lens [-3.5, 4.2, 12.5] to [2.5, 1.6, -8] (`courtwide`), in the morning and at the Gate's light.
3. `film=0&wallride=1&ride=wait`: `__vlRide.go('red kite')`, once on the water `ride.seat.set(180, 255, .1, 20)`; four stills, 350 ms apart (under the crest).
What to look at: the line reads thin and broken at 844x390; nothing flickers far off; no cloud before the villages.

## Lines for `src/city/court-place.ts` (not compiled in place; to be tried in my copy first)
By name, not by number.
1. After the line `import { paintBeds, ... } from './court-paint';`:
```ts
import { buildFarShore, landIntoAir } from './far-shore';   // (task FR1)
import { FAR_SHORE } from '../worlds/first-words-far-shore';   // (task FR1)
import { lakeWallAddOns } from '../kit/wall-spray';   // (task FR1)
import { waterLight } from '../kit/water';   // (task FR1)
const OLD_SHORE = new URLSearchParams(location.search).get('shore') === 'old';   // (task FR1) `?shore=old`: the tiles and the town as they were
if (!OLD_SHORE) lakeWallAddOns.push(w => { landIntoAir(w, FAR_SHORE); });   // (task FR1)
```
2. In place of `stats.shore = buildShore(wall, { house: ... }, sizes as any, root);`:
```ts
    stats.shore = OLD_SHORE ? buildShore(wall, { house: one(mini[0]), hall: one(mini[1]), tree: one(mini[2]) }, sizes as any, root) : buildFarShore(wall, root, { data: FAR_SHORE, tier: o.tier, sun: waterLight.uSunDir }).stats;   // (task FR1)
```
The new shore needs no model. Once the old one is dropped, it can be built before the small models load, and `place-shell-mini`, `place-hall-mini` and `place-tree-mini` need not load for it.

## For LT1
- The shore has no light of its own. It takes the wall's `uHazeCol` and `uLight` and the shared `waterLight.uSunDir`. Dim the wall and it dims; its windows dim less (.35 of the way), so they carry the dusk.
- It turns the haze bluer (`FAR_SHORE.air.tint`): the wall's haze in the morning works out near #b6c1d7, a grey lilac. If the plan makes the haze itself bluer, set the tint nearer to 1, 1, 1.
- It wants the sun on the lake's side (from the west, as in the morning now). `light.fromLake` (.4) keeps the fronts from going black if the sun moves behind the wall.

- 24 December, after reading LT1's plan: its sun goes from 46 degrees (from -z toward -x) at the hand-over to 100 at the Gate, always west of the court, so on the lake's side. Good for the shore; nothing to change on paper. At the Gate it is only 15 up. `wallLight` dims the wall and so the shore with it. I found no answer addressed to FR1 in LT1's notes or its report-1.

## For the cloud sea (`src/kit/cloud-sea.ts`, and `cloud-masses` in `src/main.ts`; no owner yet)
- In WL1's `courtwide` (`d1`) a stack of round white puffs stands right where the shore runs out into the distance, about (1020 to 1170, 150 to 240) at 1920x1080. That is the shore's best stretch. I ask for no cloud top above the waterline between the court and the wall north of the court (world x 60 to 290, z -300 to -1700, y over about 120).
- By reading: probably not `horizon-clouds.ts` (WL1 put those behind the wall in depth). Which of the other two it is was not proven; step two can hide each in turn.
- No line written yet, because the owner of the puffs is not known.

## For the wall's owner (`src/kit/lake-wall.ts`): the villages' lights down the water (a proposal, not tried)
Painting 34 lets each village's lit rooms fall down the water as long warm streaks. The sheet has such streaks already (`refl`), but in one band round the middle. No new noise and no new varying is needed: only where they stand, how long they are and how warm.
1. Uniform `uTowns` (a `vec2[4]`: middle and half length in metres; a game without them passes zeros), values from `FAR_SHORE.towns`.
2. In place of the line `float refl = ...`:
```glsl
float lit = uSpread > 0. && uTowns[0].y == 0. ? town : 0.;   // (a game without villages keeps its band)
for (int i = 0; i < 4; i++) lit = max(lit, 1. - smoothstep(uTowns[i].y * .5, uTowns[i].y * 1.2 + .01, abs(m.x - uTowns[i].x)));
float refl = smoothstep(.45, .7, rs) * smoothstep(1. - .34 * (.4 + rl), 1., lift) * lit * (1. - step(sh, v)) * (.75 + .25 * n2(vec2(m.x * .05, m.y * .06 - uTime * .12)));
```
3. `colors.reflect` for this wall: `#ffc27a`.
The last factor breaks the streaks up slowly, one more `n2` a pixel; leave it out on Low.
