# Open-source effects for the game: what is worth adopting

Date: 21 December 2026. Research only; nothing was downloaded, cloned or installed. Queries were generic technical terms. Licence and date facts come from GitHub API responses, raw LICENSE/README files and npm registry entries read on this date.

Labels: **Source [n]** means I read it at that URL (list at the end). **Inference** means my own judgement or memory, not confirmed in this session. "Not found" means I could not confirm it.

Important constraint: the game is on a three r16x-era build. Several candidates now require newer three (three.quarks needs 0.182 or later; postprocessing needs 0.168 up to below 0.188). Check the exact pinned version before choosing. Pinning an older release of each library is possible but I did not check which releases match.

## 1. Water

| Candidate | Repo | Licence | Last activity | Plain three.js | Fit |
|---|---|---|---|---|---|
| three.js Water (examples/jsm/objects/Water.js) | https://github.com/mrdoob/three.js | MIT (Source [1]) | pushed 2026-12-21 (Source [1]) | Yes. WebGLRenderer only; a WebGPU twin `WaterMesh` exists (Source [2]) | Flat mirror water, normal-map ripples. The header says it re-renders the whole scene from a mirrored camera into a 512x512 half-float target by default, which is its main cost (Source [2]). Fine for the small court pool; wrong tool for a vertical lake wall. |
| three.js Water2Mesh, Reflector, Sky | same repo | MIT | same | Water2 name is in the objects folder listing (Source [3]); I did not read it. Inference: Water2 adds refraction and flow maps, so two extra scene passes. | Same cost class as Water. |
| three.js ocean, GPGPU heightmap water, flowmap water examples | same repo | MIT | same | Inference (examples exist from memory, filenames not verified this session) | Reference code for Gerstner/FFT-like waves and for ripple simulation on a texture. Good source for a ripple map on the court pool. |
| boona13/threejs-grass-water-shaders | https://github.com/boona13/threejs-grass-water-shaders | MIT (Source [4]) | 2026-05-09; 17 stars | Yes, drop-in classes plus raw GLSL, built for three 0.170 (Source [5]) | Stylised water with procedural normals, up to 32 ripples, up to 48 foam rings (for example at rocks), shore glow and a painted shoreline mask. No depth buffer, so shore foam is painted by a mask, not computed. Small, readable, cheap. Thin evidence: one author, few stars, performance claims only for an M-series Mac (Source [5]). Best stylised starting point found. |
| jbouny/ocean | https://github.com/jbouny/ocean | MIT (Source [6]) | 2017-10-18; 808 stars | Written for ancient three | Realistic, not stylised, and unmaintained. Skip. |
| Nugget8/Three.js-Ocean-Scene | https://github.com/Nugget8/Three.js-Ocean-Scene | MIT (Source [7]) | 2023-11-19; 76 stars | Yes | "Mobile-friendly water shader" per its description; I did not read it. |
| Waterfall options | none dedicated | n/a | n/a | Search found no maintained three.js waterfall library. A forum post describes instanced dissolving quads plus bloom, and a WebGL2 demo gets a cartoon look by blurring then thresholding particles (Source [8]). Licences of those were not shown. | Inference: build the waterfall as a scrolling-texture mesh plus three.quarks mist (below). The blur-and-threshold idea suits a painted look. |

Not usable without checking: many shader demos on sharing sites (CodePen, Shadertoy, forum posts) show no licence, so treat them as all rights reserved. Several GitHub results had no licence file: davidllona/Threejs-water-shader, Romaixn/threejs-tsl-water-shader, ramesh-852000/sea-water-effect-three-js (all "none" in Source [9]). Do not reuse those. The tuxalin/water-shader repo is MIT but HLSL (Source [10]).

Caustics: I found only demo-level code (iamtechartist/threejs-water-fantasy-world, MIT, pushed 2026-12-19, 3 stars, Source [9]). Inference: a scrolling caustic texture projected as a light-cookie is a few lines and does not need a library.

Honest take on water: nothing found delivers "vertical wall of water" or a painted lake. Expect to write the lake shader ourselves and borrow pieces (normal scrolling, foam masks, ripple budget) from the boona13 and three.js examples.

## 2. Particles and trails

