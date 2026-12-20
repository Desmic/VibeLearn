# Task ZC1 notes: Zip v3 (worker ZC1, 20-21 Dec 2026)

Brief: `docs/briefs/task-ZC1.md`. Part 1 (Blender) is built and its look was redone after the supervisor's review
(20 Dec). Parts 2 (game, `?zip=v3`) and 3 (animation set) are not started: no edits under `src/` or `tools/` and no
game runs until the supervisor says GC1 is committed.

## Done (part 1, redo of the look)

- `authoring/characters/zip-v3/build_zip_v3.py` (LF): the whole build, in stages; how it works and the field encoding
  are in `authoring/characters/zip-v3/README.md`.
- Forms now come from the full sculpt (`ai/zip-v3/zip-v3-hy3d-geometry-1500k-20261220.fbx`, 1.5M triangles):
  - Body: the sculpt minus its hair, decimated evenly to 20k triangles (mirror-symmetric), the front of the head split
    once more and laid back onto the sculpt (nearest surface point) -> 23,193 triangles. New UV layout (smart project,
    body and crown in one 2048 atlas). Colour baked from the generator's textured model; a tangent-space normal map
    baked from the sculpt (Cycles on the CPU, about 2 s each).
  - **Deviation from the review's step 1**: it asked to subdivide and shrinkwrap the existing game mesh (the 5,408-quad
    retopology) onto the sculpt. I tried that first (project along the normal within 1.5 cm, and nearest point): both
    gave lumpy, blotchy faces, because that mesh's flow does not follow the sculpt's face. Decimating the sculpt
    itself keeps its forms exactly and is still the high-to-low pipeline (bake from the high onto the low).
  - Eyes: measured on the sculpt (depth map, 0.5 mm): openings at x +-.046, z 1.431, half-width .020, half-height .014,
    socket floor y .065; holes cut there, balls at the floor, iris now .52 of the ball's radius (was .42).
  - Mouth: cut on the sculpt's own smile crease (measured), half-width 3.4 cm.
  - Crown: the sculpt's hair as its own piece (hairline from an oval round the face), tamed toward sheet 48 v1
    (heights over the skull softly limited to 4.5 cm, swept back), decimated to 7,000 triangles, normal-baked. Its
    clumps found by k-means on directions (8 clumps, 2 bones each). No shell, no fringe plate.
