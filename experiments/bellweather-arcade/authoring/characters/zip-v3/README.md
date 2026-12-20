# Zip v3: the model, rig and fields (task ZC1, 20 Dec 2026)

`build_zip_v3.py` builds `public/characters/zip-v3.glb` and `zip-v3.json` from the generator's full sculpt
(`../ai/zip-v3/zip-v3-hy3d-geometry-1500k-20261220.fbx`, 1.5M triangles, forms) and its textured model
(`../ai/zip-v3/zip-v3-hy3d-studio-20261220.glb`, colour); both are kept out of git. `zip-v3.blend` is the result,
saved without the sculpt (the script re-imports it).

Run it in Blender (5.2) with `runpy.run_path(path, init_globals={"UPTO": "export", "__file__": path})`. Stages, in
order: `body`, `paint`, `parts`, `rig`, `head`, `export`; `UPTO` stops after the one named. Add `"SHOTS": <folder>` (and
`"SHOT_TAG"`) to write EEVEE stills: front, side, back, three-quarter, face, and close-ups of calm, joy, sorrow and
curiosity. About 60 s for the whole build (bakes on the CPU).

### The one command sequence that rebuilds `public/characters/zip-v3.glb` (task ZC4, 20 Dec; proven twice from nothing)

From `experiments/bellweather-arcade/authoring/characters/zip-v3`, with the three generator files above in `../ai/zip-v3/`:

```text
"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python-expr "import runpy,os; p=os.path.abspath('build_zip_v3.py'); runpy.run_path(p, init_globals={'UPTO':'all','__file__':p})"
```

It runs every stage (`body` .. `rig`, then `head`, i.e. `run_head()`, then `export`) in about 7.5 minutes on Desmic's
PC (`BUILD OK in 438 s`) and writes the glb and json into `public/characters/`. Pass `'OUT': '<folder>/zip-v3.glb'` to
write elsewhere first and copy after looking. Then save the scene as `zip-v3.blend` without the sculpts (delete
`SculptSrc`, `SculptBody`, `SculptCrown`, `ZipRawPaint`, purge, save compressed: about 12 MB; with them it is 136 MB).
The exporter's warning "Mesh ZipHead is not valid" is old (ZC3) and harmless in the game.

## What each stage does

