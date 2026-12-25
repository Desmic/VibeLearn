# Characters: models and animation (research, 7 Nov 2026)

**25 December 2026 · Historical for its people; do not make the "Next townsfolk".** Nobody there has a job or wears patched clothes from need ([the year 4000](../../../docs/YEAR-4000.md)); the notes on making models may still help.

Desmic: "character models are also important … research on how to create high quality models for
characters, also animations; new AI models are released every week". This is what is out there now and
how it fits Bellweather (stylized, painted, three.js, every tier a scaled-down High; CC0/permissive only).

## What exists (Nov 2026)

**Image/text → 3D mesh (open weights)**
- **Pixal3D** (Tencent ARC, May 2026; multi-view Sep 2026), MIT code and weights (DINOv3 encoder under its
  own licence). Single pass, keeps flat saturated colours (good for a painted look), has a low-VRAM mode;
  C++/GGML build runs on NVIDIA, AMD and Mac. The likeliest match for "fast, under 8 GB, released recently".
- **TRELLIS.2** (Microsoft, Dec 2025), MIT. Highest fidelity, PBR up to 4K; dense meshes (decimate);
  colour drift on flat illustrations (feed it soft 3D-render references).
- **Hunyuan3D 2.1** (Tencent, Jun 2025): best open PBR texturing, can be fine-tuned to a style; its weights'
  licence excludes the EU, UK and South Korea, and its paint stage wants ~21 GB.
- **SPAR3D / TripoSR**: sub-second, lower quality (fine for distant props).
- Hosted (paid/limited): Meshy 7, Tripo P1.0 (~2 s, auto-rig), Rodin Gen-2.5, Hunyuan 3D 3.1.

**Rigging**
- **UniRig** (VAST/Tsinghua, SIGGRAPH 2025), MIT, ~8 GB VRAM: skeleton + skin weights for any mesh.
- **SkinTokens** (used by AssetFurnace): humanoid skeleton and weights, plain PyTorch.

**Motion**
- **HY-Motion 1.0** (Tencent, Dec 2025): text → human motion (SMPL-H, 22 joints, 30 fps), 1B and 0.46B
  "Lite"; needs a retarget onto our rig (Blender).
- **Quaternius Universal Animation Library** (CC0): already baked onto our rig (`tools/bake-ual.js`).
- Hosted: DeepMotion SayMotion, Uthana (text/video → motion).

**All-in-one**
- **AssetFurnace** (Apache-2.0, Oct 2026): prompt/picture → Pixal3D/TRELLIS.2/Hunyuan → retopo →
  SkinTokens rig → 21 fitted moves → GLB for three.js. Mac and Linux first; Windows "limited testing".

## What the field agrees on
- AI meshes have no animation topology: fine for background folk, but hero characters need a retopology
  (edge loops at joints and the face), and textures often bake in lighting.
- Picture first: an A-pose, open hands, soft 3D-render lighting give the cleanest meshes.
- Stylized games keep characters readable: big shapes, clear silhouettes, hand-painted colour, faces that
  act. Arcane's people are 3D bodies with painted textures and very expressive faces.

## The plan for Bellweather
1. **Now (no GPU needed):** raise the body kit and the heroes in Blender by script (`authoring/characters`):
   better proportions, hands, clothing folds and layers, hair as sculpted shapes, painted vertex colour (warm
   light, cool shade, worn edges, as the Gate), keep the face rig (morphs for talk, blink, feelings) and the
   CC0 animation library; add more clips by retargeting.
