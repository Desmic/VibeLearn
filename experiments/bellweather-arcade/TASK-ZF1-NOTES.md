# Task ZF1 notes: Zip's face says dread, then loss, in the Warden's scene

Brief: `docs/briefs/task-ZF1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 21 Dec 2026.
Scratch: `E:/Projects/VibeLearn/_scratch_review/zf1/`. No git changes.

## Read
Brief, ENVIRONMENT, DIRECTING, TASK-ZC5-NOTES (r1..r6), TASK-AG2-NOTES face lines, ag2-build.sh, an5-run.sh, ag2-face.mjs.
Looked at quality/ag2/face-b0-1920/t039_0.png and face-b4-1920/var-now.png: profile, a closed smile, brows flat.

## Log
- Part 1 (cause, Blender Workbench renders of the head, _scratch_review/zf1/diag/s1.png, s2.png, zoom1.png): the smile is
  in the mesh at rest. The sculpt's mouth line rises 9 mm from the middle to each corner (MOUTH['zs'] 1.3543 -> 1.3632);
  `frown` 1 (5 mm + 2.2 mm) only levelled it, corner tips still hooked up. Not the paint (the painted lip follows the
  slit); `press` .6 changes nothing visible. browSad 5.8 mm barely moved the painted brows.
- Part 2: new stage `face` (build_zip_v4.py, between fields and export): rest levelled (skin round the mouth lowered by the
  line's rise at its x, eased over cheeks/chin; same move in every shape; after the paint so colours follow), gains
  frown 1.2, browSad 1.9 (+1.6 mm knit), browUp(L/R) 1.3, smile 2.1, smileL/R 3.0. Run:
  ZC5_CKPT=_scratch_review/zf1/ckpt (a copy of ZC5's after-fields.blend), `-- export face`, then `-- save save`.
  Backups: build_zip_v4-before-zf1.py, zip-v4-before-zf1.blend, public/characters/zip-v4-before-zf1.glb/.json.
  Renders after: diag/s3-b-0.png, s3-b-40.png (a- = before). glb 1,529,352 -> 1,541,508 bytes.
- Part 3: zip-expressions.ts `ownMouth` (dread, loss keep their mouth over the taken voice; zip-v3.ts line ~378);
  dread eyes null (the gaze's, on Mira), loss blink .7 open .18 head -.42.
- Part 4: FIRST_RUN.shots.seen {after 1, secs 1.6, turn .45}; first-run.ts refuse: zipLook to Mira's face; give: faceShot
  three-quarter between Mira and the Warden. tsc clean.
- Builds: tools/probes/zf1-build.sh (before = HEAD's 4 files + before glb): _scratch_review/zf1/game-before|after/out.
- r1 (RTX, 1920+844, before/after; quality/zf1/r1): before = closed smile in profile throughout. After: first face cut
  used first-run's faceShot (looks at y+.92 under the reverse's 26 deg lens: framed his hands; timed in wall seconds).
  Replaced in the give line by setting the shot itself (game-time `later`), data FIRST_RUN.shots.seen.
- r2: face cut frames dread well but Zip dithered (main.ts fadeZipNear: lens within 1.45 m of his head) -> dist 1.65,
  lens 24. At fall his head turned away from the reverse (back of his head) -> fall: zipLook(wHead): profile, bowed,
  eyes shut, corners down (quality/zf1/r2/fall-zip-1920.png). Expr probe zf1-expr.mjs: delight and wonder read; joke's
  half smile weak -> v4 joke smileL .15 -> .4.
- Not mine: src/kit/shadow-warm.ts (another worker's, new 17:04) has 3 tsc errors; my files type-clean.
- r3 (after, 1920+844): face cut at 39.4-41.0 reads dread (brows up and in, eyes wide toward her, mouth open, corners
  down), no dither; fall/after: bowed, lids shut, corners down. Sheets: quality/zf1/r3/after-*-scene.png,
  refuse-fall-crops.png (before row r1, after row r3). r4: joke with smileL .4: smirk reads (quality/zf1/r4/
  expr-before-after.png: rows before1920, after1920, before844, after844). r5: renderer confirmed RTX 3060 (D3D11).
  tsc clean (whole project at 17:30). All runs: no page errors.
- DONE. Next (not done): the existing `either` faceShot (first-run.ts, not my lines) frames low under a narrow lens and
  sits inside the 1.45 m dither distance; the 844 face cut could be tighter.
