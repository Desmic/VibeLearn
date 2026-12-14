# Task C2c notes: the generated models at full quality on High (no caps)

Brief: `docs/briefs/task-C2c.md`. Branch `c2c`, worktree `/tmp/claude-0/wt-c2c`, scratch `/tmp/claude-0/C2c/`, lock
`/tmp/claude-0/game.lock.1`. Before: build b-512539d02fdc (C2b's final; main at 96a6dcf), frozen at /tmp/claude-0/C2c/build0/out.
Scripts: /tmp/claude-0/C2c/measure.sh <root> <out> [extra] (C2b's plus dusk on High and the isles' close shots);
/tmp/claude-0/C2c/freeze.sh <name> (build + frozen copy).

## Done
- Read ENVIRONMENT, the brief, C2b's brief, C2 and C2b notes, the look sheet, bible 2 and 5, targets 23/25, the neutral sheets.
- Before measured on b-512539d02fdc: /tmp/claude-0/C2c/before (numbers = C2b's after; summary: python3 /tmp/claude-0/C2b/summ.py <dir>).
- A, import (authoring/city/import_generated.py): the GLB's own images read (PIL), every map at full size filled outside the
  charts by push-pull, halved by box (normals as vectors); files tex/gen-<name>-<a|n|mr|e><px>.jpg; HIGH per model (empty:
  --sizes all for the comparison). MAX_TRIS off (market 20,802 back). Teal glass -> warm glass (hue 38) + emission mask
  (EMIT: heroes). METAL_FROM brass for market (generator metal mean .92: cream stone read chrome, looked at q1), foundry
  (flat .33-.64 everywhere), homestack (none at all); courier, sign-works, isles keep the generator's. Isles: --top cuts the
  canopies (CUT_OVER 1.6 m), trunk feet reported -> CITY_GEN_ISLES.trees; import-some.sh / import-all.sh in scratch.
- A, game: city.ts genMaps (a, n, mr, e per tier, CITY_GEN_TEX; look-dev gensize=, gennormal=0, gennormaly=, genprobe=0,
  genmetal=, genemit=0); gen-probe.ts (sky probe from __vlMood.state, PMREM, rebuilt on change, stats.probe); windows lumen
  gold with dusk (CITY_GEN_LOOK.windows); genSurface counts specular in the lit ratio, fill * (1 - .6 metal); High isles from
  the full copies. build_blossom.py (city-blossom a/b, 2.3k tris) on the isles; falls wider, both isle-m spouts, spout mist.
- Normal map green: three's GLTFLoader sets normalScale.y = -1 for a glTF normal map on a mesh without tangents (flipY false,
  derivative tangents; GLTFLoader.js 3564): the same here. My render test (/tmp/claude-0/C2c/nrm, nrmcmp.py) could not tell
  the two apart by numbers (correlations -.16..+.02 both ways); crops looked at (cmp-close-signworks-detail).
- Sizes (/tmp/claude-0/C2c/sizes, sizecmp.py: per class mean / p99 abs difference against 4096, crops cmp-*.jpg looked at):
  2048 vs 4096 at 2560x1440: heroes' close shots mean 1.4-6.4, p99 13-40 (visible: courses, weave, brass wear; market sun,
  homestack detail crops); V2 foundry/market mean 2.3-2.4 p99 18-20; isles mean 1.0-3.4 p99 5-19 (isle-l 34 and isle-s sun
  crops: hardly). Chosen: heroes a/n/mr 4096, e 2048; isles 2048 (HIGH in the import; CITY_GEN_TEX + isles' hi).
  Texture memory (tool's estimate, RGBA + mips) High: all 1024 253 MB, all 2048 740, all 4096 2,686; chosen 1,746 (city 1,669).
- Provenance: 53 stale entries removed (old names, candidates), blossom added. public/city 43.3 MB (glb 10.6, tex 32.7).
- Foundry canopy: probed V2 (probe1): same vertical framing at 1280x720 and 844x390; its top left the frame (y -.16) at 1.45;
  scale 1.02 puts the finial at about y .04. Looked at a1/high/V2-*: whole at both sizes.
- Sky probe was never built in a1 (the city's scene hook does not see the game's renderer): buildCity gets `renderer`
  (src/main.ts, one option in the existing city=1 call) and the probe is built at ready. Probe build 13-16 ms (software GL,
  with gl.finish), 1 build per forced mood.
- B sweeps (close shots, sweep.sh / hsum.py): sw1 a0 = probe on, C2b's look: shade .39-.66 (the probe's sky lights the
  shade), ratio .9-1.37, washed. sw2: fill 0 + lit 1.3 + gain 1.7 (b2): ratio 1.53-2.13, sat .376-.399 (neutral .30-.41);
  sign-works shade .22, market awnings blown. Chosen per hero (build6): see CITY_GEN; verification sw3 running.

- sw3 (build6): ratios foundry 1.55, market 1.64, sign-works 1.88 (shade .296), homestack 1.91; tweaks (foundry lit 1.45,
  sign-works fill .24, homestack lit 1.25 tone .3). Isles look-around (isles1: trees, falls, mist looked at): tops chalk-white
  -> isle gain 1.35.
- After (build7 b-90fab7a448f9, /tmp/claude-0/C2c/after; sheets views-1280x720.jpg, views-844x390.jpg, models.jpg, looked at).
- C (tiers): High: full meshes, heroes a/n/mr 4096 + e 2048, isles full copies at 2048, probe. Medium: hero full meshes,
  isles' Low copies, every map at 1024 (normal, MR, emission kept), probe. Low: the Low copies (40%), 512 albedo and emission,
  no normal map, no metallic-roughness (metalness 0), probe kept (one build, 11-23 ms here).
- Checks on build7: npm run -s check 18/18; flowcheck title,meet 844x390 touch reading city=1: 46/0.

## Next
- report only.

## Measurements
Close shots, morning 1280 (sun shot sun-facing lum/sat | shade shot away lum/sat | ratio); neutral in brackets:
| hero | before (C2b) | after |
| foundry (.325/.374) | .363/.511 .342/.340 1.06 | .508/.367 .323/.381 1.57 |
| market (.332/.411) | .443/.491 .324/.336 1.37 | .587/.380 .357/.411 1.64 |
| courier (.478/.411) | .534/.266 .575/.162 .93 | .608/.239 .524/.192 1.16 (shot at 71 m: air) |
| signworks (.375/.354) | .415/.549 .286/.365 1.45 | .557/.395 .314/.362 1.77 |
| homestack (.469/.296) | .507/.480 .366/.267 1.39 | .623/.338 .334/.319 1.87 |
Counts (switch on, morning; tris / draws), before -> after:
| High 1280 | V1 1,188,213/453 -> 1,310,247/461 | V2 701,110/226 -> 762,980/230 | V3 989,166/394 -> 1,051,036/398 | V4 862,678/352 -> 924,548/356 |
| High 844 | V1 1,205,151/471 -> 1,327,185/479 | V2 705,360/234 -> 767,230/238 | V3 990,242/402 -> 1,052,112/406 | V4 862,954/354 -> 924,824/358 |
| Medium 1280 | V1 623,508/266 -> 644,437/270 | V2 596,433/208 -> 618,215/212 | V3 884,424/385 -> 906,206/389 | V4 746,592/338 -> 768,374/342 |
| Low 1280 | V1 470,884/243 -> 491,355/247 | V2 434,024/177 -> 454,836/181 | V3 684,480/332 -> 705,292/336 | V4 563,137/289 -> 583,949/293 |
Texture memory (tool estimate, city share): High 145.43 (68.57) -> 1,746.34 (1,669.48) MB; Medium 136.69 (63.33) -> 244.43
(171.07); Low 56.54 (13.43) -> 63.61 (20.51). Geometry High 43.06 MB (city 27.21).
public/city 13.41 -> 43.3 MB. City first load (generated models + families' GLBs): High 8.4 -> 33.7 MB, Medium 8.4 -> 11.2,
Low 6.2 -> 6.3. Sky probe: 1 build per mood, 11-23 ms (software GL, gl.finish on the first).

## Commits
- 4285895 sizes+textures; 54f5f13 probe fix; 3a10997 B look; then tweaks and notes.
- 184de29 notes start; 683ed01 A in progress (code, models; textures uncommitted until sizes chosen).
