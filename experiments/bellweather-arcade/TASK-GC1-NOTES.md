# Task GC1 notes (the court as half garden, the townspeople by pursuit)

Brief: `docs/briefs/task-GC1.md`. Worker: Opus, on Desmic's PC, 20 Dec 2026. Tree at 5714932.

## Read
- Brief; WORLD-BIBLE section 4 (pursuits, dress, six townsfolk) and section 5 (the town court, half garden); paintings 34,
  39, 40, 42; code: facade.ts (court layout), painted-promenade.ts (pool), painted-life.ts, townsfolk-rig.ts,
  kit/body-kit.ts, worlds/first-words-court-kit.ts, first-words-city.ts, bellweather-folk.ts, first-words-opening.ts
  (MORNING_FOLK, walks, say spots), city/festival.ts, kit/water.ts, kit/kit-pieces.ts, tools/CHECKS.md (bench).
- Not read: docs/WORLD-IN-DESMIC-WORDS.md (named by the supervisor; not reached), START-HERE beyond the CLAUDE.md copy,
  THE-STORY, GRAPHICS-REVIEW, city/paint.ts, city/city.ts beyond its outline.

## Built (all behind `level=city`; A/B: `garden=0` no garden, `folk=old` the old seeded looks)
- `src/kit/half-garden.ts` (kit, game-agnostic): open stream in a curbed channel (flowing water shader, foam at the banks,
  sun glint), stepping stones, a spill from the pool's rim; reed beds (still water, reeds, cattail heads); a nest wall
  (bowed, honeycomb of hollows, nests with eggs, moss/blossom/vines on its crest, swallows that rest in hollows and fly
  loops over the court); a breath bed (curb, ferns, flowers, slow rising mist points) with a grown bench; grown arches
  (braided trunks, leaves, blossom); a living bridge; floating rocks (one with a blossom tree); a ring gate standing
  closed (stone ring, slowly turning dim film); lift envelopes (instanced translucent ribbed domes, bobbing, tethers);
  wild ridges far off. Static pieces merge to one draw per material (stone, leaf); water, birds, mist, envelopes, film,
  ridges one draw each. Returns camera proxies (the nest wall) and footprints (beds, bench) the game makes solid.
- `src/worlds/first-words-court-garden.ts` (data): where it all is. Stream from the pool's west rim NW past the wake spot
  (it is in the first view) to a reed bed by the west wall at (-7.25, 2.95); stones where the bridge walk (x 1) and the
  wake spot's walk (x -.6) cross. Water surface .15 (paving .13), curbs to ~.2: nothing new blocks a walk; only the reed
  bed, the breath bed (south wall, x -6.2..-3) and its bench are solid (corners off every walk).
- `src/court-garden.ts` (game): builds it, adds dither lens-fade to stone/leaf, camera solids, walk solids. main.ts: one
  line after the city, ticked with the frame (and in `__arcade.simulate`, so harness shots see birds/mist move).
- Trade out: `CITY_STREET_ROWS.stalls` 2 -> 0 (no market stalls in any square); the foundry's kiln-mouth glow accent
  removed. No readable trade names found in the court (tea-stall chalkboard is Blossom Isle's gate note: WC1/BL1's words).
