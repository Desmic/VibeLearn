**23 Dec, 07:39: `mira.glb`, `mira.json` and `src/people/rigs/mira.ts` were exported again** (`mira.blend` with them). What changed: the skin between lid and brow
(rounder faces, one side of a picture seam each, and it gives a little with a closing lid: no more streaks), and a chip of skin colour and a pale smear painted out of
her brows. No bone, shape name, height, eye place or cloth changed. The kept copies `mira-before-mf2-20261223.*` are older than both exports.

Model: Claude Opus 5.6 (claude-opus-5-6)

# Task MF2 notes: faces in the Warden's scene

Brief: `docs/briefs/task-MF2.md`. 23 Dec 2026, Desmic's PC. Temp and the one build copy: `_scratch_review/mf2/`. Evidence: `quality/mf2/`.
Kept before any rebuild: `authoring/characters/people/mira-before-mf2-20261223.blend|glb|-rig.ts.txt`.

## Plan
- Mira's model (`mira_face_mf2.py` on the kept blend): lids closed by the skin itself (shape `blink`, mid-way shape), lash line drawn clean, cheek glint, hair speckle, a lower brow for resolve.
- Baker: smile was over-driven (-1.7: black holes at the corners); her hand over her mouth instead.
- She steps between, seen (`plant`), before her line.

## Done so far (23 Dec, 05:20)
- `mira_face_mf2.py`: new eyes on `mira.blend`, `mira.glb`, `rigs/mira.ts` (shapes `blink`, `blinkMid`, `browLow`; `eyeWide`, `lidTense` remade), cheek dent, hair speckle, the near-white collarbone
  lines on her chest painted as skin, shirt creamier. Tried and taken out: parting the hair's long edges (kinked curls, +4,500 faces).
- `real-people.ts`: her lids are driven by `blink`/`blinkMid` (`skinLid`), no ball shrinking. `people-acting.ts`: `resolve` (browLow), motions `stand`, `hush`, hands for both.
- `first-words-run.ts` / `first-run.ts`: step `between` at 39.6 (she steps in front of him), shots `between`, `back`, `own` moved; every later step 2.3 s later; baker's hand to her mouth. `wholerun.mjs` times.
- W06: the light by Zip's cheek in `seen` is `word-carrier-bud`'s halo sprite: it is on layer 5, and `glows()` only took layer 0 off. Now every layer goes (`unseen`), for the court air too.
- Builds in `_scratch_review/mf2/game-a` (`tools/probes/mf2-build.sh`). Probes: `mf2-run.sh`, `mf2-morph.mjs`, `mf2-pick.mjs`.

## Result (23 Dec, build b-ff9aebdba70b; stills, look runs)
- MR1-D4, D1222-41 mended: `quality/mf2/lids-shut-half-open-1920.jpg` (shut and held in the game itself). D1222-40, -46 mended: `scene-before-after-1920.jpg`, `-844.jpg`. D1222-42 mended: the baker, hand to her mouth.
- D1222-43 mended (first by MR1): she looks at the Warden through the line, and turns to Zip after it, now in a shot of its own from where he stands. D1222-44: lashes, hair speckle, cheek, chest edge mended;
  the outline of her curls is still cut in straight pieces near the lens (MF2-D1).
- W06 mended: `zip-seen-light-before-after-1920.jpg`. The hold on bowed Zip (`loss`) kept.
- Her soles were tipped in the first 1920 run (b-2f7d3cc5a75c); `FootL/R` in `APART` level them; both sizes seen again in b-ff9aebdba70b (`feet-after-1920.jpg`).

## New faults, not mended
- MF2-D1: Mira's curls, seen within about a metre, are straight-edged at their outline. The lids sheet and the `back` shot. Needs her hair remodelled.
- MF2-D2: a townswoman's shut lids (`actor-woman`) are flat shapes with a broken edge at 0.6 m; the play never goes that near. Seen in b-ff9aebdba70b by `mf2-morph.mjs --who actor-woman`: `quality/mf2/town-lids-shut-near-1920.jpg`.
- MF2-D3: as she stands in the `between` shot no contact shadow falls under her feet, so the rear one reads as a little off the paving when enlarged: `quality/mf2/feet-after-1920.jpg` (b-ff9aebdba70b).

## Second round (23 Dec, the review's list MF2-R1 to R13; asked by the supervisor)
What was changed (every line marked `(task MF2)`):
- R7: the foot lock (`kit/motion-layers.ts`) held her rear foot as it was caught, up to 3.5 cm off the ground and toe down. MV3's `settle` lets a caught foot go on down and lie flat; it was
  only on for travelling clips. `body-motion.ts` `feet(dt, on, settle?)`, `people-acting.ts` `PEOPLE_PLANTS` (`stand`, `mine`), passed in `real-people.ts`.
- R9: the shot `back` stands .49 m to her side of him, so his open hand and her face stand apart in the picture. The arch cannot be cleared by the lens alone (it stands at the rim between her
  and him from every place near Zip: six lenses tried), so it is not drawn in `back` and `walk`, as the scene's two low shots have always done.
