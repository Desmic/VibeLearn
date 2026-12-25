# Task FG1: figures stand in the light. Notes

Worker model: claude-opus-5-6 (Opus 5.6). Brief: `docs/briefs/task-FG1.md`, first part only. 23 December 2026.

## Done (step one: no window, no timing)

- `src/kit/live-shadow.ts`: `standInLight(root, { own })` and `liveShadow(renderer, sun)`. Ran in JB1's joined build b-0d357857aa24 and in my own two looks, 24 December ("Seen", below). Not timed.
- `tools/probes/fg1-wire.py`, `tools/probes/fg1-build.sh`: the owners' lines put into a build copy only. The wire script was tried on loose copies of the
  three files (every text found once). The wired lines themselves have not been through the type checker; the step-two build does that first.
- Nothing in anybody else's file was edited.
- Type check: see "Measurements and checks".

## The plan (one page)

**How it is today.** The sun's shadow map is drawn once and kept, again only when the player is 8 m from where it was drawn or the sun has turned; never in
flight. Real people cast into it as they then stood, walkers and Zip do not. No real person and no part of Zip reads it, so a wall's shade stops at their feet.

**Who stands in the light**

| figure | reads the shade | read from | throws a moving shadow |
|---|---|---|---|
| Zip (all pieces, scarf tails, motes) | yes | .1 m nearer the sun | yes, High only |
| standing people | yes | 1 m nearer: past their own old print in the map | no (their kept print stays) |
| walkers (`shadow: false`) | yes | .1 m: they are not in the map | no |
| older kit townsfolk | already do | unchanged | no |
| the Warden | not wired (AF1's file; suggestion below) | 1 m if they cast, else .1 | no |

**Each tier.** The shade on figures is on all three, from the same map the ground reads: High 4096, Medium 2048, Low 1024, so softer and coarser lower down
and never a different look. Zip's moving shadow is High only; there his soft spot thins from .42 to .16. Medium and Low keep the spot as it is.

**How his shadow is made.** Not a second map. Each frame the patch of the kept map where he stands is put aside, his depth is drawn over it from the direction
the map was last drawn with, and the patch is put back before the next frame. Everything that already reads the sun's shade gets it (paving, walls, beds, water,
people), with the same softness as the shadows beside it, no new shader on any surface and nothing asked of GP1. It is laid in directly behind three's own
shadow drawing, so a frame in which the kept map is redrawn should not blink. While he comes together or goes apart his shadow does so with him.

**Faces with the sun behind them (the supervisor, 22:15: mine to hold; the sun is not turned for them). Written in step two (`hold`, `face`); not seen yet.**
At the hand-over LT1's sun is ahead and to the left, 46 round and 30 up, so whoever faces the player is lit from behind, and LT1 also lowers the sky light
(.2) and the violet bounce (.42). What a face has left is its own fill (.2) and a rim that is the same all round.
- Held by one term in `standInLight`'s own hook: warm light thrown back from the sunlit paving, on the side turned to the lens, only as far as the lens looks
  toward the sun and only where the sun's own light does not reach. With the sun behind the lens it is nothing, so today's pictures do not change.
- Strongest on the head, less on the clothes, so bodies stay dark against the light and faces read. The rim is made stronger on the sun's side only.
- The same on every tier; a few sums a pixel, no pass and no texture read.
- Start values: `hold` .2 for people (the clothes get .4 of it, the face all), .08 for Zip. `hold=0` in the address, `__vlFigureLight.hold.value` while running.
- One strength for people, a smaller one for Zip: his back is meant to be in shade with his left side edged. Both are set by looking, in step two, on the
  talk shots with LT1's sun in, darkest skin and lightest skin side by side.
- At the Gate (100 round, 15 up) the light is from the lens's left: half of a face is lit there, and the term should be small by itself.

