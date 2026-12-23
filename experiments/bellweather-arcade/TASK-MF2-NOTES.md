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
- R1, R2: `round2-lake-side-844.jpg` (Zip put at .6, 8.4 before the scene; 844 only). She never goes backward. (Corrected: 1.6 m in 1.9 s is the way from z 6.4; from the lake side it was 1.1 m in 1.4 s.)
- R3: `round2-less-motion-844.jpg` (844 only). In `back` she is nearly in profile. (Corrected: her head was turned less to Zip than with motion on, by about 22 degrees: MF2-R14.)
- R8: `round2-lids-brows-open-shut.jpg` (Blender, open above and shut below, two lights). Left: a hair-thin pale line at the inner corner of both shut lids.
- MF2-D5 as it was seen: `mf2-d5-eyes-fault-844.jpg`.
- R13: not judged, it needs the scene in motion.

### MF2-D1, her curls: what rounding them would cost
Not a subdivision (tried: kinks). Sound way: lay new strands over the outline ones only, some 25 to 30 tapered tubes (6 sides, 10 to 12 rings) swept along curves drawn through the present curls' middles, sampled from
the same picture; about 4,000 faces more on 14,900 near, none on her far copy; half a day with the strand curves placed by eye, plus hair weights copied from the nearest old vertex.

## Third round (23 Dec, the supervisor's list of 14:50: MF2-R14 to R30)
Changed so far (marked `(task MF2)`):
- R15 `first-run.ts`, `first-words-run.ts` `stage.walk.before`: she stands while the dome falls and sets out so that she is before him .7 s before the light (`gone`), whatever the way; her hand is out from her arrival to the cut to `loss`.
  `people-acting.ts` `offer`: 1.1 of its pace and held at its furthest (it let go at its end). R17: `stage.near` 6.4. R23: `word-carrier-(bud|bloom)`.
- R14 `real-people.ts`: the look is measured from her neck as last drawn. R16: less motion stands her at her place on the cut; a walker's legs move (all real people, not only Mira). R26: `plant()` sets both feet on the ground in a held pose.
- MF2-D5 `kit/world-walk.ts`: a bone's local matrix is always compared. First tried for every object: one walk of 3,069 objects 1.94 ms before, 2.62 ms after (medians, second pass 2.16 and 2.90; same frames, same page, the game alone,
  but the processor 100 % busy: read the share, a third more, not the ms), too dear, so only bones. Its own numbers: below, once run on the final build (`mf2-walk-time.mjs`).
