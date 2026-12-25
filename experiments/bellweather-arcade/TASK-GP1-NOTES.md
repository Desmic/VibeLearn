# TASK GP1 notes: the ground is painted

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-GP1.md`. Started 23 December 2026, 21:15. Scratch: `_scratch_review/gp1/`.

**Seen in the game** in JB1's joined build (High, both sizes: `quality/jb1/`), as the ground stood before round 3 below. My own pictures are of the page `tools/assets/groundview/`, drawn in software; the tree, gate, wall of water, beds, channel and Zip in them are stand-ins (the tree is PT1's own since 24 Dec).

## Where it stands

- Step one (the paint on its own, the sweep's colours on one sheet): done, sheet `quality/gp1/gp1-sweep-colours.jpg`, my pick vermilion. Faults to mend first in step two (sweep lighter in grey, the wet places) are in `_scratch_review/gp1/report-1.txt`.
- Step two, first half (supervisor's word 23:52: vermilion, the whole court, four mends): done on the page, sheet `quality/gp1/gp1-ground-3.jpg`,
  report `_scratch_review/gp1/report-2.txt`. The court's lines: `tools/probes/gp1-wire.py`, for JB1.
- Next: see the ground in the joined run (shots below), then set the numbers in `COURT_GROUND` by what the game's own light does to it.

## The method, and why

One flat surface at y .1303 stands in for the old floor's stack (four tile batches, the light path; the pale base under them stays).
The slabs, joints, wear, sweep and puddle edges are painted once on the graphics chip into two maps with mipmaps, densest where the
lens stands at the hand-over (`focus`); the leaf shade (by the mood's `sunDir`), what the wet places hold and the leaves he stirs are
worked out as it is drawn. The sweep's colour is a uniform: changing it repaints nothing.
Not paint in the existing materials: they are several, `restyle` and `dressStone` tint whatever is added, and the stack is what shows as dashes.

Files: `src/city/ground-paint.ts`, `src/worlds/first-words-ground.ts` (data), `tools/assets/groundview/`, `tools/probes/gp1-page.{sh,mjs}`, `tools/probes/gp1-sheet.py`.

## How to rebuild

- `bash tools/probes/gp1-page.sh <label> hand:vermilion:lt1,close:teal:now [1920x1080,844x390] [--build] [--spec numbers.json]` writes
  `_scratch_review/gp1/<label>/<view>-<colour>-<sun>-<width>.jpg` and `<label>.log` (ends with `rc N`).
  Views: hand, close, shade, over, above. Colours: vermilion, saffron, teal, chalk. Suns: `now`, `lt1` (LT1's hand-over: 46 round, 30 up).
  `--spec` lays numbers over the data without a build.
- `python tools/probes/gp1-sheet.py <pictures> <out.jpg> <picked> <sun>`.

## Round 3, 24 December: the review's rows (same model). Read and type-checked only; nothing of it seen

- R1: the ground's mesh carries `oaPave`, so the film's plates find it. R2: `dark.day`: lift, held sky and thread go down with the sun's own strength
  (morning 1, `taken` .49, `emptied` .57, `gate` .63, by arithmetic from LT1's plan). R3: the wire paints the maps in `main.ts` just before
  `vl:shaders compiled`. R4: his speed is worked out in `tick`; a jump over 1.2 m in one tick, or feet more than .5 m up, stir nothing.
  R5: leaves are neither laid nor blown over the channel or a bed (`leaves.off` = `OA_BEDS`; the round beds of `half-garden` are not in it).
  R6: `holds.limb`, the long bough. R8: no leaf-shade code without `falls`. R9 is TQ1's crown part.
- The wet places read as dark holes in the joined build: sun now warms them by half, `wet` .56 to .68, `wallDeep` lighter. By eye still to be set.
- HA1-R25: JB1's 844x390 stills with this ground show no black dashes on the paving: `_scratch_review/jb1/looks/844x390/film/film/s-13`, `whole/film/s-02`,
  `s-10`, `s-50`, `rest/scene/s-28`, `fr1/high/court.jpg`, `courtwide.jpg`. Looked at by eye. The hand-over cut itself (63.3 to 64.5 s) is not among them.
  What drew them: something in the layers this ground hides (tiles, light path); WL1's rays met the light path at its slab joints, but mending those
  sides did not cure it, so which layer is not known. The new joints are painted dark, thin and broken on purpose (R10): judge by eye, not by a pixel count.
- LT1's morning sun is now 42 round, 27 up (through a gap in the tree onto him); the sheet `gp1-ground-3.jpg` was drawn at 46 and 30.

## Measured, and read

- New: 2 draws (surface, leaves), 3,050 triangles, 36.6 MB of maps on High (counted by the page). No graphics-chip time measured.
- Today, by reading and not measured: 143 tiles in 4 visible batches plus the light path, about 5 draws laid over each other.
- The dark dashes (HA1-R25): see round 3. The slab-side cause once given here was a guess that WL1 has since taken out.
- The boughs' picture is 1024 square since step two, about 5.6 MB more, not in the 36.6.
- Type check 24 Dec, about 00:55, after the last edit: exit 0, the whole repo.
- Grey, bottom third, 0 to 100 (`_scratch_review/gp1/measure.py`; medians): painting 34 all 35, sweep 48, stone 24. First sheet all 29, sweep 30,
  stone 27. Now all 36, sweep 45, stone 24.

## For the owner of painted.ts

`setPaintStyle` may not reach materials already drawn. three clones a material's uniforms, textures included (`UniformsUtils.cloneUniforms`), and
the clone keeps its own version number, so raising `styleTex.needsUpdate` is not noticed. The clones share one texture on the chip, so a new style
does land for all of them the next time any NEW material is first drawn.
What I saw, and where: on my page (`tools/assets/groundview`, pictures `_scratch_review/gp1/p2/hand-vermilion-now-1920.jpg` and `-lt1-`) the sun was
turned between two pictures with `setPaintStyle({ sunDir })`; the shadow map followed, the leaf shade read from `vlStyle(2.)` stayed exactly where
it was. Since the ground binds `ShaderLib.lambert.uniforms.vlStyleTex` itself it follows. The cause is read in three's source. In the game: not tried.
Because the clones share the texture, **the mood's rim, haze and bounce may start to follow everywhere once the ground is drawn**: watch for it.
A mend in painted.ts would be the same binding for every material, instead of a clone.

## For LT1

- The page now takes your whole `morning` scene (sun, fill, bounce, rim, exposure) from `first-words-light-plan.ts`; if you change it, the page follows.
- The leaf shade on the ground is now PT1's tree's real shadow, so it turns with your sun as often as the shadow map is drawn again.
- An upward face gets your `hemiSky` and `shade`, both blue, and none of `hemiGround`. The warmth in the ground's shade is therefore its own:
  `stone.lift` and `dark.lift`. How dark each part is: `COURT_GROUND.dark`, plain numbers.

## For PT1

- Every tier draws the sun's shadow: read in `src/main.ts` (`shadowMap.enabled=true` and `sun.castShadow=true` with no tier asked; `gfx.shadowMap`
  is 4096, 2048 and 1024 for High, Medium and Low). So `shade.falls` is `[]` for all, done as you wrote it. Only High was looked at.
- Your tree (`GREAT_TREE`, High) stands in my page and throws its real shadow on the ground under LT1's sun: the near paving lies in it, with sharp
  leaf edges and some openings. Fewer small gaps inside the crown's shade than in paintings 34 and 37; if you want them, they are holes in the crown.
- Low has about a quarter of the leaves (`share` .26), so its shade will be thinner. Not looked at.
- **The ground needs your tree.** Without it there is no leaf shade on the court at all, since `COURT_LIGHT` is not used on the ground. The painted
  shade is still in the code: the old four falls, for a build without the tree, are
  `[[-3.2, 8.4, 6.4], [2.6, 8.2, 5.4], [-4.6, .4, 5], [2.6, 1, 3.8]]`.

## Shots for the joined run

Round 3's, both sizes, wired with LT1, PT1 and TQ1 (crown):
A. Film, .1 s before he lands to .6 s after, every .1 s: do the plates wear violet stone and the sweep (R1).
B. Film's hand-over, 63.3, 63.45, 64.5 s, then the untouched play camera 1 s and 5 s after control, at 844x390 at full size (HA1-R25), scarf against the sweep.
C. `taken`, `emptied`, dusk at the Gate, lens as in stills s-50 and s-58: does the sweep go down with the people (R2), are the wet places still holes.
D. Length of the first frames after the loading card, with and without the `paint` line (R3); alone on the card.
E. He stands still 2 s at the start, then leaps over the drift at (-4.1, 6.3), then runs along the channel: leaves (R4, R5), six stills .1 s apart.
F. The puddle at (2.5, 2.3) from (2.5, 1.6, 4.6), looking steeply down (R6).
G. `paving3` on Medium and on Low.

Earlier list:

Address as for the court's hand-over (`level=city`, film off, `zip=v5`, High, muted), at 1920x1080 and at 844x390. Stills, from WL1's views in `wl1-look.mjs`:
1. `paving3`: he at (-1.2, 5.6), lens (-1, 1.6, 10.5) to (1, .3, 2). The one to lay beside the sheet.
2. The play camera at the hand-over, untouched.
3. `channel`: lens (0, 2.4, 7.4) to (1.5, .1, 2.5), for the sweep at the stepping stones and the puddle by the kerb.
4. `courtwide`: lens (-3.5, 4.2, 12.5) to (2.5, 1.6, -8), for the ground's outer edges against walls and beds.
5. Six stills 0.1 s apart while he runs from (-1.2, 5.6) to (-3.6, 6.4), through the leaves by the west bed: do they stir, does the dapple shimmer.
Also print `window.__vlGround.facts` and how many old layers `cover` hid (meshes with `userData.gpCovered`): 0 means the old floor is still there, unseen or fighting.

## For FG1: how the ground reads the sun's shadow map

`court-ground-paint` is an ordinary `MeshLambertMaterial` (`court-ground`) with `receiveShadow = true`. three's own vertex shader is untouched, so
`#include <shadowmap_vertex>` and `vDirectionalShadowCoord` are as in every Lambert surface. In the fragment shader
`#include <lights_fragment_begin>` is replaced by that same chunk's text (as `installPaintedShading` left it, with its `getShadow` of
directional light 0) plus the leaf shade: `vlLit = vlLitN * vlLitS` (vlLitS is the shadow map), then `vlLit = gpLit * (1 - shade)`. So
your shadow in the kept map falls on it with nothing added, and in leaf shade it only darkens what sun is left. Seen on the page: the
stand-in's shadow lies across the slabs and the sweep. The fallen leaves receive it too; neither casts. The wet places' held picture is laid
over the light, so a shadow shows faintly in them. Not seen in the game.

## For QI1: the join

The court's ground ends at z -12 (north) in a straight edge at y .1303, the sweep dry and .34 m half wide at x .2. Proposal: your floor
starts there at the same height, and whichever of us lands second lets the stroke's last hairs run a metre into yours.
