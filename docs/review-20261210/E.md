# Review E: performance, loading, size (10 Dec 2026)

Reviewer E. Build: cloud main `d6779c4` (K5 + K5b + W), `out/` as built at 15:16. Every number below is from headless
Chromium with software GL (SwiftShader), so it is a **count, a size or a structure, never a time**. My probes and raw
data are in `/tmp/claude-0/review/E/` (`probe*.mjs`, `load.mjs`, `c*-high-1280/census.json`, `load/load.json`, logs).
The RTX timings quoted are the supervisor's (`/tmp/claude-0/ev/rtx/NOTES.md`).

## 0. RTX tests first (for the supervisor, in order)

Run each in a fresh Chrome on the RTX at 1280x720, DPR 1.5, `quality=high`, `beat=gate-open` (and repeat the key ones
on `beat=chime-done`). **Wait until the console prints `[kit] blossom isle dressed` and then 10 s more** before timing.
My census caught the Blossom isle undressed in one run and dressed in another: 217k vs 553k triangles in the same view,
because `kits/nature-meadow.glb` (3.4 MB) arrives *after* the first frame (`load/load.json`). A 2-2.5 s sample taken soon
after load can land on the kit's decode, the dressing and the new shaders.

1. **Check the frame size in your exact timing URL.** In the console, run
   `[__vlPost.ao.beautyRenderTarget.width, __vlPost.composer.renderTarget1.width, __vlRes()]`.
   If the first number is **2880** rather than 1920, the High post is drawing 2.25x the pixels (finding 1). Then time it,
   run `dispatchEvent(new Event('resize'))` on the same page (this calls `post.resize()` and fixes the size), and time it
   again. That is one page and two measurements. Any URL with `adaptive=0`, `draw=lazy` (the default for every harness
   tool, including `VL_GPU=1`) or `capture=1` has this bug. Normal play with adaptive resolution does not.
2. **Split the frame with the GPU timer instead of fps:**
   `?…&quality=high&bench=cost&benchviews=blossom-gate,chime-isle`. The cost mode turns each effect off one at a time
   (contact AO, the AO knobs, paint strokes, light shafts, glow, cloud sea, grass, leaf cards, shadows…) and reports
   the GPU ms it saves. One run gives the whole breakdown, and it replaces guessing from `ao=0`.
