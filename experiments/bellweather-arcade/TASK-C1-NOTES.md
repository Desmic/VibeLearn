# Task C1 notes: the first area reads as a floating city (behind `?city=1`)

Brief: `docs/briefs/task-C1.md` (repo root). Branch `c1`, worktree `/tmp/claude-0/wt-c1`, scratch `/tmp/claude-0/C1/`,
lock `/tmp/claude-0/game.lock.1`.

## Done
- A. `tools/cityviews.mjs` (listed in tools/checks.json): V1-V4 at 1280x720 and 844x390, morning and dusk, switch off
  and on, renderer.info counts plus a scene walk of geometry and texture memory (all, and the city's share), one
  labelled sheet per size. `--frames`, `--eval` for looking around. Before sheets on b-0cf97ae9883f.
- B/C. `authoring/city/`: city_common.py (1 m, ground-centre origin, Z up front -Y, `city-<family>-<variant>`, palette
  in vertex colours with top-light, occlusion and hue jitter, five material slots, export), city_parts.py, 13 family
  scripts, build_all.py (also writes PROVENANCE-authored.json). `public/city/`: 13 GLBs, 3.67 MB (no Draco).
  Terraces 20-66 m below the rail on all sides, 3 neighbour isles (~170, ~210, ~400 m), 10 spires 40-120 m (spire
  quarter on the outlook's left horizon plus 3 in the lower town), 16 ribbon bridges of hard light (two toward Blossom
  Isle), the court's own underside (rock, roots, hanging gardens, falling cloth and light ribbons, mooring posts with
  light lines under the cradle), Blossom's underside on Medium and High.
- D. Craft on 4 lanes (one over the court's south), 10 kites with light lines, 10 lamp drones, windows lit unevenly
  (per window and per building), 45 people dots on the bridges; mild distance air (rule 7; `?cityair=0` A/B).
- F. Tiers: High everything; Medium 65% of the lot pieces, 60% craft, 256 px tile; Low 35% of lots, a third of the
  craft, no kites/drones/people, 128 px tile: the same city, the old cards hidden on every tier.
- Hooks: main.ts (1 import line; cloud sea top/base behind the switch; 1 buildCity line; 1 tick), vista.ts (2 lines:
  its old far districts are not built behind the switch). tools/checks.json (+entry).
- Checks: npm run -s check 18/18 (checkpoint 1, and again on b-137f5d00f1da); opening smoke test with &city=1: `--only opening` matches no segment
  (1 passed: no page errors); `--only title,meet`: 46 passed, 0 failed.

## Not done / weak
- E (court props at the bar) only as the underside's mooring gear and hanging gardens; no new props on the court's
  walk (colliders and walk lines must not move).
- V1 shows little of the city (the court's floor hides the lower town; only craft, kites and far tops).
- Towers read as cylinders with dots; far spires as pale columns; bridges are thin at distance.

## Measurements (High, renderer.info; full rows in /tmp/claude-0/C1/after/counts.json, before in .../before/)
| view | 1280 tris off -> on | draws | 844 tris off -> on | draws |
| V1 | 899,969 -> 958,959 | 357 -> 404 | 903,313 -> 967,555 | 369 -> 415 |
| V2 | 338,336 -> 505,082 | 124 -> 153 | 340,956 -> 505,702 | 127 -> 155 |
| V3 | 601,280 -> 777,910 | 279 -> 308 | 601,856 -> 778,486 | 282 -> 311 |
| V4 | 450,258 -> 626,888 | 202 -> 231 | 450,534 -> 627,164 | 204 -> 233 |
Geometry 18.54 -> 32.10 MB (city 16.25), textures 78.25 -> 78.25 MB (city tile 1.4; the vista's texture gone),
geometries 193-199 -> 224-230. public/city 3.67 MB; build 51.47 -> 55.19 MB.
Medium (844 morning on): V1 525k/248, V2 440k/142, V3 710k/298, V4 564k/221. Low: 427k/226, 327k/125, 576k/273, 444k/199.

## Commits
- 18e97dd checkpoint 1; 2115f7f checkpoint 2; final notes commit after.
