# Task C4 notes: the city frame, second pass (values, streets, lit dusk, the court's rock, ready to be the default)

Brief: `docs/briefs/task-C4.md`. Branch `c4`, worktree `/tmp/claude-0/wt-c4`, scratch `/tmp/claude-0/C4/`, lock
`/tmp/claude-0/game.lock.1`. Before: build b-9b619b458973 (C3's final, main at 8350f37), frozen at /tmp/claude-0/C4/build0/out.
Scripts: /tmp/claude-0/C4/measure.sh <root> <out> [extra] (V2, V4 at 1920x1080 morning and dusk with bands, clip, lit points,
id pass streets vs heroes; four views at 1280x720 on and off; Medium, Low counts); /tmp/claude-0/C4/quick.sh (a quick look);
/tmp/claude-0/C4/freeze.sh <name> (build + frozen copy).

## Done
- Read ENVIRONMENT, the brief, C3 notes, the look sheet, city.ts, gen-look.ts, first-words-city.ts, cityviews.mjs; looked at
  rtx-grid-c3.jpg and targets 23, 24.
- tools/cityviews.mjs: --bands also gives each band's clipped share (`clip`: sRGB luminance over .92) and the frame's lit
  points (`lit`: connected blobs of warm lit pixels, lum > .6, sat > .3, hue 15-65, on geometry; targets: near + middle);
  --measure also classes the street copies (20) and the generated isles (21) and gives all five heroes together
  (`heroes-all`) for B's .05 rule.

- Code for A-E written (first pass, build1 b-654cf5f9a77a, not yet looked at):
  - B: streets as rows round an open square (city.ts streetRows, CITY_STREET_ROWS), courier one a lot on the far half; the
    street kit between them (lanes: hanging lines, blossom trees; stalls in the square); copies' look (CITY_STREET_LOOK:
    base gain 1.4, rose-cream tints, fill in shade, navy toward violet in gen-look.ts genSurface `navy`); one instanced draw
    per kind and district (`city:<district>:street-<kind>`), the isles too (`city:<district>:gen-<kind>`).
  - A: the isles' tops keep the court's paving (CITY_ISLE_TOP, genSurface `top`; citytop=0 the A/B).
  - C: window mask widened at import (import_generated.py glass_weight: wider teal, smooth dark glass near it by the
    generator's roughness, grown 2 texels at 4096; floor .55); heroes re-imported. Lanterns (CITY_LANTERNS: street kit's post
    along bridges and district rims, halos at dusk; citylamps=0). Sea at dusk (CITY_MOODS citySea*: the cloud sea's own
    uniforms laid over after its tick, from city.ts; citysea=0).
  - D: the court on a generated isle-l (CITY_COURT_ISLE), the drum (city-underside-a) not drawn with the generated rock.
  - E: cityMoods gives the drained mood the city's morning keys greyed (no hook in story.ts).

- Looked at q1-q4 (V2, V4 morning and dusk at 1280; q3 all four views): found and fixed
  - captures (cityviews, and the RTX --gpu views) never run the frame loop, so the city's tick never ran: its dusk was drawn
    with the day's lamps (windows .35, no halos). The lamps and the air now also update before every render (scene hook in
    city.ts). C3's dusk windows (6) had been tuned blind to this: with the tick and the wider mask they bloomed into slabs: 3.2;
    sign-works .5, market .75 of it (CITY_GEN emit).
  - the court's isle at 2.6 m under the floor, 33 x 35 m, showed as a flat plane past the rail in V2: 4.2 m under, .62/.74.
  - the green-topped rock in V4 is the painted landmarks' HeroIsland (src/painted-landmarks.ts, one 21k-tri mesh with its
    tree): hidden with the generated rock (CITY_ROCK_RETIRE, by name as CITY_RETIRE) and stood as a generated isle-l with its
    four blossom trees (CITY_HERO_ISLE).
  - rows: one ring gave 3-8 buildings a lot (81 copies): packed at .72 of the footprint radii, the outer row on the lot's
    edge and a lower inner row on its far half (182 copies).
  - streets vs heroes: lit side 1.12, fill .68 in shade, base 1.35, tone .23, roof violet lifted (V4 looks down on roofs).

- after-all.sh build5: measure (below), npm run -s check 18/18, the whole play-through with the city on (flowcheck touch
  844x390 --reading, VL_EXTRA=&city=1): 423 passed, 3 failed, all [views] draws < 400 on Low (the test plays at quality=low):
  looking-back 412, isle-gate 450, isle-relay 417. With C3's city (build0) the same three fail (410, 410, 414); switch off all
  pass (389, 350, 389: two of them leave the city about 10 draws). Low then folded: one instanced draw per kind (CITY_TIERS
  byDistrict false; the rock that casts no city shadow keeps its own), every district folded and its leaves and lit glass
  into the rock (CITY_TIERS fold); a fold's unindexed accent merged with indexed rock threw (page error): merged unindexed.