3. **With the AO kept, turn off what `ao=0` also turns off:** `paint=0&shafts=0` (AO and the late pass only), then
   `shafts=0` alone. `ao=0` is not "AO off". In `createPaintedPost` (`src/painted.ts:328-375`) it also removes the paint
   strokes (they need the AO's depth), the High light shafts and the late pass. Your `paint=0` gave +4 fps, so the
   AO-only share is unknown.
4. **The light shafts at the isles, sun in view:** `shafts=0` on `beat=chime-done` (low sun, straight ahead) and at
   Blossom in your `gate-a` framing (the sun glow sits on the right-hand horizon). The shafts pass (`src/painted.ts:246`)
   is 48 depth taps a pixel at full resolution. It runs only while the sun is near the screen (`uK>0`). It never ran in
   any town bench view (all my probe views had `uK = 0` except the dusk ending, 0.28).
5. **Mist and falls:** `water=0` at Chime and Loom. Point-sprite mist (`src/kit/water.ts:166`, up to 2,400 sprites,
   `frustumCulled=false`, sprites up to hundreds of pixels wide) is the one big isle-only fill item. See finding 4.
6. **AO knobs, if step 2 still blames the AO:** `aosamples=8`, then `late=0` (N8AO's own transparency path: two more
   scene renders, normally slower; if it is *faster*, the late pass is the problem).

A sanity flag on the numbers in NOTES: Blossom gives **Low 40 < Medium 54 < High `ao=0` 67**. Low has no post, a 0.9x
ceiling and 16 sea steps, so it cannot be honestly slower than High without its post unless something other than
the tier is moving (load phase, adaptive steps, the detail governor). Step 2's GPU-timer numbers settle it. fps sampled
over 2 s right after a load do not.

## What the code says about "AO at the isles" (the first job)

**Setup (High):** `quality.ts:59` sets ao true, aoSamples 16, aoHalfFrom 1.5 (half resolution when the player's ceiling
is ≥ 1.5x), paint true, shafts true, finish false, MSAA 4x, shadow map 4096, sea 64 steps at full resolution.
`main.ts:903-905` builds the post from it. In `createPaintedPost`, N8AO replaces the RenderPass: it draws the scene itself
into its own beauty target (HalfFloat, 4x MSAA, with a depth texture). Then come the AO (depth downsample, 16 samples,
Poisson denoise x2, composite), `LatePass` (copies that depth and draws the transparent depth-less layer 5 over the
result, `kit/late-pass.ts`), the shafts (full-res ShaderPass), the paint (full-res Kuwahara, `PAINT_R 4`), the
UnrealBloom, the OutputPass and the grade. With `ao=0` the chain is just RenderPass, bloom, output and grade. My
census confirms it (`c-high-1280/census.json` vs `c-high-1280-ao0/census.json`): 2 scene renders and 24 quad renders
(7 full-res) with AO, 1 scene and 15 quads (1 full-res) without.

**The isles are not structurally heavier than the town.** Per-view census at High, 1920x1080, real frame size
(`c3-high-1280`):

| view | draws | triangles | late (layer 5) objects | alpha-tested | programs |
|---|---|---|---|---|---|
| meet-opening (town, RTX 92 fps) | 560 | 1,047k | 114 | 32 | 144 |
| hero-vista (town) | 136 | 411k | 23 | 16 | 92 |
| skiff-court (RTX 106 fps) | 189 | 432k | 124 | 32 | 146 |
| blossom-gate (RTX 16 fps) | 262 | 553k | 104 | 57 | 145 |
| chime-isle (RTX 14-16 fps) | 538 | 926k | 118 | 90 | 151 |

The passes and render targets are the same in every view (326 MB of targets at 1920x1080 High, of which 128 MB is the
4096² shadow map and 119 MB is the MSAA beauty). The town opening draws *more* than Chime. The things that do scale
with the pixels:

- **AO work:** N8AO skips pixels whose depth is 1 (open sky): 9-16% of the screen in town, 32-39% on the isles. Its
  world-space radius (1.6 m, `painted.ts:331`) spreads samples widely on near ground. The share of pixels whose
  sampling radius is over 128 half-res px is 27-51% in town and 22-24% on the isles (`c3-high-1280.log`, `aorad`).
  **By construction, the AO pass does less work on the isles than in town.**
- **Paint (Kuwahara):** it exits early only where the stroke radius is under 0.75 px (near things). Full-kernel
  pixels are 42-52% in town and 59-63% on the isles (`c2-high-1280.log`, `cls`). That is about 1.2-1.4x more, not 6x.
- **Shafts:** zero cost whenever the sun is off screen (all town views); full cost on the low-sun isle beats.
- **Shaded fragments per pixel** (whole scene, draw order, `c4-high-1280.log`): 3.3-3.8 in town, 2.4-3.6 on the isles
  without the mist. The mist adds very little in the town views; at Loom and Chime it is the largest single item (see
  finding 4; my 480x270 test grid inflates the sprites, so use the ratio, not the number).

So **nothing static in the AO path makes an isle frame 5-6x the town's.** Ranked, the most likely explanations are:

1. **(Most likely, if the timing URL had `adaptive=0` / `draw=lazy` / `capture=1`.) The High post is built at 1.5x
   per axis.** `createPaintedPost` gives EffectComposer a target already sized in device pixels
   (`painted.ts:319`). three's EffectComposer then takes `_width = renderTarget.width` and still multiplies by the
   pixel ratio in `addPass` (`node_modules/three/examples/jsm/postprocessing/EffectComposer.js:61-75`). Every pass is
   therefore sized at 2880x1620 until something calls `post.resize()`. Measured: beauty `2880x1620 ms4`, AO at
   1440x810, RT 510 MB instead of 326 (`c-high-1280`, `c2-high-1280`; after `post.resize()`: 1920x1080, 326 MB,
   `c3-high-1280`). Only the AO path draws the *scene* into that oversized target. With `ao=0` the RenderPass draws
   into the composer's own 1920x1080 target, so `ao=0` also cuts the scene's pixels by 2.25x. The cost lands on the
   isles' content: alpha-tested, double-sided foliage (57-90 alpha-tested meshes against 16-32 in town) at 4x MSAA.
   Normal play is not affected: `adaptiveResolution` calls `onResize` at once (`painted.ts:456`).
2. **The sample window overlaps the isle's late loading** (the kit, the dressing, new programs: 129 to 151 programs as
   the isle fills). It fits the inconsistent Low/Medium/High numbers.