**Expected cost: estimates, not measurements.**
- Shade on figures: under .1 ms on any tier (five reads on the figures' own pixels; no pass, no draw).
- Zip's shadow on High: a few tenths of a ms (his pieces once more, depth only, and two small depth copies). The patch is 3.8 m square, some
  270 x 230 texels: about half a megabyte put aside.
- One program each for his skinned, morphing and plain pieces is built at his first shadow: may cost one long frame at the start. Look for it; if seen, warm it.

**Known limits**
- For the same reason Zip's own moving shadow is not seen on a standing person when he is within 1 m of them along the sun's ray, as in a close talk (FG1-R6; left so).
- Shade thrown from nearer than 1 m is missed on a standing person: somebody leaning against a wall's dark side reads as lit.
- A standing person who has moved leaves the old print until the map is redrawn; it can shade others more than 1 m behind it.
- While Zip comes together his scarf's wrap is lowered in the picture but not in the shadow.
- The 1 m is a body's thickness along the sun's ray with room to spare (about .5 m of body over the cosine of the sun's height: .55 m at 27 degrees, .7 m
  at LT1's highest, 44). Arms held out toward the sun may still catch their own old print; look for it.

**Switches** (one build, before and after): `standlight=0`, `liveshadow=0`. While running: `__vlFigureLight.stand.value = 0|1`, `__vlFigureLight.live.on`.

## Lines for each owner (exact text also in `tools/probes/fg1-wire.py`)

**`src/people/real-people.ts` (MF2):** import, and right after the line `m.castShadow = !eyes && variant.shadow !== false; m.receiveShadow = false;`
(a line TQ1's script does not touch, so either may go in first)
```ts
import { standInLight } from '../kit/live-shadow';   // (task FG1)
      standInLight(m, { own: variant.shadow === false ? .1 : 1, hold: .2, face: [rig.height * .74, rig.height * .84] });   // (task FG1) shade falls on them. 1 m: past their own old shadow in the kept map (a walker is not in it)
```
**`src/zip/zip-v3.ts` (ZM1, then ZP1):** import, and after the `createZipBody` line. Not at line 304: the scarf tails and motes are made later.
```ts
import { standInLight } from '../kit/live-shadow';   // (task FG1)
  standInLight(root, { own: .1, hold: .08 });   // (task FG1: all of him, his scarf's tails and motes too; he is not in the kept map)
```
**`src/main.ts` (me, at my turn):** the import; after line 1194 (`castShadow=false`) the two switches, `zipShadow` and its `add`; in `render()` before
`const passes`, the `tick` and the spot's opacity. LT1's line goes in with these (below).

**AF1 (Warden, `src/warden-figure.ts:126`), a suggestion:** `standInLight(root, { own: 1 })` if the figure casts into the map, `.1` if not.

**TQ1:** nothing here hangs on `vec3 vlBase`. The offset is in the vertex shader, right after `#include <shadowmap_vertex>`; please keep that include and
`vDirectionalShadowCoord`. A second shadow-casting directional light placed before the sun would break it (it reads number 0).

**GP1:** no line, one condition: the new painted ground must read the sun's own shadow map (`receiveShadow`, three's lights), beside its painted leaf shade.
If it does not, neither his shadow nor a wall's falls on it.

**LT1 (from `TASK-LT1-NOTES.md` and `src/worlds/first-words-light-plan.ts` as they stood on 23 Dec):**
- What I read from the plan: each scene's sun (turn and height) and its `eye`, `dark`, `middle`, `bright`, to know where a figure should stand in light or
  shade and to check my pictures. No number of mine comes from it. The plan has no figure-by-figure table of light and shade.
- Its sun goes from 15 degrees up (the Gate) to 44 (the voice). At the Gate a 1.65 m person's shadow is about 6 m long, and Zip's too grows.
- While its sun turns (up to 9 s) the kept map is redrawn in steps, about two a second. His shadow keeps the map's direction, so all shadows step together.
- LT1's import and one line go into `main.ts` with mine, once `src/kit/sky-mood.ts` has `lay`. Exact text: `_scratch_review/lt1/report-1.txt`, "LINES FOR EACH OWNER".
  The line sits after `__vlMood` is set (904 today); `zip` is made at 294, above it.
- What a face in shade keeps: sky and ground light, the violet bounce, its own fill (.2 people, .1 Zip) and the rim. By the shader it should look like the
  turned-away side of the same body today. Reasoned, not seen.
- Under the court's tree the painted leaf shade and the map's shade may add up too dark on a face. To be looked at with LT1's sun in, not only today's.

## Step two (24 December, begun the night of the 23rd)

- LT1's lines go into my copy by `fg1-wire.py` where they have not landed. LT1's line for the wall of water (`court-place.ts`) is left out: the wall is brighter in my pictures than LT1 means.
- One more line of mine in `tickMood` (`src/main.ts`): a sun that turned within half a second of the last redraw was forgotten, so after a cut of the light the old
  shadows could stay on the ground. `sunTurned` keeps it until it is drawn.
- `tools/probes/fg1-look.mjs <size>`: everything in one run a size, both suns, High, then Medium and Low. It ends with `FG1 LOOK ENDED`. `tools/probes/fg1-sheet.py <size>` lays the sheets.

## Next

1. When both runs have ended: `python tools/probes/fg1-sheet.py 844x390` and `1920x1080`, look at every sheet in `quality/fg1/`, set `hold`, put the numbers in the lines above.
2. First things to distrust: a WebGL error from the depth copy; a rectangle of missing or doubled shade round him; stripes on people's own bodies; a blink as
   the map is redrawn; the shadow after a lost picture card; the long first frame.
3. `src/main.ts` at my turn only. Timing on High (both off, shade only, both on) only when the supervisor names it.

## Seen, 24 December 03:01 to 03:10 (my build b-5f8aa805c636, body v5, OLD ground, look runs: no speed number)

Sheets `quality/fg1/<sheet>-844x390.jpg` and `-1920x1080.jpg`. I opened the seven at 1920x1080 and four stills at full size; of 844x390 only the log.
- **Works:** his shadow on High under the place's own sun, standing, walking, an arm raised, over paving, kerb and water (`shadow`); under the plan's sun at the gate (`gate`, z -6.8).
  Shade reaches people: the old man by the bed was lit as if no wall stood there, and is in shade now, his face still readable (`court`). No stripes on that pair.
  Three frames round a redraw of the map look alike (`redraw`). No WebGL error in the High and Medium windows.
- **Not shown, my probe's fault:** `faces` has NO face in any still (the game thins out whoever is near a lens unless they are marked as its subject). So `hold` is still a guess.
  `near` under the plan's sun is hidden by a pillar; `climb` shows no readable shadow on a wall; `gate` had no "before". The probe is mended for all but `climb`, and not run since.
- At the hand-over under the plan's sun no shadow of his can be seen: he stands in the tree's shade there.
- The 1 m limit: one usable pair (the elder bent at the planter, the place's own sun): I see no difference from the true shade. 2 of 26 people are near enough under the plan's sun, 3 or 4 under the old one.
- **Not explained:** (a) after the graphics were lost and came back the paving has dapples it did not have (`redraw`, last); (b) at the gate his legs are bright teal at four of
  six places and near black at the first and last, under both suns; (c) in the Low window, before the level had loaded, `glBlitFramebuffer: Depth/stencil buffer format
  combination not allowed`, both sizes. My shadow is not made on Low, so probably not mine; not proved.

## Mended after the review (24 December; by reading, NOT SEEN; the strengths are guesses)

- R1: the soft spot is thinned in its own shader, only where the sun reaches the ground and his shadow was drawn (`liveShadow().spot`).
- R2: light on faces asks the kept map whether the ground 1.2 m before the feet, toward the lens, has sun; without it .3 is left. The painted leaf shade is not in the map, so it is not asked.
- R3: a turn of the sun is noted before `tickMood` leaves for a flight. R5: `fg1-run.sh` builds by itself.
- R7: `walkedOff`: somebody in the map who has gone .7 m is taken out of it, and put back once they have stood for a second. Two redraws a walk.
- R8: `apart` (.05 people, .035 Zip): an edge of the sky's colour round a figure in shade, ADDED instead of multiplied by the cloth's colour. Same on every tier. `apart=0` in the address, `__vlFigureLight.apart.value`.

## Shots for the joined run (JB1's build, on GP1's new ground, with LT1's light; the final `hold` is set from these, not from my own copy)

Address: `film=0&quality=high` (body v5, the default since 23 December 23:53). Both sizes, one window a size. Order of the scripts: LT1's before `fg1-wire.py`.
Switches in the running page: `__vlFigureLight.stand.value`, `.hold.value`, `.live.on`; suns: `__vlLight.hold(null)` the plan, `'gate'` the Gate, `''` the place's own.
The steps and lenses are in `tools/probes/fg1-look.mjs`, parts by name:
0. `group` and the morning's right-hand group (the woman in dark violet) with `apart` 0, 1, 2: does dark cloth stand off the violet ground, without a drawn outline?
1. `faces` with `hold` 0, 1, 2 under the plan's sun: darkest and lightest skin. Is the face read against the pale stone and the vermilion sweep, without looking lit by a lamp?
2. `first`: Zip at (-1.2, 5.6), before and after. His left side edged, his back still in shade.
3. `shadow`, plan's sun: standing and walking, his shadow across the join of pale stone and vermilion.
4. `gate` at z -5.2 and -6.8: the shade line over his body meets the shade line on the new ground (the ground must read the sun's map).
5. Medium and Low: 2 again, one still each.

My own two runs (build b-5f8aa805c636, 23 December 22:45) show body v5 by the address, on the OLD ground.

## Measurements and checks

- Timing: none. Looks: none.
- Type check of the checkout with `live-shadow.ts` as it stands: clean (`_scratch_review/fg1/tsc2.log`, rc 0). Nothing imports the file yet.