2. **With a GPU (Desmic's PC if it has an NVIDIA card, or a free/rented cloud GPU):** concept picture (A-pose)
   → Pixal3D (or TRELLIS.2) → Blender: decimate/retopologise, repaint in our palette, rig (UniRig or our body
   kit's skeleton so the same clips play) → GLB under `public/characters/`. Motion: HY-Motion Lite for new
   moves (retargeted in Blender), the CC0 library for the basics.
3. Every character, made either way, goes through the same checks (asset budgets, face rig present, clips
   play) so the system can make them for other games too.

Sources: github.com/Bingeljell/image-to-3dlab; app.cinevva.com/guides/ai-3d-model-generators and
/ai-3d-model-generation-timeline-2026; github.com/VAST-AI-Research/UniRig; arxiv.org/abs/2512.23464.

## Built (7 Nov 2026, v136): the route from a prompt to a townsperson
Desmic: "we can use free tiers for collab or hugging face etc." The pieces, each tested except the
Hugging Face calls themselves:
1. `tools/gen3d/gen3d.py concept --name N --prompt "..."` — a concept picture from FLUX.1-schnell
   (Apache-2.0) on its public Space, with a fixed style suffix (full body, arms down at the sides as the
   skeleton's rest pose, plain background, soft light, painterly stylized, original design).
2. `tools/gen3d/gen3d.py mesh --name N` — Pixal3D (MIT) on `TencentARC/Pixal3D`: preprocess → generate_3d →
   extract_glb_api (decimation and texture size set). `api` prints both Spaces' current API to re-check.
   ZeroGPU: anonymous use gets little GPU time; a free account's token in `HF_TOKEN` (repo `.env`, never
   printed) gets more. One character reserves ~6 GPU-minutes (30 s + 120 s + 240 s).
3. `authoring/characters/import_ai_character.py` (Blender) — import and join, stand on the ground facing
   the game's front at the kit's height, decimate (9k tris), bake the texture's colour into vertex colour,
   the kit's occlusion, then **weights copied from the nearest body-kit surface** (bone heat fails on
   generated meshes: tested, every group came back empty) onto the shared 17-bone skeleton; exports one
   part `body.<name>`. Tested on a stand-in (Mira's kit figure merged, unwrapped and baked to a texture, as
   a generator would hand it over): 9k tris, 83 KB, bends cleanly at neck, chest, elbow, hip and knee.
   Known limit: a bag hanging by the hand follows the forearm.
4. The game: `GENERATED_BODIES` (src/worlds/first-words-looks.ts) lists shipped bodies; about a third of
   the townsfolk then use one (`townsfolkLook(seed, kit)`); `?generated=file.glb:body.name` adds one for a
   look-dev run (`tools/chardev.mjs --extra ...`). None ship yet, so the game is unchanged.

**Since then (7-8 Nov):**
- Concepts come from **GPT Image** (Desmic's choice): `gen3d.py prompt --prompt "..."` prints the prompt to
  paste into ChatGPT (save as `ai/<name>/concept.png`), or `concept --via gpt` uses the OpenAI Images API
  (`OPENAI_API_KEY`, needs api.openai.com allowed). FLUX stays as `--via flux`.
- The style suffix asks for the skeleton's rest pose (arms down at the sides, a little apart, open hands).
  Pictures that still hold the arms out are handled: the import fits the kit's arms to the figure's arms
  (raise 0-48°, nearest-point distance), skins there, and lowers them into the rest pose. Tested 25° → 25°.
- Prompt advice from the first concept: a closed, gentle smile (the expression is painted in; generated
  bodies have no face rig), few small props (they become lumps), one figure on a plain background.
- First concept: `ai/baker/concept.png` (GPT Image, original). Next: mesh → import → GENERATED_BODIES.

**Network:** Desmic allowed `huggingface.co`, `*.hf.space`, `*.hf.co`, `api.openai.com` on 8 Nov; the session
that asked still got proxy 403 (rules fixed at session start). Test first in a new session. Desmic's laptop
GPU (RTX 3060 Laptop, 6 GB) could also run Pixal3D's low-VRAM mode locally.

## Where the meshes come from (research, 8 Nov 2026)
Free GPU quotas are the constraint. Findings (sources named; vendor claims marked):
- **Hugging Face ZeroGPU (free):** ~5 min of GPU a day. Pixal3D's export step asks for 240 s per call, which a
  free account may not request; TRELLIS.2's calls ask for 120 s (`gen3d.py mesh --engine trellis2`, the default).
- **Local, RTX 3060 Laptop 6 GB:** TRELLIS.2 GGUF in ComfyUI (Aero-Ex/ComfyUI-Trellis2-GGUF; a guide gives Q4 peak
  6.0-6.5 GB and ~8 min per character on a 16 GB card); TRELLIS.2's own README needs 24 GB. Hunyuan3D WinPortable
  claims 3 GB for shape and 6 GB for texture with 24 GB RAM, but its licence is not permissive (excludes the EU,
  UK, South Korea). Pixal3D.cpp (GGML) has only a CPU Linux build and ~43 GiB of weights. It would occupy the GPU
  for 10+ minutes per character; Desmic has other workloads.
- **Free cloud GPUs:** Kaggle (T4/P100, ~30 GPU h a week, commonly reported), Colab free (T4, no published limit),
  Modal ($30 a month free compute, code-first). Pixal3D has `--low_vram` (`python inference.py --image x.png
  --output o.glb --low_vram`, resolution 1024) and `ATTN_BACKEND=sdpa`, but no Colab notebook and no tested VRAM.
- **Hosted:** Tripo free = 200 monthly credits (~13 models, a reviewer got 3-4), public CC BY 4.0 non-commercial,
  GLB export locked on the free plan (seen 8 Nov); Pro about $20 a month with private/commercial rights (per a summary
  of its terms; API output terms unconfirmed); API $0.01 per credit: textured image-to-3D 30.3 credits, auto-rig 25.
  Tencent Hunyuan 3D global: 20 free generations a day; API Normal 25 credits (textured), auto-rig 10, UV 10, smart
  topology 50, $0.0135-0.015 per credit, real-name authentication, a 1,000-credit promotion ended 30 Jun 2026.
  Meshy: free monthly credits with CC BY 4.0 attribution; API prepaid, rigging 5 credits. Rodin: 10 one-time credits.
  Seed3D 2.0 (ByteDance): $0.353 a generation through Atlas Cloud (vendor claims 92.8% wins over Tripo 3.0).
  Tripo and Tencent are both China-founded; judge them on terms, quality and access.
- **What matters for us:** the importer decimates to 9k triangles and bakes colour into vertices, so texture fidelity
  to the concept and a clean A-pose matter more than polygon count. Read each service's output terms before
  shipping (Tencent: https://www.tencentcloud.com/document/product/301/78149; the page blocked automated fetches).

## Next townsfolk (proposed 8 Nov; prompts go to GPT Image)
The baker is young, slim, light-skinned and round-faced. The next four differ in age, build, skin, hair and hat
silhouette, each tied to the story. Print any with `python3 tools/gen3d/gen3d.py prompt --prompt "<description>"`
(the suffix adds: full body, arms down, plain grey background, a calm closed-mouth smile, empty hands, original
design). Few small props, none in the hands: they come out as lumps. Save as `authoring/characters/ai/<name>/concept.png`.
1. **skiffwright** (Stop 1's skiff; a stocky, practical silhouette): "a stocky middle-aged skiff mender, a woman in
   her fifties with warm deep-brown skin, short grey-streaked black coils tied back with a sea-green patterned
   headwrap, a mustard waxed-oilcloth apron over a rolled-sleeve indigo work shirt, wide canvas trousers patched at
   the knees, sturdy tan boots with brass buckles, a plain leather belt with small pouches, a faded rope-and-cloud
   pattern stitched along the apron hem"
2. **kiteminder** (the kite-watching neighbour in the skiff scene; tall and lean): "a tall lean man in his sixties
   with weathered tan skin, a neat white moustache and a wind-tousled white fringe under a flat cloth cap, a patched
   sky-blue windbreaker with long ribbon streamers sewn along the cuffs, a cream knitted scarf, loose olive
   trousers tucked into soft grey boots"
3. **lamplighter** (the festival lanterns of the opening; round and gentle): "a gentle round-faced man in his
   thirties with medium-brown skin and close-cropped black hair, round brass-rimmed glasses, a long charcoal coat
   with a high collar and a row of small brass buttons, a warm amber scarf, narrow dark trousers, polished black
   boots, a small glowing-lantern emblem embroidered on the chest"
4. **bellkeeper** (Chime Isle; slender): "a slender young woman in her twenties with light olive skin and a long
   dark-plum braid down her back, a high-collared teal coat with silver bell-shaped buttons and bell-patterned
   trim, a cream sash, soft pleated trousers and slim boots"
Still to ask Desmic: the baker's proportions are lifelike, the kit's people are big-headed; which is the direction?