- R5: `parting` smile .2, browSad .9, blink .22. R6: `stage.between.at` [.35, 1.15] (was .6), `own.beside` .2.
- R1: past `stage.near` (z 6.9) Zip is set back across the cut to his face-off; the step stops where the paving stops; the walk's end is never behind her.
- R2: `stage.walk`: 1 m/s with .3 s to set off and to stop; the time follows the way.
- `seen` (Zip's face, 48.3): with her nearer the line her head filled a third of this picture, so its lens now stands on the Warden's other side of him.
- R3: with less motion a held motion is at its last key at once, and a look a scene directs is taken directly.
- R8: see the top of this page.

### For the owner of src/painted-life.ts
`miraP.update(dt, sh.on ? 0 : cue.stepping ? 1.35 : cue.departing ? .75 : 0, reduced)`: her walk clip plays at 1.35 m/s while she steps, whatever she covers (the clip's pace is capped at 1.3 x .9 = 1.17 m/s).
Her step covers about .8 m/s and her walk 1. Give it her own speed: keep her last position, `const v = Math.hypot(x - lastX, z - lastZ) / dt`, ease it (`damp`, rate 8), and pass that in place of 1.35
(not when she is moved more than .5 m in a frame: a cut). Then the clip follows any later change of the walk.

### A contact shadow under people's feet (R7, MF2-D3)
It belongs to the people in general. Walkers already have one (`contactShade()` in `painted-life.ts`, a flat soft disc on the root); standing people and Mira have a shadow baked once, where they stood
when it was drawn, so whoever a scene moves leaves theirs behind. It would take: adding `contactShade()` to Mira's root in `painted-life.ts` (one line, same draw as a walker's), or two smaller discs that
follow the foot bones in `real-people.ts` (fade with the foot's height), one more draw per near person.

### Correction
HA1's skip times (46.5, 51.5 and later) are seconds of the opening film, not of the Warden's scene. My first report said they move 2.3 s with this scene: they do not.

### New
- MF2-D4: since the lake arch became a mesh of its own (`garden-arch`, CM2, in `half-garden.ts`), the scene's two low shots (`low`, `him`), which hide `garden-stone|leaf` to keep it off his mask, had it
  back. Found by reading, build b-a88c78a91606; mended in `first-run.ts` (`archNames`).

- MF2-D5: `src/kit/world-walk.ts` can keep a half-made pose. If code calls `root.updateMatrixWorld(true)` in the middle of posing and the finished pose is exactly last frame's (nothing moves: the reduced-motion
  setting), the walk sees no change and leaves the world matrices of the half-made pose. Seen in build b-8d74941abda1 at 43.4 with reduced motion: her eyeballs stood 3 cm below their sockets. Avoided in my own lines
  (`real-people.ts`, no full update there); the walk itself is as it was. For its owner: three's own `updateMatrixWorld` clears `matrixWorldNeedsUpdate`, so the walk's check of the recomposed matrix is skipped; comparing
  the local matrix always (16 numbers an object) would close it, at a cost to be timed.

### Result, second round (build b-a2c415824b7c; stills from look runs on the RTX at both sizes, nothing judged at true speed or by ear)
- R7: `quality/mf2/round2-feet-1920.jpg` (41.0, 41.65). Soles over the paving: rear heel -.3 cm, toe 1.2 cm; front .3 and 1.2 cm. The toe of the rear foot is partly behind the "Kite day!" note in this picture. No contact shadow added.
  Later, in `mine` (45.4), the rear foot drifts to 3.5-4.2 cm up: the shot `own` does not show feet. With less motion the foot lock is off, as before, and the rear foot is 1-4 cm up.
- R9, R5, R6, R4: `round2-scene-1920.jpg`, `round2-scene-844.jpg` (39.8 to 57.5, the walk, the taking and the loss with them).
- R1, R2: `round2-lake-side-844.jpg` (Zip put at .6, 8.4 before the scene; 844 only). She covers about 1.6 m in 1.9 s and never goes backward.
- R3: `round2-less-motion-844.jpg` (844 only). In `back` her head is turned further to Zip than with motion on, nearly in profile.
- R8: `round2-lids-brows-open-shut.jpg` (Blender, open above and shut below, two lights). Left: a hair-thin pale line at the inner corner of a shut lid.
- MF2-D5 as it was seen: `mf2-d5-eyes-fault-844.jpg`.
- R13: not judged, it needs the scene in motion.

### MF2-D1, her curls: what rounding them would cost
Not a subdivision (tried: kinks). Sound way: lay new strands over the outline ones only, some 25 to 30 tapered tubes (6 sides, 10 to 12 rings) swept along curves drawn through the present curls' middles, sampled from
the same picture; about 4,000 faces more on 14,900 near, none on her far copy; half a day with the strand curves placed by eye, plus hair weights copied from the nearest old vertex.
