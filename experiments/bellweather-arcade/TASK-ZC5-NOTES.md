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

## Second pass (r2, 20 Dec evening; pictures in quality/zc5/r2/)
- Paint (build_zip_v4.py stage_paint): hair warm pearl (skin x(1.03,1.02,1.04)+.06; shadows toward violet (.80,.68,.76),
  shade <= .5); brows' dark edge (3 px) turned 75% to the forehead's skin, the core 70% to warm brown (.50,.36,.26);
  ear places: flat fill then a 400-step diffusion from the ring (no patch from the side); mouth swatches bag
  (.34,.16,.16) rose-brown, teeth (.96,.94,.90), tongue (.74,.38,.40), inner lip (.64,.36,.35).
- Fields: v4 head uv1 u += 1.6 x smooth ellipse over the face's middle (x/.058, (z-1.392)/.07; eased by y) so the
  living patterns stay on the forehead edge, jaw and neck.
- Mouth map: ZIP_V4_MOUTH open .85 -> 1. Expressions: effort {browAngry 1, squint .7, blinkR .3, ee .75, frown .5,
  press .2; head [-.2,.04,.05], chest -.1}; resolve {browAngry .3, press .75, frown .6; head .16, eyes level}.
- Size 2,879,976 -> 1,642,576 bytes (same 46,387 tris), by steps (whole file each time): body normal 2K->1K and morph
  moves < .12 mm dropped -> 2,246,212 (normal 349->131 KB; targets 1.51 MB->947 KB; head colour 331->224 KB with the new
  paint); floor .3 mm and head bake margin 48->12 px -> 2,090,288 (targets 806 KB); morph values float32 -> normalised
  int16 (KHR_mesh_quantization) -> 1,651,796 (-438 KB); paint retake -> 1,642,576. Not cut: WebP quality, eye spheres.
- zc5-shot: `mouth` part; expressions stop the acting clip first; wonder at 3 moments; effort/resolve from the side.
- AN3 clips: looked at on v4 on the stage (quality/zc5/r2/cmu-sheet-1/2.png). Placed as reactions in ZIP_V3_REACT
  (src/zip/zip-v3.ts): bow = BowDeep, startle = StartleJump, getup = GetUpFloor; cmu-other (2.3 MB) is fetched on the
  first react() that needs it. All three play in the game (quality/zc5/r2/react-sheet.png). Calls not placed (not my
  files): first-run.ts:160 (id 'joke') add `__vlZipV3.react('bow')`; city/play.ts act('bigger') ~line 263, when the
  first made thing grows, `react('startle')`; first-run.ts:186 ('after') `react('getup')` instead of 'spent' only if
  he is first put on the floor (the clip starts lying). Startle (plain), Duck, LookAround, BowLow, GetUpSit/Kneel: not
  better than today's for any placed moment.
- Retaken: quality/zc5/r2/v4-sheet-expressions.png, v4-sheet-mouth.png, mouths/ (three lines; mouth-sheet.png),
  morning/ (an2-morning on the new court; v4-morning-court.png). tsc clean; build ok.

## Third pass (r3, 20-21 Dec: the body; pictures in quality/zc5/r3/)
- Cause of the grime (zc5-body.mjs, things off one at a time on the RTX, court and terrace; diag-court-crop.png):
  Meshy's colour map. Without it the blotches are gone; without the normal map, the patterns, or the fill/rim they
  stay. (Lambert: no gloss; Zip receives no shadows.) The paint carries baked light and grey/blue-grey strokes with
  hard edges, so a plain high-pass keeps them.