- **body**: imports the sculpt and the textured model in one frame (turned to face +Y, scaled to a 1.55 m skull top),
  measures the face on the sculpt (eye openings and socket floor, the mouth's crease), splits the sculpt's hair off
  (an oval hairline round the face), decimates the rest evenly to 20k triangles and lays the face, split once more,
  back on the sculpt; closes the scalp under the crown. The crown is the sculpt's hair tamed toward sheet 48 v1
  (swept back, heights softly limited) and decimated to 7k triangles. Body and crown share one 2048 atlas: colour
  baked from the textured model, normal map baked from the sculpt (Cycles, CPU). Then the eye holes.
- **paint**: repaints the atlas to the pearl (cool light, warmer shade), keeps the inlaid diamond plates as a clean
  deeper grey and the cells and facets as tone, lifts the hip line, teal, painted brows and lash marks, paints the
  crown, writes three flat swatches (lash, lid skin, brow) and dilates every island by 12 px.
- **parts**: eyeballs (painted iris), brows (strips on the brow ridge, on the atlas's brow swatch), the mouth (a slit
  on the sculpt's crease, lips turned in, a dark inner mouth), the chest ring (teal, emissive), the crown's clumps
  (k-means on directions; 8 clumps) and the scarf (collar, knot, both tails back over his left shoulder).
- **rig**: the shared skeleton (`src/zip-rig.ts` names) and 2 bones per finger, EyeL/R, Brow{L,R}{1,2,3}, Jaw,
  Lock{0-7}{1,2}, ScarfKnot, Scarf{A,B}{1,2,3}: 69 bones. Body weights by bone heat; pieces by construction. Legs
  straightened to the rest; the **arms rest as sculpted (A pose, sheet 49)**: lowering them pushed the shoulders up
  into humps. Then the face's shape keys and the fields.
- **head** (task ZC3, `build_zip_v3_head.py`, about 5 minutes): the head-only generation
  (`../ai/zip-v3/zip-v3-head-hy3d-oneshot-20261220.glb`, 1.5M triangles, not in git) replaces the crown, brows, eyes
  and mouth: placed on the neck, ears pressed flat on the source and remeshed (the forms), decimated to 11k triangles
  (`ZipHead`: skin and hair, one mesh), body and head cut at z 1.30 and stitched (an 81-point ring, int attribute
  `seam` equal on both sides), its own 2048 colour and normal baked, the eye openings rebuilt round two new balls
  (`ZipEyes`, painted iris), the lips parted with a pocket behind, two lid caps for the blinks, the face's shape keys,
  the eight lock bones moved onto its hair (soft weights), the fields carried over the neck (the hair split off along
  its hairline, out of the patterns' reach), the body's neck brought to the head's skin tone. Every step is a function
  of that file; `run_head()` runs them in order.
- **export**: Draco GLB (level 10) with WEBP pictures (paint 2048, normal 1024; the 2048 normal stays in the .blend as
  `ZipNormalFull` for close shots), morph targets, skin, and the JSON (joints in the game's frame, shapes, feelings,
  visemes, fields, counts). Budget: 35,057 triangles, 5 materials (body+crown+brows, eyes, inner mouth, ring, scarf),
  about 950 KB.

## The face

**Since ZC4 (20 Dec)**: the head's after-bake steps make the face sit at rest and act (all in `run_head()`, the
`ZC4` dict holds every number): the generator's black lash shell is painted out to skin; the parting line is levelled
(corners 6.5 mm down: closed and level at rest, not a smile) and the lips' region smoothed and repainted; the upper
lid's overhang is eased back to 1.6 mm over the ball and smoothed; the lid caps rest a little over the top of the
iris with a 1.3 mm dark lash row at their edge (lid shade skin above); the balls look straight ahead at rest and the
iris is drawn from the front, centred in the opening; the mouth's pocket is warm; the hair recoloured to sheet 52's
pale pink-cream. The shapes are stronger (`ZC4.gain`, so they read from 3 m), the brows' move stops below the
hairline, `wide` and `squint` move the lid caps, and four one-sided shapes were added: `smileL`, `smileR`,
`browUpL`, `browUpR` (L = his left, -x). 18 shapes. The game's named expressions (neutral, delight, wonder, joke,
effort, loss, resolve) are mixes of these plus head, chest and eye aims: `src/zip/zip-expressions.ts`.
The scarf (`SCARF.zc4`): looser, deeper collar, a larger knot, one tail hanging down his chest from the knot and one
over his left shoulder down his back, both about 30 cm.

Shape keys (morph targets), since ZC3 all on `ZipHead`: `blink`, `blinkL`, `blinkR`, `wide`, `squint`, `open`,
`smile`, `frown`, `pucker`, `ee`, `press`, `browUp`, `browSad`, `browAngry` (the lids are caps of skin that slide down
over each ball from under the brow; the brows are the paint, moved with their skin; `open` turns the jaw). Eye turns:
bones `EyeL`, `EyeR` (at each ball's middle; at rest each looks out through the middle of its opening). The JSON's `feelings` gives
calm, joy, curiosity, sorrow, courage, fear, surprise and doubt as mixes of these; `visemes` the speech shapes (A E I
O U M F). `Jaw` is a bone for later use; the mouth opens by the `open` shape today.

Fingers curl toward the palm when a finger bone turns about its own +x; the JSON's `fingerAxes` gives that axis per
finger bone in the game's frame (the game opens the hands at rest by it: `ZIP_V3_HANDS` in `src/zip/zip-v3.ts`).

## Living-pattern fields (encoding)

On `ZipBody`:

- **UV map 1 (`TEXCOORD_1`, "Field")**: `u` = distance over his skin from the chest ring in metres (Dijkstra over the
  mesh's edges, seeded on the ring; 0 at the ring, about 1.28 at the farthest toe); `v` = the lane, 0..1: on the
  trunk the angle round the ring in the ring's own plane, on the limbs, neck and head the angle round the bone the
  point follows most (20 Dec: carried along the shortest paths, one lane lit a whole leg). A pattern that grows
  outward from the ring is `u < t`; streams are bands of `v`.
- **Colour (`COLOR_0`, "Color")**: R = cell mask (where sheet 49's small scale cells are: the outer shoulders, the
  forearms and the outer thighs, soft-edged), G = region (0 trunk and legs, .25 arms, .5 hands, .75 head and neck, 1 face), B = bend (how far
  a point lies between two bones: the joints), A = 1.
- Crown and scarf: `COLOR_0` R = 0 at a lock's root (or the collar) to 1 at its tip.

**For the game:** three.js's GLTFLoader turns `vertexColors` on when a mesh has `COLOR_0`, which would tint him by
the field data. The game's material for Zip must switch it off and read the attribute itself.

## Colour (20 Dec)

The sheets' warm pearl (sheet 49 samples): light planes `.93/.87/.82`, shade `.69/.62/.58`, joint plates `.66/.59/.57`
(linear-ish build values in `build_zip_v3.py`, `PEARL_LIGHT`, `PEARL_SHADE`, `PLATE`).

## In the game (part 2, `?zip=v3`)

`src/zip/zip-v3.ts` loads this file. It does the above: its own painted materials read the fields as attributes
(`patternField`, `patternMask`, `crownTip`), and `src/kit/living-patterns.ts` draws the feelings from
`src/worlds/zip-v3-feelings.ts`. The head pieces (`ZipBrows`, `ZipCrown`, `ZipEyes`, `ZipMouth`, and the face part of
`ZipBody`) are meant to be replaced by a new head: keep the bone names (`Head`, `EyeL/R`, `Brow*`, `Jaw`, `Lock*`)
and the shape names above, and the game code does not change.
