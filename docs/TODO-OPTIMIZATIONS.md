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
- [x] **Getting players onto their real GPU** (Desmic, 9–10 Nov: "let user easily use their desired gpu"). What a page can and cannot do: Chrome uses one GPU for all its pages and ignores `powerPreference` (developer.chrome.com, WebGPU troubleshooting). So: (1) **local play picks it by itself**: `play-local.cmd` opens the game in its own Chrome/Edge window with `--force_high_performance_gpu` and its own profile (verified 10 Nov on Desmic's laptop: the game reported "NVIDIA GeForce RTX 3060 Laptop GPU" to the server, which prints it); (2) **the desktop window** (`tools/desktop/window.cjs`, Electron) sets the same switch, the route for a downloadable PC build; (3) **web players**: the Graphics menu names the card, and on an integrated card the hint offers Chrome's own flag `chrome://flags/#force-high-performance-gpu` with a copy button (a page cannot open chrome:// links), else the Windows Graphics settings. Open: a downloadable PC build; Edge's own flag (unverified, so not offered).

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

## Measured and fixed on 15 Nov (see `GRAPHICS-REVIEW-20261115.md`)

- [x] Cloud sea on Low and Medium: it marched every pixel on screen (it writes its own depth, so covered pixels are not skipped): 19 of 43 ms on the Intel UHD. Now marched in a small target (`cloudSeaRes`): skiff court 41.2 → 26.5 ms, flight 40.0 → 23.3 ms.
- [ ] 217 shader programs on High, 94 on Low; a 224 ms hitch entering the flight: warm each place's materials before showing it.
- [ ] High on the RTX 3060: 9–14 ms a frame; the contact-shadow pass costs its second scene render (about 2.7 ms with shafts and the painted filter), not its shading.