- build8 b-cda114bb10a3 (final): npm run -s check 18/18; whole play-through with the city on 424 passed, 2 failed ([views]
  Low draws: looking-back 401, isle-relay 412; left failing as written). High counts identical to build5 (V2 2,798,943/185,
  V4 3,227,434/306 at 1920). Low (1280) V1-V4 888,852/215, 760,899/100, 1,016,285/246, 893,861/178, tex 63.27 (20.16).
  Drained mood forced on build8 (drained/: the city's air greyed with the court, no wash). Geometry with shared buffers
  counted once (drain.js): 34.87 MB total, city 18.73 (the tool's 74.56 / 58.71 count shared ones per draw).

## Next
- report only.

## Measurements
Before (build0 b-9b619b458973, /tmp/claude-0/C4/before; hd = 1920x1080; looked at before-grid.jpg against rtx-grid-c3.jpg: the
software frames match the RTX's closely, crops rtx-vs-ours-v4*.jpg).
- Clipped share (lum > .92), middle band: V2 morning .0001, dusk .0006; V4 morning .0002, dusk .0001; targets 23 .0000, 24 .0004.
  The RTX grid itself (rtx-grid-c3.jpg, whole quadrants): V2m .0000, V4m .0007. So nothing clips: the "white" is large flat
  pale-cream fields (isle tops lum .62/.57 with no pattern, beside street copies at .31/.34). /tmp/claude-0/C4/hist.py: share
  over .80 in the middle band V2m .026, V4m .037 (targets' whole frame .025, .109).
- Bands (hd): V2 morning middle lum .460 sat .421 hue 2 sd .200; dusk .375 .474 338 sd .180. V4 morning .500 .392 9 sd .171;
  dusk .400 .433 337 sd .165. Targets 23 middle .467 .383 10 sd .124; 24 .569 .233 340 sd .162.
- Streets against heroes (id pass, all pixels lum/sat): V2 morning streets .314/.431, heroes .420/.401, gen isles .621/.401;
  V2 dusk .242/.521 vs .366/.432; V4 morning .340/.445 vs .530/.366, isles .572/.398; V4 dusk .217/.560 vs .465/.385.
- Lit points (warm lit blobs on geometry, at 1920): V2 dusk 339 (share .0158), V4 dusk 268 (.0139); morning 798, 1010 (sunlit
  warm stone counts by day); targets 1015, 1127.
- Counts High (tris/draws; tex MB total (city); geom MB): hd V2 2,020,519/153, V4 2,145,831/243; 1280 V1 4,064,127/414,
  V2 2,020,519/153, V3 2,283,075/307, V4 2,145,831/243; tex 1,812.05 (1,735.20), geom 32.86 (17.01). Off V1-V4 899,969/357,
  338,336/124, 601,280/279, 450,258/202, tex 78.25, geom 18.54. Medium V1-V4 1,033,082/250, 917,445/141, 1,176,801/295,
  1,041,957/231, tex 259.81 (186.45). Low 767,930/222, 654,604/123, 896,822/268, 769,818/204, tex 64.66 (21.56).
- Window mask at import (emit share of texels): foundry .026 -> .037, market .025 -> .036, signworks .038 -> .062,
  homestack .013 -> .019, courier 0 -> 0 (no teal glass painted on it; nothing smooth near teal either).

After (build5 b-a4d121102143, /tmp/claude-0/C4/after; looked at before-after-1920.jpg / before-after-view.jpg, after-med-low.jpg,
the hd frames, q1-q4):
- Clipped share (lum > .92), middle band: V2 morning .0002, dusk .0007; V4 morning .0003, dusk .0001 (targets .0000, .0004).
- Bands (hd): V2 morning middle lum .504 sat .446 hue 12 sd .183; dusk .421 .466 357 sd .166. V4 morning .507 .365 6 sd .159;
  dusk .425 .406 341 sd .150. Far at dusk: V2 .477 .378 hue 330, V4 .429 .437 327 (before .460 .478 4, .410 .523 352: rust ->
  violet-rose).
- Streets against heroes (all pixels lum/sat): V2 morning .488/.425 vs .461/.408 (+.027/+.017); V2 dusk .423/.470 vs .384/.438
  (+.039/+.032); V4 morning .456/.345 vs .539/.362 (-.083/-.017: not within .05; V4's heroes are 40% the courier's white tower,
  .62); V4 dusk .410/.412 vs .462/.381 (-.052/+.031).
- Lit points at dusk (hd): V2 339 -> 330 blobs, share .0158 -> .0252; V4 268 -> 328, .0139 -> .0210 (blobs merge as panes grow).
- Counts High (tris/draws): hd V2 2,798,943/185, V4 3,227,434/306; 1280 V1 2,051,117/436 (was 4.06 M: the copies cull),
  V2 2,798,943/185, V3 3,261,085/353, V4 3,227,434/306; tex 1,806.48 MB (city 1,729.62); geom 74.56 (city 58.71: the tool counts
  a shared attribute once per geometry, and the per-district draws share theirs: an over-count). Off unchanged (899,969/357,
  338,336/124, 601,280/279, 450,258/202, tex 78.25, geom 18.54). Medium 780,016/259, 1,103,717/168, 1,462,517/334,
  1,347,314/287, tex 258.43 (185.07). Low 546,113/224, 638,476/141, 950,446/296, 828,798/240, tex 63.61 (20.51).
- Street copies 101 (C3) -> 182 (homestack 68, signworks 62, foundry 29, market 18, courier 5); lanterns 400 (High, Medium).

## Commits
