# Task OA1 notes: the opening area remade around the wall of water (paintings 39 and 34)

Brief: `docs/briefs/task-OA1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Build, don't test: tsc, build, watch on the RTX at 844x390, High, muted, one window (lock `_scratch_review/gamelock`).
PM3 and ZC5 are active in the same tree: their files are not touched.

## Read
Brief; ENVIRONMENT 20 Dec block; DIRECTING; WORLD-BIBLE (geography); FL1, SC1, PM2, C1c, C4 notes; lake-wall.ts,
first-words-city.ts, first-words-court-kit.ts, first-words-court-garden.ts, opening-film.ts, film data (lakeWall, shots),
facade.ts (walkable, solids), atelier.ts. Paintings 39, 34; stills sc1/a-wide, pm2/m01-start, fl1/r2 contact sheet.

## Tools (mine)
- `tools/probes/oa1-run.sh <probe> ...`: build (unless OA1_NOBUILD=1) + run under the game lock, released as `-oa1`.
- `tools/probes/oa1-look.mjs`: fixed spots (`first` Zip's birth spot facing north with the play camera's pitch/zoom; `n e s
  w` from the court's middle (0, -.5); `high`; `up`), sizes, `--census`, `--time` (GPU timer, the PM2 morning view:
  pose(-1.0, 2.6, 0, .2, 4)), `--wallshare` (the wall's share of the frame).

## Facts found
- The court's walk: x -9..9, z -12..10 (facade.ts walkable) minus the atelier's two collider boxes: left x -9.25..-2.05,
  z -6.1..-1.69; right x 4.6..7.85, z -6.13..-2.31. The atelier (public/atelier/*.glb, loadAtelier) is the dark-blue blocky
  building pair; the arch is the crafted portal between them. Outlook rails: north z -11.86 (x -3..8.72), east x 8.86
  (z -11.7..-3.5).
- Zip's birth (film cast): [-1.2, 5.6], facing north. The film's lake wall today: foot [-260, -72, 380], rising south-west,
  R 950, built only by the film.

## Plan
The water rises to the EAST of the court: from the first view (looking north) it fills the right of the frame and bends
over the top right, as in paintings 39 and 34 (water right, rail in front); board 2 (lens north of the city looking
south) sees it on its left beside the city. The east edge becomes open with a low rail; the nest wall moves to the west
side (away from the water); the atelier's footprints become low folded-stone flower beds (collision unchanged, no mark
moves); the great red tree stands in the west bed with its canopy over the bell frame.

## Done
- Before stills: quality/oa1/before/{first,n,e,s,w,high,up}-{844x390,1920x1080}.png, census.json, deep.json.
- Meshy pieces: authoring/place/build_place.py -> public/props/place/place-<k>.glb (near) and -far.glb, place.json; the isle's
  near copy is not shipped (moved to authoring/place/unused/). 5,072,660 bytes shipped. meshy.txt and asset-budgets.json
  entries (folder props/place/).
- City data (first-words-city.ts): OA_CITY_OUT trims the old city east of x 45 and the upper districts (their rock kept);
  OA_WALL, OA_RETIRE, OA_PLACE, OA_BEDS, OA_BED_FLOWERS, OA_TREE_BELLS, OA_GALLERY(_PEOPLE); CITY_MOODS.morning retuned
  (painting 34: saturated blue, warm low sun, violet shade, less haze).
- kit/lake-wall.ts: shore scale/spread/towns/cypresses/coral roofs, terraced land, streaks down the face, broad glitter paths
  in place of the pow-18 sparks (the "snow"), long thin wakes, rider size, maskShare() for the wall's share of the frame.
- src/city/court-place.ts (new, called at the end of buildCity; `?oa=0` leaves it out for A/B): the wall always in the level
  (window.__vlLakeWall, reused by the film: opening-film.ts), retirements (atelier hidden; arch, roof, reliefs, east trees
  and the east old city cut by box; their camera solids removed; colliders kept), beds and flowers, the six pieces with LOD,
  bells in the tree, gallery people, hanging isles (instanced). Court garden's procedural nest wall east removed (data).

## Next
- Closer to the paintings: the far shore is boxes and balls (needs a painted town card or Meshy isle/shell far copies
  instanced along the shore); the Meshy tree reads chunky (a painted canopy card layer); dusk/drain not verified with a
  still (`&mood=dusk` gave a morning-looking frame: the story's mood wins over the switch); hanging isles are few in the
  first view (more over the north-east); the pale "finds" light bars (not mine) cross the first view.
- Later in the court kit: the door and windows of the atelier retired (court-kit data), its two wall-hung signs on posts.

## Seen
- r4-r6: the wall reads as a wall from the first view (right third, shore overhead); the shore was a sand slab with blobs
  -> greener land, white houses with coral roofs, denser; still the weakest part. The tree (Meshy) is chunky-polygonal
  but reads as painting 39's great red tree; the court is open to the water.
- Film board 2 (quality/oa1/film/t0013.png): the wall on the left curving over, the city in the middle.
- The flecks in the air are the dream air's petals and pollen (kit/dream-air.ts, ?dream=1), not the wall.

## Measurements
- Wall share of frame (r3/r4, maskShare): first view 17-19% of frame (35-37% of its right half); water side 43-48%;
  looking up 49%.
- GPU time at the PM2 morning view, 844x390 High (oa1-look --time): very noisy on this laptop (the same build gave 5.8 and 9.9
  ms); see the A/B rows.
- Final (quality/oa1/after, film): wall share at 844x390: first view 14.7% of frame (29.5% of its right half), n 13.4%,
  e 38.7%, water side 37.6%, looking up 42.9% (60% of right half); at 1920x1080 the first view 5-13% (narrower lens).
- GPU time, same build, `?oa=0` A/B at the PM2 morning view, 60 samples each, consecutive runs (after only the court's own
  pieces cast shadows): oa=1 6.03 / 6.25 / 9.21 ms median vs oa=0 5.57 / 9.10 (the laptop flips between a ~5.8 and a ~9.5 ms
  state between runs): about +0.1 to +0.7 ms. Before the task (the old build, same view, 20 samples): 6.66 ms median.
  Before the shadow change oa=1 sat in the slow state 5 runs of 6 (it cast the town's pieces into the sun's map).
- Download added: 5,072,660 bytes (props/place).

## Second pass (supervisor, after commit 796c267)
Done:
- Far shore: kit/lake-wall.ts paints the land (terrace bands in cream / garden / ochre with brush variation, violet shade
  under each riser, paths), the waterline (pale shallows, foam rim), the town's reflection streaks under it; no boxes or balls
  (OA_WALL shore counts 0). The town is the Meshy pieces' -mini copies (build_place.py `mini`: hall 700, shell 500, tree 500
  tris, 256 px colour; +85 KB) in rows along the curve (court-paint.ts buildShore, OA_SHORE), stood upright against the wall
  (lake-wall frameAt `upright`: from below, real standing houses showed only their roofs), lathe cypresses.
- Water: deep teal foot to turquoise to a pale sunlit band; palette-knife patches; slow streaks; sparse soft glints; wakes as
  fine anti-aliased V lines (fwidth) travelling with the riders.
- Great tree: court-paint.ts reshadeTree (three reds by height and lumps, a normal bent round the canopy's flattened mass,
  indigo trunk, shade leaves deep crimson, a little self-light) + 190 painted leaf-cluster cards + 40 petals falling.
  Bells: less metal, a warm sheen (no env map in the court).
- Beds: court-paint.ts paintBeds: leaf mounds, fern and broad-leaf cards, blossom cards in drifts of pink / white / coral,
  a few spikes (one canvas atlas, all instanced).
- Old props (first view): the "orange post" was court-place's own gallery people (108 capsules) standing at the origin
  until the first tick (captures never ticked): now placed at build. The "tan ramp" was the arch's feet below the first cut
  box: cut (cream only). The pale bars are the finds' beams (src/kit/finds.ts, data src/worlds/first-words-finds.ts
  west-plaza and east-nook): finds.tick() thins them to ~2 px each frame; captures never tick, so stills show them 1 m wide.
  In play they are threads. Not mine. The grey robot bin is painted-life's loop-bot (src/painted-life.ts: AN3/PM3): needs its
  owner. The bell frame (court-kit kit-bell-frame: a beam on two bellbrass sign posts, data BELL_FRAME_PLACES in
  first-words-court-kit.ts): keep for now (the story's bells); restyle by hanging the bells from the tree is possible in my
  data but changes where the story's bells hang: not done.
- Isles: six more over the north-east at three sizes (20-52 m), painted rock self-lit a little and hazed with distance.
- Halls: two brought closer and larger (84 m at [-56, 14, -42]; 80 m at [6, -26, -72]).
- Moods: `&mood=dusk` gave morning because story.ts (line ~2278, the attack's drain) calls moodForce(null) every frame in
  the court, releasing any forced mood. Not mine. The probe pins a mood (`--mood <name>`, oa1-look.mjs). There is no night
  mood in this game (moods: morning, afternoon, dusk, drained).
- Lake wall dims with the hour (uLight = mood sun intensity / 3.4): dusk and drained no longer show a noon-bright wall.
Measurements (second pass, RTX, 844x390 High, capture): wall share first view 15.5% (31% of the right half), water view 45%.
GPU median oa=1 10.2 / 9.58 ms vs oa=0 9.09 / 9.57 ms (alternating; about +0.6 ms; this machine read ~9 ms for both today,
6.7 ms in the first pass: another job on the card). Tris +386k (shore 264 houses, 4 halls, 334 trees, 250 cypresses; beds 620
blossom cards). Download: +85 KB minis, props/place 5,157,648 bytes.
Stills: quality/oa1/after2 (8 spots x 2 sizes), after2-dusk, after2-drained (live, mood pinned), film2 (board 2 = t0013).
Next (not done): the town still reads as pale pebbles from below, not houses with windows (it needs real facade cards or a
bespoke 'facade' mini facing down); NE isles' rock is grey-lavender faceted Meshy texture; the tree's lower canopy still
has shard silhouettes; the loop-bot, bell-frame posts and finds beams are other owners'.

## Third pass (supervisor, after commit caf0d45)
Done:
1. Shore town: court-paint.ts facadeGeometry (two variants, ~70-80 tris each, made in code: no download): a folded cream
   front, a coral roof edge arched over it (the instance colour tints the roof only), 3 lit warm windows and a dark one, a
   dark door; facadeMaterial lights the windows and hazes like the wall's far things. buildShore lays 85% of houses as
   facades (OA_SHORE.facade) in terraces of 3-7 (OA_SHORE.terrace) with gardens of 28-70 m of trees and cypresses between;
   lower rows stand a little proud of upper ones.
2. Tree: OA_TREE_LOOK.skirt 140 cards along the canopy's lower edge and rim (rim in the canopy's reds, the lowest in
   crimson-violet OA_TREE_LOOK.under), 26 sunlit coral/tip leaves hanging through under it; the canopy material's underside
   (below centreY-.14 in model units) shades toward the crimson-violet.
3. Isles: court-paint.ts warmRock (texel lum -> violet shade / rose / cream, red texels kept, self-light .55, dark lit
   parts pulled toward violet); four isles flipped (PlacePiece.flip; at = their lowest point, tree tips) hanging from the top
   of the first and north views at ~70, ~100-150 and ~220 m.
4. Water side: buildRail (OA_RAIL): a wooden rail at x 8.95 from z -3.5 to 6.4, top 0.95 m above the floor (y 1.08), mid
   rail at .5, posts every 1.65 m, no post inside the lean stretch. The promenade's green shrub in the stretch is cut
   (OA_RETIRE.cut 'the shrub at the lean spot'). Behind the rail stands the promenade's cream parapet (painted-promenade,
   not mine), about as high: the wooden rail runs along its top.
   LEAN SPOT: position [8.5, 0.13, 0.4] (feet on the floor), facing +x (yaw pi/2 for a model whose front is +z: toward the
   wall of water), clear stretch z -1.7 .. 2.5 (4.2 m), rail top y 1.08.
   Lake: buildLake (OA_LAKE): a painted calm sheet at y -56 (4 m above the cloud sea's crowns: nearer, the sea's skip test
   let it through), x 9 .. 108 (to where the wall's bend rises through it), z -600 .. 600. The wall now writes its depth
   (OA_WALL.depthWrite, new LakeWallOpts.depthWrite) so the cloud sea no longer paints over its lower part: from the court the
   wall comes down to the lake with no cloud band. The cloud sea stays west, north and south. The lower town's city pieces at
   x 9..45 (kept by OA_CITY_OUT.east 45) now stand over the lake, not over cloud.
5. Bed blobs: they were my own bed mounds (pick: oa-bed-mounds); now smaller (x.78), darker (moundShade .55) and coated in
   7 leaf-cluster cards each (oa-bed-leafcoat).
Probe: oa1-look.mjs --unproj (world point along a screen ray), spots lake (from the lean spot) and over (overview).
Measurements (third pass, RTX, 844x390 High, capture): GPU median oa=1 10.22 / 10.53 ms vs oa=0 9.63 / 9.24 ms (alternating,
about +0.9 ms; the card read ~9.2-9.6 for oa=0 as in the second pass). Tris +315k over oa=0. Download added: 0 (facades,
rail, lake made in code); props/place still 5,157,648 bytes. Wall share: first 17.3% (34.7% of right half), water 49%.
Shore: 286 facades, 46 shell houses, 2 halls, 386 trees, 185 cypresses. Stills: quality/oa1/after3 (first n e s w high up water
lake, 844 and 1920), after3-dusk, after3-drained (live, pinned), film3 (board 2 = t0013).
Still furthest from the paintings: (1) the tree's close silhouette (n view at 1920) is still hard red-violet shards, the cards
soften only the rim; it needs its own card canopy or a re-made mesh; (2) the lower town pieces standing in the lake (old
navy-roofed houses, pink ball trees, x 9..45) are the old style and are what one sees from the lean spot; (3) the hanging isles
still read lavender in their large shaded faces, and the near court's ground and props (grey paving, navy banners, kit posts)
keep an older palette than the paintings'.

## Fourth pass (supervisor, after commit 4298b0f) — done, stills in quality/oa1/after4/
1. East 9 (OA_CITY_OUT). Path check: Zip's start, the Warden's stage, the inward way/pool/seal (x 2.5, z -19..-63), Blossom (0,48)
   and the end walk need no piece at x>9; the only Blossom link was the south step's bridge [20,-30,44]->[8,-7,50] (visual).
   Gone: north step [30,-27,-50], foundry and its step [19,-21,-50], east step [36,-22,-8], south step [36,-30,42] + bridge, north-mid
   dome [20,-42,-92], north-far spire [22,-66,-146], moorings, kites and drones with x>9. (A city-life craft 'city-craft-a' still
   flies at about (55,10,34) in the lean view: city.ts, not cut.)
   Water life: the flat lake (y -56) is too far below to show past the parapet; what reads as the lake is the wall's own lower water.
   So OA_LAKE_LIFE puts 3 boats (20 m, coral/cream sails, a person aboard, an 80 m soft V wake each, drifting, broadside) and 2 garden
   isles (green mound in a cream stone ring, red tree crowns, people) on the wall via wall.frameAt; u .473 = straight out from the
   rail (z = -120 - (u-.5)*4200). Lake shader: wall light near the foot and warm town streaks mirrored.
   Lean spot still: oa1-look `lean` = eye (6.0, 1.73, .8) toward (200, 22, -6) (behind AN4's two rail people).
2. Canopy: reshadeTree uOaHide (on the near tree's own cloned material) discards the Meshy canopy: above model y .25, red texels and
   anything outside a cone round the trunk (limbR .14 + .45 per unit up). Painted canopy: 11 soft masses (instanced icosahedra,
   dark crimson vertex colours) + 1500 blossom-cluster cards in the three reds over them (sunlit top, crimson-violet under). Old
   court tree's 'leaf-cards' within 9 m hidden. Hangers off (hang 0).
3. Palette (court-paint.ts restyle, re-checked each tidy since materials get swapped after load): paving = flat meshes of the court
   root and painted-promenade (15 materials); banners ('banners' group + BannerCloth, 11) navy->teal, red->coral, light->cream;
   kit_bellbrass mixed .42 toward cream; sign_post + canopy_post instances slimmed .7 across about their own feet; vines up both
   bell-frame posts.
4. OA_ISLE_ROCK shade #b483ac, mid #f4c2b2.
Supervisor additions: lake shader error: farPatch uses its own varying vLkFar (no vViewPosition anywhere), program key carries the
wrapped hook; the lake no longer declares vViewPosition. Old shrubs: painted-promenade's instanced icosahedra hidden (2 meshes),
OA_SHRUB_SPOTS bushes (paintBeds rounds) in their place except the lean stretch. Bench: OA_BENCH, cream stone arc round the trunk,
seat middle (-5.92, .88), top .45 m (y .58), facing out from the trunk = face .21 (court-acting convention), no collider; AN4's
floorB still sits on the floor at (-5.45, -.45) until AN4 moves it.
Measurements (RTX, 844x390 High, capture, PM2 morning view, alternating): GPU median oa=1 10.15 / 9.89 ms vs oa=0 9.20 / 9.08 ms
(+0.8..0.95); tris 1.21M vs 0.91M; 0 page errors in every run. Wall share first 17.3% / lean 68.7% (844).
Seen and not mine: a translucent vertical gold column over one of AN4's people (rail z 1.65 in the lean view; by the tree in the
first view); the "Bakery wing" red-blue fin and the red-white pinwheel kite by the tree; the west planter's teal leaves with
magenta hexagon flowers; a ring of dark strokes in the sky in the water view (not pickable).

## Fifth pass (supervisor, after commit 0ae32fc) — done, stills in quality/oa1/after5/ (+ after5-final, live 70 s)
1. Great tree from below: new `crownMat` (court-paint.ts) for the crown cards: the atlas's dot stipple is flattened (`dotLift` .72),
   emissive glow lit as if the sun passes through (`glowThrough` toward OA_TREE_LOOK.sun, plus rim and from-below terms); cards in
   three shells (inner ones darker), the icosahedron bodies shrunk to .72 and darkened to crimson so no smooth body shows; under
   '#c4343a'. Spot `under` (-5.6,1.6,-2.4) looking up and out at the water. Reads crimson-coral, no plum slab, no dots.
2. Trunk and roots: trunk tint '#8e5a52' scaled by luminance (warm wood, violet only in shade); roots past r .3 sunk below the floor
   in the vertex shader (reshadeTree, only in the new court). Spot `sit` (-2.8,1.5,2.2)->(-6.2,.4,-.7) shows the seat and the floor
   flat and clear. AN4 spots to keep clear: seat sitter (-5.92,.88) facing out from the trunk; ground sitter (-4.65,1.15).
3. Paving: restyle 'paving' now paints in world space: broad cream patches (cream/cream2), sand, paler 1.4 m slabs (hash > .86),
   violet only in the joints/very dark texels, self-light .14; saturated texels (the red path) kept.
4. Shore shells: OA_SHORE facade share 1 (the grey hazed hall/house shells are gone; facades 346, houses 0, halls 0).
5. Toy-style leftovers (court-place restyleAll, new court only; oa=0 keeps all):
   - 'city-life:city-craft-a/b/c' (old flying craft over the lake): hidden.
   - 'city-kite-lines' (lines of the cut kites), 'garden-envelopes' and the half-garden LineSegments (dark strokes in the sky): hidden.
   - 'garden-birds' (half-garden swallows): kept, coloured cream '#fff3e4'.
   - NOT FOUND YET: the ring of dark strokes over the lake in the water view (upper right) is still there in the live after5-final
     still; it is not a Line, Points or Sprite, does not move, and is not the birds. Next: pick it with --pick2 at about (.8,.3).
   - 'First loaf · festival canopy' (the red-blue "Bakery wing" fin; a story/find prop, not mine): restyled with the banner palette
     (restyle now runs after color_fragment for banners). Still reads as a red/navy fin from below — candidate to hide if you agree.
   - west parapet planter (court group mesh colour 2a766b, magenta blooms) and 'half-garden' planting (the big teal-leaf planter left
     of the first view): `restyleFoliage` turns teal leaves to the beds' greens and magenta blooms to coral/cream.
   - pinwheel kite on the west planter (vertex-coloured court mesh at about (-4.2,1.8,5.6)): hidden (OA_PALETTE.hideAt).
   - restyleFoliage is guarded twice (material flag and a check of the shader text) after a 'uOaFoG redefinition' error on a
     mid-pass build; fresh builds since show 0 errors.
Measurements (RTX, 844x390 High, first spot, --time 1, alternated): oa=1 9.48 / 9.69 ms, oa=0 9.18 / 9.34 ms (+0.3 ms); tris 1.17M vs 0.91M.
Wall share: first 17.3 %, water 54.6 %, lean 69.2 %.
Still furthest: the lit floor reads cream at 1920 but still cool grey-lavender at 844 in the shaded left half; the fin; the tree's
crown silhouette from the first view is still a dome; the shore town reads as a flat facade sheet close up.

## Sixth pass (supervisor, after commit cce8cb5) — stills in quality/oa1/after6/ (sheets: sheet-way-844x390.png, sheet-court-844x390.png)
A1 ring of dark strokes: found by bisecting the scene in the water view (probe spots wx1..wx11, tb1). The court's old unnamed group
   (r0) holds it: child 187, an old world.ts tree() group at about (6,3,4) whose 'leaf-cards' are hidden, so only its dark bark tubes
   (colour 806069, sunlitBlossomBark) show; seen from the court they read as a ring of bars over the lake. Rule in restyleAll: an r0
   tree group whose leaf-cards are hidden goes whole (userData.oaBare). Not a story piece. Also hidden: r0 child 55, a far group of
   pale discs about 230 m out (OA_PALETTE.hideSky). Wrongly suspected and removed first: my own two lake garden isles
   (OA_LAKE_LIFE.isles now []; their mounds and crowns did not show on the wall's curve).
A2 'First loaf · festival canopy' hidden (OA_PALETTE.hide).
A3 shaded paving tinted rose (paving shader at opaque_fragment, OA_PALETTE.paving.shadeWarm [1.14,.97,.95] where lit/albedo is low).
B4 spots (probe): dark, door, gap, land, pool, rim, seal, beyond, each with -b looking back (pose at the stop, play pitch and zoom).
   Per stop (844x390):
   - dark (1.7,-3.4): this world (court beds, banners, bells, wall right). Back: same. Good.
   - door (2.5,-9.6): court edge; ahead the pale-lavender old spire quarter and statue towers (left), the hanging skyship over the gap,
     the red-fin hall (fits). Back: court, good.
   - gap (2.5,-13.6): skyship overhead (old toy), sign posts, the old lavender towers; back: the court's edge was a navy slab (now stone).
   - land (2.5,-21.6): isle ground was a blurry photo texture (now warm rock); wall right, waterfalls; old pale towers left.
     Back: court floating as a plate; blue glass towers below right (old city, not found by pick: not city_body, not r0).
   - pool (2.5,-27.4) / rim: pool, hall, wall in view: closest to the paintings on the way. Back: as land-b.
   - seal (2.5,-40.2): seal disc, hall; back: blue towers, the play's own navy door box (inward-door, 7d6a8a, the play's; left).
   - beyond (2.5,-50.5): camera inside the seal ring (not a useful stop before the seal opens).
B5 done: the free isles under the way (materials city_gen_isle-s/-m, also city_body) in warm rock (OA_PALETTE.wayRockLook);
   the court's old navy edge box (r0, 203448) recoloured warm stone. Not done: new planting/banners on the isles (the play's marks and
   things stand on them; a bed system at isle height is needed), the blue towers, the skyship, the pale spire quarter.
B6 order (furthest first): land-b/pool-b/seal-b (court as floating plate, blue towers, empty cloud below), gap (skyship, old towers),
   land (pale towers left, pink-lavender shade on the rock), door, seal, pool/rim, dark.
Measurements (RTX, 844x390 High, --timeat land-b, alternated): oa=1 median 16.67 / 14.95 ms (p25 11.56 / 11.06), oa=0 18.32 / 15.56
   (p25 10.76 / 10.49): the medians are noisy here (p90 20-25 ms at this stop for both); by p25 about +0.7 ms.

## Seventh pass (supervisor, after commit ccf32d8) — stills in quality/oa1/after7/ (+ after7-warden, after7-gate, timings after7-t*/g*)
1. Court seen from the isles: `buildCourtBody` (court-paint.ts, data OA_COURT_BODY): a 30 m rock cone under the rim, flat-shaded
   facets painted cream/rose/violet by the sun's side and depth with strata; six roots through the west side under the tree; two
   falls off the east rim (where the canal runs out); 90 hanging planting clumps with blooms on the lip. (First build drew the cone
   inside out: winding fixed and DoubleSide.) From land-b/pool-b the near isle hides much of it; the lip and the rock's top show.
   Blue towers: bisected from pool-b (spots pbset, pb1..pb6): hiding 'city' removed them; they are the city's west district
   ('city-district:west', below the way): hidden in the new court. A smaller one further off (another district) remains.
2. The play's dark veil (play.ts darkVeil: a box with a ShaderMaterial; uClear fades it when the dark is solved): found under the
   'play' group by its uClear uniform and its BoxGeometry, and only its shaders replaced (`restyleVeil`): stone in shade with soft
   courses, an arch on each end (dark within, the far end faintly warm), three arches on the sides, vines and blooms hanging from the
   top, a leaf canopy on the roof. Its box, place, uniforms and fading stay the play's. (A first build used `half`, a reserved word
   in GLSL: renamed.) Seen with &run=warden after ~85 s.
3. The hanging ship over the gap: 'skiff' (Prop_skiff in the old 'speech-puzzle' group). Not referenced by first-run.ts, play.ts,
   opening-film.ts or film/*: hidden in the new court. Spire quarter: 'city_rock' and 'city_stone' added to the warm-rock list
   (wayRock) with 'city_body' (all districts).
4. Gate isle (&run=gate, ~10 s): there were the old lawn ('island-top', textured grass with a sand path), the toy arch
   (Prop_gate_arch: Stone/Brass/Ivy/Flowers/Glow; the play's gate, kept), a face board on the arch's top (two small groups at
   about (0,3,46), dcc6a2 board, c6fbef/0e3a44 eyes), purple lollipop trees and shrubs (Leaves_TwistedTree / Leaves_NormalTree),
   boulders, a pool and a fall. Done (OA_GATE_LOOK): lawn paved in the court's cream stone (paving restyle with keepSat past any
   colour; first build passed ints to smoothstep: fixed), the trees and shrubs to coral and cream (restyleFoliage), the face board
   hidden. restyleAll now also runs every 30 s, since the Gate isle and the way dress after the first 20 s.
5. Isle shade: warmRock takes an optional shadeWarm (the court floor's tint) at its opaque_fragment; the way rock uses [1.12,.98,.90].
6. Cost at the Gate: first timing there +4.4 ms (court-place drawn from 50 m off). Bisected in the page (gatecost.js): beds, petals,
   vines, bells, stalls, rail, the gallery people and the lake cost ~3.7 ms there for nothing visible. OA_FAR: past 32 m from the
   court centre those court-place children are not drawn (restored on return). After: calls 412 = oa=0's 412.
   Lawn: first pass made it all one sand tone (keepSat past colour); now keepSat [.25,.45] so the path's colour stays.

Measurements (RTX, 844x390 High, GPU timer, oa=1 vs oa=0 alternated; machine noisy, p90 up to 16 ms both ways):
- pool-b: median 11.34/11.15/11.47 vs 11.44/12.88/11.48; p25 10.56/10.37/10.84 vs 10.90/11.77/10.31. No measurable cost.
- Gate (after OA_FAR): median 9.07/6.56 vs 7.45/5.81 (+1.6, +0.75); p25 8.81/5.34 vs 7.27/4.13 (+1.5, +1.2). About +1 to +1.5 ms,
  at the budget's edge; two pairs only, noisy. Remaining difference is mostly the wall of water itself (no-wall -1.4 ms there) and
  0.3 M more triangles (the court seen from behind).
- Soak 70 s on the final build: 0 page errors.

Seen, still open:
- The court body shows under the plate from land-b/pool-b (rock falls away, lip planting, falls); still reads small against the
  isle in front; one blue tower (another district, right of seal-b) remains.
- seal-b: a large flat violet box at the right is the play's 'inward-door' (inward-way, play group, about (0.3,1.8,-44.7)); new since
  after6, not mine, left alone. door-b (warden run): a navy box with a white frame left of the veil is also a play prop, left alone.
- The veil reads as a pale stone arcade with a dark arch and hanging vines (door-b, dark, dark-b), no longer a slab; still too pale
  and flat on its long faces; the far end barely reads.
- Gate: cream ground, coral/crimson trees, face gone; the ground reads as sand rather than paving; hedges still dark green.

## Eighth pass (supervisor, after commit a1bb82c) — stills in quality/oa1/after8*/ (after8, -dark, -clear, -gate; timings -g*/-d*)
New file src/city/way-dress.ts (mine): buildGateIsle, buildArcade, restyleDoor; data OA_GATE_PLACE, OA_ARCADE, OA_DOOR_LOOK.
1. Gate isle (isle centre (0,48); arrival: first-run toGate sets Zip at landing-(1.2,1.4) facing the arch): a path of cream setts
   (instanced) with a red runner and gold edge from the landing to the arch, widening to a forecourt for the last 2.5 m; kerbs;
   folded-stone beds with the court's painted flowers along the path; beds on the old hedges' own footprint (hedge boxes hidden,
   colliders untouched); eight round beds about the rim; four crook lamp posts with lanterns; two banners (red, teal, the bell) at the
   arch. Old 'shrub.*' dressing hidden. Drawn only within 42 m of the isle (tick on the camera). First build: runner z-fought the
   setts (raised), beds too sparse (more flowers and rim beds).
2. Dark way: restyleVeil now draws only darkness (deep violet, darker at the heart, a faint warm far-end glow on the end faces; no top,
   no bottom; alpha x (1-uClear) as before). buildArcade (from PLAY_PROBLEMS' dark block, read only) builds real geometry round it:
   two side walls with three round arches each, a low wide arch on each end (end piers wider than the box so its edges never show),
   a roof slab and cornice, a leaf canopy and blooms, 16 hanging vines; a shade plane on the floor; inside surfaces darkened by the
   play's uClear each frame (inside .32 while dark, .82 after); stone fades (ordered dither, 1.0-1.5 m) near the lens; no colliders,
   noCameraBlock. Seen with &pf2=lost (dark) and &pf3=inward (cleared: a lit arcade).
3. Doors: restyleDoor finds 'warden-door' (play.ts) and 'inward-door' (inward-place) by name and swaps materials by their old
   colours (planks texture for the leaf, cream stone for posts and lintel, brass for bands, latch, knob); adds a round stone head
   with a wooden tympanum over the lintel, brass straps both sides, a ring pull and plate, a latch bar on the court side that lifts
   as the warden's door begins to open (reads the leaf's rotation only), a keeper and a stone sill. No logic, size or motion changed.
4. Blue tower: city:south:city_glass hidden (its cream stone frame stays). Spire quarter: city_rock is warm-rocked (picked: oaRock
   true) but reads lavender at 150-250 m through the sky haze; not changed further (the haze is the mood's).
5. Lamps' and banners' fixed parts merged by material (3 draws for ~30): calls at the Gate 463 -> 440 (oa=0: 412).
Measurements (RTX, 844x390 High, GPU timer, alternated; the machine noisy, one oa=0 Gate run was void: 41 calls after a WebGL
context failure in the run before):
- Gate, final build: median oa=1 10.39 / 10.56 vs oa=0 9.87 / 7.51; p25 9.91 / 9.52 vs 8.30 / 7.25. Before the merge: oa=1 10.51,
  7.60, 10.78 vs oa=0 9.25, 8.63, 5.84. Taken together about +1 to +2 ms: likely over the +1.5 ms budget; not trusted to 1 ms.
- dark (&pf2=lost): median oa=1 6.57 / 9.14 vs oa=0 8.05 / 7.88; p25 5.87 / 8.00 vs 7.74 / 7.73. No measurable cost.
- Soak 70 s on the final build: 0 page errors.
Still open: the veil's face inside the near arch reads as a flat violet panel (the arcade frames it); the arcade's outside is plain
stone (no courses or carving); the Gate's ground off the path is still sand; spire quarter lavender in the haze; the Gate's cost.

## Ninth pass (supervisor, after commit 6a9b006): stills in quality/oa1/after9*/ (after9, -gate, -dark; sheets after9/sheet-before-after-{844x390,1920x1080}.png)
The supervisor stopped the pass at about 10:40 because the PC was out of memory. No more game runs were allowed, so measurement and the soak are missing.
Built (tsc clean):
1. Lamps → lights held in the air (way-dress.ts `airLights`, data `OA_AIR_LIGHT`). Each light is a hot core, a slowly turning ring of
   the town's glyphs, a soft ground ring with a glyph row under it, and a slow bob and tilt. Three instanced draws per set.
   - Gate: these replace the crook posts at `OA_GATE_PLACE.lamps`.
   - Court: the visible `kit:lamp:*` instanced meshes are hidden and a light is placed at each of their instance positions (court-place).
   - Banner poles are kept; their merge is now banners only.
2. Red runner → a path of the world's own making.
   - Gate: `lightPath` is an inlaid band of setts with a glyph inlay. It brightens toward the arch and has a slow pulse travelling that way.
   - Court: the red was painted into the old floor's texture. The paving restyle (court-paint.ts `restyle`) now turns those saturated
     texels into a band of pale stone, with gold light at its painted edge. The band brightens from z 10 to z -12 (toward the arcade
     and on north) and the pulse travels north (`OA_PAVE_T` ticked from court-place). The separate overlay first tried
     (`runnerInlay`) was taken out again.
3. Leftovers from pass 8:
   - the veil's end faces paint five receding arches and a small warm far arch (seen in after9-dark);
   - the arcade stone has dressed courses, joints, a darker plinth and a rose top;
   - the Gate plaza is concentric rings of setts within r 10.1 (the sand is gone, seen at the Gate);
   - the Gate isle has its own rock body (`OA_GATE_BODY`);
   - the court body is bigger (rx 11.6, rz 13.4, depth 40);
   - `fogWarm` warms the far rock in the haze (spire quarter less lavender).
4. Reviewer items (AV2):
   - halls are varied by `varyHall` (blade and glaze tint, scale x/y per hall, `OA_HALL_VARY`);
   - the shore facades and trees are jittered and scaled;
   - the rider wakes curve and fade sooner;
   - each bed has a soft shadow under it (`bedShadows`) and spill (leaf and bloom cards leaning out over its edge);
   - blossoms are thicker (a second upright card each);
   - the round pads at the Gate (`rounds`) and the court shrub spots are denser;
   - each hanging isle has a rock body under it (`hangingRock`, one instanced draw).
Seen running (RTX, High, both sizes, 0 page errors in the still runs):
- Court and door: the runner is gone and the floor reads as pale stone (p9b, after9).
- Gate: setts plaza, light path, and air lights where the posts were (p9a-gate, p9b-gate, after9-gate).
- Dark state: the veil arches and the coursed arcade (after9-dark). The 1080 still of that run looks under-dressed, probably taken
  while the machine was failing; the p9b-lost stills are dressed.
Not working or not seen:
- The seal's big hall still shows the original red blades and yellow glaze (after9/seal-1920x1080). Either `varyHall` does not reach
  that model or it is not an `oa-hall`. Unresolved.
- In the dark state a red strip still shows on the floor at the arcade's foot (after9-dark): paving not under the restyle.
- A bright yellow drum at the court's water channel in the first view is not mine (it appeared between pass 8 and this pass; AG1?).
- The isle rock bodies, the curved wakes and the hall variation were not checked close up.
Measurements: none valid. WebGL context losses from about 10:20 were the machine, not this code, and an oa=0 run on this build
then also failed. The only numbers are one Gate pair taken during the trouble: oa=1 median 8.51 ms / p90 15.75 / 379 calls, and
oa=0 7.05 / 7.46 / 309 calls. The 309 calls suggest a partial load, so the pair is not trusted. Then one oa=0 first view at 10:39:
9.54 ms median, 439 calls. No oa=1 first view. The soak was not run. Added draws: about 3 per set of air lights (court and Gate),
1 Gate plaza, 1 Gate light path, 2 bed-shadow sets, 1 isle bodies, plus the Gate body group. The court lamps' own draws are hidden.

## Tenth pass (supervisor, after commit 36b3760): stills in quality/oa1/after10*/ (after10, after10b, after10c, -dark)
Memory at the start: 29.1 of 54.6 GB committed (25 GB headroom).

Measurements (RTX 3060 Laptop, ANGLE D3D11, High, 844x390, GPU timer, fresh browser each, alternated):
- First view, this pass's build: oa=1 median 9.34 / 8.81 ms (p90 16.97 / 16.78), 446 / 445 calls; oa=0 9.26 / 9.65 (p90 9.67 /
  13.12), 435 calls. On the pass-9 build: oa=1 9.94 / 9.49, oa=0 9.84 / 9.28. No measurable cost.
- Gate. `run=gate` no longer reaches the Gate since AG1: the run stays in the court. The probe now stands him at the run's landing
  by pose (spot `gatepose`, the old notice boards present because the run's clearing does not happen).
  - This build: oa=1 11.90 / 11.66 ms (600 calls), oa=0 10.12 / 11.04 (624 calls).
  - Pass-9 build: oa=1 11.65, oa=0 10.75 / 11.12.
  - Taken together about +1.0 ms: within the +1.5 ms budget, so nothing was cut.
- Soak 70 s: 0 page errors (on the build before the last floor fix; the final soak is in after10c-soak).

Court runner.
- The red was never in one place. A narrow strip mesh of the old floor (box x -2.4..4.2, z -12.1..10.3) carried it in its vertex
  colours, after the paving code ran. That strip is now hidden and drawn again as the Gate's inlaid light path (way-dress.ts
  `courtLightPath`): pale setts in staggered rows, two edge lines and the glyph inlay from the Gate path's own canvas, a glow at the
  edges, brightening north, the pulse running north.
- The rest of the red, beside the strip, showed through from one of the old floor's stacked coplanar painted layers (tint d6c1a1).
  With that layer hidden the stone below shows. Why that layer draws red is not understood: its texture has no red and its program
  carries the paving code. The layer is now hidden by tint (`OA_LIGHT_PATH.redLayer`).
- The dark-state red strip at the arcade's foot was the same strip; it is gone in after10b-dark.

Seal "hall". The red-bladed, yellow-glazed building beside the seal is not one of our halls. It is the flight school
(src/city/flight-school.ts, painting 34's red ship, vertex-painted; 'Three wind catchers', 'Sun galleries'). It is repainted once at
run time from court-place (way-dress.ts `repaintFlightSchool`, `OA_FLIGHT_LOOK`): each catcher takes one of five reds (crimson, rose,
coral, wine), and each run of glazing is pulled toward cream, sky or blush. Seen at the seal (after10/seal-*). It still fills the
right of the seal shot: moving it is a placement question for its owner.

Yellow drum at the making place: present with oa=0 too (after10-f0a time view), so it is not ours.

Seen for the first time:
- The isles' hanging rock bodies (after10/isles-1920x1080: a violet cone under an isle).
- The curved, shorter wakes (water, lake).
- One court air light, through the arcade arch (after10b/lamps-*). The second court light was not found in a still (lamps2).
- Shore jitter: the wall town reads less even in water-1920, but not checked closely.
Final state of the tenth pass:
- after10c, built 17:27 with every change of mine except the last emission tone-down, is fully dressed. The red is gone from the
  court and the door at both sizes; before/after sheets are after10c/sheet-runner-before-after-{844x390,1920x1080}.png. Dark state
  (after10c-dark): no red at the arcade's foot. Soak 70 s on that build: 0 page errors.
- After 17:30 the path's light was toned down (it washed Zip out at the door at 1080) and the sett joints softened. The builds that
  include this (after10d, after10e, the latter after a 20 s live wait) come up mostly undressed: no court people, no great tree, an
  older island under the seal, the flight school without its repaint. That build also takes in other workers' uncommitted edits made
  at the same time (src/main.ts, play.ts, the new kit/program-gate.ts and others). My only change since after10c is two constants in
  the light path's shader, which cannot remove people or the tree, so I read this as their work in progress, not mine. Not proved.
  Soak on that build: 0 page errors.
- A small red patch is still visible at the very bottom-left edge of the first view in after10d/e; another floor layer, not chased.