3. **The view-dependent full-resolution passes that `ao=0` removes:** the shafts with the sun in view, and paint with
   more far pixels. Real, but my counts say they cost a few ms more, not 40.
4. **Something specific to D3D11/ANGLE in the AO path** that software GL cannot show, for example the MSAA depth
   resolve of the beauty's depth texture plus the cloud sea's mid-pass depth blit from the same MSAA framebuffer
   (`kit/cloud-sea.ts:314-319`). Not verified. Step 2's per-effect GPU ms would expose it.

**Whatever step 2 shows, the fix is mostly the same:** construct the composer correctly (finding 1); make paint and
shafts cheap (findings 2, 3); then, if the AO is still the cost, keep AO at half resolution with 8 samples on High.
That was judged visually identical in task P's sheet (`docs/tasks/TASK-P-NOTES-20261127.md:32`).

---

## Verdict

Performance is **5/10** against the bar. The engineering is serious: tiers that draw the same world, adaptive
resolution, a detail governor, a GPU-timer benchmark with a cost mode, a late layer replacing N8AO's double render,
instanced dressing, a cloud sea that skips hidden pixels. But the showcase tier (the one Desmic will judge "a top game"
on) runs at 14-16 fps on the RTX in two of the three places a player spends the most time. Nobody saw it because the
benchmark's sweep only stands in the town (`worlds/first-words-bench.ts:56`). The game also ships as 233 unbundled,
unminified requests (12.7 MB before the first frame, 210 of them JavaScript modules) with no texture compression. A 9
would be: every tier holds its target on its reference device *in every area*; the benchmark proves it per area
on each build; and the first frame needs about 20 requests and under 4 MB, with each isle streamed in before the
player gets there.

## Keep

- **The tier model** (`quality.ts:47-60`): the same world everywhere, only "less of it". Plus adaptive resolution with
  hysteresis (`painted.ts:449`) and a detail governor that sheds scatter (`kit/budget.ts`). This is the right shape.
- **The benchmark** (`kit/bench.ts`, `bench=full|cost|census|load|soak`): it uses GPU timer queries, has a per-effect
  cost mode, a render-target memory estimate and a load report. Few web games have this. It only needs the right views.
- **The late layer** (`kit/late-pass.ts`), instead of N8AO's transparency path (two scene renders fewer a frame).
- **The cloud sea's hidden-pixel skip** (`kit/cloud-sea.ts:293`); it works in every view (`seaSkip` drawn = skipped).
- **Instanced island dressing** (`kit/dress.ts:225`) with a shed rank, and draco on the kit and props.

## Findings, ranked by how much they hold the game back

### 1. The High post is built at 1.5x size in every non-adaptive run, and the isles were never benchmarked
- **What:** `createPaintedPost` passes EffectComposer a device-pixel target (`painted.ts:319`). three then
  multiplies by the pixel ratio again when adding passes, so the AO beauty is 2880x1620 at 4x MSAA. RT is 510 MB, not
  326. This holds until `post.resize()` runs. Adaptive play runs it at once; `adaptive=0`, `draw=lazy` (every
  harness tool) and `capture=1` never do. So **every census in the P, M2 and W notes measured an oversized post**
  (their "RT ~510 MB" and "AO at 1440x810" are this bug), and any RTX timing taken that way is inflated on the AO path
  only. Separately, `BENCH_SWEEP_VIEWS` holds only the town's four views (`worlds/first-words-bench.ts:56`). `bench=1`'s
  quick set has no isle at all (only word-road), so the 16 fps isles were invisible.
- **Why it matters:** the 18-25 player spends roughly half the demo on the isles. 16 fps there reads as broken, and
  the place where the story pays off is the slowest.