- R21, R22 (seen in lens trials at both sizes): `back` from Zip's other side of the line to her, so she looks left and he, in `seen`, right; `seen` nearer his front, the Gate's sign beside him and its writing not drawn there.
- R25: picked in the game: the slab is `kit:light_bridge:kit_lightdeck`, not drawn in `back` and `walk`. The sign is `saying-bell-frame` on `kit:sign:kit_signface`. R24, R28: `walk` behind [.65, 1.05, 3.45], ahead [9, 4.25], lens 54: the mask to her boots, Zip whole.
- R15 again: seen from behind, the recorded reach (ReachOut, the right hand forward) was hidden by her own body, so `offer` is now a coded pose, both arms low and wide.
- Probes: `mf2-scene.mjs` (`ask`, `hideMat`, a lens by Zip's place), `mf2-walk-time.mjs` (timing), `mf2-face.mjs` (the morning, lids, the arch back).
- R18, only found out, nothing changed: `browSad` .9 hardly shows because the shape itself is small: it lifts the inner brow 2.6 mm at most (2.3 at .9), where `browLow` moves 5.2 and `smile` 5.3; and hair covers a part of one brow. If the cost is to show, the shape has to be made about twice as strong at the next export; the number cannot do it.
- MF2-D5, bones only, its own numbers (20:21, build b-2efc3251218e, High, the game alone, same frames and page): one walk of 3,016 objects 1.08 ms before, 1.30 after; second pass, 3,126 objects, 1.20 and 1.46 (medians). About a quarter of a ms a walk: kept.

### Result, third round (build b-2efc3251218e; look runs on the RTX at both sizes, muted; nothing judged at true speed or by ear)
- R15: she stands before him from about 53.0, both arms low and open to him, until the cut to `loss` at 56: `round3-scene-844|1920.jpg`, 53.2 to 55.6; the lake side the same, `round3-lake-side-844|1920.jpg`.
- R17: the wall now lies behind her, but the picture's lower edge ends at her ankles (844) or her calves (lake side), so her soles are still not seen in `walk`.
- R21, R22, R23, R25: same sheets, 46.3 to 49.4. She looks to the left of the picture, he to the right, so the two looks meet, from both sides of the court; no writing over his head, no glare, no slab.
- R24, R28: same sheets, 50.4 to 55.6: his mask whole and Zip whole to the hips at both sizes.
- R14, R16, R26: `round3-less-motion-844|1920.jpg`: three-quarter to Zip at once in `back`; at her place on the cut; rear toe 2 cm up, the rest within 3 mm, at 41.0 and 41.65.
- MF2-D4: `round3-scene-844|1920.jpg`, 1.6 to 17.0: no arch across his mask.
- The lake arch is drawn again in the court after the scene: `round3-arch-back-844|1920.jpg`.
- R30, the court at 844: `round3-mira-court-lids-844.jpg`: the new face; both lids meet all along, no skin gap; no pale line to be seen at the inner corners at this size (R29's line is to be judged at 1920).
- `mf2-face.mjs`, the morning: three runs missed her, the last (24 Dec, 01:07) with her model loaded. So it was not a late model, as written here and reported before. By reading: `src/occluders.ts` takes a person out of the picture who fills a good part of it nearer than Zip,
  except in the Warden's scene, and the probe's long lens on her does that. The probe now marks her `shotSubject`, as a directed shot does; that has not been run yet. Not a fault of the game. `mf2-scene.mjs` waits 300 s (`e-red-1920` had run out of time, so the feet were never reached).
- For MI1 (MI1-D10): a person's file is asked for in one spot only, `real-people.ts` `loaderFor().loadAsync` (line 151); its promise is kept in `files`, so a failed one would be kept too. Not touched by MF2.
- R19: `round3-feet-1920.jpg` (40.2 to 41.8, the "Kite day!" note not drawn by the probe): both boots on the paving from the end of the step, no gap to be seen; under them only the soft light of the dome, no dark contact shadow.
- R30, the court at 1920 (24 Dec, 01:25): `round3-mira-court-lids-1920.jpg`: the new face; both lids shut along their whole length, no gap, no pale line to be seen at the inner corners from the front in this light (R29 was seen in Blender: look again at the next export).
- State (24 Dec, 01:30): no run of mine is queued. Open: Mira in the morning (R30, below), R17 (soles below the picture), R18 (Desmic), R29 (next export), R13, true speed and sound (not judged). `_scratch_review/mf2/game-a` is free to be rebuilt.

### Shots for the joined run (JB1)
- Mira in the morning, near, at 844x390 and 1920x1080 (MF2-R30, the last picture missing): `VL_LOOK=1 node tools/probes/mf2-face.mjs --only morning --root <joined build>/out --out <folder> --sizes 844x390,1920x1080` (address `film=0`; about two and a half minutes for both sizes).
  Stills: `f-<size>/a-morning-half|near|lids-shut|lids-half.jpg`. Wanted: she is in the picture, the new face, no pale line at the inner corners of the shut lids beyond the known R29, no gap.

### After the split (23 Dec, 23:27)
My lines of `first-run.ts` are in `src/run/warden.ts`, those of `first-words-run.ts` in `src/worlds/first-words-run-warden.ts`. Looked for there after the split: the third round's shots, stage numbers, hidden things and less-motion step are present. All stills above are from before the split.

### Lands with me (third round)
- Game: `src/run/warden.ts`, `src/worlds/first-words-run-warden.ts`, `src/people/people-acting.ts`, `src/people/real-people.ts`, `src/kit/world-walk.ts`. Only my marked lines; I have not checked whose other unlanded lines stand in them.
- Probes: `tools/probes/mf2-scene.mjs`, `tools/probes/mf2-face.mjs`, `tools/probes/mf2-walk-time.mjs`. Notes: `TASK-MF2-NOTES.md`. Evidence: `quality/mf2/round3-*.jpg`.
- No model, rig or Blender file was changed in the third round. `src/people/clip-library.ts` is changed in the checkout but not by me.

### For AF1 (the Warden's scene: what its shots must hold of the faces)
- `back` and `seen` are a pair: she looks to the left of the picture, he to the right. If one lens changes side, the other must too; both follow `miraSide`.
- `back`: her face three-quarter with both eyes in the picture, his open hand apart from it; `kit_lightdeck` stays undrawn there and in `walk`.
- `seen`: the Gate's writing stays undrawn over his head, and `word-carrier-(bud|bloom)` stays among the glows put out (it glared by his face).
- `walk`: the Warden's whole mask and Zip whole to the hips at 844x390 and 1920x1080, the scarf not across her. If he is moved north, look first at his mask by the top edge, above all from the lake side (Zip at .6, 8.4), where it all but touches it.
- `walk`: she stands before him about .7 s before the light, her arms open until the cut to `loss` (`stage.walk.before`, `offering`). Her soles are below the picture's edge (R17): a lens a little lower or wider would show them.
- `low` and `him`: the lake arch stays undrawn, it lies across his mask. `between`: her boots and the ground under them stay in the picture.
- Her face in `back` (MF2-R18) waits for Desmic: leave her feelings there as they are.

### Held
FG1's light lines for figures are not taken until its strengths are set (supervisor, 24 Dec, 00:02).
