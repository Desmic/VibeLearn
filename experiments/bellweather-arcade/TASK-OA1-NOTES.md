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