- **Fix:** in `createPaintedPost`, call `composer.setPixelRatio(1)` before adding passes when the target is already
  in device pixels, or just call `resize()` before returning. Add `blossom-gate`, `chime-isle`, a Blossom meadow view
  (finding 9) and the dusk ending to the sweep and to the quick set. Make every bench stage wait for its isle's
  `[kit] … dressed` log before measuring.
- **Polish.** Size S. Depends on nothing. Re-time High on the RTX after it.

### 2. The paint pass samples about five times more than its footprint needs
- **What:** `PaintShader` (`painted.ts:268-304`) loops `PAINT_R = 4` (`painted.ts:371`), which is 69 taps, and for each
  tap evaluates 8 sector weights with `cos`/`sin` of the sector angle. That is about 550 weight evaluations a pixel,
  at full resolution. The stroke radius is at most `uMax·uRes.y/900` = 2.2 x 1.2 = **2.6 px** (measured `uMax 2.2`,
  `c2-high-1280.log`), so the 9x9 grid samples about every 0.66 px: neighbouring taps read the same bilinear texels.
  On the isles 59-63% of pixels run the full kernel. Your `paint=0` gave +4 fps (about 12 ms) at Blossom.
- **Why:** it is the single most expensive look pass, and most of its work adds nothing visible.
- **Fix:** `PAINT_R 2` (13 taps) covers the same radius at about 1.3 px spacing. Precompute the 8 sector weights per
  tap as a constant table (no trig in the loop). Or run it at half resolution on far pixels (they are the matte-painted
  ones). Check with the existing `pdiff.py` / look sheets. A further step is the anisotropic Kuwahara
  (Kyprianidis et al.), which gets a stronger brush look from fewer taps (not verified here).
- **Polish.** Size S-M. Depends on nothing.

### 3. The High light shafts are a 48-tap full-resolution pass, on exactly the beats with the sun in view
- **What:** High uses the old ShaderPass (`painted.ts:354`, `SHAFT_N: 48`, full res), not `ShaftPass` at `shaftScale`
  like the finish tiers (`painted.ts:353`). It only costs while `uK > 0`, which is 0 in every town bench view and 0.28
  at the dusk ending. The Blossom `gate-a` and Chime `chime-a` frames both have the sun near the horizon in frame.
- **Fix:** gather the shafts at half resolution on High too (`ShaftPass(.5)`, already written for Medium). Shafts are
  low-frequency, and every engine that does screen-space god rays does them reduced (for example the classic GPU Gems 3
  ch. 13 approach). Measure with step 4.
- **Polish.** Size S. Depends on finding 1's re-time.

