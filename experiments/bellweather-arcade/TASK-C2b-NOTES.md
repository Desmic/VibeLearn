# Task C2b notes: the generated heroes look in the game as in a neutral render; size and place; generated isles

Brief: `docs/briefs/task-C2b.md`. Branch `c2b`, worktree `/tmp/claude-0/wt-c2b`, scratch `/tmp/claude-0/C2b/`, lock
`/tmp/claude-0/game.lock.1`. Before: build b-4631c02f0b2e (C2's final, frozen at /tmp/claude-0/C2/build-after2/out).

## Done
- Read the briefs, C2 notes, the neutral sheets (foundry, three, market) and C2's heroes-sheet2.
- tools/cityviews.mjs: --close adds `sun` and `shade` shots (camera 25 deg round from the sun's azimuth / opposite, the
  whole piece at max(25, 1.6 x height) m); --measure: id pass per frame (class + cos(normal, sun)) -> measure.json and a
  sheet per hero (neutral | sun side | shade side). Script: /tmp/claude-0/C2b/measure.sh <root> <out> [extra];
  summary: /tmp/claude-0/C2b/summ.py <out>.
- Before measured on b-4631c02f0b2e: /tmp/claude-0/C2b/before/ (heroes-before.jpg, high/targets-*.jpg). Looked at.

- A, causes, each switched alone (close shots, measure; /tmp/claude-0/C2b/iso2, build b-7797eacab401, `genlook=c2` = C2's
  path reproduced exactly: .293/.695 .094/.637 for the foundry, as before). From C2's path, one fix at a time (foundry sun-facing
  lum/sat, away lum/sat): vertex-colour floor .8 .311/.699 .101/.606; own shade family + band .292/.695 .100/.576; fill .25
  .293/.695 .173/.519; wash .05 .299/.695 .096/.630; stroke grain x.5 no change; all five .317/.699 .193/.518. Albedo
  as linear (gensrgb=0, gain 1) .433/.576 .150/.599; gain 2.2 .366/.724 .128/.558; normals smoothed by position (probe)
  .296/.734 .097/.607. Reading: the shade is dark because the albedo is dark (linear ~.12) and lit only by the sky and
  the violet bounce, not because of the occlusion (its floor moved .01); the orange is the warm albedo (sat .42-.51) under
  the warm sun and the painted grade's saturation 1.26, tone .85 barely touching it.
- Fix (gen-look.ts genSurface, data CITY_GEN_LOOK): own shade family [.92,.9,1] (not navy), band -.1..5 (not .06..2), lit
  tint [.98,.99,1.04], fill .5 of the albedo in shade, wash .05, grain x.5, vertex colour floor .8; CITY_GEN gain 2.1
  (sign-works 2.5), tone [.45, 1]. Import: occlusion strength .3 for textured models (.62 before), weighted normals (face
  area, 50, sharp kept) with sharp angle 60 (40 before: the courier's brackets shaded faceted), grade: hue -12 (market -15;
  saturated brass spared), teal (hue 150-200) to navy glass [225, x.5, x.6] (2-3.5% of the albedo: windows, the market's
  back wall). Variants looked at: /tmp/claude-0/C2b/iso3 (gB-gD), iso4 (E, F, G); E chosen (gain 2.1, tone .45).
- Not done: the sky probe for brass (6), 2048 on High (texture memory: two 2048 albedos add ~34 MB, High's city would
  pass 80 MB).
- B: placement variants V1/V2 (/tmp/claude-0/C2b/place1, V2-grid.jpg): foundry 1.45 set 5 m back, market .85 turned end-on
  (+1.57) 4 m west, sign-works 1.7 (CITY_GEN scale/turn/shift). Sign-works not in V1's frame either way.
- Look-dev switches (documented, kept): genlook=, gengain=, gensrgb=0, gentone=s,v, genset=k:a_b_c;..., genplace=n:s,t,dx,dz;...
- C started: isles imported (--height s 30, m 36, l 45; tops 19/27/34 m measured from up-facing area; isle-m's two spouts at
  game [-.93, 24.4, +-11.4]); CITY_GEN_ISLES, CITY_FREE_ISLES (11 places), instanced, a thin fall from the m spout.

