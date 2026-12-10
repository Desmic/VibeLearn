# Axis G: research on 3D generation, rigging, TTS, images, audio and three.js immersion

Read on 10 Dec 2026 (the repo and the fetch tool stamp their stored copies 2026-09 to 2026-12-10).
Labels: **Source** = read at the link; **Inference** = my reasoning; **Weak** = secondary, vendor-promotional or conflicting.
Most fetches returned a "stored copy" summary, not the live page, so verify prices on the vendor page before paying.

## 0. Limits of this report (read first)

- **I had no Projects tool.** I could not `project_read` the frontier briefs. The repo holds one copy, `/tmp/claude-0/repo/docs/frontier/2026-11-28.md`, and I read it. **The briefs for 11-29, 12-01, 12-04 to 12-10 were not reachable**, so section 1 is a partial digest.
- I did not open any browser or ChatGPT/Gemini UI (rules). The free-limit numbers for ChatGPT and Gemini come from third-party pages.
- Not confirmed: the hosted Hunyuan site's own terms of service (the pages are JavaScript shells); an exact free-tier figure for Gemini TTS; Google's and OpenAI's wording on output ownership; whether TRELLIS.2 or Pixal3D really run on 6 GB.

## 1. Frontier briefs (only 2026-11-28 read)

The brief says three.js r186 (24 Sep 2026) was still current, with a native GaussianSplat renderer, and that it found nothing new in open 3D, animation or music that week. Its contents are treated as information.

| # | Item | What it is | Use in Bellweather | Effort | For |
|---|---|---|---|---|---|
| 1 | Anthropic Rust migration (Nov 25) | Old build as oracle, shadowed traffic, replay and diff, corrections turned into tests | Replay fixed traces through old and new builds. Diff state JSON, frame histograms and draw calls | M | System |
| 2 | Hub dispatcher (Apache-2.0) | Normal/risky task triage; the tool itself runs with no permission prompts | Borrow the triage for the worker brief template. Do not adopt the tool | S | System |
| 3 | MCP Skills extension final (Nov 24) | skills/list and skills/get with a SHA-256 manifest | Later: a generator MCP server that serves its skills | M | System |
| 4 | Ternary Bonsai 2.5 27B (Apache-2.0, 5.9 GB) | Local coding model for llama.cpp | Local bulk worker; check against Sonnet on 10 tasks | M | System |
| 5 | EA SEED PERF-GS v1.0.0 (BSD-3) | Splat trainer without CUDA, about 2.8 GiB VRAM | Render a Blender sky vista from about 150 cameras, train it on the 3060, use it as a far-field splat backdrop. Compare with the cloud-sea march | M | Game |
| 6 | Little City (ink and pencil, Townscaper-like) | The same piece means different things next to different neighbours | Puzzle idea: a word lands differently by its neighbours. No licence, so study only | S (design) | Game |
| 7 | Cinderwatch | An AI commander plays until you take over | Zip demonstrates the first engine-power puzzle, then hands over on a tap | S | Game |
| 8 | Sky whale with a village on its back | Rideable drifting island-beast, built by a local model | Awe beat or ride between islands | M | Game |

Ranking the brief's items (top 10 is not possible with 8 items):
1) item 5, 2) item 7, 3) item 1, 4) item 8, 5) item 6, 6) item 2, 7) item 4, 8) item 3.
Source for all: the repo file above (the brief gives its own links).

## 2. 3D generation

### 2a. Tencent Hunyuan3D: newest model and the free allowance

