# Task P1-K2 notes: the year-4000 court, second pass

Brief: `/tmp/claude-0/briefs/task-P1K2.md`. Worktree `/tmp/claude-0/wt-p1k2` (branch `p1k2`, off main fe7ae1d), scratch
`/tmp/claude-0/P1K2`. Blender Python: `/tmp/claude-0/P1T/venv/bin/python` (bpy 5.2.2).

## Done
- Read the brief, ENV4, DECISIONS, START-HERE, the bible (sections 2, 3, 5), the look sheet, P1-K's notes and code
  (court-kit.ts, kit-pieces.ts, first-words-court-kit.ts, build_kit.py, kit_textures.py), lumen.ts, the lamp marks in
  main.ts (lampMarks/lampSpots/lumens.set run on a story-beat change, before the kit has loaded), sky-mood halos,
  first-words-moods.ts, the guide's speaking signals (guide.cue/faceCue, overlay pins), facade.ts collision.
- Baseline build of main fe7ae1d frozen at `/tmp/claude-0/P1K2/build-before`.
- Fixed-time capture: `/tmp/claude-0/P1K2/tools/views.mjs` (P1-K's poses, entry and hide list; the page's
  requestAnimationFrame taken over so game time at every capture is fixed, Math.random seeded, each capture waits for
  every texture and the kit). Job `tools/job-before.sh` queued under `tools/withlock.sh`.

- Part 2 (measure honestly): views.mjs takes over the page's requestAnimationFrame (no game frame runs until the script
  pumps one; each pumped frame is 50 ms of game time, the first 0.5 s), seeds Math.random, and waits for every texture and
  the kit before each capture. Two runs of main's era=1 build: 0.0000% of pixels differ (bit-identical) at all four views.
- Part 1 probe: `tools/walkcheck.mjs` (the game's walkable grid without and with the kit, the kit's placed instances, a
  probe of whether Zip can overlap each free-standing piece, signs, speakers, folk, marks) and `tools/walkcheck.py` (A*
  walk lines over the court without the kit between framing.mjs's town legs, gate path and court ring, flowcheck's
  targets (signs, finds, speakers, Mira) and the bench poses; clearances; a map). On main: the courtyard lamp (-2.5, 2.1)
  on a walk line (-0.08 m); the chant and festival sign posts on walk lines (-0.07, 0.03 m) and Zip can walk through both;
  the east outlook lamp 0.95 m from Mira's mark; the west bench 0.37 m in front of the waiting townsperson. Bell-frame
  posts, rails, crooks, canopy posts stand in old solids (walk lines unchanged; reported, not moved).
- Survey frames of the court (`ev/survey/`), wall picks (`tools/pick.mjs`), a wall map probe queued (`tools/wallmap.mjs`).
- Code (not yet verified in the game): build_kit.py: canopy_post, sign_arm, light_bridge, window_rare (+ materials
  kit_lightdeck, kit_lattice); kit-pieces.ts: specularBand (the stepped band), translucent and flickering light, instance
  colour scales a rim light, placeKit records each instanced mesh's places; court-kit.ts: feet from data, lamp marks, lamp
  brightening from speech, wall-hung signs, kites, terraces repainted, spires' dusk words, tick; data file; main.ts hooks.
- Trial build t1 frozen at `/tmp/claude-0/P1K2/build-t1` (no doors/windows yet), job `tools/job-try.sh` queued.

- t1 (frames `ev/t1-*`, looked at): brass canopy posts read light, not dark; lower town reads as houses but windows too
  many and the cards stayed white at dusk (unlit paint); bridge invisible edge-on; spires' words not visible (below the
  cloud sea); kites dots at 50-78 m. Fixed in t2/t3: dusk tint for the cards, fewer smaller windows (day .5, dusk 1.45),
  the bridge rises 1.6 m with wider glyph edges, the words higher and as wide as the shaft, kites at 30-46 m, the brass
  band halved (k .08, it made the post a bright orange bar at dusk).
- Wall map (`tools/wallmap.mjs`, `ev/wallmap.png`) and facade.ts's rear elevation: the coral chamber's north face is plain
  only under the fluted panel's sill (2.2 m): a door at 0.9 size there; its west face is behind the arch's leg; the west
  building's plain wall is its upper gallery's indigo north face (z -5.9, y 5.35-7.74): two windows and the rare one.
- t2 (frames `ev/t2-*`, looked at): door reads as an oval alloy door (overlapped the sill at full size: now 0.9); lamp
  check (`tools/lampcheck.mjs`, skiff stage, mood=dusk): 3 kit lamp marks, halos at all 3, pools present, Zip's line at
  (-2.4, -10.3) brightens the west outlook lamp 1 -> 1.15 (0.5 s) -> 1.198 (1.5 s), others 1, back to 1 after the line;
  the dusk town is a violet silhouette with gold windows. Walk check t2: 0 fails (5 in place of old solids, reported).
  Kit (skiff stage) 32 draws 22.2k tris + skyline 4 draws 3.3k tris.