- Silhouette: arms now rest as sculpted (sheet 49's A pose). Lowering them 21 degrees by the skin weights was what made
  the square shoulder humps and heavy arms. Overlays: `quality/zc1/13-v3b-silhouette-{front,back}-on-sheet-49.png`.
- Surface: pearl ramp (cool light .87/.875/.915, a little warmth in the shade .66/.60/.62); the inlaid diamond plates
  at elbows, knees and ankles kept as clean deeper cool grey; the generator's cells and faceted tones kept as tone;
  hip line, teal, painted brows, lash smudges and the dark paint at the hairline lifted; the atlas dilated 12 px round
  every island (the dashed seam lines are gone). Cell mask (Color R) now marks shoulders, forearms and outer thighs.
- Brows: strips on the paint's brow line, moved down to about 1 cm over the eye (the paint had them at the hairline).
- Scarf: collar and knot as before; both tails now run back over his left shoulder and down his back, lying on him.
- Face shapes strengthened: smile and frown corners about 6.5 mm (were 4), wider reach; feelings re-mixed.
- Budget (decided by the supervisor: 40k triangles, 5 materials, 1 MB): met. Body, crown and brows share one
  material; eyes; inner mouth; ring; scarf.
- `zip-v3.blend` saved (7.4 MB; the sculpt objects are not kept in it, the script re-imports them). It also keeps
  `ZipNormalFull` (2048) for close shots in the opening film; the game's file carries the 1024 normal map.

## Measurements (first pass -> redo)

| | first pass (rejected) | redo |
|---|---|---|
| body | 10,596 tris from the retopology, re-sculpted by script | 23,193 tris from the sculpt + normal map |
| total | 16,260 tris, 7 meshes, 7 materials | 35,057 tris, 7 meshes, 5 materials |
| file | 545,412 bytes (JPEG) | 952,776 bytes (WEBP 80; Draco 10) |
| bones | 73 (10 crown locks) | 69 (8 crown clumps) |
| shape keys | 14 | 14 (11 body, 3 brows) |
| height | skull 1.554, crown 1.575 | 1.595 to the crown's top |

Silhouette against sheet 49 at the same height: legs, hips and waist within a few pixels; shoulders and upper arms
still a little wider and the trapezius line a little higher than the sheet; the crown is lower and calmer than the
sheet's spikes (as the review asked, toward sheet 48 v1).

## Pictures (`quality/zc1/`; the first pass's pictures kept)

`10-v3b-{front,side,back,three-quarter,face}.png`, `10-v3b-feeling-{calm,joy,sorrow,curiosity}.png`,
`11-v3b-beside-sheet-46.png`, `12-v3b-beside-sheet-49.png`, `13-v3b-silhouette-{front,back}-on-sheet-49.png`,
`14-v3b-feelings-calm-joy-sorrow-curiosity.png`.

## Where he still falls short (what I saw)

- Face: it is the sculpt's face, and it is still longer and narrower than sheet 49's, with a pointed chin and broad
  flat planes; reads more stylised-faceted than friendly. At rest the sculpt's crease is a small smile, so "calm"
  smiles slightly and "sorrow" does not turn the mouth fully down. His left eye's outer corner shows small dark
  slivers of the lid rim at close range; the eye whites show all round the iris (slightly staring).
- Surface: reads as white pearl with grey plates; the sheet's warm beige is not there (the brief asks for cool pearl).
  Fine scale cells are only tone in the paint; at full-body distance they barely show.
- Crown: pearl, swept back, separate piece, but the locks merge into one mass; less lift and fewer distinct spikes
  than sheet 49 (sheet 48 v1 is closer).
- Scarf tails: over the shoulder now, but they are stiff ribbons lying on him; no flutter until the game's springs.
- Hands: the sculpt's, decimated; fingers read but are thin and close together.

## Verified / not verified

- Verified in Blender (EEVEE stills, viewport): the four feelings render from the shape keys; overlays; the GLB's
  contents (5 materials, 7 meshes, 35,057 triangles, WEBP pictures, Draco); cell mask on shoulders, forearms, thighs.
- Not verified: anything in the game or three.js (part 2 not started; WEBP pictures need the loader's
  `EXT_texture_webp` support, which three.js has), the clips on this A-pose rest, motion, the RTX, a person.

## Next

1. (Supervisor) Say when GC1 is committed; then part 2: load `zip-v3.glb` behind `?zip=v3`, switch off
   `vertexColors`, retarget the clips to the A-pose rest, add the `assetcheck` budget entry (40k tris, 5 materials,
   1 MB), drive face shapes and eye bones, crown and scarf springs, draw the fields.
2. Possible part 1 polish: the eye rim slivers, a neutral mouth shape for calm, a little narrower shoulders.
3. Part 3: the animation set, keeping close-shot quality for the opening film.

## Part 2 (20 Dec): Zip v3 in the game behind `?zip=v3`

Colour first (supervisor's correction): the build's palette is now the sheets' warm pearl (sheet 49 samples:
`PEARL_LIGHT .93/.87/.82`, `PEARL_SHADE .69/.62/.58`, `PLATE .66/.59/.57`); GLB rebuilt (968,812 bytes, 35,057 tris,
5 materials, 7 meshes). The field lanes were changed for the game (see below), so the GLB was rebuilt twice more.

### What is built

- `src/zip/zip-v3.ts`: loads `characters/zip-v3.glb/.json` into the game's `ZipRig` shape (so story, camera and
  input do not know which Zip is in). The skeleton is rebuilt with identity rest rotations from the file's bone
  positions (the clip library drives bones without rest rotations); the arms are retargeted after the mixer from his
  A-pose to the clips' rest directions (`local = C_parent^-1 * q_clip * C_bone`). Clips' hip heights scale by
  hip/.74. Painted Lambert materials as the town's (fill .12, rim .1, tint #ebe3da) that survive the game's
  near-lens fade clone (`keepOnClone`: three's `Material.clone` drops `onBeforeCompile`, which turned him into
  a dithered speckle when the lens came close). Head pieces (brows, crown, eyes, mouth) are tagged
  `userData.headPiece`; face-shape and feeling names are the file's and stay stable for the new head.
- `src/zip/zip-motion.ts`: the weight, stop, turn and head-look runtime taken out of `zip-hero.ts` unchanged, so
  both heroes share it (`?zip=hero` uses it too).
