# Task P1-T notes: the texture method on one prop (the Baker's stall)

Brief: `/tmp/claude-0/briefs/task-P1T.md`. Worktree `/tmp/claude-0/wt-p1t` (branch `p1t`), scratch `/tmp/claude-0/P1T`.

## Done
- Part 1, Blender in the cloud (10 Dec, 20:51). Install steps:
  1. `python3 -m venv /tmp/claude-0/P1T/venv` (Python 3.13.18)
  2. `venv/bin/pip download bpy==5.2.2 --no-deps -d /tmp/claude-0/P1T/dl` (401.7 MB wheel,
     `bpy-5.2.2-cp313-cp313-manylinux_2_28_x86_64.whl`), then `venv/bin/pip install dl/bpy-...whl`
  3. `venv/bin/pip install pillow numpy` (numpy 2.5.5 came with bpy; pillow 13.0.0)
  4. Check: `venv/bin/python -c "import bpy; print(bpy.app.version_string)"` -> `5.2.2 LTS`; a Cycles CPU diffuse
     bake of a cube with 2 fixed threads ran (0.23 s, `/tmp/claude-0/P1T/scripts/baketest.py`).
  No OpenImageIO in the bpy wheel; the tool reads its passes back through `bpy.data.images` (float EXR) instead.

- Part 2, the stall mesh (`tools/assets/build_stall.py`). One object `BakersStall`, 4,760 triangles, 2.11 x 0.88 x 2.34 m
  (counter top 2.10 m, body 1.80 m between the legs), 4 material slots (bellbrass, saidstone, weft, bread), face
  attribute `part` (9 parts), one UV map: bands (arms, awning) unrolled by hand, the rest smart-projected, all islands
  at one density (193 px/m on a 1k sheet; 63% of the sheet used). Leg foot flare 1.60x over the bottom 12%; ribbon
  arms 0.10 m wide, 1/8 thick. Evidence looked at: `/tmp/claude-0/P1T/work/part2-preview-sheet.png` (4 Cycles views),
  `/tmp/claude-0/P1T/work/part2-uv.png` (the atlas). Build: `venv/bin/python tools/assets/build_stall.py -- --blend
  /tmp/claude-0/P1T/work/stall.blend` (2 s).

- Part 3, the tool (`tools/assets/paintproject.py`, rig `tools/assets/rigs/court-morning.json`, views
  `authoring/props/stall/views.json`). Two stages: `render` (beauty + ID pass per view, a manifest) and `bake` (project,
  blend, divide, shell, GLB, sidecar, measurements). Data bakes and the light bake are cached in --work by mesh/rig hash.
  Verified with an identity test: the paintings are the renders themselves, so the albedo must come back as the flat
  base colour (scratch script `/tmp/claude-0/P1T/scripts/identity_err2.py`; max-channel error, 8-bit):
  - first rig (sun 0.72/0.62, sky 0.32/0.6): every texel whose light was not clamped came back within p95 3-4; all the
    error sat where the light fell under the 0.15 clamp (41% of texels in some channel). Rig lifted to sun 0.5, sky 0.85.
  - depth bias 1 cm + 0.4%: panel texels behind the rails passed the depth test and took the rail's colour (saidstone
    p95 74 at 2 cm inflation). Bias now 4 mm + 0.08% -> p95 16; plus an ID guard (reject a sample whose ID pixel shows
    another part) -> p95 11.
  - inflation (seen, unclamped, ID guard on): brass p95 18 / 13 / 5 and saidstone 11 / 8 / 3 at 2 / 1 / 0 cm. The cage
    parallax (up to inflate x tan 60 deg = 3.5 cm at 2 cm) carries paint across creases; kept 2 cm (the brief's method),
    reported as a finding.
  - views: 4 three-quarter views + top-front + under-front + under-awning (7). Unseen share 0.47 -> 0.42 with the 7th;
    what stays unseen is mostly faces nobody sees (slab and plate undersides, inside faces) plus the back half of the
    awning's underside.
  Timings (2 threads, shared CPU): beauty render 20-65 s per view (32-64 samples, denoised), ID + cage depth 1-2 s per
  view, data bakes 5 s, light bake 126 s (128 samples) / 262-341 s (256), projection 0.3 s per view.

- Part 4, the stand-in painter (`tools/assets/paintover_standin.py`) and the bake into `authoring/props/stall/`:
  `stall-albedo.png` (1024), `stall-shell-alpha.png` (512), `stall.glb` (1,258,228 bytes: 4,760 tris + shell 2,356 tris on
  awning, legs and counter top), `stall.json` (sidecar). The whole chain is deterministic: run twice, byte-identical
  albedo, shell alpha and GLB. Chain script: `/tmp/claude-0/P1T/chain.sh`.
- Part 5, propview (`tools/assets/propview/`: index.html, main.ts, vite.config.mjs, shoot.mjs, sheets.py, facemask.py).
  64 frames under `/tmp/claude-0/P1T/pv-final` (game lock 1, headless Chromium, SwiftShader/llvmpipe), contact sheets
  `authoring/props/stall/contact-morning.jpg`, `contact-dusk.jpg`, relight table `authoring/props/stall/relight.json`.
  Moods: `morning` (the brief's "dawn": there is no dawn key in first-words-moods.ts) and `dusk`.

## Measurements (final, stand-in paint, 7 views, 2 threads)
- Mesh 4,760 triangles; shell 2,356; albedo 1024 (699 KB PNG); shell alpha 512 (50 KB); GLB 1.26 MB; 193 px/m.
- Cold chain 572 s: build 2 s, render 285 s (7 views, 32 samples + OIDN, 28-53 s each on a shared CPU), stand-in
  35 s, bake 250 s (ID + cage-depth passes 9.6 s, data bakes 4 s, light bake 226 s at 256 samples, projection
  0.3 s per view, shell 1 s, GLB 0.1 s). A re-bake with new paintings reuses the cached bakes: 41 s.
- Coverage: unseen 41% of texels (slab and plate undersides, inside faces, a strip round every body panel, the back half
  of the awning's underside); stretched (best facing < 0.7) 32%; light under the 0.15 clamp in some channel 30% (mostly
  hidden faces); albedo clipped 0.2%.
- Seams: 158 segments, 97 above 12/255; the worst three are all on the body: the 6-8 cm strip round each panel that the
  inflated cages of the rails and legs hide from every view (base colour meets paint, mean steps 49, 53, 30 /255).
  Crops: `/tmp/claude-0/P1T/seams-worst3-uv.png`, frames `/tmp/claude-0/P1T/seams-worst3.png`.
- Relight (relative luminance of the stone faces in the game renderer; lit face / shade face):
  morning, divided: lit face 0.485-0.496 whichever face is lit, ratio 26.9-28.3; not divided: lit face 0.131-0.340
  (the faces lit in the paint-over stay bright), ratio 14.5-53.9. Dusk, divided: lit 0.175-0.178, ratio 5.9-6.9; not
  divided: lit 0.050-0.134, ratio 3.0-12.8.
- Identity test (renders in, base colours out; see Part 3): unclamped texels p95 within 3-4/255 at 0 cm inflation.
- True-surface fallback (off; proposed): unseen 41% -> 36%, body unseen 23% -> 16%, more seam segments (158 -> 211).

## Next
- Nothing in this brief. Proposed changes are in the report.

## Commits
- ebc86d5 part 2 (build_stall.py); a7d8f49 part 3 (paintproject.py, rig, views); 755d386 part 4 (stand-in, tool fixes);
  57d7373 part 5 (propview); then the outputs commit.