- `npm run -s check` on the code at t1: 17/18, assetcheck over on props/kit draws (66 > 64 primitives): the bridge's brass
  curl material dropped and the sign arm has no LOD1 -> 63; check again on the final build.
- Commit 299ee8d (parts 1, 3-7, checkpoint). Candidate t3 frozen at `/tmp/claude-0/P1K2/build-t3`; jobs
  `tools/job-final-a.sh` (close-up views, dusk, lamp check, Low, walk check, then the after table e0/e1/kit0 and bench) and
  `tools/job-final-b.sh` (flowcheck default, then 844x390 --reading) queued.

- t3 (frames `ev/t3-*`, looked at): door at 0.9 fits under the sill; festival arm ends on the coral corner (z -6.05);
  the chant arm ended 0.2 m behind the shop front's glazing: fixed (z -6.12, commit 0585e65, build t4; frames `ev/t4-x`:
  the arm runs from the pane to a plate on the shop front; the gallery's three oval windows seen from above the outlook).
  Spires' words now visible at dusk (faint teal columns). Lamp check and walk check as t2. t4 differs from t3 only in the
  chant arm, which no bench view sees and which has no foot: t3's measurements and flow tests stand for t4.
- `npm run -s check` on t4's code: 18 run, 18 passed.

- Flow on t3 (pre-merge): default 383 passed, 0 failed (main fe7ae1d: 383/0). The 844 run was killed by a server restart.
- Merged main 2dcf097 into p1k2 (clean, 4c90b0d). Merged build frozen at `/tmp/claude-0/P1K2/build-m`:
  `npm run -s check` 18/18; flowcheck default 388 passed, 0 failed; 844x390 --reading 388 passed, 0 failed (baseline
  ce7b06b: 388/0 both, /tmp/claude-0/ev/merge-l2/). Logs `ev/flow-m.log`, `ev/flow844-m.log`.

## Next
- Nothing in this brief; see the report's proposed changes.

## Measurements
Fixed game time (`tools/views.mjs`), 1280x720 High, share of pixels changed > 20/255 (`tools/diff.py`), era=0 vs era=1:
| View | main fe7ae1d (P1-K) | p1k2 |
| --- | --- | --- |
| hero-vista | 18.4% | 22.4% |
| arch-reveal | 6.2% | 6.2% |
| courtyard | 1.2% | 0.6% |
| skiff-court | 8.4% | 37.9% (Zip slides 0.2 m: see below) |
era=0 main vs era=0 p1k2: 0.0% at all four (the old court untouched). kit=0 vs kit (p1k2): 22.4 / 6.0 / 0.5 / 37.9%.
P1-K's kit vs P1-K2's kit: 7.5 / 1.4 / 1.5 / 35.8%. skiff-court: the bench pose (pilot + 0.6, 3) puts Zip 0.23 m from the
canopy post's centre, inside its new round foot (r 0.115; the old navy box was 0.08 half-width): the 0.6 s simulate before
the capture slides Zip out and the camera with him, so most of that view's change is the shifted camera, not kit pixels.
Run-to-run (main era=1 twice): 0.0% at all four. Kit report on main: town 8 draws 13.4k tris (+3 skyline), skiff stage
14 draws 16.5k tris. Texture memory (views.mjs estimate): town 60 MB, skiff stage 141 MB (era 0: 49.5 / 128.5).
bench=full on main (844x390 @1 High, `tools/job-bench.sh`; whole frame / main MSAA scene pass): hero-vista 140 dr 412k /
102 dr 402k; looking-back 155/441k / 118/439k; bell-garden 113/344k / 81/354k; courtyard 133/396k / 96/394k; skiff-court
197/436k / 129/406k; arch-reveal 366/497k / 240/477k (`ev/bench-before/`).
After (t3): bench=full whole frame / main pass: hero-vista 142/415k / 104/404k; looking-back 166/445k / 127/442k;
bell-garden 118/346k / 84/354k; courtyard 138/397k / 101/395k; skiff-court 204/438k / 135/409k; arch-reveal 374/499k /
246/478k (`ev/bench-t3/`). Kit report: town 23 draws 18.7k tris, skiff stage 32 draws 21.2k tris (kites' lines included),
skyline 4 draws 3.25k tris (the spires' words hidden by day); Low town 21 draws 5.5k tris. Texture memory: town 63.5 MB,
skiff stage 144.5 MB.
Rule 6 after (t3): ok at all four; hero-vista's post at 68-70% of the width now 41% tall in the dark band (was 100%),
the post's median luminance 59-86 by height band (was 10-53).
Rule 6 (`tools/darkcheck.py`, luminance < 64, run > 40% height, within 35-65% width): on main, hero-vista has the navy
canopy post at 67-72% of the width, 100% tall (just outside the band); looking-back 51-52% 75% tall and west-strip
52-53% 52% tall break the rule (the same posts).

## Commits
- 299ee8d parts 1, 3-7; 0585e65 chant arm fix; 56af17f notes; 4c90b0d merge of main 2dcf097; then these notes.