- `src/kit/living-patterns.ts` (game-agnostic): the feeling patterns as a shader patch on any material with a
  `patternField`/`patternMask`: lines of light flowing over the skin from a source (out, fall, curl, straight,
  inward), cells on the masked places, per-region weights, bursts, marks (abilities), a muted band (voice taken).
  Changes flow (lerped over `secs`), never snap; no per-frame allocation; cells off on Low. Lines are
  anti-aliased by screen-space width (no shimmer at 844x390).
- `src/kit/spring-chain.ts` (game-agnostic): tip-particle springs for bone chains (crown locks, scarf tails) with
  wind, gust, lift, gravity, sphere colliders; substeps 1/90 s.
- `src/worlds/zip-v3-feelings.ts` (data): calm, joy (gold, bursting out), curiosity (teal curls, on the head),
  sorrow (blue, falling), courage (red-orange, straight, burst), fear (lilac, drawn inward, flicker), surprise,
  doubt; the story's face names map onto them; crown lift and brightness per feeling; the voice-taken look; the
  ability slot with one example (`first-word`: a gold mark on the forearms, crown lifts); wind; spring numbers.
- `src/main.ts`: `?zip=v3` loads it (painted study only); without the switch nothing changes.
- Field change in `build_zip_v3.py`: lanes carried along shortest paths reached a whole limb or the belly through
  a few seeds, so one lit lane lit a whole leg (seen in the game). Now the lane is the angle round the ring on the
  trunk and the angle round the bone a point follows most on limbs, neck and head: lines run as rays from the
  ring and along each limb.
- Test hook: `window.__vlZipV3` = `{ feel(name, secs?), voice(taken), unlock(id), wind(w|null), state() }`.
- Probe: `tools/probes/zipv3shot.mjs` (same camera places for v3 and today's Zip; feelings, voice, ability, run,
  heights, crown/scarf bends).

### Measurements (20 Dec, RTX 3060 Laptop, installed Chrome, `VL_RTX_OFFLINE=1`)

- tsc clean; fiximports ok; `npm run -s check` first run 17/18 (shadersafe: `pow(1. - f, 3.)` in the pattern kit),
  fixed with `max(.., 0.)`; kitcheck 0 failures; kittest 0 failures; assetcheck 63 models, 0 over (new entry
  `characters/zip-v3.glb`: 40k tris, 7 draws, 5 materials, 1 MB).
- Full flowcheck (default game, 844x390 touch, run once before the 20 Dec rule): 435 passed, 2 failed (the two old
  `sayings` failures) = the baseline. Smoke with `VL_EXTRA='&zip=v3'` (`--only title,meet`): 46 passed, 0 failed.
- GPU timer (`tools/courtviews.mjs`, High, 1920x1080, 90 frames, fresh browser each, nvidia-smi 118 MiB / 0 %
  before): today's Zip vs v3, two runs each, median ms. wake 12.18, 12.49 vs 12.30, 12.12; zipnear 12.00, 12.31 vs
  12.03, 11.94. Same within noise; v3 adds 1 draw and ~11k triangles to the frame.
- Height: head bone over feet 1.247 m vs the townspeople's median 1.394 (ratio 0.895); today's Zip 0.678.
- Springs (probe, rad): idle crown .09 / scarf .29 (breeze); running crown .50 (its limit) / scarf .22; settled
  crown .09 / scarf .40.

### Pictures (`quality/zc1/`)