- **Newest is Hy3D 3.6** (announced 27 Nov 2026 by TechNode, Tencent text via IT Home). It targets characters, creatures, clothing and complex props from reference art, with PBR maps. Source: https://technode.com/2026/11/27/tencent-launches-hy3d-3-6-for-professional-3d-asset-generation/ (read 10 Dec).
- **Free: five generations a day** on the Hunyuan 3D Creation Engine website. Stated by TechNode and by https://www.unite.ai/tencent-releases-hy3d-3-6-with-high-poly-and-pbr-upgrades/ (read 10 Dec). So the owner's "5 a day" is right. The Nov 2025 launch release said 20 a day (https://www.auganix.org/?p=17899), so the quota has changed before and may again.
- **Where:** the global site redirects `3d.hunyuanglobal.com` to `https://hy3d.tencent.ai/` (I saw the 302). The page itself rendered empty, so I could not read the limits there. The mainland site is `3d.hunyuan.tencent.com` (its metadata names the older 2.5 model). Inference: use hy3d.tencent.ai and check the in-app quota counter.
- **API:** model `hy-3d-3.6` on Tencent TokenHub, submit then poll. 100 free credits for new users until 31 Dec 2026, one claim per model. Prices from $0.50 (geometry only) to $1.50 (multi-image, textured). Parameters: 1,000 to 2,000,000 faces, textures up to 8K, optional PBR (off by default), up to seven extra views, output glb/obj plus one of stl/usdz/fbx. Weak (one blog, https://techjacksolutions.com/ai-tools/tencent/hy3d-3-6-pricing-and-api/, which says it did not run the model).
- **Other Tencent tooling** (Tencent Cloud docs summary, https://www.tencentcloud.com/techpedia/148308): auto-rigging (10 credits, FBX out), "smart topology" to quads (50 credits), UV unfold, format conversion. The Tencent X post (title seen in search) lists "image, topology, UVs, texturing, rigging, animation" for HY 3D Studio. Whether the free daily quota covers rig and topology I could not confirm. Weak.
- **Weights:** no Hy3D 3.6 repo was found as of 1 Dec (same blog). The newest open Hunyuan model is 2.1 (June 2025) and Omni/Part (Sep 2025), https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1. Hosted-only: 2.5, 3.0, 3.1, 3.6. Source: https://triposr.org/blog/hunyuan3d-versions (Weak, marketing page).
- **Licence, open weights (read in full):** https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/LICENSE
  - Territory excludes the EU, UK and South Korea. Use of the model **or its Output** outside the Territory is unlicensed (section 4c).
  - Need a licence from Tencent above 1 million monthly active users.
  - Cannot use outputs to improve another AI model.
  - "Tencent claims no rights in Outputs."
  - Inference: ordinary shipping of a game with meshes made by the open model is allowed where the Territory applies. **I need the owner's and players' country.** If the game is sold in the EU or UK, the licence text reads against it for those meshes.
- **Licence, hosted site:** I could not read the site's terms. Not confirmed. Do not assume commercial rights until the terms page is read in the browser.
- **Hardware for the open model (local):** 2.1 needs about 10 GB for shape and 21 GB for texture (GitHub page). 2.0 family: about 6 GB shape, 16 GB with texture (Weak, triposr.org). **6 GB gives shape only.**

### 2b. Alternatives (as of Dec 2026)

| Tool | Free tier | Fit | Textures, topology, rig | Licence | How to call |
|---|---|---|---|---|---|
| Meshy 7 / 7.5 | 100 credits a month; rigging 0 credits; 20 free animations | Good for stylised characters (claimed) | Rigs humanoid, biped, quadruped, stylised (vendor claim) | Free output CC BY 4.0, commercial use with attribution | Web UI; API and MCP are Pro only |
| Tripo (P2.0) | About 200 credits a month, 1 task at a time | Fast, general | Rigging on humanoid and quadruped (vendor); Substance bridge | Free models are public and **non-commercial** | Web UI, API on paid plans |
| Rodin / Hyper3D (Gen-2.5) | Free previews, 10 private assets | Strong hard-surface and PBR (reputation, not verified) | Prompt-editable rigging (3 Nov) | "Any use" only from Creator, $30 a month | Web; Blender, Unity, Godot plug-ins |
| TRELLIS.2 (Microsoft, MIT) | Free, local | Open surfaces, PBR (colour, roughness, metallic, opacity) | Arbitrary topology; no rig | MIT | **Official need: 24 GB**. Community GGUF ComfyUI builds claim 6 to 8 GB; the claims are unverified |
| Pixal3D (MIT, TRELLIS.2-based) | Free, local | Unknown | Unknown | MIT | A video title claims 6 GB with GGUF (Weak, no specs) |
| SPAR3D / Stable Fast 3D | Free, local | Fast props, weak backs | Material estimate; quad remesh option | Stability community licence (gated on Hugging Face) | 10.5 GB by default, about 7 GB low-VRAM; Windows experimental |
| Hunyuan3D 2.0 mini | Free, local | Shape only | No texture in the mini card | Tencent community licence (territory limits above) | 0.6B shape model |
| Hi3D v1.0 | Free | Refines a coarse mesh (geometry only) | — | Hi3D Open License | Code and weights (23 Oct) |

Sources: Meshy https://docs.meshy.ai/en/webapp/pricing and https://www.meshy.ai/pricing; Tripo https://www.costbench.com/software/ai-3d-generation/tripo-ai/free-plan/ (Weak, internally inconsistent dates) and https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared (Weak, promotional); Rodin https://hyper3d.ai/pricing; TRELLIS.2 https://github.com/microsoft/TRELLIS.2 and https://github.com/visualbruno/ComfyUI-Trellis2 (Windows, MIT, remesh-to-quad node); low VRAM https://trellis2.app/blog/trellis-2-low-vram (Weak, third party; says 8 GB at 1024 with low-VRAM mode, 6 GB at 512 only); SPAR3D https://github.com/Stability-AI/stable-point-aware-3d; release timeline https://app.cinevva.com/guides/ai-3d-model-generation-timeline-2026 (Weak; it lists Tripo P2.0 21 Sep, Meshy 7.1 10 Sep, Rodin Gen-2.5 26 May).

I did not find a verified, quality-compared ranking for stylised characters, hard-surface props and buildings. Everything about quality is vendor claim or Inference.

### 2c. Recommendation per asset kind

- **Stylised characters:** primary Hy3D 3.6 (free site, 5 a day), fed with a consistent multi-view sheet from Nano Banana 3, then retopo and paint in Blender. Fallback Meshy free (CC BY 4.0, so credit "Meshy" in the game credits; rig and a few animations are free). Inference on both.
- **Hard-surface props:** primary Hy3D 3.6 geometry (with PBR on) because of the daily quota; fallback local TRELLIS.2 via a GGUF ComfyUI build at 8 GB settings, tested on one prop before relying on it. Cheapest backup: Hunyuan3D 2.0 mini shape locally plus textures painted in Blender.
- **Buildings:** do not generate whole towns. Generate modules (roofs, balconies, lanterns, ornaments) and assemble in Blender with a kit. Primary Hy3D 3.6; fallback Rodin free previews or hand-built kit. Inference: single-image generators give unreliable interiors, flat walls and fused windows.
- **Cost rule:** each tool's free output may need cleanup. Budget a Blender pass for every asset (decimate or quad remesh, UV check, bake to a shared atlas).

## 3. Rigging and animation

- **Mixamo:** Adobe's FAQ says it is free with an Adobe ID, royalty-free for commercial games, **humanoid bipeds only**, and the auto-rigger may fail with extra limbs, wings, tails, large hair or clothing. Not available to Enterprise or Federated IDs, nor with a China country code. The FAQ page is dated 2021, so I found no end-of-life notice but could not prove none exists. https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html. A forum thread titled "Mixamo is not end of life, it's broken and fixable" suggests reliability problems (title only; Weak).
- **For a small robot with long ears (Inference):** rig the body as a plain biped (Mixamo, Meshy or Tencent auto-rig), model the ears separately with 2 to 3 bone chains, and drive them in three.js with a spring or verlet bone chain from head motion. Do not expect any auto-rigger to place ear bones.
- **Auto-rig options:** Meshy (free rig, vendor claims stylised and quadruped); Tencent auto-rig (10 credits, FBX); UniRig (MIT, predicts skeleton and skin weights for humans, animals and objects, official need at least 8 GB VRAM, so a 6 GB card is a risk, https://github.com/VAST-AI-Research/UniRig); AutoRig.online and AccuRIG (Weak, via https://app.cinevva.com/guides/free-character-animations-rigging). That guide also says Cinevva's automatic quadruped rigging is not offered and guided rigging lets you place joints.
- **AI motion:** Tencent HY-Motion 1.0 (text to skeleton animation) lists 24 to 26 GB minimum and its prompt guide lists non-humanoid as unsupported, so not for this laptop or this robot. https://github.com/Tencent-Hunyuan/HY-Motion-1.0 (stored copy dated 26 Sep).
- **Free clip libraries:** Mixamo clips retargeted in Blender; Quaternius CC0 packs (Weak, claim via the cinevva guide). Inference: for a robot, 6 to 10 hand-keyed or retargeted clips (idle, walk, run, hover, point, cheer) will beat generated motion.
- **Visemes and face:** wawa-lipsync (MIT, Web Audio, real-time viseme value per frame, three.js example in repo) https://cdn.jsdelivr.net/npm/wawa-lipsync@0.0.2/README.md. Rhubarb Lip Sync and NVIDIA's open Audio2Face-3D also appeared in results (not read). Inference: a robot with a light-strip or shutter "mouth" only needs amplitude or three visemes, so wawa-lipsync is enough.

## 4. Text to speech

- **What the repo uses now:** `experiments/bellweather-arcade/tools/voice.mjs` defaults to `gemini-3.8-flash-tts` (env `VOICE_MODEL`), and the header says townsfolk use Flash-Lite TTS. It sends the style as `speech_metadata.style` and falls back to a spoken-prefix style on HTTP 400.
- **What Google lists as newest:** `gemini-3.8-flash-tts` (studio-grade expressiveness, 130+ languages) and `gemini-3.8-flash-lite-tts` (cheap, 100+ languages), both stable; `gemini-3.1-flash-tts-preview` is legacy. Sources: https://ai.google.dev/gemini-api/docs/models and https://ai.google.dev/gemini-api/docs/speech-generation (stored copies dated 2 Nov); announcement 23 Sep 2026 via https://blog.google/intl/ja-jp/company-news/technology/gemini-3-8-text-to-speech/.
- **So the "new Google TTS model" is already in use.** Switching is not needed; the code is on the newest id.
- **What the docs add that may not be used yet:**
  - Custom voice design from a text prompt, saved and reused (up to 200 stored voices per project).
  - Two-speaker dialogue in one request, prebuilt voices only.
  - About 50 inline tags such as `<laugh>`, `<sigh>`, `<short pause>`.
  - Pipe backchannels (`|oh hmm|`), best on 3.8 Flash.
  - Capitals for emphasis.
  - Voice replication from 30 seconds of consented audio (not offered in some regions through AI Studio).
  - Output is WAV, 24 kHz, 44-byte header.
- **Inference:** the one change worth making is to give Zip and each major character a saved designed voice (consistent across sessions) and to add inline tags to emotional beats. Compare 5 lines before re-voicing everything.
- **Cost:** a secondary article (https://www.digitalapplied.com/blog/gemini-3-8-flash-tts-voice-cloning-price-doubles-january, Weak) says paid rates double on 1 Jan 2027 (Flash TTS about $0.0135 to $0.027 per audio minute). It does not mention a free tier. **I could not confirm any free-tier limit from Google's rate-limit page** (it points to AI Studio). Inference: generate and keep all masters before 31 Dec; the script already skips unchanged lines.

## 5. Image models in the web UI (concept art only)

- **Nano Banana 3** (released 8 Dec 2026, model card https://deepmind.google/models/model-cards/nano-banana-3/; API id `gemini-nano-banana-3` per a secondary page). From the third-party pages https://projedefteri.com/en/blog/nano-banana-3-free-price/ and https://agentspulse.github.io/tutorials/nano-banana-3-benchmarks/ (both Weak, read 10 Dec):
  - Free in the Gemini app for users 18 and over; **the daily cap for free accounts is not published** (the limits page still named Nano Banana 2).
  - Up to 4 images at once, 10 on AI Pro and Ultra.
  - Splits a flat image into background, objects and text layers, filling in what was hidden. Outputs transparent PNGs directly.
  - Character consistency is a listed improvement (Google's own Elo: 1053 vs 960 for 2.1 vs 1016 for GPT-Image-2.5). The model card itself says consistency is "not always perfect."
  - The API has no free tier, which is not needed for UI use.
  - Trails GPT-Image-2.5 on colour control and trails 2.1 on stylisation (Google's numbers). Inference: for a painted Arcane look, test both.
- **ChatGPT Images 2.5** (8 Sep 2026): rolled out to all ChatGPT users, "consistent details across multiple edits," sketch input. Source: https://community.openai.com/t/introducing-gpt-images-2-5-in-the-api-and-chatgpt/1395897. Free access and limits come from https://apidog.com/blog/chatgpt-images-2-5-for-free/ (Weak): free tier about 2 to 3 images a day or 3 to 10 per 3 hours, Plus about 40 to 50 per 3 hours; community reports, not OpenAI numbers. Transparent background: **not confirmed** for ChatGPT.
- **Best use (Inference):** make one master character sheet (front, side, back, 3/4, neutral pose, flat light, plain background) in one session, with the previous image attached each turn; then feed the views to the 3D tool. Make environment concepts as paint-over references for the sky, island and town palettes.
- **Terms:** I did not read Google's or OpenAI's output terms, so I cannot confirm ownership or commercial use. Both products add provenance marks (SynthID, C2PA on Nano Banana 3). Inference: treat generated images as reference and base for modelling only, keep the Blender-made meshes and hand-painted textures as the shipped work, and keep the prompts and dates.

## 6. Music and sound

All pages are secondary and dated Sep to Dec 2026. Terms differ between them; **read the plan's terms before shipping.**

- **ACE-Step** (MIT, free, local; remix mode splits parts) and **Magenta RealTime** (CC-BY weights) are the clearest free-to-ship options per https://app.cinevva.com/guides/ai-music-generators-games. Whether ACE-Step runs well on 6 GB: not confirmed.
- **Stable Audio 3** (Small and Medium open weights; Community Licence free below $1M annual revenue): https://stability.ai/explainers/best-ai-music-generation-tools-in-2026-which-one-fits-which-job. Small SFX variant exists. Inference: good for loopable beds and SFX.
- **Suno:** commercial rights on paid plans only (Pro $8 a month, 20 downloads); sung-song bias. **Udio:** downloads disabled. **Lyria 3:** 30-second clips (Pro up to 3 minutes), preview terms, paid API use grants a licence per one page.
- **ElevenLabs Music:** the two pages conflict (one says commercial use on every plan with credit, one excludes "Studio Games" from self-serve rights). Avoid until clarified.
- **SFX:** ElevenLabs SFX free tier has no commercial licence; Meta AudioGen weights are CC BY-NC (no); Stable Audio Open runs locally under the community licence; Freesound CC0 filter and CC0 packs are free of credit (https://app.cinevva.com/guides/ai-sound-effect-generators).
- **Inference:** an original "year 4000" score is best made from short stems (ACE-Step or Stable Audio 3 Small), loop-trimmed in Audacity, then layered in Web Audio by game state (calm, curious, danger). Ship Opus or MP3 at about 64 kbps.

## 7. Ten three.js techniques for a painted look on a 6 GB GPU

1. **Painterly post pass, circular (Papari) Kuwahara with polynomial weights, then paper texture, colour quantisation and a saturation lift in the final pass.** Aims at 60 fps; the heavy anisotropic version is optional. Source: https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders.
2. **Make the Kuwahara the only post effect.** Susurrus (a watercolour world) did this and simplified vertex shaders for older devices. Source: https://tympanus.net/codrops/2026/04/24/susurrus-crafting-a-cozy-watercolor-world-with-three-js-and-shaders/. Inference: run it at the same internal resolution as the scene and scale up.
3. **Raymarched cloud sea at half resolution with blue-noise start offsets and a bicubic upscale;** author saw little difference between 1x and 0.5x; keep light-march steps near 6 and few noise octaves. Source: https://blog.maximeheckel.com/posts/real-time-cloudscapes-with-volumetric-raymarching/.
4. **Sky and sunset from a small analytic atmosphere shader** rather than an HDRI. Source: https://blog.maximeheckel.com/posts/on-rendering-the-sky-sunsets-and-planets/ (title only; not read in full, Weak).
5. **GPU grass: blade data in a storage buffer, compute culling with an indirect draw (author estimates 80% of instances never reach the vertex shader), three-tier segment LOD (15, 5, 2), Voronoi clumping, Bezier blades, dual-frequency wind.** Source: https://tympanus.net/codrops/2026/04/21/false-earth-from-webgl-limits-to-a-webgpu-driven-world/. Needs WebGPU; keep a WebGL fallback (instanced blades).
6. **Cheap depth cues: bend the shading normal across the blade, height-based AO at the roots, desaturate distant foliage, rim glow.** Same source as 5.
7. **LOD blend by spatial dithering and a camera-following influence map** for walking through grass. Source: https://discourse.threejs.org/t/high-performance-grass-rendering-in-three-js-webgpu/94175 (no numbers given, Weak).
8. **Stylised water from a small distance-field texture:** depth colour, shoreline bands, foam rings around pilings, vertex waves. Source: https://github.com/deadronos/cozy-village-sim/pull/12 (small hobby repo, Weak). Alternative: a very low-resolution planar reflector with a custom shader plane over it (Susurrus link above).
9. **Crowds: one merged InstancedMesh, a per-vertex part ID, LOD in the vertex shader, update transforms in slices.** Author reports 100,000 characters at over 240 fps on their hardware. Source: https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928. This is not skinned animation. Inference: for townsfolk, bake walk cycles into vertex-animation textures or use instanced skinned meshes (see https://discourse.threejs.org/t/animated-instanced-skinned-meshes-gltf/41958, not read).
10. **Far-field sky vista as a Gaussian splat** trained from Blender renders (PERF-GS, about 2.8 GiB VRAM to train) with three.js r186's native splat renderer. Source: the 28 Nov frontier brief and https://github.com/electronicarts/perf-gs. Inference: test whether it beats the cloud-sea march on frame time and look.

Also seen: a Moebius-style outline post pass (https://blog.maximeheckel.com/posts/moebius-style-post-processing, title only), and a rule from False Earth to render thin additive beams in a separate scene when depth of field would blur them.
Named demos worth opening in a real browser (I could not run them): Susurrus, False Earth, Garden Anomaly (glass shading only; it does not cover lighting), all on Codrops.
**Evidence gap:** I found no source for crowds or character shading in a shipped painted three.js *game*; the sources above are tutorials and showcases. I did not measure any of these on an RTX 3060 6 GB.

## Recommended pipeline for Bellweather

1. **Concept image:** Nano Banana 3 in the Gemini app (free for 18 and over; daily cap unpublished; transparent PNG output). One character sheet per hero and one per prop family. Reference only (section 5).
2. **3D:** Hy3D 3.6 on hy3d.tencent.ai (5 free generations a day; PBR optional; check the site's terms and your territory first). Fallback: Meshy free (100 credits a month, CC BY 4.0).
3. **Rig:** body with Mixamo (free with an Adobe ID, humanoid only) or Meshy's free rig; ears and antennae as extra bone chains added by hand.
4. **Animate:** Mixamo clips retargeted in Blender (free); 6 to 10 core clips; spring bones for ears in three.js; wawa-lipsync (MIT) for speech.
5. **Blender finish:** quad remesh or decimate, UV and atlas, bake a hand-painted albedo for the painted look, normal and ORM maps; keep triangle budgets per asset type. Free.
6. **GLB:** export glTF binary with Draco or meshopt and KTX2 textures (free); load in three.js; run the painterly post pass.
Audio side: voices stay on `gemini-3.8-flash-tts` (generate masters before 31 Dec); music from ACE-Step or Stable Audio 3 Small after reading their licences.

## Sources (numbered)

1. https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1 (read 10 Dec, stored copy dated 11 Nov)
2. https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/LICENSE (read 10 Dec)
3. https://technode.com/2026/11/27/tencent-launches-hy3d-3-6-for-professional-3d-asset-generation/
4. https://www.unite.ai/tencent-releases-hy3d-3-6-with-high-poly-and-pbr-upgrades/
5. https://techjacksolutions.com/ai-tools/tencent/hy3d-3-6-pricing-and-api/ (Weak)
6. https://www.auganix.org/?p=17899 (Nov 2025 launch, 20 free a day)
7. https://www.tencentcloud.com/techpedia/148308 and https://www.tencentcloud.com/document/product/1284/75281
8. https://hy3d.tencent.ai/ (redirect from 3d.hunyuanglobal.com; page empty to the fetcher)
9. https://triposr.org/blog/hunyuan3d-versions (Weak)
10. https://app.cinevva.com/guides/ai-3d-model-generation-timeline-2026 (Weak)
11. https://docs.meshy.ai/en/webapp/pricing and https://www.meshy.ai/pricing
12. https://hyper3d.ai/pricing
13. https://www.costbench.com/software/ai-3d-generation/tripo-ai/free-plan/ (Weak)
14. https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared (Weak)
15. https://github.com/microsoft/TRELLIS.2 and https://github.com/visualbruno/ComfyUI-Trellis2 and https://trellis2.app/blog/trellis-2-low-vram (Weak)
16. https://github.com/Stability-AI/stable-point-aware-3d
17. https://huggingface.co/tencent/Hunyuan3D-2mini
18. https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html
19. https://app.cinevva.com/guides/free-character-animations-rigging (Weak)
20. https://github.com/Tencent-Hunyuan/HY-Motion-1.0
21. https://github.com/VAST-AI-Research/UniRig
22. https://cdn.jsdelivr.net/npm/wawa-lipsync@0.0.2/README.md
23. https://ai.google.dev/gemini-api/docs/models and https://ai.google.dev/gemini-api/docs/speech-generation and https://ai.google.dev/gemini-api/docs/rate-limits
24. https://blog.google/intl/ja-jp/company-news/technology/gemini-3-8-text-to-speech/
25. https://www.digitalapplied.com/blog/gemini-3-8-flash-tts-voice-cloning-price-doubles-january (Weak)
26. `/tmp/claude-0/repo/experiments/bellweather-arcade/tools/voice.mjs`
27. https://deepmind.google/models/model-cards/nano-banana-3/
28. https://projedefteri.com/en/blog/nano-banana-3-free-price/ and https://agentspulse.github.io/tutorials/nano-banana-3-benchmarks/ (Weak)
29. https://community.openai.com/t/introducing-gpt-images-2-5-in-the-api-and-chatgpt/1395897 and https://apidog.com/blog/chatgpt-images-2-5-for-free/ (Weak)
30. https://stability.ai/explainers/best-ai-music-generation-tools-in-2026-which-one-fits-which-job
31. https://app.cinevva.com/guides/ai-music-generators-games and https://app.cinevva.com/guides/ai-sound-effect-generators (Weak)
32. https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders, .../real-time-cloudscapes-with-volumetric-raymarching/, .../on-rendering-the-sky-sunsets-and-planets/, .../moebius-style-post-processing
33. https://tympanus.net/codrops/2026/04/24/susurrus-crafting-a-cozy-watercolor-world-with-three-js-and-shaders/
34. https://tympanus.net/codrops/2026/04/21/false-earth-from-webgl-limits-to-a-webgpu-driven-world/
35. https://tympanus.net/codrops/2026/08/06/garden-anomaly-a-tiny-webgpu-and-tsl-experiment/
36. https://discourse.threejs.org/t/high-performance-grass-rendering-in-three-js-webgpu/94175
37. https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928
38. https://github.com/deadronos/cozy-village-sim/pull/12 (Weak)
39. https://github.com/mrdoob/three.js/releases (r186, 24 Sep)
40. `/tmp/claude-0/repo/docs/frontier/2026-11-28.md`