| Candidate | Repo | Licence | Last activity | Plain three.js | Notes |
|---|---|---|---|---|---|
| three.quarks | https://github.com/Alchemist0823/three.quarks | MIT (Source [11]) | pushed 2026-11-18; 1503 stars; npm 0.18.0, about 1.3 MB unpacked, peer three >= 0.182 (Sources [11], [12]) | Yes: BatchedRenderer, ParticleSystem, update in the loop (Source [13]) | Billboard, stretched billboard, mesh and trail (ribbon) renderers; batched to cut draw calls; mobile target with soft particles off; visual editor exporting JSON; TSL/WebGPU path exists (Source [13]). Simulation is on the CPU as far as I could tell (the README does not say; Inference). No benchmark numbers in the README. Strong fit for light motes, mist, letter dust, wake trails. |
| three-nebula | https://github.com/creativelifeform/three-nebula | MIT (Source [14]) | pushed 2026-10-22; 1264 stars | Inference: yes, plain three | Older CPU emitter/behaviour design; I did not read its README. Overlaps three.quarks; pick one. |
| wawa-vfx | https://github.com/wass08/wawa-vfx | MIT (Source [15]) | pushed 2025-09-23; 159 stars | Described as Three.js and R3F | Small, instanced; I did not read details. Older than quarks. |
| THREE.MeshLine | https://github.com/spite/THREE.MeshLine | MIT (Source [16]) | pushed 2026-10-20; 2350 stars | Yes | Wide camera-facing lines. A cheap option for scarf wisps and light ribbons if quarks trails are too heavy. Inference: three.js also ships Line2/fat lines in its examples (not verified). |
| @newkrok/three-particles | https://newkrok.github.io/three-particles/api/ | Not found | not checked | appeared in search (Source [8]) | Unverified; ignore unless needed. |

## 3. Physics, cloth, spring bones

| Candidate | Repo | Licence | Last activity | Plain three.js | Notes |
|---|---|---|---|---|---|
| Rapier (JS) | https://github.com/dimforge/rapier (JS bindings merged into its `typescript` directory; the old rapier.js repo is archived) (Source [17]) | Apache-2.0 (Sources [17], [18]) | main repo pushed 2026-11-01, 6414 stars; npm `@dimforge/rapier3d-compat` 0.21.0, 15 MB unpacked (npm package folder, includes wasm inlined; real download size not confirmed) (Source [18]) | Yes, engine-agnostic | Best rigid-body choice for falling, stackable letter blocks that Zip stands on: kinematic character controller, colliders, determinism. Inference: wasm is Rust, fast; the "compat" build embeds wasm as base64, adding load size. |
| Jolt Physics JS | https://github.com/jrouwe/JoltPhysics.js | MIT (Source [19]) | pushed 2026-11-21; 611 stars; npm 1.1.2, about 47 MB unpacked (Source [19]) | Yes | Strong engine, supports soft bodies in the C++ (README only lists SoftBodySharedSettings, Source [20]). Bigger and has more build flavours; I did not verify cloth works well in the JS build. Pick it only if Rapier's character controller falls short. |
| cannon-es | https://github.com/pmndrs/cannon-es | MIT (Source [21]) | last push 2024-01-06 (stale); 2105 stars | Yes | Pure JS and small, but unmaintained and weaker with stacking. Acceptable for a handful of blocks, not recommended for new work. |
| ammo.js | https://github.com/kripken/ammo.js | zlib-style text, GitHub shows no SPDX (NOASSERTION); LICENSE text begins "This software is provided 'as-is'..." (Source [22]) | pushed 2026-09-22; 4642 stars | Yes | Bullet port; large and awkward API. three.js has an ammo cloth example (Source [3] folder listing: physics_ammo_cloth.html). Not first choice. |
| three-vrm spring bone | https://github.com/pixiv/three-vrm | MIT (Source [23]) | pushed 2026-12-15; 2381 stars | Yes, but the package is described as "Spring bone module for @pixiv/three-vrm" (Source [24]) | Could not confirm that joints can be built without a VRM file. Good model of the technique (verlet chain with colliders). |
| threeZboingZboing | https://github.com/WebAR-rocks/threeZboingZboing | MIT (Source [25]) | 2022-04-08; 10 stars | Single-file bone spring-damper for a skinned mesh | Tiny and cheap for skirts, hair and scarf bones; stale and low-trust. Inference: the technique is about 100 lines, so copying the idea beats depending on it. |
| three-drape | https://github.com/serdarozturk/three-drape | Apache-2.0 (Sources [26], [27]) | published 2026-12-18 (Source [26]) | Yes | GPU neural cloth for garments with skinned colliders. Needs WebGPU for speed and a pretrained weights file; falls back to a slow CPU solver (Source [27]). Not for phones or a WebGL2 build. Watch, do not adopt. |
| three.js cloth example | https://github.com/mrdoob/three.js (webgl_animation_cloth, Inference: from memory) | MIT | n/a | Yes | Classic verlet grid with pins and sphere collision. A fine base for sails and a scarf as a CPU verlet strip. |
| Various small verlet repos | search results (Source [28]) | holocloth MIT (React), PBD-Flags MIT, several none | various | mixed | Toys; no clear winner. Several have no licence: do not reuse. |