- Restart ~12:45 IST interrupted the first after1 run. Audit after: tsc clean, build b-bdba70a2407d, npm run -s check 18/18;
  A+B (with C's code in progress) committed 0eaeee0. after1 re-run on b-bdba70a2407d (frozen /tmp/claude-0/C2b/build7).

- C: free isles drawn from their Low copies on every tier (40%: 6,552 / 3,902 / 4,058 tris; the full copies stay in public/city
  for a nearer use later); three moved into V2/V4 frames (probe); build b-512539d02fdc. V2/V4 with and without
  cityisle=scripted: /tmp/claude-0/C2b/isles2-ab.jpg (looked at: the new isles are at middle and far distance, washed by the
  air; hard to tell apart from the scripted rock in V4); close: /tmp/claude-0/C2b/isles1/isles-close.jpg; look-around
  /tmp/claude-0/C2b/isles2f/f.jpg (the large isle's top at ~40 m: the canopies read as mushroom blobs; the medium isle's
  fall is a faint thin streak).
  Counts High (isles2 runs): generated V2 701,110 / 226, V4 862,678 / 352; scripted isles V2 720,515 / 231, V4 882,083 / 357.
  Texture memory High city 68.57 MB (generated isles add ~21 MB: three 1024 albedos + MR at 512).

- Checks on b-512539d02fdc: npm run -s check 18/18; flowcheck title,meet 844x390 city=1 46/0; with
  cityhero=scripted&cityisle=scripted 46/0. C committed 6982bd1.
- Final counts (b-512539d02fdc, /tmp/claude-0/C2b/final, switch on; off as before: V1 899,969/357, V2 338,336/124,
  V3 601,280/279, V4 450,258/202 at High 1280):
| view | High 1280 | High 844 | Medium 1280 | Low 1280 |
| V1 | 1,188,213 / 453 | 1,205,151 / 471 | 623,508 / 266 | 470,884 / 243 |
| V2 | 701,110 / 226 | 705,360 / 234 | 596,433 / 208 | 434,024 / 177 |
| V3 | 989,166 / 394 | 990,242 / 402 | 884,424 / 385 | 684,480 / 332 |
| V4 | 862,678 / 352 | 862,954 / 354 | 746,592 / 338 | 563,137 / 289 |
  Texture memory (city share): High 145.43 (68.57), Medium 136.69 (63.33), Low 56.54 (13.43) MB. public/city 13.41 MB.

## Next
- report only.

## Measurements
Before (b-4631c02f0b2e), close shots High 1280 morning; lum/sat are mean sRGB luminance / HSV saturation; sun-facing:
cos(n, sun) > .35, away: < -.1; neutral = all pixels of the four Blender renders.
| hero | neutral | sun shot, sun-facing | shade shot, away | ratio |
| foundry | .325/.374 | .293/.695 | .094/.637 | 3.12 |
| market | .332/.411 | .376/.683 | .102/.687 | 3.69 |
| courier | .478/.411 | .473/.324 | .350/.266 | 1.35 (shot at 71 m: the city's air washes it) |
| signworks | .375/.354 | .289/.727 | .082/.655 | 3.52 |
| homestack | .469/.296 | .417/.657 | .125/.615 | 3.34 |
Conservatory walls (Atelier Porcelain*), same pass: V3 1280 sun .568 / away .315 (ratio 1.80); V4 .606/.319 (1.90);
V1 .279/.309 (0.90: its sun-facing walls there are under the arch's cast shadow). Target: hero away >= ~.31.
Counts before: High tex 124.45 MB (city 47.60), Medium 115.72 (42.36), Low 52.34 (9.24); High V1 1,084,715 tris / 443 draws
(off 899,969 / 357), V2 649,362 / 221 (338,336 / 124), V3 937,418 / 389 (601,280 / 279), V4 810,930 / 347 (450,258 / 202).

After A+B (b-bdba70a2407d, /tmp/claude-0/C2b/after1; same script):
| hero | neutral | sun shot, sun-facing | shade shot, away | ratio |
| foundry | .325/.374 | .363/.511 | .342/.340 | 1.06 |
| market | .332/.411 | .443/.491 | .324/.336 | 1.37 |
| courier | .478/.411 | .534/.266 | .575/.162 | 0.93 (71 m: air) |
| signworks | .375/.354 | .415/.549 | .286/.365 | 1.45 |
| homestack | .469/.296 | .507/.480 | .366/.267 | 1.39 |
Shade at or above the Conservatory's (.315) for all but the sign-works (.286). Sun-side saturation still .1-.2 over the
neutral render's. The sun-to-shade ratio (1.0-1.45) is now flatter than the Conservatory's (1.8-1.9).
Counts after A+B+isles v1 (11 free isles at full geometry): High V1 1,342,751 / 453 (over 1.3M: fixed in C), V2 778,379 / 226,
V3 1,066,435 / 394, V4 939,947 / 352; tex High 145.43 (city 68.57), Medium 136.69 (63.33), Low 56.54 (13.43) MB.
Sheets looked at: after1/heroes-after.jpg, after1/high/targets-1280x720.jpg, targets-844x390.jpg; isles1/isles-close.jpg.

## Commits
- 0eaeee0 A+B (with C's code); 0aa6e80 notes; 6982bd1 C; final notes commit after.
- (supervisor, ~13:10) isles landed: /tmp/claude-0/hy3d/in/isle-{l,m,s}-tex.glb; neutral sheet /tmp/claude-0/hy3d/isles-sheet.jpg.
  Canopies are blobs: middle/far distance first; the medium isle's brass spout is where a thin fall belongs (if cheap).
