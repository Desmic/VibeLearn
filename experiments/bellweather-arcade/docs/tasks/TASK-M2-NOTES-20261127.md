# Task M2 notes (Medium = scaled-down High; cloud sea skips hidden pixels)
Brief: /tmp/claude-0/briefs/task-M2.md (+ ENV2.md). Scratch: /tmp/claude-0/M2/.
Line endings: CRLF quality.ts, painted.ts, bench.ts; LF main.ts, late-pass.ts, look.ts, cloud-sea.ts.

## Status
- [ ] 0 baseline: before build snapshot M2/out-before; census + shots (M2probe.mjs) medium/high at 844x390, 1280x720
- [ ] 1 Medium post (grade + quarter-res glow + FXAA in one finish pass; AO knob)
- [ ] 2 cloud sea early-out with scene depth
- [ ] 3 ending window close-up (if time)
- [ ] final checks: tsc, npm check (4 x), kittest, flowcheck full

## Log
- Started fresh (no earlier notes). tsc clean at start. Before build: M2/out-before.
- Probe: M2probe.mjs (patched three logs renders/targets; lazy draw; bench views placed as first-words-bench.ts).
- Code written (uncommitted, out-a1 = before shafts-lite): kit/finish.ts (TierGlow: three's glow from 1/glowScale with its
  tightest rings left out, weights folded; FinishPass: FXAA (squeezed space) + rings + [shafts] -> tone curve -> sRGB ->
  grade, one pass; ShaftPass: High's gather at shaftScale into a small target). painted.ts createPaintedPost: PostTier
  opts (finish, glowScale, glowMips, fxaa, shafts, shaftScale, grade). quality.ts: knobs finish/glowScale/glowMips/fxaa/
  shafts/shaftScale/paint, Medium post:true (ao still false: decide from shots), URL ao|paint|shafts|fxaa|finish=0|1,
  glowscale, glowmips. main.ts wiring. cloud-sea.ts: skipHidden (depth blit before the sea draws; in-frame: discard when
  t0 > scene distance, break the march past it; offscreen: skip a texel only if every frame pixel it feeds has solid
  geometry above the tops, write t=far). URL seaskip=0.
- Lock queue is long (9 waiters at 14:30). Queued t1 (probe trial) and smoke1 (before vs a1, 3 views, medium+high).
- Added: ShaftPass (Medium shafts at .5 res, on by default), FinishPass needsSwap=false (2nd composer target never
  allocated), toneMapped:false fix (three's prefix already had the tone-map pars: a1 Medium finish failed to compile),
  kittest +2 (TierGlow rings/weights), cloud sea setSkip() for same-frame A/B, probe SEAM=1 and FILL=<views> modes.
- npm check: 4 x baseline; kittest 0 failures (with the 2 new). tsc clean.
- smoke1 (a1): High before/after same draws/passes/RT (139/286/305 dr; 266.6 MB); Medium a1 126 dr, 10 quad renders
  (1 full-res), RT 54.8 MB vs before 116 dr, 34.9 MB (a1 still swapped composer targets).
- RESTART (session restart killed queued smoke2 + before batch). Audit: tsc clean, nothing committed yet. Built out-a4.
  Queued jobA: seam medium/high (same held frame skip vs all), medium ao=1 look, before census 844 medium + high
  (FILL ending-window on high).
- jobA seam (skip then all, same held frame): High looking-back max diff 9 (0.0001% > 8 levels); chime-isle diffs are
  foreground flowers/specks (animation), not sea edges; word-road (both tiers) differs only by a near isle present in the
  2nd draw (a near fade/visibility change between draws?) -> re-checking with skip/all/skip2 order (jobB, incl. Low).
- Look (looking-back, 844x390): Medium after reads like High (same sky/sea colour, grade, glow); Medium before was
  warmer/more saturated. AO on Medium (ao=1): visible contact shade at planter/wall/post bases like High; costs 3 scene
  renders + 17 quads (3 full-res) and RT 46 -> 87 MB. Kept OFF by default (knob ready): main to time ao=1 on Intel.
- COMMITTED part 1: d3e9529 (staged tree typechecked separately).
- jobB/C seam (skip, all, skip2 on one held frame; M2seam.py compares all vs skip2): word-road differs on every tier
  INCLUDING Low with the skip refused -> not the skip (a near isle changes between draws). Low (a4): canvas depth copy
  refused (format) -> a5 tries the other canvas depth format: Low now skips too. Medium a4 had a 1-2 px darkening at a
  wall edge against the sea (max 57) -> a5 widens the offscreen footprint by one frame pixel: Medium looking-back max 14
  (0.0001% of pixels > 8 levels), loom 31 (0.0012%), chime 15; Low max 4-17; High looking-back 10, loom 37 (0.011%),
  chime 53 (0.02%, foreground flowers/specks).
- Part 3 fill census (before build, High, 844x390, clock held): ending-window: far-net links 1.52 screens of blended
  fragments over 48.5% of the screen, veil 0.98 (2 sides over 49%), sky .67, cloud sea .33, window figure .31, far-net
  points .29; dusk-ending (shot A): links .21, veil .056. The close-up's extra cost is the lattice's blended overdraw
  (~2.8 screens more). No change made: every cut there (one veil side, thinner/fewer ribbons up close) changes the look.
- COMMITTED part 2: 54dc6d0. npm check 4 x baseline, kittest 0 failures at HEAD.
- AFTER census (out-a5 = HEAD), M2probe, DPR 1.5, one frame per view:
  Medium 844x390: draws +10/+11 a view (the glow's 9 small passes + the finish; +1 when the sun is in view: shafts),
    scene renders 2 -> 2, full-res passes after the scene 0 -> 1, RT 34.9 -> 46.3 MB (49.5 with shafts drawn).
  Medium 1280x720: same counts; RT 37.5 -> 69.3 MB.
  High 844x390: identical draws/passes/RT in every view (139..520 dr, 24 quads of which 7 full-res, 266.6 MB).
  (Not in the RT figures: the cloud sea's depth copy target, 5 B/px of the frame (+ one for the pool reflection on High):
   it is never bound with setRenderTarget, so neither the probe nor the bench's trackTargets sees it.)
- Sheets: M2/sheet-medium-844x390.png (Medium before | after | High before), M2/sheet-high-844x390.png (High before |
  after | Medium after). Looked at: Medium after reads like High (sky/sea colour, grade, lantern and window glow, the
  ending's gold sparks); differences left: High's paint strokes (softer far world), AO contact shade, more far isles.
- Queued: full flowcheck on out-a5 (M2/flow-final).
- High 1280x720: draws/passes/RT identical before -> after (509.7 MB). Medium 1280x720: +10/+11 draws, RT 37.5 -> 69.3
  (78.2 with shafts drawn).
- Full flowcheck (touch, out-a5 = HEAD): 232 passed, 0 failed (M2/flow-final/report.md). npm check 4 x; kittest 0.
- DONE (parts 1, 2; part 3 measured, not changed).
