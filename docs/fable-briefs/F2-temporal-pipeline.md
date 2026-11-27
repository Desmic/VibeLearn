# F2: a temporal pipeline, TAA plus upscaling (Fable brief)

## Context
Bellweather is a three.js r186 WebGL2 game (`experiments/bellweather-arcade`). Read `docs/VISION-2.0.md` and
`docs/audit-20261127/R-perf.md` (§5 bold idea A) first. Desmic's rules:
- High is the showcase and is never made worse for phones.
- Lower tiers are High scaled down.
- He prefers sharpness over frame rate.
- There are no automatic quality step-downs.

## Today
- **The post chain** (`src/painted.ts` `createPaintedPost`): N8AO (vendored, `vendor/n8ao`), light shafts, a
  painterly Kuwahara pass, UnrealBloom, Output, and a grade.
- **Anti-aliasing:** High uses 4× MSAA on half-float targets. Medium and Low have none: no MSAA and no post AA. So
  grass blades and leaf cards shimmer.
- **Noise:** the cloud march, shafts, N8AO and Kuwahara all use per-pixel IGN noise.
- **Cost:** on the RTX 3060 at High, pixel ratio 1.5, a frame takes 19–20 ms of GPU (48 fps). Before your work starts,
  another task removes N8AO's extra scene renders and the redundant MSAA. Measure from that build.

## What to design and build
1. **TAA for High:**
   - camera jitter (Halton);
   - reprojection with neighbourhood clamping (variance clipping);
   - per-object velocity for Zip, the townsfolk and the skiff (skinned and animated);
   - a plan for the wind-animated grass and leaves, which have no previous-frame position. Clamping hides most of it;
     say what you chose.
   The noisy effects (cloud sea, shafts, AO, Kuwahara) should converge under it, so they can use fewer samples.
   Keep the painted strokes from smearing: run Kuwahara after the resolve, or say why not.
2. **Upscaling.** Render at 0.67–0.75× and reconstruct with an FSR1-style EASU+RCAS pass, or better if you know it.
   This is what lets High hold at 1440p and 4K and gives phones sharpness.
3. **The tiers:**
   - High: TAA plus upscaling, replacing MSAA.
   - Medium: TAA (or SMAA, if TAA is too costly on Intel UHD).
   - Low: FXAA or SMAA.
   All tiers keep the same look.
4. **No visible artefacts.** No ghosting trails behind Zip when he runs. No smear on the word holograms or the UI
   (these render after the resolve or are masked). No blank or NaN frames.

## Measurement
- Serve `out/` (`bash tools/build.sh`) over HTTP. Open it with the entry settings from `tools/games/first-words.mjs`
  `testEntry` plus `&quality=high&adaptive=0&title=0`, then run `bench=full` and
  `bench=cost&benchviews=arch-reveal,word-road`.
- Compare against today at the same pixel ratio. Give GPU ms per pass and screenshots of the 11 views.
- Make a 10 s capture of Zip running past grass and leaves, to show there is no ghosting.

## Deliver
- `docs/TEMPORAL-PIPELINE-DESIGN.md`.
- The code (kit passes, game-agnostic) on a local branch.
- Before/after numbers.
- Checks at baseline (`npx tsc --noEmit`, `npm run -s check`: 4 known ✗ lines).
- Do not push.