### 4. Mist is unbounded point sprites with no culling
- **What:** `buildMist` (`kit/water.ts:166-196`) puts up to 2,400 sprites at every fall end. Each is
  `gl_PointSize = size·(1+life·.8)·uScale/dist` with size up to 9 m, so at 30 m one sprite is about 500 px wide. It
  has `frustumCulled = false` and runs `acos`, a spectrum and smoothsteps per fragment. In the shaded-fragment census
  it is the largest item at Loom and Chime and negligible in town (`c4-high-1280.log`: Chime 17.9 shaded fragments/px
  with it vs 3.6 without at my 480x270 test grid; the grid inflates sprite size about 4x per axis, so read it as "the
  mist dominates fill there", not as 14 layers). It is drawn in the late pass, at 1x on High and 4x MSAA on the tiers
  without AO.
- **Fix:** clamp the sprite size in pixels (for example ≤ 12% of the screen height) and fade sprites near the camera.
  Cut the count per fall end (24-160 now). Or replace each billow with 3-4 soft camera-facing cards with a noise
  texture: the way most games do waterfall spray, and far fewer fragments.
- **Polish.** Size S. Depends on nothing. Test with `water=0` (step 5).

### 5. 233 unbundled, unminified requests before play; 12.7 MB before the first frame
- **What:** `tools/build.sh` emits plain tsc output plus an import map. On a cold load of the title (`load/load.json`):
  233 files, of which **231 (12.7 MB) arrive before the first frame**, including **210 JavaScript modules** (4.46 MB:
  three.core.js 1.39 MB, three.module.js 0.63 MB, the game's own modules unminified). The GLBs are 8.7 MB. After the
  first frame come `kits/nature-meadow.glb` (3.4 MB) and `voice/clips.json` (2.76 MB: every voice clip as base64 in
  one JSON, +33% over the 2.33 MB of mp3). Every beat entry loads the same 231 files, isles included. Software-GL
  marks are not times, but the order holds: assets, world, shaders, first frame.
- **Why:** on a phone on mobile data, 210 sequential module fetches (an import-map waterfall several levels deep) is
  seconds of white screen before a single asset is requested. Players aged 18-25 close a tab that takes 10 s.
- **Fix:** ship a `vite build` (a `vite.config.ts` is already there): one or a few minified chunks, three tree-shaken.
  Expect about 1.2 MB of JS, roughly 350 KB gzipped (estimate, not measured). Load the voice per beat instead of one
  2.76 MB JSON. Preload the next isle's kit during the flight.
- **Polish (build), size M.** It touches the harness and `fiximports.py`. I did not check whether any tool
  imports modules from `out/src/` directly; check `tools/lib/game.mjs` before switching.

### 6. No texture or mesh compression on the biggest models; a 1k normal map as a 1.25 MB JPEG
- **What:** not draco-compressed: `atelier/sunward-atelier-occlusion-v4.glb` 1.95 MB (+0.63 MB PNG AO map),
  `landmarks/hero-island.glb` 1.50 MB, `crafted-portal/sunward-portal-swept-clean.glb` 1.03 MB. These are all loaded
  at start. `materials/sandstone_cracks_nor_gl_1k.jpg` is 1.25 MB. There is no KTX2 anywhere, although the basis
  transcoder is shipped (`out/three/examples/jsm/libs/basis/`). Every texture is uploaded as uncompressed RGBA. The
  meadow kit uses WebP (good for download, still uncompressed on the GPU).
- **Fix:** meshopt or draco plus KTX2 (UASTC for normals, ETC1S for colour) through `gltf-transform` in the asset
  pipeline. Keep `tools/assetcheck.mjs` / `asset-budgets.json` as the gate and add a texture-format rule.
- **Polish.** Size S-M.

### 7. Zip is 84,676 triangles; the isle dressing is up to 489k triangles with no LOD
- **What:** census `top` lists: `Zip` 84,676 tris in every view, against a character budget of 20,000
  (`tools/asset-budgets.json`). Townsfolk are about 7.5-9k each. `island-dressing:chime-isle < island-detail` has
  488,576 tris in 34 instanced meshes (646 instances, 13 alpha-tested); Loom 424,510. Dressing from *other* isles is
  drawn too (Blossom shrubs 18k tris in the Chime view). Draws per tier barely move: Chime 506 on Medium, 509 on
  High. The governor only hides the *current* isle's detail beyond `budget.radius`.
- **Why:** on the RTX this is minor. On the Intel UHD and phones, draws and vertices are what does not scale with
  resolution, so it puts a floor under the frame.
- **Fix:** an LOD or impostor tier for the dressing kit (instanced LOD by distance band). Cull other isles' detail
  entirely when you are not on them. Bake a 20k LOD for Zip in Blender (most of his tris are invisible at the
  follow-camera distance).
- **Polish (assets), size M.** Depends on the asset pipeline.

### 8. Render-target memory: High holds 326 MB of targets at 1080p (510 MB with finding 1's bug)
- **What:** after the fix (`c3-high-1280`): the 4096² shadow map (counted at 128 MB in the census formula), the MSAA4
  HalfFloat beauty (119 MB), two HalfFloat composer targets (24 MB each), the AO targets, the bloom chain and the sea
  copy. Medium is 69 MB. The cloud sea keeps a depth-copy target per frame size it has seen (`kit/cloud-sea.ts:291`,
  a `Map` that is never pruned): each adaptive resolution step adds one more (a small leak).
- **Fix:** keep High's MSAA but resolve to an RGBA16F target only once; drop the shadow map to 2048 with the tighter
  frustum the sky mood already centres (`main.ts:745`). Prune the sea's copy map on resize.
- **Polish.** Size S.

### 9. The benchmark measures still poses, not play
- **What:** bench views are poses (`worlds/first-words-bench.ts:31-48`); nothing walks. The RTX notes show walking
  halves the town (92 idle, about 52 walking). The likeliest cause is the shadow map redrawn every time Zip moves
  8 m or the sun turns (`main.ts:744-745`): 4096², 50-206 casters, alpha-tested foliage. That is not verified.
- **Fix:** add a "walk" view per area (a scripted 3 s walk on a fixed path) to `bench=full`, and a `shadows` row to
  the cost mode while walking. Consider a cascaded or 2048 map with a stable texel snap, so redraws can be rarer.
- **Polish.** Size S-M.

### 10. Structural: one scene for the whole demo, and the post is a chain of separate full-resolution passes
- **What:** town, isles, far isles and every isle's dressing live in one scene. The town is hidden (`townHidden`), not
  unloaded, and isle content loads when the game starts, not when the player approaches. High's post is 6-7
  full-res passes (late, shafts, paint, output, grade, bloom high-pass) after an MSAA beauty. The finish tiers already
  fold several into one (`kit/finish.ts`), but High does not.
- **Fix (rebuild):** (a) area streaming: a per-area load/unload list in the world bible, the next area prefetched
  during flights; (b) one High post built like the finish path (shafts and paint at half resolution feeding one finish
  pass), so High is "Medium plus more", not a separate pipeline; (c) WebGPU later. three 0.186's WebGPURenderer
  needs every custom shader in TSL; this game has dozens of `onBeforeCompile` patches, ShaderMaterials and vendored
  N8AO, so it is a port, not a switch. Not now.
- **Rebuild. Size L** each for (a) and (b).

## Quick wins (each under two hours)

1. Fix the composer's double pixel ratio (`painted.ts`, one line plus a census re-run).
2. Add the isle views and a Blossom meadow view to `BENCH_SWEEP_VIEWS` and the quick set; wait for the kit.
3. `PAINT_R 4 -> 2` plus a constant sector-weight table.
4. High shafts through `ShaftPass(.5)`.
5. Clamp mist sprite size and fade near the camera; halve the sprites per fall.
6. `aosamples 8` on High if step 2 shows AO is still above 3 ms (P's look sheet said 16 and 64 were indistinguishable).
7. Prune `cloud-sea` copy targets on resize.
8. Strip `out/` of what the game never loads (all of `out/three/examples` except the used addons, `three.webgpu*.js`
   4.4 MB, `out/tools`, `.md`, `.py`) for deploy size. The deploy shrinks; the load is unaffected.
9. Voice: split `clips.json` per beat (or per speaker), fetched when the beat starts.
10. Draco/meshopt `hero-island.glb`, `sunward-atelier-occlusion-v4.glb`, the portal.

## Not verified / needs the RTX, a phone or human hands

- Every millisecond. Software GL cannot time. The RTX list is section 0. For the **Intel UHD** (Medium), time the same
  isle views with `bench=cost`. The sea's off-screen march with its 8x8 skip footprint (`kit/cloud-sea.ts:149-158`)
  and the draw count (about 500 at Chime) are the two to watch there.
- Whether the supervisor's timing URL had `adaptive=0` or `draw=lazy` (finding 1's size check settles it).
- The D3D11-only costs of the AO path (MSAA depth resolve plus the sea's depth blit from the MSAA framebuffer).
- Shader-compile stalls when isle content first appears: `compileFor` / `warm` exist (`main.ts:848`, `kit/warm.ts`),
  but I could not see hitches without a real GPU. Test: `flicklog=1` while landing on an isle.
- Per-frame allocations and the CPU cost of the frame loop: the CPU profile was at the skiff court only (70% idle).
  Profile one at Chime.
- A phone: the F15 on Medium at Chime (draws and triangles do not scale with resolution there).

## Questions for Desmic

1. On the isles, which of the High look's passes matter most to you: the contact shadow, the painted strokes or the
   sun shafts? If the RTX shows one costs most, it can drop to half resolution or be traded first.
2. Is the target for High "60 fps on your RTX laptop at 1080p everywhere", or "45+"? `targetMs` is 24 now (about 42
   fps), and the adaptive floor is 1.25x.