- Terrace's chrome and cyan (diag-terrace-crop.png): the living patterns' lines (emissive teal) on a body in shade,
  and that shade reading blue-grey from the sky (fill was the paint's own colour x .1).
- Changes:
  - build_zip_v4.py stage_ring -> clean_body_paint: the body map rebuilt as one warm pearl (the head's skin at the
    neck seam x1.06 = (.83,.75,.69)) with only the paint's dark lines thinner than ~5 px kept (black top-hat, gain
    1.4, at most 32% dark): the scale pattern's line work; island margins carried out 6 px. SPINE: a band of hex
    cells (1.6 cm) down the back from the nape (z 1.335) to the small of the back, drawn in body space.
  - zip-v3.ts: ZipBuildOpts.fillTint (shade's fill colour) and patternGain (patterns on skin), both opt-in; v4:
    fill .16 x (1.15,.98,1.10) (pink-violet in shade), tint #fff4ea, patternGain .35. v3 unchanged.
- Size 1,642,576 -> 1,609,012 bytes.
- Seen on the RTX (844x390, High, muted): r3-beside-r2.png (court and terrace, r2 left of r3 from the same spot:
  court's grime gone; terrace front warm, backlit still a little grey with faint teal lines); r3-back-close-sheet.png
  (back stand/walk/run at the play camera, the spine's hex band close, feet, both hands, chest: no smears, no dark
  gloves; the hands have no nails). zc5-body's `ab` pictures are at the play camera (its lens shot was redrawn by
  the game there); close pictures are the lens. One page error in the court run is OA1's oa-lake MeshBasic shader
  (court-paint.ts), not Zip's. patternGain finally .35.

## Fourth pass (r4, 21 Dec: the film's 4 s face close-up; pictures in quality/zc5/r4/)
- Judged at FL2's close-up (zc5-film.mjs: the film at capture=1, 1920x1080, seek 58/62, faces held at 58) and at the
  play camera (zc5-shot, 844x390), High, RTX, muted. Before/after of the same frames: film-t58-before-after.png,
  film-t62-before-after.png; faces: before-faces.png -> after1-faces.png -> after2-faces.png -> after3-faces.png
  (delight-open, delight, wonder / open, ee, closed); play: play3-sheet.png.
- 1 Mouth: a dark cup (part 45, the bag's colour) behind the whole inside, and the bag and inner lip made
  two-sided: no world shows through from any angle. Upper teeth one taller row (41), ends eased, wider (.0185 half).
- 2 Brows: Meshy's block brows measured in 3D, cleared by diffusion and painted again as one mirrored tapered soft
  brow (BROW in the script), warm pearl-brown (.60,.47,.39).
- 3 Eyes: lid strip ends short of the corners (no fold); the lash only on the lid's last row, as a fine line; the
  painted liner above each eye filled with skin. The irises splayed because IRIS['look'] (.55) pulled each eye
  toward its opening's centre: now .12, and zip-v3.ts turns each eye bone in by ZIP_V4_EYES.verge (.03 rad; v3
  untouched).
- 4 Neck/chest: the neck's streaks smoothed and eased to the body's seam tone (feathered at the jaw); the body's
  line work evened into faint even hex cells (CELLS) where Meshy's lines were dense, capped elsewhere; lines fade at
  the neck. Seen: the dotted neck lines gone; chest cells read fine and faint at play distance.
- The head's normal map is off (no normal on ZipHead): with it off (diag-chin.png, middle) the scratches on chin,
  cheeks and round the eyes went and the face reads young; the bytes went back into picture quality (WebP 80).
- Meshy's orange dabs on the nose's bridge, over the lip and on the chin painted out to the skin round them.
- 5 `closed`: in zip-expressions.ts for v3 and v4 (lids shut, eyes still, face at rest, no blinks).
  FL2 calls it through the rig: `zip.express('closed', .3)` (window.__vlZipV3 in tests) to shut, and
  `zip.express(null, .3)` or the next expression to open; do not drive LidL/LidR yourself (the blink would
  fight it).
- Size 1,609,012 (r3) -> see the last line below.
- Size 1,609,012 (r3) -> 1,706,724 bytes (48,743 tris; budget 1.8 MB). tsc clean; built; film and play runs had no
  page errors.
- Still short of the sheets: the dark crescent between the upper lid and the brow still reads heavy (Meshy's
  socket shadow, not the lash); in wide delight his right eye still looks outward a little; a thin white sliver at
  one end of the upper teeth when the mouth is wide; `closed` lids read pale with a dark outline (want skin tone
  and the lash line on the closed seam); a few faint lines under the chin; the scarf is a plain thick orange tube.
- FL2's film changed between the before and after runs (t58/t62 are not the same shot any more); the faces are
  held at the same seek, so after*-faces.png against before-faces.png is the fair comparison.

## Fifth pass (r5, 21 Dec: the eyes only; pictures in quality/zc5/r5/)
- Judged on the six-face sheet held at film seek 58 (1920x1080; after4-faces.png beside after5*-faces.png) and in
  Blender front renders of the head (paint, plain clay, lit, lids shut; _scratch_review/zc5/diag/, look.py, run.sh).
- Causes found:
  - The crescent was three things: Meshy's brown paint on the fold over each eye and a dark wing past each outer
    corner; the upper rims painted a dark shade (55% of the lid); and the sculpt itself: the eye is a painted dish in a
    pit ~3 cm deep under a rolled shelf (the brow's front at y .085, the dish at .051). The pit's upper wall overhangs.
  - The eyes did not match because the sculpt is not a mirror there (his left inner corner stands 11 mm prouder than
    his right; the eye cut and the skin pulled to the ball differed: 2.5 mm vs 13.9 mm).
  - The balls sat 6 mm inward of their openings and 7 mm low, so the irises were never centred and looking aside
    pushed the far eye's iris into its outer corner (the "drift"): the cause, not the verge.
  - Shut lids: a pale disc because the lid sat behind the rims and the rims (and lower rims) were painted dark, a
    ring round it; its colour was sampled on the crescent.
  - The white sliver: the cup behind the mouth showed the sky through its far side at the teeth's end.
- Fixes (build_zip_v4.py): sym_eye_region (the face's own skin round the eyes made a mirror, not the brows' or the
  hair's pieces; every depth read for the eye cut is the mean of both sides); the fold laid toward a surface fitted to
  the skin round it and smoothed; balls under the openings' middles (.0365, .030, 1.413), looking straight ahead
  (IRIS look 0); the fold and the wing painted to the skin round the eye with a soft warm crease; the upper rim's lip
  the lash line (one fine dark line), the inner walls and lower rims shaded skin; lids the skin round the eyes, .0028
  over the ball, resting LID_HIDE (.20 rad) past the opening; the cup turned inward all alike and doubled.
- zip-v3.ts: the lid's hidden part of its turn crossed at once (lids.hide in the json), so w is how much of the eye
  it covers; a new expression gets a second before the next blink.
- Probe: zc5-film's held faces tell FL2's film another expression name while held (since FL2's fourth pass the film
  turns `closed` to wonder after its own opening, and the held `closed` face was being opened).
- Teeth sliver, found at last: 28 skin faces still bridged the lips' parting (an upper-lip point and a lower-lip point
  in one face, by his right corner); opened, they stretched into an 11 mm pale sliver. Taken out in stage_mouth. The
  cup is now only its back half (a bowl, facing in); doubling it hid the teeth (after5f).
- Tried and dropped: balls at y .040 (the pit's walls close in, but the eyes stood out like marbles and the shut lid
  showed a ring again, after5e); .0245 (the crescent stayed as shading, after5d). Kept .030.
- Size 1,706,724 (r4) -> 1,702,920 bytes (48,619 tris).
- Seen (RTX, muted): after4-beside-after5.png and after5-faces.png (film seek 58, 1920x1080); play-sheet.png and
  play-look-zoom.png (844x390: look ahead/right/left/half-right/up/down: both irises move together and stay round,
  no drift; blinks: skin lids with a dark seam); mouth-zoom-final.png (no sliver). In the final film run the `ee`
  face caught his lids shut (a blink or the film's own expression at that moment); after5g shows ee and open with
  the same eyes open.
- Verge: look() takes a direction only, so near and far targets differ only in angle; the eyes converge at a fixed
  ~1.2 m (verge .03 rad), right for the film's close-up and talking distance.
- Still short: a soft purple shade remains on the fold over each eye (the sculpt's shelf, much smaller now); a faint
  blue-white streak above his right eye's fold; at the corners the shut lid leaves a sliver of the rim's wall.

## r6 (21 Dec): the skin round the eyes, the scarf, the mesh warning

- "Mesh ZipHead is not valid": 24 faces made twice on the same points (5 from the neck's stitch, 19 more where the
  mouth's skin was refined; bpy validate: "Face N is a duplicate of M"). stage_wind now drops the later copy of each
  (by vertex set) before the mouth's inside is doubled. The warning is gone from the export log; the head's exported
  vertex count fell 30,061 -> 20,243 (the exporter had been splitting round the bad faces), most of the size drop.
- Skin round the eyes (paint, inside the brow block: after the old brows are cleared, before the new are drawn): one
  even tone from the lash up past the brow and out to the temple, laid in the face's own space with soft edges (the
  forehead's and cheek's skin, a shade warmer and deeper toward the lash); then the pixels between triangles no
  triangle covers, and any pixel still darker than the even skin round it, filled from their neighbours (the dotted
  lines). The pale streak above each opening was the ball's white showing through the fold: 41 skin points within
  the ball + 1.2 mm moved out along its radius (every face shape alike, at export). Shading normals over the fold
  (1292 points) are custom normals: the neighbours' mean over ~1.6 cm, eased in and out; the shape itself unchanged.
- Neck: the faint crack lines under the chin (Meshy's thin facet lines and uncovered pixels between triangles) evened
  in two passes against a masked blur of the neck's own pixels.
- Scarf remade (stage_scarf): two thin cloth layers wound round the neck, each draped on the body (cast in at every
  angle and height, resting on the shoulders rather than sinking in), folds deepening toward a lower edge that dips
  in front; a flattened knot at the front left; two flat tails (one long, one shorter) that twist as they hang from
  it down his front, on the old ScarfKnot/ScarfA1-3/ScarfB1-3 bones so the game's spring chains swing them. Colour
  kept. 852 -> 4,772 tris.
- Size 1,702,920 -> 1,529,352 bytes (52,515 tris). Budget raised to 1.85 MB / 53k tris (asset-budgets.json).
- Seen (RTX, muted): quality/zc5/r6/after5-beside-after6.png, after6/t58_5.png, t59_4.png (1920x1080), play/ and
  play-sheet.png, scarf-zoom.png (844x390); Blender diagnostics in _scratch_review/zc5/r6s/.
- Still short: a soft grey-violet shade beside each eye in three-quarter light (the sculpt's eye pit, ~3 cm deep:
  geometry, not paint); faint freckle-like dots under the brows; the knot reads as a rounded lump, not a tied knot;
  the tails' swing not measured beyond stills.
