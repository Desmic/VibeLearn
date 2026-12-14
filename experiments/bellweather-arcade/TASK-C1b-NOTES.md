# Task C1b notes: the city stops looking like toys, and rises around the court (behind `?city=1`)

Brief: `docs/briefs/task-C1b.md` (repo root). Branch `c1b`, worktree `/tmp/claude-0/wt-c1b`, scratch `/tmp/claude-0/C1b/`,
lock `/tmp/claude-0/game.lock.1`. Start: C1's merge (build b-137f5d00f1da), frozen at /tmp/claude-0/C1b/build-before/out.

## Hero buildings: five lines each (written before modelling)
### Bell-foundry (`city-hero-foundry`)
- For: casting the town's bells; a bell is said into brass here, and the pour is the moment the word sets.
- Who: the founders (bell-sayers in scale aprons) and a crane-keeper on the gantry.
- Silhouette: a long low saidstone hall under one swept roof that climbs at its right end into a tall bell-flared kiln stack
  (a held note), with a lean-to yard on the left; asymmetric, low-wide then tall.
- Focal: the great bell being poured, seen through the 7 m casting arch: a crucible tipped on a brass gantry, a stream of
  lumen gold falling into the mould in its pit, the pit's glow on the arch's reveal.
- Eye enters: at the casting arch's glow (the frame's one warm accent), then up the stack.
### Sign-works (`city-hero-signworks`)
- For: making and re-reading the town's signs; new panes are tested on the rack before they go up in the streets.
- Who: sign-keepers and glyph-cutters; a reader on the rack's walkway.
- Silhouette: a narrow, tall workshop of three stepped bays whose curved roofs climb left to right, with the open grown-alloy
  sign rack standing proud of the facade like a tall easel, taller than the house.
- Focal: the moving panes: five dark panes with live glyph lines sliding slowly up and down the rack, out of step.
- Eye enters: at the rack's top pane, then down the panes to the shop's arched door and its awning.
### Market hall (`city-hero-market`)
- For: the district's market, under one roof; the stalls open on all sides.
- Who: stall-keepers (the Baker's cousins), porters with handcarts, everyone.
- Silhouette: one long weft-and-brass ribbon roof like a wave lifting off the page, curled at both ends, on bell-flared
  alloy columns over a saidstone plinth, with a lantern cupola at its crest off-centre.
- Focal: the lantern cupola, a bell of lantern glass glowing gold at the roof's crest.
- Eye enters: along the roof's curl to the cupola, then down into the bright central bay.
### Courier tower (`city-hero-courier`)
- For: keeping the couriers: berths where the courier skiffs dock, rest and are said back into shape (the berth plates'
  COURIER 14 and 15 come from here).
- Who: berth-keepers and the couriers themselves; a dock-hand on the top berth.
- Silhouette: a tall octagonal saidstone shaft on a bell flare, with three cantilevered berth cradles stepping round it
  (west, east, west) and a brass crown of listening horns at the top.
- Focal: the top berth with a courier skiff in its cradle, its plate lit, the crown above.
- Eye enters: at the crown and the docked skiff, then down the berths.
### Home-stack (`city-hero-homestack`)
- For: homes stacked high where ground is short; five dwellings, each its own shape, sharing one stair.
- Who: families; a gardener on the roof.
- Silhouette: a tall stack of offset dwellings (wide, narrow, wide, narrow), each a little turned, with ribbon balconies
  and a spiral stair on one side, crowned by a roof garden and a blossom tree.
- Focal: the rare-word balcony near the top that curls out like a spoken vowel, with the tree above it.
- Eye enters: at the curling balcony and the blossom, then down the lit windows of the stack.

## Done
- A (checkpoint 1): hero_parts.py (rounded-plan volumes with chamfers, facade slabs with real openings: reveal, pane at
  70% depth, sill, frame band, keystone, brass mullion grid; awnings that bow; brass bell feet; great columns; violet
  curl roofs over brass ribs; rails, balconies, horns, signs, lamps); five hero scripts (foundry 18.7k tris, sign-works
  10.7k + pane, market 18.5k, courier 24.0k, home-stack 14.2k), each looked at alone (`--close`, /tmp/claude-0/C1b/
  close1..close6). Runtime: city_stone/alloy/weft/glass/lumen materials, the kit's painted tiles normalised per family
  (paint.ts familyTile), the sign-works' panes as movers, `__vlCity.alone` and `.camera`, views tool `--close`, `--probe`.
- Supervisor's addition (concept sheet concepts/25-...): roofs moved to violet weft over brass ribs, brass bell feet,
  tall gridded glass; the two weakest rebuilt: the foundry (stack -> belfry with the great bell under a curled canopy)
  and the courier tower (ring galleries, glazed lantern crown, brass skirt). Comparisons: close6/compare-<name>.jpg.

- B (checkpoint 2): heroes placed (foundry 19,-21,-50 on its own step and market -20,-20,-48: V2; courier on its own rock
  14,-10,-140: in the arch from V3; sign-works and home-stack on the south-east upper terrace: V1, under the blossom);
  upper terraces upper-se, upper-ne, upper-nw, upper-w, upper-n with street lots; overhead craft lane at 26-34 m over the
  court; two upper bridges leading to the courier tower. City meshes cast no shadow (the court's walk is never shaded).
- C: street families (home, tower, rowhouse) rebuilt with street_house (real openings, floor bands, brass feet, curled
  violet roofs) at their C1 heights; bridges 16 -> 9, wider (3-4 m), deck opacity .5 -> .34; air stronger (rule 7);
  banners of weft from the terraces' rims.
- D: the court kit's kites and their lines retired behind the switch (they ran to the old painted terraces); the falls'
  mist moved down to the lowered sea (CITY_SHIFT). Skiff flight: see the report.
- Budget fix: heroes fold body->stone and alloy->brass (HERO_REMAP) so each GLB has <= 8 materials; courier trimmed to
  19,576 tris (assetcheck's default 20k budget). npm run -s check 18/18.

## Next (if resumed)
- V2 and V4 still crowded (rules 2, 3); terraces are C1's drums (no hero rock); banners barely read; no paint-over.

## Measurements (High, renderer.info, the same tool: tools/cityviews.mjs)
Before (b-137f5d00f1da): /tmp/claude-0/C1b/before/ (counts.json, sheets). After (b-50f622d55b02): /tmp/claude-0/C1b/after/.
| view (1280, morning, on) | tris before -> after | draws before -> after (switch off) |
| V1 | 958,959 -> 1,185,691 | 404 -> 453 (357, +96) |
| V2 | 505,082 -> 628,836 | 153 -> 199 (124, +75) |
| V3 | 777,910 -> 906,876 | 308 -> 362 (279, +83) |
| V4 | 626,888 -> 765,477 | 231 -> 300 (202, +98) |
844x390: V1 1,188,151 / 464 (+95), V2 631,344 / 206 (+79), V3 907,979 / 368 (+86), V4 765,753 / 302 (+98).
Geometry 32.10 -> 44.11 MB (city 16.25 -> 28.26), textures 78.25 -> 83.84 MB (city 1.40 -> 6.99: the four family tiles).
public/city 3.67 -> 8.6 MB. Switch off identical to before in every frame.

## Commits
- ab5f86f checkpoint 1 (heroes); b7f425a checkpoint 2 (placement, upper town, street, bridges, edge); final commit after.
