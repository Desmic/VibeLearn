# Task C2 notes: the five hero buildings as generated models (behind `?city=1`)

Brief: `docs/briefs/task-C2.md` (repo root). Branch `c2`, worktree `/tmp/claude-0/wt-c2`, scratch `/tmp/claude-0/C2/`,
lock `/tmp/claude-0/game.lock.1`. Before: build b-2c6d3a7c0f4f (main at fef138a), frozen at /tmp/claude-0/C2/build-before/out.
Raw inputs (read only, never in the repo): /tmp/claude-0/hy3d/in/<name>-uv.fbx; textures arrive as <name>-tex.*.

## Done
- Before measured (my script /tmp/claude-0/C2/measure.sh: cityviews High 1280+844 morning off/on with --beside targets,
  Medium and Low 1280, --close the five heroes): /tmp/claude-0/C2/before/{high,medium,low,close}, numbers.txt.
- A: `authoring/city/import_generated.py <name> [--tex f]` (bpy as a module; run from the game folder). Stand-in files
  written for all five: public/city/city-gen-<name>.glb and -low.glb, recorded in PROVENANCE-authored.json (origin
  'generated'; the _about line says what that means).
  - Blender's recalc normals turned foundry and market inside out (measured: signed volume negative, rays along the
    normals escape 11-16% instead of 41-47%): replaced by a per-face visibility test (orient()); 8-157 faces turned.
  - Size: quantize.py alone gave 28 B a vertex (UV seams make 8-26k verts); shrink() adds int16 positions (node
    scale/translation) and uint16 UVs: 20 B. Five heroes + Low copies = 3.29 MB; public/city 8.05 -> 11.34 MB, so the
    textures (10 jpgs) have about 0.66 MB left under 12 MB. If they do not fit: meshopt (three ships the decoder).

- B: city.ts draws each generated hero as its own mesh (one draw), one material each through surf (graphicMineral),
  toned and airy; data CITY_GEN in first-words-city.ts (tex, gain, metal, mineral, tone, accent, sink); `cityhero=scripted`
  gives the scripted heroes and the sign-works panes back (CITY_MOVERS[].hero). Scripted hero pieces stay in the lots'
  keep-clear list (same streets either way). Lumen accent: a small ball merged into the district's lumen draw.
- Textures: foundry-tex.glb landed 10:21 (4096 albedo + packed MR + normal). textures(): albedo averaged over the UV
  charts (mask) to 1024/512 and dilated 16 texels (atlas is thousands of islands); MR at 512; normal map skipped.
  Baked light measured up/down 1.215: not flattened (threshold 1.35: the difference is as much materials).
  Glow cluster found from the albedo (kiln) at game [-0.83, 3.66, -1.11]: the foundry's accent.
  Tried metal .5: brass black (no env); .15 now. Albedo is darker than the palette (mean lum .33 sRGB): gain 1.5.
- meshopt_pack.mjs (EXT_meshopt_compression v0, verified lossless by decoding with three's decoder; triangles equal up to
  corner rotation): gen GLBs ~40% smaller; city.ts loads them with its own GLTFLoader + MeshoptDecoder.
- assetcheck caught market at 20,802 tris (phone budget 20k per model): MAX_TRIS collapse to 19,950 (not the budget changed).

- courier, homestack, signworks textures landed 10:51, imported (gain 1.5, metal .15). Baked light up/down: courier 1.275,
  signworks 1.159 (not flattened), homestack 1.406 (flattened; looked at: fine). Their glow clusters are tiny (0.4-2 m2, at
  the doors): accents skipped (brief: skip rather than badly); only the foundry's kiln has one.
- Feet looked at (/tmp/claude-0/C2/look/feet.jpg, scripted vs generated): every foot meets its terrace; no plinth needed.
- Smoke flowcheck title,meet 844x390 city=1: 46/0; with cityhero=scripted 46/0 (build b-108d19d9c858).
- Provenance: the owner's word on the terms (supervisor 10:37); --source/--license for other generators.

