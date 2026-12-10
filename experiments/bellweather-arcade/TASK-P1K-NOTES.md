# Task P1-K notes: the year-4000 kit, first slice (the town court)

Brief: `/tmp/claude-0/briefs/task-P1K.md`. Worktree `/tmp/claude-0/wt-p1k` (branch `p1k`), scratch `/tmp/claude-0/P1K`.
Blender Python: `/tmp/claude-0/P1T/venv/bin/python` (bpy 5.2.2).

## Done
- Read the brief, ENV4, DECISIONS, the bible (sections 2, 3, 5), the look sheet, review A findings 2 and 4, the kit
  concept sheet, build_stall.py / bake_stall.py / P1-T notes, and the court's dressing code.
- Baseline build of main (38fbe4f) at `/tmp/claude-0/P1K/build-before`; measurement script
  `/tmp/claude-0/P1K/tools/views.mjs` (review A's views.mjs with texture memory and frame counts added; same poses,
  same entry, same hide list); baseline job `/tmp/claude-0/P1K/tools/job-before.sh` (era 0 and era 1 at 1280 High,
  then bench=full on the town views).

- Part 1 (commit f62919f, then a fix): `tools/assets/build_kit.py` -> `public/props/kit/kit.glb` (12 pieces + LOD1:
  lamp, bench, door, sign, sign_post, rail, rail_end, bridge, beam, bell, kite, window; 248-1,152 tris; LOD1 0.23-0.40),
  `authoring/props/kit/kit.json` (measurements), `authoring/props/kit/preview-workbench.jpg` (looked at). Bug found
  and fixed after the commit: clearing the mesh's material slots reset every face to slot 0, so the first GLB had one
  material per piece; slots now set before the mesh is written (48 primitives, 9 materials).
- Part 2 (commit 0295754): `tools/assets/kit_textures.py` -> `public/props/kit/tex/*.jpg` (512 + 256 copies),
  `authoring/props/kit/tileables.jpg` (looked at, and the four colour tiles at full size).
- Part 3 code: `src/kit/kit-pieces.ts` (load, instance, retire; game-agnostic), `src/kit/glyphs.ts`, `src/court-kit.ts`,
  `src/worlds/first-words-court-kit.ts` (data), `src/kit/sayings.ts` (a `dress` option: pane look + holder), hooks in
  `src/main.ts` (3 lines), `tools/asset-budgets.json` (a library budget for `props/kit/`).

- try1/try2 (frames in `/tmp/claude-0/P1K/ev/try1-e1`, `try2-e1`, sheets `sheet-try1.jpg`, `try2-main.png`,
  `try2-extra.png`; all looked at): rails, lamps, signs (harbour log pane readable), bell frame (beam, posts, teal
  threads, plaque pane readable), banners on crooks with glyph rows, benches, spires on the left horizon. Fixes after
  try1: bell-frame pieces only once the frame exists (story=0 left a beam with no bells); terraces were under the cloud
  sea (tops -10 m), raised and repainted toward the haze.
- Isolation (hero-vista): `kit=0` vs main era=1 0.35% changed (the era layer is untouched); two runs of the kit build
  differ by 2.5% (texture-load timing); kit vs kit=0 21.5%, of which the floor's -5..-13 is the bright balustrade's
  glow gone (thin rail now), the rest the kit's own pixels.

- Lens fade (commit a30d545): kit bellbrass and alloy use canopy.ts clearSight 'dither' (the old frame's posts did).
- Final build frozen at `/tmp/claude-0/P1K/build-final` (commit 6d7e6fd: views and bench) and `build-final2`
  (a30d545: flowchecks and a repeat of the era=1 views).

## Next
- Nothing in this brief. Proposed changes are in the report.

## Measurements
Software GL (SwiftShader), 1280x720 High, review A's poses and hide list (`/tmp/claude-0/P1K/tools/views.mjs`, diff
`/tmp/claude-0/P1K/tools/diff.py`; share of pixels changed > 20/255 between era=0 and era=1 of the same build):
| View | main (38fbe4f) | p1k (6d7e6fd) |
| --- | --- | --- |
| hero-vista | 0.5% | 20.7% |
| arch-reveal | 1.7% | 7.3% |
| courtyard | 0.3% | 4.4% |
| skiff-court | 2.3% | 12.3% |
era=0 main vs era=0 p1k: 0.8 / 0.6 / 0.4 / 2.8% (animation noise; the old look is kept).
bench=full (town views, 844x390 @1 High, main MSAA scene pass): hero-vista 96 dr 397k -> 102 dr 402k; looking-back
122/436k -> 118/439k; bell-garden 82/347k -> 82/360k; courtyard 92/387k -> 95/392k; skiff-court 125/400k -> 129/406k;
arch-reveal 238/472k -> 240/477k. Whole frame: 134->140, 159->155, 114->193 (the pool's half-rate mirror pass fell in
the census frame: 81 dr 310k), 129->132, 192->196, 363->365 draws. Textures in the scene (views.mjs, w x h x 4 x 1.33):
town 49.5 -> 60 MB (25 -> 32 textures), skiff/spark 126 -> 138.4 MB.

Checks (final code, a30d545): `npm run -s check` 18 run, 18 passed. Flowcheck on build-final2: default 393x760
364 passed, 0 failed (main: 361/0); 844x390 --reading 363 passed, 1 failed (main: 355/6; the one left is the known
first-floating-word position). Repeat of the era=1 views on final2: 1.2 / 2.6 / 2.2 / 3.3% from final (run noise).
Glow off (`glowscale=0`), hero-vista, kit vs kit=0: still 20.2% changed, so the off-kit changes (far isle facets,
the cloud-sea band, tree shadows on the floor) are not the glow; they look like a different game time at capture
(clouds and sun moved); not proven.
Low tier 844x390 (try3-low844): LOD1 and the optional lamp and bench left out; frames looked at.

## Commits
- f62919f part 1; 0295754 part 2; d90e35d part 1 fix (material slots, beam, budget); 6d7e6fd parts 3 and 4;
  a30d545 lens fade and contact sheets; then these notes.