Honest take: for a scarf, skirts and sails, writing a small verlet-strip class (about 150 lines) is cheaper and safer than adopting a stale library. Use Rapier for the blocks.

## 4. Sky, clouds, god rays

| Candidate | Repo | Licence | Last activity | Plain three.js | Notes |
|---|---|---|---|---|---|
| three.js Sky (Sky.js, SkyMesh.js) | https://github.com/mrdoob/three.js | MIT (Source [1]); files confirmed in Source [3] | active | Yes | Preetham-style physical sky. Realistic gradients; usable as a base then repainted by a gradient LUT. |
| three-geospatial (clouds, atmosphere, effects packages) | https://github.com/takram-design-engineering/three-geospatial | MIT (Source [29]) | pushed 2026-05-27; 1822 stars | README does not say whether packages need React; clouds package marked Beta (Source [29]) | Volumetric clouds are geospatial and ray-marched, meant for an Earth-scale scene. WebGPU rewrite in progress. Heavy for phones (Inference). Reference reading, not a drop-in. |
| FarazzShaikh/three-volumetric-clouds | https://github.com/FarazzShaikh/three-volumetric-clouds | No licence (Source [30]); archived | 2024-09-05 | n/a | No licence means no reuse rights. Skip. |
| leoawen/volumetric-clouds | https://github.com/leoawen/volumetric-clouds | MIT (Source [30]) | 2025-09-03; 23 stars | Yes | Low trust, unreviewed. |
| sky-cloud-3d, oss-web-3d, sailing-up | search results (Source [30]) | NOASSERTION, NOASSERTION, GPL-2.0 | various | n/a | Flag: sailing-up is GPL-2.0, avoid. The other two have unclear licences. |
| three-good-godrays | https://github.com/Ameobea/three-good-godrays | zlib-style text; GitHub shows no SPDX (Sources [31], [32]) | pushed 2026-11-05; 242 stars | Needs pmndrs postprocessing | Screen-space raymarched shafts that respect shadow maps; adapted from N8python's code (Source [32]). Higher cost than the cheap radial-blur God Rays effect in postprocessing (Inference). |
| pmndrs postprocessing GodRaysEffect | below | Zlib | active | Yes | Cheap radial god rays; listed among its effects (Source [33]). |
| three.js volume cloud example | three.js (Inference, from memory) | MIT | n/a | Yes | 3D noise texture slab, stylised look, cheap. Plausible painted cloud-sea base. Not verified this session. |