- People: `src/kit/body-extras.ts` (kit): code-built garments/props merged into each person's one skinned geometry
  (seam of light, collarbone glyph, shade-ring, wing-cape, speaking-fork, scarf, wrist cord, lenses, moss, sash, beard,
  moustache, earrings, cuff flower) + `flyingKite` (kite and line from the right hand). `Look` gains `width`, `extras`,
  `kite`. townsfolk-rig: `setTownsfolkDress(fn)` (a seed's look when none is given), width, extras merge, kite tick.
  `src/worlds/first-words-pursuits.ts` (data): pursuit cuts and colours (bible), and who each seeded person is:
  61 baker = Maker (big, coral), 73 child = Player, 3 = wind-player (Player, white moustache, scarf, kite over the
  rail), 8 = Asker (stocky, shade-ring, sash), 14 = Sound-chaser (speaking-fork), 21 = moss-tender (Tender, shaved head,
  earrings, cuff flower), 27 = Maker, 33 = young Player (wing-cape, shade-ring), 38 = bell-singer (Sound-chaser, braided
  beard), 41 = the Made One (alloy, moss, brass lenses). Positions, lines, voices unchanged.
- `tools/courtviews.mjs` (registered in checks.json): camera places, screenshot + GPU timer per view; `--frames`,
  `--eval`.

## Measurements
- Before (5714932 tree): tsc 0; build 0; fiximports 0; check 18 run 18 passed (4 expected ✗); kittest 0 failures;
  full flowcheck (touch, 844x390, VL_RTX_OFFLINE=1, a copy of the before build) 435 passed, 2 failed (both `sayings`:
  festival unreachable, harbour-log not read): quality/gc1/before/.
- After: tsc 0; build 0; fiximports 0; check 18 run 18 passed (4 expected ✗; assetcheck counts 63 models, was 62: not
  mine, a model another worker added to public/); kittest 0 failures; full flowcheck 435 passed, 2 failed (the same
  two `sayings`): quality/gc1/after/. Only two flowcheck segments (attack, land) load `level=city`, so I also walked
  eight trips across the city court on both builds (Zip by `simulate walkTo`, across the stream, past the reed and breath
  beds, wake <-> bridge <-> arch <-> west side): all 8 arrive in both, same times bar one (2 s -> 3 s):
  quality/gc1/walks.txt.
- GPU, courtviews (RTX 3060 Laptop, ANGLE D3D11, timer queries, median of 60 frames, one fresh browser per run, nvidia-smi
  before each: 146-250 MiB, 0 %, except "after medium" which started at 910 MiB, 12 %): quality/gc1/views-runs.log.
  | view | High 1920 | High 844x390 | Medium 1920 | Low 1920 |
  | wake | 11.90 -> 12.08 | 5.58 -> 5.32 | 4.67 -> 4.75 | 4.34 -> 3.92 |
  | pool | 10.76 -> 11.11 | 6.11 -> 7.21 | 4.09 -> 3.89 | 3.96 -> 2.72 |
  | nest wall | 8.95 -> 9.09 | 6.08 -> 7.17 | 4.49 -> 4.49 | 3.47 -> 2.30 |
  | outlook | 7.53 -> 8.09 | 10.13 -> 10.20 | 4.07 -> 4.24 | 6.35 -> 6.63 |
  | rail | 10.96 -> 10.82 | 5.28 -> 5.85 | 4.99 -> 5.23 | 3.27 -> 3.84 |
  844x390 is noisy (the card idles its clocks at that load): re-runs (90 frames) before pool 6.47 / 5.97, nest wall
  3.86 / 5.97, wake 4.33 / 5.50; after pool 7.13 / 7.21, nest wall 6.99 / 6.63, wake 7.19 / 6.00. A/B inside the after
  build at 844x390 (same tool, same run order): garden=0 pool 7.21, nest wall 6.04, wake 7.56; folk=old 7.15 / 6.10 /
  6.39; both on 7.1x / 6.05 / 7.09. So the garden and the dress cost nothing measurable at these views; the ~1 ms
  before/after step at 844x390 does not follow the garden or the people switches. Not settled: what it is (clock state,
  or the before build served from a copy) - I did not chase it further.
  The garden itself: 11 draws, 42.2k triangles on High (fewer on Low: half the reeds, plants, birds, mist).

## Pictures (quality/gc1/before/views, quality/gc1/after/views; look-dev frames in quality/gc1/look)
- wake: the stream now runs across the foreground with stepping stones under the red way; a Player in a wing-cape and
  shade-ring at left; the nest wall's hollows show at right behind the tree.
- pool: the spill leaves the pool, the stream curves away; the nest wall (pale, honeycomb, nests, swallows) beyond the tree.
- nest wall: the wall stands beyond the east wall, the bell-singer (violet, braided beard) and a maker in front.
- outlook: through the arch, the stream, the south arch and the breath bed's flowers; the Made One walking at right.
- rail: the closed ring gate with its turning film on a rock, envelopes under the court's rim, hazy ridges far off.
- Short of 39/34: the water is a bright flat cyan band (39's is clear turquoise over stones, with small falls); stones
  are thin slabs, not 39's big worn blocks; the nest wall is a smooth extrusion (39's is carved, arched, overgrown,
  birds on the ledges); the arches are tubes; plants are low-poly; the ridges are smooth hazy blobs, not forest; the
  envelopes read as umbrellas from above; people are still the toy body kit (39/40: long limbs, fabric, wings of light).

## Abundance pass (part 3): listed, not fixed (time went to parts 1-2)
From the pictures, what still reads poor, plain or present-day in the court:
1. The west building's glazed ground floor with a banner reads as a present-day shop front (court-kit `wall` glazing).
2. The maroon drum building on the north strip with barred windows and a big round wheel-door reads as a kiosk/cart.
3. Paving: plain grey slabs with blue shadow strokes; no inlay, moss between stones or fallen petals in drifts (39).
4. The parapet corner shrubs (green lumps with pink balls) and the planter's big teal low-poly leaves are crude.
5. The lily pool: thick cream rim, chunky low-poly lilies.
6. The walls are plain cream boxes; 39's edge is a rail with planting spilling over.
7. People: the body kit's toy proportions and matte cloth (painting 40: long limbs, flowing fabric, wings of light).
8. Ridges and envelopes as noted above. `gpu-high-1920x1080.json` in after/views holds only the last re-shot rail and
   outlook (20 frames, after the ridge colour change); the full table is views-runs.log.

## Positions and doings vs the bible's six
People keep the spots the town already had (moving them would touch WC1's hush order, greetings and walk clearance):
the baker stays before the wake; the wind-player flies his kite at the outlook rail (as the bible says); the
moss-tender stands by the breath bed side of the court (the bible: breath garden / nest wall); the bell-singer strolls
past the bell (he does not climb a ribbon ladder: no such animation); the asker talks with the wind-player at the rail
(the bible: on a bench in a circle); the Made One walks the north strip (in daylight, not only at dusk).

## Open questions / not done yet
- Not verified: motion (birds, mist, water flow, kite sway seen only in stills), sound (none added), a person playing,
  phones. Medium/Low shown at 1920x1080 only.
- Docs not touched (brief: no docs edits).

## Next
- Done; report sent. Next steps to close the gap to 39/34 are in the abundance list and the 'Short of' list.
