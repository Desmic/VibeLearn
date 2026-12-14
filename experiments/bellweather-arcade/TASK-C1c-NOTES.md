# Task C1c notes: the city's ground, air and surfaces (behind `?city=1`)

Brief: `docs/briefs/task-C1c.md` (repo root). Branch `c1c`, worktree `/tmp/claude-0/wt-c1c`, scratch `/tmp/claude-0/C1C/`,
lock `/tmp/claude-0/game.lock.1`. Before: C1b's build b-50f622d55b02, frozen at /tmp/claude-0/C1C/build-before/out.

## Looked at first
- /tmp/claude-0/C1b/after/targets-1280x720.jpg, /tmp/claude-0/C1b/close-final/compare-all.jpg, concepts 22-25.

## Done
- tools/cityviews.mjs `--beside targets`: each view beside its target, grey pairs for V2/V4, value thirds and quiet share
  (values.json). The old `--beside hero:x,y,z,yaw` still works (value with a colon).

- A (commit ca8c431): isle family (6 variants + far copies), undersides, AO bake, quantize, moorings.
- B (uncommitted at the 14 Dec restart, sound): east/west second steps gone, lots thinned by a third, air from 45 m
  per30 .15 max .8, per-material tone (weft sat .55, body .78...), court's isle wider (underside-a, 2.4 m down).
- C (uncommitted, sound): all city materials MeshStandard + graphicMineral (citypaint=0 = A/B), REAL_AO in run() for
  every family (street GLBs rebuilt), the old height-gradient occlusion off.
- D (uncommitted, one checkpoint only per supervisor): heavy brass feet (SUBSURF modifier), entasis, bigger curls,
  bronze roofs on foundry and market, market arcade + drapes, home-stack awnings and plants. Heroes <= 20k tris.

- Draw budget: V4 was +177 over switch-off after B/C/D; far districts fold their materials (CITY_LOOK.farFold) -> +145.
- Final (b-2aef0c8783e9, frozen /tmp/claude-0/C1C/build-after/out): /tmp/claude-0/C1C/after/{high,medium,low,close,wall}.
  npm run -s check 18/18; flowcheck title,meet 844x390 city=1: 45/1 then 46/0 on a rerun (Mira's mouth sample, flaky);
  switch off 46/0.

## Next (if resumed)
- report only. Weak: rock reads as lumpy violet (no readable strata at range, decimation spikes), V2 composition is the
  court's near floor, dusk air too milky, V1/V3 barely changed.

## Measurements
Before (b-50f622d55b02, my views tool, /tmp/claude-0/C1C/before/{high,medium,low}, morning, switch on; draws (+ over off)):
| view 1280 | High tris / draws | Medium | Low |
| V1 | 1,185,691 / 453 (+96) | 603,620 / 265 (+46) | 501,561 / 242 (+38) |
| V2 | 628,836 / 199 (+75) | 553,754 / 187 (+75) | 398,974 / 160 (+58) |
| V3 | 906,876 / 362 (+83) | 823,482 / 350 (+83) | 659,134 / 319 (+71) |
| V4 | 765,477 / 300 (+98) | 683,011 / 287 (+97) | 528,418 / 259 (+85) |
Memory before: High geometry 44.11 MB (city 28.26), textures 83.84 (city 6.99); Medium 40.70 (24.96) / 79.30 (5.94);
Low 31.40 (19.52) / 44.59 (1.49). public/city 8.6 MB. 844x390 within a few k tris and +4 draws of these.

After (b-2aef0c8783e9), 1280 morning on, tris / draws (+ over off): High V1 1,168,295 / 448 (+91), V2 663,295 / 221 (+97),
V3 951,351 / 389 (+110), V4 834,569 / 347 (+145); Medium V1 614,160 (+45), V2 558,618 (+91), V3 846,609 (+113), V4 708,777 (+143);
Low V1 488,019 (+37), V2 435,179 (+70), V3 685,635 (+79), V4 564,292 (+110). Geometry High 41.11 MB (city 25.26), textures
90.90 (city 14.05). public/city 8.05 MB. Full table: /tmp/claude-0/C1C/numbers.txt.

## Commits
- ca8c431 checkpoint A; 5453e2a checkpoint B/C/D; 53301e9 far fold (draw budget); final notes commit after.
