# Task C3 notes: the frame, not the models (air and light, streets and isles from the generated kit)

Brief: `docs/briefs/task-C3.md`. Branch `c3`, worktree `/tmp/claude-0/wt-c3`, scratch `/tmp/claude-0/C3/`, lock
`/tmp/claude-0/game.lock.1`. Before: build b-90fab7a448f9 (main at 5b9648a, C2c's final), frozen at /tmp/claude-0/C3/build0/out.
Scripts: /tmp/claude-0/C3/measure.sh <root> <out> [extra] (V2, V4 at 1920x1080 morning and dusk with depth bands beside the
targets; four views at 1280x720 on and off; Medium, Low counts); /tmp/claude-0/C3/freeze.sh <name> (build + frozen copy).

## Done
- Read ENVIRONMENT, the brief, C2c notes, START-HERE, the look sheet, bible 2 and 5, city.ts, gen-look.ts, gen-probe.ts,
  first-words-city.ts, cityviews.mjs; looked at rtx-grid.jpg and targets 23, 24.
- tools/cityviews.mjs --bands: a distance pass per view (<png>.dist) and per frame three depth bands (BANDS per view, m:
  V2 near < 25, middle 25-180, far beyond and sky; V4 near < 100 (the court), middle 100-230, far), mean lum, sat, hue
  (circular, saturation-weighted), middle contrast (sd, 5-95 spread); the targets with hand-drawn band masks. bands.json,
  <png>-bands.jpg (bands tinted), bands-target-*.jpg.
- A (842c0e5, tuned in 5f46de3): CITY_MOODS (first-words-city.ts) laid over the moods with `city=1` by one hook in
  src/main.ts (`cityMoods`, the only hook outside src/city/; off: the moods as they are): the scene's fog thinner and warm,
  the height band moved down onto the city's sea (bandY -14 -> -62, K .01 -> .006), the city's own air as uniforms (airy)
  from the mood's city keys (`cityAir` away from the sun, `cityAirSun` toward it, starting at 110-120 m instead of 45), the
  key a little lower (morning 27 -> 25 degrees) and warmer, zenith and mid paler (they also feed the sky probe), the bounce in
  shade rose (morning) / violet (dusk), the hemisphere ground warm. src/city/city-shadow.ts: the city's own sun shadow (a
  4096 depth map on High, 2048 Medium, 1024 Low, over 460 m round the lower town, 12-tap soft edge of .7 m, read in every lit
  city material's light loop before the painted terminator; static, redrawn when the sun turns; `cityshadow=0` off).
  CITY_SHADOW.noCast: the court's rock and the two high isles west of it (upper-nw, upper-w) cast none: with the low sun
  from the south-west their shadows covered the whole lower town below the outlook (q3, q4; middle lum .41). Gen look fill
  [0,0,0] -> [.2,.13,.13] (a rose bounce in shade: shaded street copies read navy-black, q5); street sun-tower weight down.
  Lit windows at dusk 2.2 -> 6 (3.4 hardly read, q6).
- B (842c0e5): CITY_STREET_KIT / CITY_STREET_SWAP / CITY_STREET_LOOK: every lot filled from the five generated buildings
  (scales .45-1, the lot's maxTop lowers a scale), the scripted landmarks of the home, rowhouse, tower, dome, market, foundry
  and sign-works families stand as a generated kind in their place; spires and gardens kept. One InstancedMesh per kind
  (5 draws), per-copy tint and gain (genSurface `tint`: an instanced genTint attribute after the occlusion floor), Medium
  and Low the -low copies. `citystreet=scripted` is the A/B. Copies (High): homestack 32, signworks 27, courier 21 -> fewer
  after the weight change, foundry 14, market 7.
- C (842c0e5): CITY_DISTRICT_ISLES: each terrace and district rock (not the court's underside or Blossom's) a generated isle
  at the same walking top and turn, scaled from the scripted piece (top radius ratio, depth x .85, no side under .75 of the
  other); isle-l for the terraces, isle-m (with its two falls) east, west, south and upper-w, isle-s under the courier
  tower; their trees kept per entry (`trees`) and the lots keep clear of them. Same instanced draws as the free isles.
  `cityrock=scripted` is the A/B.
- town-main (5f46de3): imported by authoring/city/import_generated.py (HIGH entry: 2048 maps; --height 40: 33 x 80 x 40 m,
  15,095 tris; provenance written by the importer); CITY_GEN_ISLES['town-main'] (top 26 m, estimated) stood twice far:
  (70, -12, -300) scale 1.25 in place of a free isle-m, and (-60, -6, -262) scale 1.
- Audit after the restart (17:15 IST): clean at 5f46de3, tsc ok, build b-9b619b458973 (= build7), npm run -s check 18/18.

- After-measure complete (/tmp/claude-0/C3/after, build7): sheets looked at (after/hd/sheet-1920x1080-view.jpg,
  after/high/sheet-1280x720-view.jpg, /tmp/claude-0/C3/before-after-1920.jpg, after/town-crop.jpg). Switch off unchanged
  (counts identical to before). Smoke flowcheck title,meet 844x390 touch reading city=1: 46 passed, 0 failed.

## Next
- report only (still weak: street copies read dark and spiky; dusk sea rust; the court's own drum still scripted).

## Measurements
Before (build0 b-90fab7a448f9, /tmp/claude-0/C3/before; hd = 1920x1080). Bands: share of frame, mean lum, sat, hue; middle sd and 5-95:
| frame | near | middle | far |
| target 23 (V2) | .33 lum .465 sat .455 hue 13 | .34 lum .467 sat .383 hue 10, sd .124, 5-95 .400 | .34 lum .661 sat .251 hue 3 |
| V2 morning hd | .52 lum .290 sat .289 hue 204 | .35 lum .553 sat .252 hue 323, sd .143, 5-95 .466 | .13 lum .781 sat .213 hue 11 |
| V2 dusk hd | .52 lum .246 sat .399 hue 273 | .35 lum .367 sat .437 hue 308, sd .134, 5-95 .451 | .13 lum .448 sat .477 hue 350 |
| target 24 (V4) | .49 lum .542 sat .335 hue 10 | .22 lum .569 sat .233 hue 340, sd .162, 5-95 .495 | .28 lum .691 sat .167 hue 315 |
| V4 morning hd | .32 lum .430 sat .347 hue 288 | .34 lum .550 sat .254 hue 239, sd .108, 5-95 .359 | .34 lum .774 sat .204 hue 18 |
| V4 dusk hd | .32 lum .273 sat .524 hue 301 | .34 lum .389 sat .397 hue 305, sd .084, 5-95 .275 | .34 lum .417 sat .526 hue 349 |
Counts before (switch on, tris/draws; tex MB total (city); geom MB total (city)): High 1920 V2 762,980/230, V4 924,548/356;
High 1280 V1 1,310,247/461, V2 762,980/230, V3 1,051,036/398, V4 924,548/356, tex 1,746.34 (1,669.48), geom 43.06 (27.21);
off: V1 899,969/357, V2 338,336/124, V3 601,280/279, V4 450,258/202, tex 78.25, geom 18.54. Medium V1-V4 644,437/270,
618,215/212, 906,206/389, 768,374/342, tex 244.43 (171.07). Low 491,355/247, 454,836/181, 705,292/336, 583,949/293, tex 63.61 (20.51).

- q1 (build1, A only: moods overlay + shadow, scripted streets and rock): the wash gone, middle V2 morning lum .382 sat .478
  hue 324 sd .195; V4 .362/.412/308 sd .180: darker and more violet than the target (the scripted rock's violet shade and
  navy towers now read through). Shadow map 4096 built once, 172 ms (software GL). Tuning A's numbers after B and C, on the
  frame that will ship.
- q6 / after hd (build7 b-9b619b458973, 1920x1080): middle bands now
  V2 morning lum .460 sat .421 hue 2, sd .200 (target .467 .383 10, sd .124); V2 dusk .375 .474 338, sd .180;
  V4 morning .500 .392 9, sd .171 (target .569 .233 340, sd .162); V4 dusk .400 .433 337, sd .165.
  far: V2 morning .734 .298 21 (target .661 .251 3); V4 morning .750 .284 22 (target .691 .167 315).
  Counts High 1920 (on): V2 2,020,519 tris / 153 draws; V4 2,145,831 / 243.

- After (build7), High 1280 on (tris/draws): V1 4,064,127/414, V2 2,020,519/153, V3 2,283,075/307, V4 2,145,831/243;
  tex 1,812.05 MB (city 1,735.20), geom 32.86 MB (city 17.01). Medium V1-V4 1,033,082/250, 917,445/141, 1,176,801/295,
  1,041,957/231, tex 259.81 (186.45). Low 767,930/222, 654,604/123, 896,822/268, 769,818/204, tex 64.66 (21.56).
  City shadow first build: High 4096 172 ms, Medium 2048 54 ms, Low 1024 29 ms (software GL).

## Commits
- 842c0e5 first pass (bands tool, A, B, C code); 5f46de3 light tuned, dusk windows, town-main.