Honest take on the cloud sea: nothing found is a ready painted cloud sea. The game already has its own cloud-sea kit (per the repo's notes). Treat these as references.

## 5. Foliage, wind, post-processing

| Candidate | Repo | Licence | Last activity | Plain three.js | Notes |
|---|---|---|---|---|---|
| boona13 grass | as above | MIT | 2026-05-09 | Yes | Instanced blades; about 30k blades over 44x44 m at roughly 24 triangles a tuft; claimed under 1 ms on an M-series Mac (Source [5]). Pushing flattens blades under a character: nice for Zip. |
| simondevyoutube/Quick_Grass | https://github.com/simondevyoutube/Quick_Grass | MIT (Source [34]) | 2023-11-16; 234 stars | Plain three | Well-known tutorial grass; I did not read it. |
| al-ro grass, fabiodr/terra, Grassworks | search results (Source [35]) | Not found | n/a | n/a | No licence confirmed. Do not reuse without checking. |
| pmndrs postprocessing | https://github.com/pmndrs/postprocessing | Zlib (Sources [33], [36]) | pushed 2026-12-20; 3121 stars; npm 6.39.6, peer three >= 0.168 < 0.188 (Source [36]) | Yes, no React needed (Source [33]) | Merges effects into one pass to cut render operations; set up with antialias false, depth false, stencil false (Source [33]). Includes bloom, SSAO, god rays, outline, tone mapping, LUT grading, depth of field. Cost not quantified in its README. Inference: if the game already has its own finishing chain, adopting this means rewriting that chain. |
| N8AO | https://github.com/N8python/n8ao | CC0-1.0 (Sources [37], [38]) | pushed 2026-12-17; 534 stars; npm 2.1.2, peers three >= 0.137 and postprocessing >= 6.30 (Source [38]) | Yes. Needs WebGL2; three r161 or later recommended (Source [37]) | Quality presets: Performance (8 AO samples) for mobile and iGPUs, Low, Medium, High, Ultra; half-res AO gives about 2x to 4x speedup; costs quoted on an Apple M5 Max at 1080p: Medium about 0.7 ms, Ultra about 2.0 ms (Source [37]). Those numbers are not RTX 3060 or phone figures. Soft contact shadows suit a painted look. Note the project's own rule: Low and Medium must look like High, only cheaper. |
| realism-effects | https://github.com/0beqz/realism-effects | MIT (Source [39]) | last push 2024-02-04 | Yes | SSGI and motion blur, stale, heavy and photoreal. Not recommended. |

## Licence flags

- GPL: phdemartin/sailing-up (GPL-2.0, Source [30]).
- Unclear or none: FarazzShaikh/three-volumetric-clouds, several water repos and verlet toys (Sources [9], [28], [30]), al-ro and similar grass demos.
- zlib-style but no SPDX tag: ammo.js and three-good-godrays. Both texts are permissive (Sources [22], [32]); keep the notice with shipped code. Three-drape is Apache-2.0 but its weights derive from NeDO, whose licence I did not check (Source [27]).
- Apache-2.0 (Rapier, three-drape) needs the licence text and NOTICE kept in the shipped credits.
- Most shader demos on CodePen, Shadertoy and forums have no licence: assume none.

## Ranked shortlist

**Supervisor's note (Claude, 21 December).** The researcher was told the game is on an older three.js; it is on
**0.186.0** (`experiments/bellweather-arcade/package.json`). So three.quarks (needs 0.182 or later) and pmndrs
postprocessing (0.168 up to but not 0.188) both fit as it stands. What the game already has of its own: ambient
occlusion and a finishing chain (`src/kit/finish.ts`, `late-pass.ts`), letter blocks that fall and can be stood on,
spring bones on Zip's scarf, a cloud sea. So items 1, 3 and 6 would replace working code and are not taken up now.
Worth trying first, each as a small measured trial on the RTX: the MIT pool water (item 4) as the starting point
for the court pool and the Gate's water, and three.quarks (item 2) for spray and mist at the lake wall. Nothing was
run for this report; every statement of fit is the researcher's inference.

1. **Rapier (3D, compat build) for loose letter blocks.** Adds stable falling and stack-and-stand physics, a character controller for standing on blocks. Replaces any hand-made block physics. Risks: wasm load size (about 15 MB unpacked package, real transfer size not measured), needs a fixed step and care with the existing movement code. Apache-2.0 credit needed.
2. **three.quarks for mist, light motes, spray, letter dust and trails.** Adds batched particles and ribbon trails, plus a JSON editor. Risks: it currently needs three >= 0.182, which may force a three upgrade; the CPU-side simulation cost with many particles on phones is unmeasured; README gives no benchmark.
3. **N8AO on top of the existing finishing chain, via postprocessing.** Adds soft contact grounding for people, blocks and islands. Has a Performance mode and half-res option for phones. Risks: depends on pmndrs postprocessing (Zlib, three >= 0.168 and < 0.188) and an AO pass replaces the render pass, so it may conflict with the game's own post chain; the cost figures are from an Apple chip, so measure on the RTX 3060 and a phone.
4. **boona13 water and grass classes as a reference or starting fork for the court pool and island grass.** Adds painted foam rings, ripple budget, shoreline mask and pushable grass. Risks: tiny project (17 stars), one author, three 0.170 target; the lake wall still needs custom work.
5. **three.js Water/Reflector pattern, used only on the small court pool.** Adds real reflections cheaply at a small render target. Risk: a second scene render each frame; keep texture size small and skip it when off-screen.
6. **Hand-written verlet strips for scarf, skirts and sails, using three.js's cloth example and three-vrm's spring bone as references.** Adds secondary motion without a dependency. Risks: time spent writing it, and collisions for skirts against legs need simple capsules. Do not adopt three-drape yet (WebGPU, neural weights, slow fallback).

Not recommended: realism-effects, cannon-es for new work, any no-licence shader demo, GPL material.

## What I could not confirm

- Real compressed download sizes (Rapier, Jolt, quarks); only npm unpacked sizes.
- Whether three.quarks simulates on the CPU or GPU; whether it works on the project's pinned three.
- Performance on an RTX 3060 or on Android phones for any candidate; nothing was run.
- Whether three-vrm spring bone works without a VRM file.
- Contents of three.js's Water2, ocean, GPGPU water, cloud and cloth examples beyond filenames (listed from the folder or from memory).
- Licences for the grass demos by al-ro and others, and for NeDO weights.
- Actual look of any candidate in a painted style: all assessments of fit are Inference.

## Sources

1. https://api.github.com/repos/mrdoob/three.js (MIT, pushed 2026-12-21)
2. https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/objects/Water.js
3. https://api.github.com/repos/mrdoob/three.js/contents/examples/jsm/objects (and /examples listing for physics_ammo_cloth.html)
4. https://api.github.com/repos/boona13/threejs-grass-water-shaders
5. https://raw.githubusercontent.com/boona13/threejs-grass-water-shaders/main/README.md
6. https://api.github.com/repos/jbouny/ocean
7. GitHub search result: https://api.github.com/search/repositories?q=three.js+water+shader&sort=stars&per_page=12 (Nugget8 entry)
8. Web search results: https://discourse.threejs.org/t/how-to-make-3d-waterfall/21564 and https://piellardj.github.io/waterfall-webgl2
9. https://api.github.com/search/repositories?q=three.js+water+shader&sort=stars&per_page=12
10. https://www.github.com/tuxalin/water-shader (search result)
11. https://api.github.com/repos/Alchemist0823/three.quarks
12. https://registry.npmjs.org/three.quarks/latest
13. https://raw.githubusercontent.com/Alchemist0823/three.quarks/master/README.md
14. https://api.github.com/repos/creativelifeform/three-nebula
15. https://api.github.com/repos/wass08/wawa-vfx
16. https://api.github.com/repos/spite/THREE.MeshLine
17. https://github.com/dimforge/rapier.js and https://api.github.com/repos/dimforge/rapier
18. https://registry.npmjs.org/@dimforge/rapier3d-compat/latest
19. https://api.github.com/repos/jrouwe/JoltPhysics.js and https://registry.npmjs.org/jolt-physics/latest
20. https://raw.githubusercontent.com/jrouwe/JoltPhysics.js/main/README.md
21. https://api.github.com/repos/pmndrs/cannon-es
22. https://api.github.com/repos/kripken/ammo.js and https://raw.githubusercontent.com/kripken/ammo.js/main/LICENSE
23. https://api.github.com/repos/pixiv/three-vrm
24. https://raw.githubusercontent.com/pixiv/three-vrm/dev/packages/three-vrm-springbone/README.md
25. https://api.github.com/repos/WebAR-rocks/threeZboingZboing
26. https://tympanus.net/codrops/discover/three-drape/
27. https://three-drape.pages.dev/
28. https://api.github.com/search/repositories?q=three.js+verlet+cloth&sort=stars&per_page=10
29. https://raw.githubusercontent.com/takram-design-engineering/three-geospatial/main/README.md and https://api.github.com/repos/takram-design-engineering/three-geospatial
30. https://api.github.com/search/repositories?q=three.js+volumetric+clouds&sort=stars&per_page=10
31. https://api.github.com/repos/Ameobea/three-good-godrays
32. https://raw.githubusercontent.com/Ameobea/three-good-godrays/master/LICENSE
33. https://raw.githubusercontent.com/pmndrs/postprocessing/main/README.md and https://api.github.com/repos/pmndrs/postprocessing
34. https://api.github.com/repos/simondevyoutube/Quick_Grass
35. Web search results for grass (al-ro.github.io/projects/grass, github.com/fabiodr/terra)
36. https://registry.npmjs.org/postprocessing/latest
37. https://raw.githubusercontent.com/N8python/n8ao/master/README.md
38. https://api.github.com/repos/N8python/n8ao and https://registry.npmjs.org/n8ao/latest
39. https://api.github.com/repos/0beqz/realism-effects

**Supervisor's second note (Claude, 21 December, after Desmic's words the same afternoon; `docs/DECISIONS-20261210.md`, newest entry).** "Do not reuse", "skip" and "avoid" in the tables above mean: do not copy the code. They do not mean do not look. Desmic: "if they are open source, we can at least inspect the code ... We can look at the code and figure out how to implement ourselves." So the no-licence and GPL projects here (the volumetric clouds, the grass demos, sailing-up's sea, the shader demos on sharing sites) are reading matter: study the method, write our own, name the source in a comment and the task's notes. Only projects with a licence that lets a commercial game ship them have their code taken in, with the notice kept.

**Supervisor's note, 21 December, evening.** Desmic's rule changed again the same day: code from a project with no licence may now be used when it is clearly the best, provided it is listed in `experiments/bellweather-arcade/public/kits/LICENSES/UNLICENSED-CODE.md` and its author is asked for a licence. Where this page says a no-licence project may only be read, that is now out of date; GPL projects stay read-only. See `docs/DECISIONS-20261210.md`, newest entry.
