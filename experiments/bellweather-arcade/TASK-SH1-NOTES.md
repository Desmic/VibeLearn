# Task SH1 notes: no long frame when Zip reaches a new part of the court

Brief: `docs/briefs/task-SH1.md`. Worker: Claude (Opus), 21 Dec 2026, on Desmic's PC. No git changes.

## Setup
- 16:34 committed 29.3 of 51.3 GB (22 GB free); nvidia-smi 306 MiB, 3 %, Blender open on the card (another worker's).
- Builds in copies: `tools/probes/sh1-build.sh <label>` -> `_scratch_review/sh1/game-<label>/out` (node_modules there is a
  JUNCTION to the game's own: never remove those folders recursively). b0 = the working tree's src at 16:35 (before).
- Runner: `tools/probes/sh1-run.sh <list>` (lock `_scratch_review/gamelock`, released to `gamelock-done-<time>-sh1`; logs
  nvidia-smi and committed memory, stops under 8 GB free).
- Probe: `tools/probes/sh1-walk.mjs` (same script before and after).

## Done
- Probe `sh1-walk.mjs` (modes walk | teleport | map). Walk: W/A/S/D key events steered along the harness planner's path:
  start (-1.2,5.6) -> making place (-1,-2) -> under the tree (-5,-.5) -> the arcade (dark way, 1.7,-4.8) -> the north door
  (2.5,-9.5) -> the east rail (8,.5) -> the lily pool (2.5,7) -> start. (The court's walkable ground is x -7..9, z -10..9;
  the Gate's isle at z 41-57 is not walkable from it, so the walk stays in the court and the teleports add the Gate isle
  (-1.2,53.8).) Logs from the page's start: every frame > 25 ms (where, shadow pass in it, programs built and by which
  objects, the nearest older program's differing key fields, textures/geometries added), every shadow pass (time,
  programs built), the vl: marks, [kit] logs.
- b0 = before (build b-a5be659ca86a). Findings (16:47-17:05 runs):
  - First shadow redraw after he moves 8 m (arcade): shadow pass 292-361 ms, 5 depth programs built in it. At the Gate isle
    1 more depth program (1.19-1.34 s frame). Load builds only 1 depth program (the first shadow map covers the start).
  - Main pass during play: Zip's 5 programs (ZipBody/Eyes/Head/Scarf lambert, ZipRing basic) built mid-play: 2.2 s frame
    (walk 1920 at the arcade; teleport 844 back at start). A ShaderMaterial (key 74,92 / 77,92) by the pool: 55-90 ms.
    BannerCloth (painted-promenade) 2 programs. Far LODs place_stall/nestwall/hall/tree .001/.002 at 70-1188 ms (1920).
  - Load after the first picture: 43-78 programs built, 16-23 frames over 50 ms, max 4.4-15.4 s. Who: court kit pieces
    (kit_bellbrass lambert etc.), city districts, townsfolk (painted-life), Mira, the elder, oa isles, court-place places
    (stall, nestwall, hall, shell, tree, far LODs, shore), the Warden, the blossom isle dressing. All loaded after the
    load-time compileAsync (court dressed at 9.6-24 s, blossom isle at ~40-48 s) and drawn the frame they arrive.
  - Long frames with nothing built (teleports: door 430-570 ms, pool 150-880 ms): texture/geometry first uploads? (b1 logs tex+/geo+)
  - KHR_parallel_shader_compile: present.
- Code (b1): `src/kit/shadow-warm.ts` (depth variants of every caster compiled on stand-ins), `src/kit/program-gate.ts`
  (watches Object3D.add after the first picture; compiles what arrives; holds it off every camera layer until linked);
  `src/main.ts`: imports, warmer + gate after 'vl:shaders compiled' (`shwarm=0`, `gate=0` turn them off), gate.tick() at
  the top of render(), gate.open() after the first picture.

- b1 (teleport 844): arcade shadow redraw 2.9 ms (no depth programs; was 300-550); Gate isle 1 depth program left (319 ms).
  Load after first picture still 23 frames > 50 ms (programs built by draws: things present but hidden at the first
  picture, then shown, were not held).
- b2 = b1 + `warmVariants` (main.ts): Zip's close-camera alphaHash clones (main.ts fadeZipNear) and the non-dither faders'
  transparent switch (src/occluders.ts, not mine) built ahead. Walk 844: max 104 ms, 1 program built in play (the pool's
  ShaderMaterial 74,92). But >25 ms frames 565 (b0 with the same probe: 65): a regression, see b3/b4.
- b3: gate rewritten (budget: 1 new program / 4 ms a frame, compile against a lights-only stand-in scene, texture first
  uploads for held things, deferred program switch when a drawn material changes). Still 622 frames > 25 in the walk; the
  gate compiled 8500 things during a 40 s walk: the sig had material versions, so a material updated every frame
  re-held its things every frame (flicker risk), and things re-added every frame were held each time.
- b4: sig = material ids only; everything 'auto' (held only when no linked program or a never-uploaded texture);
  texture check = never on the card (canvas updates are three's). Phase timings in stats (maxCompileMs, maxUploadMs).
- Probe: `--prof 1` = CDP CPU profile; each frame > 50 ms gets its top self-time functions and our-code stacks.
- c0 = b0 rerun with the current probe (17:5x): walk 844: >25 65, >50 9, max 1132 (first frame of play), 15 programs.
  c0p (profiled): arcade 361 ms frame = CPU in N8AO pass's scene render + driver (no program built). First picture at
  18.5-18.7 s in c0 and b2/b3 alike (the warm does not delay it).

- b4 walk 844: >25 198-209 (c0 65), max 90 in play, load over 50: 43-48 (sum 10-11 s; c0 18-23, sum 26-32 s).
- 17:45 supervisor: OA1's builds of the shared tree after 17:30 came up undressed (no court people, no great tree, older
  island under the seal, flight school plain). Suspect: my gate (default on in src/main.ts since b1; the b3 rewrite with
  the deferred material switch landed ~17:30-17:41). Action 17:46: the gate is now OFF by default (`gate=1` turns it on);
  shadow warm and the variant warms stay on (they only compile copies; they never touch scene objects).
  Check (t1 = build of the current shared tree at 17:47, 1920x1080, OA1's look probe, live draw, 20 s wait, spots first,
  high, seal; stills in quality/sh1/look-{def,gate1,off}): default and `shwarm=0&varwarm=0&gate=0` look the same: court
  people, great tree, dressing, seal island, the flight school in colour. `gate=1` (b4 gate): everything present, but the
  court floor's shadows and the stall/arch tone differ in first and high: a look change, so the gate stays off.
  Not reproduced: the undressed state itself (OA1's 17:30-17:45 builds had the b3 gate; not rebuilt).

- Final pair (17:58-18:10, interleaved, same probe, fresh browser each, commit free 22.4 GB, nvidia-smi 296 MiB, Blender
  idle on the card): Fc0 = b0 (before), Ff1 = b0 src + my files with the gate off (default). In play (after load):
  | run | before >25 / >50 / max | f1 >25 / >50 / max |
  |---|---|---|
  | walk 844 | 42 / 9 / 2222 | 55 / 8 / 1125 |
  | walk 1920 | 66 / 7 / 2278 | 115 / 7 / 1208 |
  | teleport 844 | 89 / 16 / 2146 | 165 / 14 / 1118 |
  | teleport 1920 | 93 / 11 / 764 | 192 / 11 / 1319 |
  Zip's 2.2 s (5 programs) is gone. Left: (1) first steps from the start: place_hall.002/place_tree.002/stall.001/
  nestwall.001 LOD programs (0.8-1.2 s), (2) the arcade shadow redraw builds 5 depth programs again (300-510 ms): casters
  that arrive after loading are not warmed without the gate, (3) door 480-670 ms with nothing built (teleport only),
  (4) the pool's ShaderMaterial (74,92) 70-80 ms. Load after first picture: unchanged (16-22 frames > 50 ms both).
  First picture 16.6-20.3 s before, 17.6-19.6 s after (noise range overlaps).
- f2 = f1 + `warmNewcomers` (program-gate.ts; main.ts render(): every 250 ms, 12 objects' programs compiled on copies,
  new casters' depth programs via the shadow warm; `newwarm=0` off). Never holds or hides anything.

- f2 result: no better than f1 (first steps 0.7-1.4 s, arcade depth 160-400 ms). Those things are not in the scene
  early: court-place.ts loads the place GLBs (far/near LODs, shore minis) and adds them during the first seconds of play
  (geo+ in the same frame), drawn the frame they arrive; nothing can be warmed before they exist. The depth programs at
  the arcade: casters added late (court-place sets castShadow on court pieces at add).
- f3 = f2 + gate mode `adds` (programGate `all:false`: only things added after the first picture are held until linked,
  no sweep, material changes left to three). `&gate=adds`, 18:17-18:40:
  | run | before >25 / >50 / max (Fc0) | f3 >25 / >50 / max |
  |---|---|---|
  | walk 844 | 42 / 9 / 2222 | 96 / 5 / 77 |
  | walk 1920 | 66 / 7 / 2278 | 228 / 5 / 83 |
  | teleport 844 | 89 / 16 / 2146 | 135 / 14 / 375 |
  | teleport 1920 | 93 / 11 / 764 | 334 / 12 / 500 |
  Load after the first picture: over 50 ms 36-39 frames but sum 9-14 s (before 17-21 frames, sum 24-26 s); its largest
  single frames now texture first uploads (gate maxUploadMs 334-450: a JPEG decoded on the main thread at upload).
  Look (1920, look-f3 vs look-f3off, same build): everything present (people, tree, dressing, seal island); the first view
  differs in shadows: with the gate the arch, stall and trunk are in shade, like the game's own look once its shadow map
  is redrawn (Fc0 vs Ff3 put-start after teleports: the same). Cause: gate's shadowChanged asked a shadow redraw when a
  held caster was let go; without it the game's shadow map misses late casters until Zip walks 8 m (pre-existing).
- f4: default gate = 'adds' without the shadow redraw (`gateshadow=1` asks it; `gate=1` whole scene + material
  switches; `gate=0` off). So the first view keeps the game's own shadow timing.

- f4 look (default vs gate=0, same build, 1920): same picture; pixel difference at run-to-run noise (2.4/3.3/1.2 % of
  pixels > 40 vs 6.3/4.0/1.1 % between two gate-off runs). The arcade depth programs came back (200-440 ms): the shadow
  warm does not produce the keys the shadow pass uses for 5 casters (morph/alpha-test variants by the DIFF: field 31
  morphTargetsCount 1>5/6, mask bits); with the redraw they had been built at load instead.
- f5 (final, = shared tree's src/main.ts + kit files at 18:42): shadow warm starts after the first picture (one f4 run had
  a 19 s shaders-compiled -> first-frame gap, others 6.3-7.7 s; that run was slow from its first mark, but this takes the
  warm off the load's path); the gate passes every newly added caster to the shadow warm. Results (18:43-18:49):
  | run | before Fc0 >25 / >50 / max | final f5 >25 / >50 / max |
  |---|---|---|
  | walk 844 | 42 / 9 / 2222 | 194 / 6 / 188 |
  | walk 1920 | 66 / 7 / 2278 | 295 / 5 / 181 |
  | teleport 844 | 89 / 16 / 2146 | 215 / 14 / 458 |
  | teleport 1920 (f4) | 93 / 11 / 764 | 205 / 11 / 701 |
  Load after first picture: before 17-21 frames > 50 ms, sum 24-26 s; f5 42, sum 11-14 s. First picture: before
  16.6-20.3 s; f5 17.8-19.6 s. Look f5 vs f5 gate=0: the same (stills look-f5, look-f5off).
- Still open: frames of 27-48 ms are 3-4x more frequent than before (not profiled to a cause: the gate's per-frame
  tick, the quarter-second scene walk of the newcomer warm, or background program links competing on the GPU process);
  arcade first shadow redraw 180-350 ms (5 depth programs the warm misses); door 400-700 ms with nothing built (teleport
  only); the pool's ShaderMaterial 55-80 ms (key 74,92); city_body 5 programs 70-80 ms (a city tone restyle).

## Second pass (18:56-, from the main session)
- g0 = build of the CURRENT working tree (18:56; OA1's tenth pass aa23273, ZF1 96444a9, Astra's uncommitted edits).
- Undressed report (main session's 18:55 look, 844x390, oa1-look with 12 s wait from open): new probe
  `tools/probes/sh1-look.mjs` (one page, live; first view + high shot at 15/30/60 s after the first picture; what the
  gate holds; console errors/warnings). g0 at 844 and 1920, default and everything of mine off
  (`gate=0&newwarm=0&shwarm=0&varwarm=0`), 19:01-19:08: all four dressed at 15 s (great tree with canopy, pale striped
  court path, 33 people), held 0 at every time (gate: 234 held, 234 let go), no page errors, console only HLSL warnings
  (X4122, X3595, X3577: no link errors). In the run with mine off at 1920 the place tree `oa-tree` was not yet in the
  scene at the 15 s census (it was by the still taken 2 s later, and at 30 s): court-place's GLBs land 15-30 s after the
  first picture on a cold profile. The undressed still is most likely that load timing caught early (12 s from open),
  not my code; not reproduced in 4 runs. Stills: quality/sh1/L{on,off}-{844x390,1920x1080}/.
- Switch table on g0, walk, fresh Chrome each, 18:56-19:24 (in play: >25 / >50 / max ms; load: frames > 50 ms after the
  first picture and their sum):
  | setting | 844x390 | 1920x1080 | load 844 / 1920 |
  |---|---|---|---|
  | (a) default (gate adds, shwarm, varwarm, newwarm) | 83/4/188; repeat 153/6/90 | 152/8/444 | 27, 8.3 s (repeat 40, 13.5 s) / 32, 9.2 s |
  | (b) newwarm=0 | 34/3/70 | 148/4/153 | 18, 7.1 s / 25, 8.6 s |
  | (c) gate=0 | 113/6/1097 | 94/4/90 | 22, 21.5 s / 18, 25.5 s |
  | (d) gate=0 newwarm=0 | 112/9/1201 | 138/98/3021 * | 16, 26.0 s / 8, 28.8 s |
  | (e) all mine off | 86/10/306; repeat 112/5/333 | 44/4/340 | 23, 30.3 s (repeat 20, 13.6 s) / 20, 13.7 s |
  * (d) 1920: a run with repeated 1.0 s frames mid-walk with nothing built (the page stalled; outlier).
  Repeat runs of one setting differ by 26-70 frames over 25 ms ((a) 83 vs 153, (e) 86 vs 112): larger than most
  differences between settings. On today's tree, my steps do not measurably raise the 25-50 ms count; the earlier
  "tripled" (f5 vs Fc0) was on the older source and within this noise band at 844 only if one is generous: unproven
  either way. Freezes: with the gate (a, b) the walk's worst frame is 70-444 ms and load's long frames sum 7-13 s; without
  it (c, d, e) 306-3021 ms and 13-30 s.
- Defaults set (19:30): newwarm OFF (`newwarm=1` turns it on); gate 'adds', shadow warm, variant warms stay on = (b).
  g1 = build of the current tree with that default; confirm runs queued (walk both sizes default and all-off, a repeat,
  first-view stills at 15 and 30 s).
- g1 (19:33-19:49), walk: default 844 144/7/195 and repeat 301/7/458, 1920 297/6/187; all mine off
  (`gate=0&shwarm=0&varwarm=0`) 844 76/9/1118, 1920 104/6/340. Pooling every g0/g1 walk: gate on (a, b, g1 default) 34-301
  frames > 25, mean ~170; gate off (c, d, e, g1 off) 44-138, mean ~100. So with the gate on the count is likely higher,
  but one setting's repeats spread 2x.
- Profile (probe `--prof 1`, now also sums all frames > 25 ms and all others): g1 default 171 frames > 25 vs all-off
  127. In both, the > 25 frames' CPU time is the game's own render path (painted.js render -> N8AOPass render 1036 ms
  of 2387; projectObject, setProgram, renderBufferDirect, updateWorldMatrix), in the same proportions as in the
  frames <= 25 ms; none of the gate's or the warms' functions is in the top self-time or our-code lists (but kit code is
  bundled into main.js, so a small share could hide under main.js). All-off adds getProgramInfoLog 391 ms (programs
  linked on draw). Reading: those frames are frames where the scene's draw runs past 25 ms (N8AO + scene), not my
  per-frame work; why more of them with the gate is not shown by the profile (unproven guesses: background links
  competing on the GPU process; textures uploaded by the gate a frame earlier).
- Stills, g1 default, first view at 15 s (quality/sh1/HL-844x390, HL-1920x1080): people, the great tree with canopy and
  the pale striped court path, at both sizes. 0 page errors, no link errors.

## Next
- Profile the 27-48 ms frames (probe --prof 1 on f5 with newwarm=0 / gate=0 A/B). Match the shadow pass's depth keys for
  morph casters in shadow-warm.ts. if > 25 count back near c0, do both sizes walk + teleport for b0 (current probe) and the final build.

## Measurements
b0 (probe without tex/geo columns), long frames over 25 / over 50 ms / max, during the walk or teleports (after load):
| run | >25 | >50 | max | what |
|---|---|---|---|---|
| walk 844 | 46 | 5 | 340 | shadow redraw 5 depth programs |
| walk 1920 | 76 | 10 | 2222 | Zip's 5 programs (arcade); shadow 368 |
| teleport 844 | 60 | 13 | 2153 | Zip's 5 (start), 535 depth (arcade), 1188 depth (Gate) |
| teleport 1920 | 138 | 16 | 1188 | places' LODs 104-1188, depth 549/1188 |
Load: first picture 17.5-31.8 s ('vl:first frame'); after it 16-23 frames over 50 ms (sum 14-28 s), max 4.4-15.4 s.