`20-v3-high-844x390-*` and `21-v3-high-1920x1080-*` (play, close-front, close-3q, run, each feeling, voice-taken,
ability), `20-today-*`/`21-today-*` from the same camera places, `22-v3-{medium,low}-844x390-*`,
`23-beside-today-844x390-*` (today's Zip left, v3 right).

### Where he falls short (what I saw)

- Face: still the rejected one (long, faceted, fixed look); waiting for the new head.
- Patterns: they read as feelings by colour and direction, but at full-body distance on 844x390 the lines are a
  busy filigree rather than sheet 45/48's few clean strokes; calm shows more lines than it should; joy's burst
  floods the hips gold for a moment. Cells barely show at play distance.
- Hands hang half-curled and look claw-like in the idle clip; the clips' A-to-T retarget is right for the arms but
  the fingers are not posed by the clips.
- Crown springs are subtle in stills; the scarf moves but its tails are thin at play distance.

### Next

Part 3 (the animation set) waits for the new head. Then: fewer, cleaner lines per feeling (data), finger poses.

### 20 Dec, later: Zip v3 is Zip (Desmic's change of workflow)

- The old game is frozen at `old-game-20261220`; no more flow, check or benchmark runs. A final `npm run check`
  that was running was stopped (it had not finished, so the shadersafe fix above was checked only by
  `node tools/shadersafe.mjs` and `kitcheck`, both 0 failures).
- `src/main.ts`: Zip v3 is the default in the painted study; `?zip=old|code|sculpt|hero` still ask for the earlier
  ones; `?zip=v3` still names him.
- Checked: tsc clean, build ok, the game starts with no page errors on the RTX (844x390, High, muted, one window,
  closed after) and he stands, walks (rig at 1.3 m/s) and runs (walkTo) in the court:
  `quality/zc1/24-default-high-844x390-{play,walk,run,close-front,close-3q}.png`.
- Seen: at the start the story's feeling lights him with a lot of fine teal/gold lines on arms and legs: busier
  than the sheets' few strokes.

## Part 3: the head (task ZC3, 20 Dec; brief `docs/briefs/task-ZC3.md`)

Working notes, newest last. Script: `authoring/characters/zip-v3/build_zip_v3_head.py` (stage `head` of
`build_zip_v3.py`, run after `rig` and before `export`).

- Head source `ai/zip-v3/zip-v3-head-hy3d-oneshot-20261220.glb`: one closed manifold once welded (750k points,
  1.5M triangles; the file splits at UV seams). Placed by `HEAD_PLACE`: turned to face +Y, the face's middle at
  x 0, scale .41 (eye to chin .11 m, as the old head), chin at z 1.325, neck centred on the body's neck.
- Eyes measured on its paint: iris centres x +-.038, z ~1.433; the openings ~4.4 cm wide, ~3.5 cm high.
- Ears: flattened on the 1.5M source (`flatten_ears`: a biharmonic membrane over each ear, voxel remesh .9 mm ->
  `HeadHigh`, the forms the normal map is baked from); their paint is drawn in from the skin round them after the bake.
- Game head `ZipHead`: decimated to 11,000 triangles (`HEAD_TRIS`), skin and hair one mesh. Body cut at z 1.300,
  head at 1.302; an 81-point ring stitched with a 2 mm strip (int attribute `seam` on both sides, same numbers).
- Bake: Cycles, colour from the source paint and normal from `HeadHigh`, 2048 each (`ZipHeadPaint`, `ZipHeadNormal`),
  about 100 s with the clean-up.
- Eyes (`measure_eyes`, `cut_eyes`, `make_eyeballs`): the openings found on the paint (flood from the iris), 40 x 23 mm,
  the region rebuilt round them (56-point ring on the outline, margin 4.5 mm, depth smoothed), balls r 32 mm fitted
  under the ring, the ring turned in onto the ball as a rim; iris painted (`ZipHeadIris`, 512), each ball looks out
  through the middle of its opening at rest (gaze about 35 degrees outward). Looks right from front and 3/4.
- Dev note: reloading the script in Blender must not copy the old module's globals over the new (`G` is `globals()`).
- Next: mouth (slit and pocket), face shapes on `ZipHead`, weights, crown, fingers, export, game.
- Mouth (`cut_mouth`): the lips' parting line measured on the paint (z = 1.3699 + 6.14 x^2, corners x +-.034), the
  region rebuilt with it as an edge, ripped (upper and lower lip own points), a pocket behind (dark: one texel of the
  head paint at the line painted .13/.035/.045). New faces take their neighbours' winding (`propagate_winding`; a global
  recalculation flipped whole regions). 13 faces where the upper lid's shell folds over itself are drawn flat.
- Lids (`add_lids`): the generation's upper lid is a shell of lashes; turning it showed its black underside, so each eye
  has a cap of skin just outside the ball, hidden under the brow at rest, that slides down to the lower edge on a blink.
- Face shapes on `ZipHead` (`face_shapes`, the old 14 names). Seen in Blender and the game: blink closes, joy, surprise
  and sorrow read; sorrow is the weakest (the sculpt smiles at rest).
- Rig (`head_rig`): EyeL/R at the balls' middles; the 8 lock clumps re-found on the new hair (k-means), weights soft
  (at most .42 at a tip); the neck from the uncut body's weights, the seam's copies exactly the body's.
