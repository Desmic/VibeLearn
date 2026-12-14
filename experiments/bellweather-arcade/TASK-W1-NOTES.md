# Task W1 notes: the Warden leaves through a portal (behind `?portal=1`)

Worker W1, branch `w1`, worktree `/tmp/claude-0/wt-w1`, scratch `/tmp/claude-0/W1/`, lock `/tmp/claude-0/game.lock.2`.

## Done
- (14 Dec) read ENVIRONMENT, brief, RAISE-THE-BAR 4, WORLD-BIBLE 1/4/5, prompt 16, story.ts attack, flowcheck meet/spark.
- baseline on main's tree (build b-49439354d308, frozen at /tmp/claude-0/W1/base-out): tsc clean, check 18/18;
  the attack strip with the switch off at 844x390 and 1280x720 (/tmp/claude-0/W1/strip-off-*; scratch script strip.mjs).
- kit piece `src/kit/portal.ts` (ring, live far render into a small target, off-axis to the ring's rectangle, oblique
  near plane, still mode, lattice edge, seam, probe for tests).
- hall: `authoring/portal/build_warden_hall.py` (bpy 5.3.1) -> `public/portal/warden-hall.glb` + `.json` (1146 jar
  spots); `src/portal/hall.ts` (materials, chant "Hush." in every bay, floor shadows, jars, window sky, the Warden figure).
- staging: `src/worlds/first-words-portal.ts` (data), `src/portal/warden-portal.ts`, hooks in `src/story.ts`.
- `tools/portaltest.mjs`, listed in `tools/checks.json`.
- The switch: `portal=1` read with getAll (the test entry already has `portal=crafted`, the crafted arch).

- look loop: strips on6 at 844 and 1280 (build b-5db3224c2b0e) read well: saved folk, ring opens under the Eye (the Eye
  draws back 2.6 m while it is open), Warden + Mira visible inside, she looks back, seam left; seam in view at control back.
- BUG found by the probe and fixed: the far camera was rebuilt from camera.fov/aspect (aspect is 1 in this game's camera:
  the projection is set elsewhere); now the viewer's own projection matrix, narrowed to the ring's rectangle.
- portaltest4: 15 passed, 0 failed (High 640 px live, Low 256 px live; Low's still was dropped: it froze the hall before
  he and Mira came, kept as a kit option).
- machine restarted 09:00 during `npm run check`; audit: tsc clean, files intact, provenance hash matches.

- build b-5db3224c2b0e (frozen /tmp/claude-0/W1/final-out): check 18/18; switch-off strip after = same steps as before
  (all beats, acts and lines in the same order; times shifted 0.6 s by load).

- flow, full, switch off, 844x390 --reading (final-out): 425 passed, 1 failed (the known outlook-rail test).
- flow --only title,meet,spark with VL_EXTRA=&portal=1: 55 passed, 1 failed (the same rail test); no page errors.
  (`--only meet,spark` alone cannot start: its first evaluate runs on about:blank; title opens the page.)

## Next
- nothing in the brief left; see the report's weak points and proposed changes.

## Measurements
- far place: 51,328 triangles, 8 draw calls; target High 640x640, Low 256x256.
- portaltest4 (844x390, software GL): High closed 155 calls / 335,248 tris, open 169 / 388,118 (+14 calls, +52,870 tris,
  +2.1 ms CPU per drawn frame); Low closed 133 / 245,883, open 147 / 298,753 (+14, +52,870, +2.8 ms).
- probe (4 px squares within 24/255): High 0.999 / 1.0 / 0.998; Low 0.981 / 0.996 / 0.979.

## Commits
- e8de655 part 1 kit + test; e62ae95 part 2 hall; 9c2c8be part 3 staging + story hooks; then these notes.

## Hooks outside my own files (src/story.ts, all behind `WP` = null unless ?portal=1)
- imports of portalOn/WARDEN_EXIT and buildWardenPortal; `const WP = portalOn() ? buildWardenPortal(...) : null`
- tradeDo 'go': `WP?.start(mira, voiceHeads())`; endAttack: `WP?.end()`; tick: `WP?.idle(dt, beat)`
- keepMira returns null once she is through; grabbing never starts with WP; film holds while `WP.active`, resumes at 6.6
- tickFace off while `WP.away`; beam off once traded with WP; Mira's two film moves skipped with WP; reach condition;
  shots: `WP.shot(c)` first
