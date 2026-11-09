# Optimizations to do later

**Status:** parked on purpose. Desmic (9 Nov 2026): "put optimizations in todo (do it later)". Features and the
opening come first; every item below is measured before and after (`bench=1`, see `tools/CHECKS.md`), on a real GPU,
and every lower tier stays a scaled-down High.

## Measure first (nothing is known yet)

- [ ] Cost of Zip's signal shift (`zipRig.shift('signal')`): a 140-mote stream, one additive core mesh, the cut shader.
      Bench with and without, on the laptop GPU.
- [ ] Zip's rig: 16 skinned meshes (one per material) and the nanite shader on every one; look at merging materials
      and at the shader's cost on the phone tier.
- [ ] Draw calls and triangles on the town views (flowcheck `views`: about 100–230 draws, 160–250k triangles).
- [ ] High tier extras (cloud sea, painted-stroke filter, light shafts, meadows): cost of each, in ms, on the laptop.

## Measured on 9 Nov (the signal shift, `skiff` beat, 1280×720, `adaptive=0`)

- RTX 3060 Laptop GPU, High: about 81 fps before the signal shift, 99 during, 93 after (noise about ±10): no measurable cost.
- Intel UHD (the iGPU Chrome uses by default on this laptop): High about 4 fps (worst frame 354 ms), Medium about 13 fps. The integrated GPU is the real problem tier to design for if players use it.

## Known candidates
- [ ] **Getting players onto their real GPU** (Desmic, 9 Nov). Built 9 Nov: the Graphics menu names the card the browser gave (`__vlGpu`) and, on an integrated Intel card, shows the switch steps; a one-time dismissible hint appears after ~12 s of play when an integrated PC card's median frame is slower than 30 fps (`kit/gpu-hint.ts`, unit-tested in `kittest.mjs`; checked in the browser with a pretend Intel card (shows) and a pretend RTX at the same slowness (never shows)). Not a bug to fix: a page cannot force the discrete GPU on Windows. Default tier by GPU class is already covered by Auto's measurement (High only where a frame fits). Still open: (a) a real-hardware look at the hint on the Intel path; (b) one line in the help text and on the hosted page's description.

- [ ] Test profile for the cloud container: the speedrun and flowcheck are about 10× slower than when tuned (software GL
      with the cloud sea, painted filter and dream air). Add a `?test=fast` profile (sea, grass, filter, shafts off) to
      the harness, so checks finish in the cloud again. Checks that judge looks still run on a real GPU.
- [ ] Props: more Blender props could share atlases or merged draws (`mergeStatic`), as the Chime tower and Word Loom
      already do.
- [ ] Voice: 71 clips ship (about 1.5 MB); `voice.mjs` reports clips no line uses (delete them).
- [ ] Loading: the hosted copy is about 260 files; look at bundling the small ones and at the order of the preload list.
- [ ] Adaptive quality never trades away High's look (Desmic, 2 Nov): only resolution, on Low.

## Housekeeping found on the way (not optimizations)

- [ ] `tools/timing.mjs --scene opening` waits 15 s for the opening to hand over, but the prologue now comes first;
      fails on the old prologue too.
- [ ] `flowcheck --only` must start at `title`; starting at another segment fails on localStorage before navigation.
- [ ] **Flaky check: Mira's mouth** (`flowcheck` meet). It samples 3 s of wall clock, about 3 frames in software GL, so it misses the open mouth by chance (2 of 6 runs on 9 Nov). Sample over game time (step with `simulate`) or over N rendered frames instead of wall time.