- Fields (`head_fields`): u carried over the neck from the body's edge; hair u 9, v = height in the crown (the crown's
  light). The hair is split from the skin along its hairline (`split_hairline`): with shared points one triangle swept
  every distance and drew a dashed line on his hairline in the game. Shared custom normals keep the shading whole.
- Textures: the empty texels between islands filled (push-pull) so mips don't pull black into the hair's edges.
- Hands (game, `src/zip/zip-v3.ts`): each finger bone opened at rest about its own axis (JSON `fingerAxes`,
  `ZIP_V3_HANDS`); eyes: `ZIP_V3_EYES` glances, `v3.look(x, y)`.
- Exported: 33,905 triangles (ZipHead 11,958, ZipEyes 1,944, body 18.5k, ring, scarf), 5 materials, 5 meshes,
  1.18 MB; pictures ZipHeadPaint and ZipHeadNormal 2048 (WEBP), iris 512.
- By hand, not by the script end to end: the live .blend was built step by step with the script's own functions, in a
  slightly different order (lids, hairline split, fills after the rig). `run_head()` puts them in order but has NOT been
  run from a fresh `rig` stage; its first run may need fixing (notably `head_low(hi)` decimating the earless HeadHigh).
- Game (RTX, 844x390 High, muted, one window): no page errors; pictures `quality/zc1/31-head-*.png` (play, close,
  feelings, face-* close-ups from a lens in front of him, eyes looking four ways, side, back, neck, hands, run, walk).
  GPU timer, `courtviews` wake view, 1920x1080 High: 11.53 ms median (nvidia-smi 416 MiB, 0 % before).

## Part 4: the face that changes, and a body that moves (task ZC4, 20 Dec; brief `docs/briefs/task-ZC4.md`)

Working notes, newest last.

- Backups before any change (beside the originals): `authoring/characters/zip-v3/zip-v3-20261220-before-zc4.{blend,glb,json}`,
  `build_zip_v3{,_head}-20261220-before-zc4.py.txt`. Pictures go to `quality/zc4/`.
- Seen first (Blender, EEVEE close of the live file): the upper lid is the generation's lash shell painted black and
  shiny, a band ~1/3 of the opening; eyes 37 deg outward (EyeL head->tail); mouth a smile with lumpy lips; a notch at
  the nose's left. In the game (ZC3/AV1 pictures) the hair reads yellow-blonde, the sheets' is pale pink-cream.
- A fresh headless build of the whole script (`UPTO=all`, OUT to the scratchpad) started at 12:31 to learn whether
  `run_head()` runs from a fresh rig stage.
- 12:39 the fresh headless build ran whole: `BUILD OK in 436 s`, glb 1,176,960 B, 33,964 tris (one exporter warning,
  "Mesh ZipHead is not valid", also on the old file). So `run_head()` runs end to end from a fresh `rig` stage.