- market texture landed 11:00, imported (up/down 1.015, no glow). Its MR marks 98.6% metal: with metal .15 it read gold-
  plated and dark in V2, so the market has no MR (metal off; gen-market-mr.jpg is written but not used). MR off on Low
  (7 MB of texture memory).
- C: feet fine (no plinth); Low = -low.glb (40%) + 512 albedo, looked at (V2 Low); focal points in CITY_HERO_LOOK.gen
  (foundry: the kiln from the glow report; the others on the face the cut-out shows, checked in the close detail shots).
- Final build b-4631c02f0b2e (frozen /tmp/claude-0/C2/build-after2/out): npm run -s check 18/18; flowcheck title,meet
  844x390 city=1 46/0. Sheets: /tmp/claude-0/C2/after2/{high,medium,low,close}, /tmp/claude-0/C2/look/heroes-sheet2.jpg.

## Next
- report only. Isles (not in the brief): would push public/city over 12 MB if written there.

## Measurements
Before (b-2c6d3a7c0f4f), morning, switch on, tris / draws (+ over off):
| view | High 1280 | High 844 | Medium 1280 | Low 1280 |
| V1 | 1,168,295 / 448 (+91) | 1,185,233 / 466 (+97) | 614,160 / 264 (+45) | 488,019 / 241 (+37) |
| V2 | 663,295 / 221 (+97) | 667,545 / 229 (+102) | 558,618 / 203 (+91) | 435,179 / 172 (+70) |
| V3 | 951,351 / 389 (+110) | 952,427 / 397 (+115) | 846,609 / 380 (+113) | 685,635 / 327 (+79) |
| V4 | 834,569 / 347 (+145) | 834,845 / 349 (+145) | 708,777 / 333 (+143) | 564,292 / 284 (+110) |
Memory High: geometry 41.11 MB (city 25.26), textures 90.90 (city 14.05); Medium 37.28 (21.55) / 82.16 (8.80); Low 29.16
(17.28) / 45.35 (2.25). public/city 8.05 MB (8,053,996 bytes).

Import (stand-in, 14 Dec): tris in -> out (Low); islands dropped (tris); faces turned; size m (w x d x h)
| foundry | 16,177 -> 16,176 (6,470) | 0 of 10 | 20 | 13.85 x 13.42 x 19.54 |
| market | 20,802 -> 20,802 (8,319) | 0 of 7 | 157 | 31.53 x 17.57 x 16.75 |
| courier | 8,685 -> 8,684 (3,472) | 0 of 6 | 53 | 13.55 x 11.40 x 44.66 |
| signworks | 10,678 -> 10,517 | 34 of 72 (161 tris) | 66 | 7.56 x 5.84 x 18.81 |
| homestack | 13,533 -> 13,449 | 7 of 13 (84 tris) | 8 | 10.58 x 9.28 x 25.05 |
Island threshold: box diagonal under 2% of the height (0.38-0.89 m). Weld at 1/2000 of the height: 0 welded (clean retopo).

After (b-4631c02f0b2e), same script, tris / draws (+ over off):
| V1 | 1,084,715 / 443 (+86) | 1,101,653 / 461 (+92) | 571,759 / 261 (+42) | 431,216 / 238 (+34) |
| V2 | 649,362 / 221 (+97) | 653,612 / 229 (+102) | 544,685 / 203 (+91) | 394,358 / 172 (+70) |
| V3 | 937,418 / 389 (+110) | 938,494 / 397 (+115) | 832,676 / 380 (+113) | 644,814 / 327 (+79) |
| V4 | 810,930 / 347 (+145) | 811,206 / 349 (+145) | 694,844 / 333 (+143) | 523,471 / 284 (+110) |
Memory High: geometry 40.91 (city 25.06), textures 124.45 (city 47.60); Medium 37.08 (21.35) / 115.72 (42.36); Low 26.37
(14.49) / 52.34 (9.24). public/city 11.83 MB (11,828,622 bytes). V2 value thirds 43.0/38.9/18.1 -> 48.2/33.8/18.0.

## Commits
- abf377b A; 05318ec B; c756a2d provenance terms; 9b7ece5 three textures; 41d0b41 market; final commit after.
