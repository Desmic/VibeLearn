# Task ZC5 notes: Zip v4 from the Meshy model (body and face), behind a switch

Brief: `docs/briefs/task-ZC5.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
PM3 is active in the same copy (people, painted-life, court, film/**): not touched.

## Read
Brief; ENVIRONMENT 20 Dec block; TASK-ZC1-NOTES (ZC1..ZC4 parts); PM2 notes; PM1 notes; build_meshy_person.py;
zip-v3.ts, zip-expressions.ts, first-words-mouths.ts, kit/lipsync.ts; main.ts / stage-clips.ts / film/cast.ts call sites;
sheets 49, 52, 45; quality/meshy/zip-v3-game-vs-meshy-trial-20261220.jpg.

## Plan
1. `authoring/characters/zip-v4/build_zip_v4.py`: Meshy's rigged GLB -> v3's file contract (bone names incl. EyeL/R,
   Jaw, ScarfA/B, fingers 1-2; meshes ZipBody, ZipHead, ZipEyes, ZipRing, ZipScarf; v3's 18 face shape names + new),
   so `zip-v3.ts`'s builder drives him. Face from the full-detail mesh where needed.
2. Game: `src/zip/zip-v4.ts` (loads `/characters/zip-v4` through the v3 builder with v4's look/eyes numbers); main.ts
   default v4, `zip=v3` keeps v3; stage-clips follows the switch.

## Log
- (20 Dec, evening) Build script stages so far: `load measure high low stitch eyes eyeparts`
  (`blender -b --factory-startup --python authoring/characters/zip-v4/build_zip_v4.py -- <upto> [start]`, checkpoints in
  `$ZC5_CKPT/after-<stage>.blend`; mine live in the session scratchpad `ckpt/`, rebuild from `load` if lost: ~3 min).
  - Meshy rigged 30k: 30000 tris, 66 Mixamo joints, colour 4K; head only ~2,400 verts (too coarse for a face).
    Full-detail `pre_remeshed` (1.4M tris, no paint) laid on it: scale 0.84340, turned, ICP, mean gap 0.14 mm.
  - Head rebuilt from the full-detail mesh, cut at z 1.277; body = the rigged 30k cut at 1.275, 21,948 tris;
    zipper strip at the neck (head ring refined to 83 points, body 70), `seam` layer = body point copied.
  - Ears removed (Desmic): each ear's place cut (y,z ellipse), filled with a 1.5 mm grid on the skull's quadric fitted
    on the ring round it, zipped to the cut. Side view clean; two small nubs remain at the jaw line (to look at again).
  - Head low: 9,468 tris (face 5,469). Eye openings cut on the full-detail mesh by the painted outline (paint measured:
    opening x .0206-.0536, z 1.403-1.425), edge laid on the outline, bow-ties removed so it is one loop.
  - Found: the sculpt's eye is a *concave painted dish* (sphere fit centre in front of the face), and its inner corner
    stands ~1-2 cm in front of any ball. So: ball r 30 mm, centre (+-.031, .030, 1.406); the edge pulled back along the view
    to hug the ball (1.2-3.5 mm outside it; skin round it follows over 7 mm; his left inner corner moved up to 19 mm);
    rim = 1 mm lip turned in + wall straight back to just under the ball.
  - Gotchas: never recalc normals over the whole head (it flipped patches: mottled cheeks) - orient new faces only;
    sort loops by walking, not by angle; prev renders are ortho Workbench.
  - eyeparts: ZipEyes (2 UV spheres, iris picture 1024 painted in code: teal iris, dark ring, pupil, two highlights,
    cap 12.5 mm), upper lids as shells (part 20/30) on a sphere r+.6 mm, built closed and turned up 50 deg about x
    through the ball centre (scene['lids'] = centre, close angle).
- (20 Dec, night) Stages now `... eyeparts mouth shapes wind unwrap bake paint ring rig hang scarf fields export save`.
  Checkpoints moved to `E:/Projects/VibeLearn/_scratch_review/zc5-ckpt` (set `ZC5_CKPT` to it): **drive C: was full**
  (7.8 MB free; not from this task: my checkpoints were 1.4 GB of it, now moved to E:).
  - mouth: slit ripped by a fan walk round each parting point (1738 faces under, 2328 over; 3 sliver faces skipped),
    inner lip rings (44), bag (40), teeth rows (41/42), tongue (43). Head 18.5k tris.
  - shapes: 19 (v3's 18 + fv). bake: colour from Meshy's paint, tangent normals from the sculpt (2K each).
  - paint: ear places filled with the skin round them, the painted eye's white/teal turned to skin round the openings,
    light streaks on the brows' top edge turned brown, swatches for the inside (bag, teeth, tongue, inner lip, lids, lash).
  - ring: 57 teal paint points on the chest, circle fitted (r 24.9 mm), slim torus ZipRing on it.
  - rig: 58 bones (v3's names: Hips..FootR, Thumb/Index/Middle/Ring/Little L/R 1-2, EyeL/R, LidL/R, Jaw, Lock01..72 from
    k-means of the crown's spikes) + 7 scarf bones = 65. Body weights = Meshy's summed; head from Meshy's surface
    (barycentric), seam = body's own, face rigid on Head, lids on Lid bones, hair on Lock chains. Arms hung (PM1 numbers).
  - scarf: v3's ZC4 scarf refitted to this neck; fields as v3 (uv1 Field + Color), hair u 9 with height in v.
  - export: zip-v4.glb 3.05 MB, 46,387 tris (body 21.9k, head 18.5k, eyes 4.3k, ring .8k, scarf .9k), 65 bones;
    images ~1.0 MB (body 2K colour+normal, head 2K colour+normal, iris 1K), the rest is mesh + 19 morph targets.
  - Game: `ZipBuildOpts` added to zip-v3.ts (look, eyes, expressions, feeling faces, mouth map, lids, eye glow, cache key;
    lid bones from json `lids` driven by blink/blinkL/R, squint, wide); `src/zip/zip-v4.ts` (ZIP_V4_LOOK, ZIP_V4_OPTS,
    loadZipV4); ZIP_V4_EXPRESSIONS in zip-expressions.ts; ZIP_V4_MOUTH in first-words-mouths.ts; main.ts builds v4 unless
    `zip=v3` (and the old switches); stage-clips follows `zip=v3`. tsc clean.
  - First look in the game (RTX, 844x390): the face showed holes - 8,691 of the head's skin faces were wound inward
    (Blender's pictures draw both sides, so they hid it). New stage `wind` turns each skin face to Meshy's surface
    normal. Body reads silver-grey beside the warm head: tint to warm (to do).
  - Probes: tools/probes/zc5-run.sh (lock, optional build, run), zc5-shot.mjs, zc5-diag.mjs.
- (20 Dec, late) `wind` rewritten: each skin face's vote (normal vs Meshy's surface, where near and plain) carried
  face to face over shared edges, most certain first (8,982 of 15.6k turned). Face whole in the game.
  - Lens: close pictures now with his face turned toward the sun (zc5-shot `sunPose`); with the sun behind him the face
    washed out (not a material fault).
  - Hairline line: two causes, found by zeroing attributes in the game (zc5-diag.mjs): `pow(crownTip, 2.5)` going NaN on
    a hair of negative rounding (black dots; fixed in zip-v3.ts with max(.,0), v3 too) and the patterns' u stepping
    at the hairline (light line; hair's u now dist + 3 h^2, no step).
  - Frown 3.4 -> 7.1 mm (the sculpt rests in a smile); effort/loss/resolve retuned (press + frown, no `ee`).
  - Bake margin 48 px, extend (seams).
  - Batch running: v4 sheets, v3 sheets, morning frame time v4/v3 (pm2-time), three Zip lines (an2-mouths), board 5
    (an2-filmzip), morning walk (an2-morning).
- (20 Dec, end) Seen on the RTX (844x390, High, muted), pictures in quality/zc5/:
  - v4-sheet-expressions.png, v4-vs-v3-expressions.png (top v4, bottom v3, same lens and light), v4-sheet-eyes.png
    (looks R/L/up/down, a blink), mouths/ (three Zip lines, 129 frames + webm; mouth-sheet.png), film-sheet.png (board 5:
    made, ring, scarf tied by the child), morning/ (an2-morning walk), v4-sheet-move.png, v4-sheet-taken.png (voice taken).
  - Frame time, morning (pm2-time, same session): v4 13.9 / 20.8 / 20.9 ms, GPU 7.68 ms; v3 7.0 / 13.9 / 20.9, GPU 7.24
    (PM2's reading 13.9 median, GPU 9.66). Medians sit on 144 Hz steps; GPU +0.44 ms for v4.
  - zip-v4.glb 2.88 MB, 46,387 tris, 65 bones, 5 meshes/materials.
  - Open: lip-sync mouth is subtle (open .85 could go to 1); hair reads grey (Meshy's paint); the face's pattern lines
    (shared with v3) look like streaks on the cheek; ear-place paint patch visible from the side; head 18.5k tris and 19
    morph targets are most of the bytes.