- Head script, new (ZC4 block before "the stage", all in `run_head()`): `own_swatches` (flat lash/lid/skin/pocket
  colours in unused texels), `clear_lash_shell` (the black lash shell painted out to skin, normals flattened),
  `hair_tone` (sheet 52's pale pink-cream, brightness kept), `level_mouth` (corners down ~6.5 mm: the line rises .5 x^2,
  the lips' region smoothed), `ease_upper_lid` (the overhang brought back to 1.6 mm over the ball and smoothed),
  `repaint_mouth` (even skin, lower lip a touch rosier, normals flat), `zc4_state` (EYES etc. as JSON on ZipHead).
  Changed: lid caps rest lowered over the top of the iris (`LID.hide -.13`) with a 1.3 mm lash row; rims upper = lid
  shade; eyes: rest gaze straight ahead, iris drawn from the front (round, centred in the opening); pocket warm
  (.40/.15/.14); face shapes stronger (`ZC4.gain`), brows still at the hairline, new `smileL/R`, `browUpL/R`; wide/squint
  move the lid caps; crown locks freer (`lock_max .62`). Main script: scarf (`SCARF.zc4`): looser deeper collar, larger
  knot, one tail down his chest, one over his left shoulder, ~30 cm, wider; tail weights reach .045.
- Iterating: `scratchpad/fresh/rig.blend` (headless UPTO=rig) -> head steps to the bake -> `postbake.blend`, then the
  post-bake steps re-run on it in ~2 min each. Blender EEVEE stills of the expressions read distinct (neutral, blink
  fully shut, delight, wonder, joke, effort, loss, resolve); effort and resolve are the weakest.
- Game side (src/zip): `zip-expressions.ts` (ZIP_V3_EXPRESSIONS, the feeling->face map, lid timing); `zip-v3.ts`:
  `v3.express(name, secs)`, expression head/chest, blink .24 s with a held shut, lids follow the eyes down, eyes lead
  turns, held looks, the locks kicked by an expression or a hard stop, scarf and crown dragged by his speed through
  the air, softer crown springs; `zip-motion.ts`: optional run lean, stride, used by v3's `ZIP_V3_MOVE` (slower pivot,
  more lead and bank, the stop's arms low).
- 13:15 second fresh headless build with every ZC4 change: `BUILD OK in 438 s`, 1,238,096 B, 33,964 tris, 5 materials,
  5 meshes, 18 shapes. Installed as `public/characters/zip-v3.glb/.json`; `zip-v3.blend` saved without the sculpts,
  compressed (11.9 MB; the old one 41 MB). README has the one command sequence. Budget entry updated.

### Changes for files that are not mine (ZC4)

What works already with no change: `feel('happy')` -> joy -> the `delight` face, `feel('sad')` -> sorrow -> `loss`,
`feel('determined')` -> `resolve`, `feel('curious')` -> `wonder` (ZIP_V3_FEELING_FACE), each with its head, chest and
eye aim. For the two moments that need a named expression (the joke is one-sided, not joy):
1. `src/main.ts` line ~876, the run's options object, beside `zipFeel`: add
   `zipExpress:(n,s)=>zipV3?.v3.express(n,s),` (and the same in the object at line ~1025 if that path needs it).
2. `src/first-run.ts` line 159: `if (id === 'joke') { jokeT = 0; o.feel('happy', 1.6); o.zipExpress?.('joke', .3); }`
   and line 160 (`'either'`), before the `later(1.2, ...)`: `o.zipExpress?.(null);` so the loss face comes from
   `feel('sad')`. After the loss (line 180) no change: `feel('sad', 4)` wears `loss` (brows up at the centre, mouth slack,
   eyes down, then held still with slow blinks).
3. `src/city/play.ts` `made()` line ~203, the first making (`madeCount === 0`): `opts.zipExpress?.('delight', .35);
   later(3, () => opts.zipExpress?.(null, 1));` (delight with a throw of the crown locks; how `play.ts` reaches the run's
   options is the play worker's to choose). Effort: `zipExpress('effort', .4)` while he strains at the seal; resolve
   before the Gate: `zipExpress('resolve', .6)`.
- 13:40 seen on the RTX (ANGLE RTX 3060 Laptop D3D11, 844x390, High, muted; nvidia-smi before: 293 MiB, 0 %):
  `VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/zipv3shot.mjs --viewport 844x390 --input touch --pics quality/zc4
  --prefix 21-high-844 --zc4 1`; 45 s, no page errors. Pictures in `quality/zc4/21-*` (sheets: `21-sheet-faces-zoom`,
  `21-sheet-expressions-close`, `21-sheet-making-loss-move`). Frame time read once (rAF with simulate+render each
  frame, 220 frames): median 7 ms, p90 20.9 ms.
  What I saw: the near lens reads neutral (closed level mouth), delight and wonder (open mouth, brows up) at a glance;
  joke reads by the tipped head more than the one-sided smile; effort, loss, resolve hard to tell apart by the face at
  that size (loss reads by the head and eyes going down). At the play camera (3.4) the face is ~15 px: only the head
  and body read. Walk (1.42 m/s) and run (3.15 m/s) differ at a glance (lean, stride); the front scarf tail shows.
  Falls short: the mouth's inside reads saturated red in the game, not warm dark; small dark specks at the tips of
  the crown locks; the locks' settle after the delight kick is small (bends .02-.04); close up, the skin inside the
  upper lid is still a little crumpled; the nose's shading notch remains; turn-leading eyes not photographed alone.
- Next: darken the pocket (ZC4.pocket ~.22/.08/.08), find the crown-tip specks (UVs at the swatch corner?), double
  the crown kick, stronger brows/press for effort and resolve, the other workers' calls above, a close-lens film shot.
