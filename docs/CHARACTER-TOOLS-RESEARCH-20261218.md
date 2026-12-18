# Character tools research: Meshy, Tripo and others against today's Tencent pipeline

18 December 2026. Asked by Desmic ("look at meshy or tripo or any other alternative which would make this way easier and
faster, better"). Web research by an Opus worker, summarised by Claude. **Nothing here was tested by us**: every claim is
the vendor's own documentation or a secondary page read on 18 Dec, marked Source [n] or Inference. No account was made,
nothing was bought or downloaded. Prices and plans are Desmic's to decide.

## What hurt today (the test each tool is judged against)

1. Tencent's site needs a VPN that stalls; the one-shot generator is 5 a day with a 20 minute queue.
2. The site's bone binding timed out (HTTP 524), so we wrote our own rig script (`authoring/characters/build_zip_hero.py`).
3. The one-shot mesh is 1.5M triangles, not one closed skin, with thousands of small UV islands; the staged retopology was good.
4. One texture detail was wrong (the back star) with no way to repaint a region; eyes are painted on, not parts.
5. Everything is one fused mesh. 6. Everything was clicked through a web page. 7. The licence must allow a shipped game.

## Recommendation

Try **Meshy (Pro plan)** and **Tripo (pay-as-you-go API)** side by side on Zip's three turnaround pictures; expect Meshy to
become the main pipeline. Both appear reachable without a VPN (Inference), take several views, retopologise to quads or a
low-poly mesh, auto-rig to a Mixamo-named skeleton, have animation libraries, and can be scripted (API, CLI, MCP server).

Meshy leads in three places: an A-pose or T-pose can be asked for at generation; it has region repaint tools (mask and
prompt, healing brush, stamp, flat colour); its MCP server covers rigging and animation. Tripo is cheaper per try (about
$1 to $2.50), its P2 model gives native quads, and its rigger names bones for Mixamo, ActorCore, Unity, Unreal or VRM.

Still by hand in Blender for the hero: **ear bones** (Meshy says it does not offer extra bones such as tails [3]; our script
already adds them), shoulder and elbow weight fixes, separate glowing eyes, visor and chest ring, the painted shader.
For about ten townspeople a scripted chain (multi-view, low-poly or quad remesh, Mixamo-template rig, our clips retargeted)
should need only light touch-ups (Inference). Nothing serious runs on the 6 GB laptop card. Tencent's model stays available
without a VPN through hosts such as fal.ai (Hunyuan 3.1 Pro, up to 8 views [17]) if its look stays the best.

## Comparison

| Tool | Views in | Topology | Texture edit | Parts | Auto-rig | Animations | API | Cost per character (several tries) | Licence | Main weakness |
|---|---|---|---|---|---|---|---|---|---|---|
| Meshy | 1 to 4 images, first is the front [2][5] | Remesh to quads or triangles, target count; low-poly copy [2][6] | Web: mask and prompt repaint, healing, stamp, flat paint [9]; API: whole-model retexture only | Auto Split by named part or colour, keeps texture, built for printing [7] | Biped and quadruped, 9 skeleton templates incl. Mixamo, finger bones, joint markers you can drag [3][4] | Library of several hundred clips (weak source) [5]; text and video to motion [5] | REST v2, CLI, remote MCP with rig and animate [5][8] | about 200 credits, roughly $4 of the $20 Pro month | Paid: private, customer-owned. Free: CC BY 4.0 and public [10] | No extra bones; parts tool is for printing |
| Tripo | Front plus left, back, right [12] | Smart low-poly to 20k triangles; quads; P2 native quads to 25k [12][14] | Magic Brush on the current view, web only [18] | Part generation only untextured; segmentation $0.40 [12][13] | 8 rig types; Mixamo, ActorCore, Unity, Unreal, VRM naming [11] | 90+ presets; retarget $0.10 a clip [11][13] | REST v3, MCP, ComfyUI nodes [15] | about $1 to $2.50 per full try | Paid: private and commercial. Free: CC BY, public; commercial use unclear [19] | Bone list not documented; few independent rig reviews |
| Rodin (Hyper3D) | Yes (Inference) | Quads; smart low-poly [20] | Unknown | BANG splits into closed parts [21] | None found | None found | Business plan only, $120 a month [20] | $0.30 to $0.50 a model; $0.40 on fal [20][22] | Free plan lacks "any use" [20] | No rig; API is dear |
| Hunyuan 3.1 via fal | Up to 8 [17] | Minimum 40k faces [17] | No | No | No | No | Yes | Not checked | Host terms not checked | Same mesh problems as today |
| Mixamo, AccuRIG | n/a | n/a | n/a | n/a | Humanoid only; free AccuRIG cannot add bones [23][24] | Mixamo library | No | Free | Mixamo free with Adobe ID | No ear bones; manual web page |

## Notes per tool

**Meshy.** Multi-image request options: `pose_mode` a-pose or t-pose, `should_remesh` with `topology` quad or triangle,
`target_polycount` 100 to 300,000, `texture_image_urls` (the same views guide the texture), PBR maps, 2k to 8k textures
(Source [2]). Meshy 7.5 is the default since 4 Dec (Source [5]). The N1 texture model paints base colour with few seams
and no PBR maps (Source [6]); it may suit a painted look better (Inference). Credits (Source [1]): textured generation 30,
4K geometry +5, low-poly copy +10, remesh 5, retexture 10, rig 5, animation 3 a clip, Auto Split 10; the API needs Pro.
Rigging (Source [3][4]): T or A pose facing +Z, under 380k triangles, Mixamo template by default, `include_fingers`,
GLB and FBX out; "Smart Rig (Beta)" handles robots and creatures but those rigs cannot use the animation library.
Auto Split refuses Smart Topology and low-poly models (Source [7]); expect capped closed solids (Inference).
Plans (Source [10]): Pro about Rs 1,699 a month (a sale price of about half was showing), 1,000 credits, API included;
Free 100 credits, no API, output CC BY 4.0 and public. One reviewer calls the auto-rig the weakest part (it once took the
back for the front) (Source [25], a single review).

**Tripo.** The global developer site is separate from the China site (Source [15][16]). H3.1 multi-view needs a front
plus at least one other view; `quad` forces FBX; `smart_low_poly` 500 to 20k triangles and may fail on complex models;
4K or 8K PBR (Source [12]). P2 (1 Aug 2026) gives native quads to 25k (Source [14]). Rig model v3.0-20260909 is the one
recommended for humanoids; bone count and ears are not documented (Source [11]). Prices (Source [13]): H3.1 multi-view
textured $0.30, P2 $1.10, quad +$0.05, retopology $0.35 to $0.40, rig $0.25, retarget $0.10 a clip. Use a paid plan:
Tripo's own pages disagree on commercial use of free output (Source [19]).

**Rodin.** Strong detail; BANG part splits (Source [21]); no rigging found; API on the $120 plan (Source [20]).

**Open models and the 6 GB card.** Hunyuan3D 2.1 needs 10 GB for shape and 21 GB for texture (Source [26]); TRELLIS.2
24 GB officially (Source [28]); UniRig 8 GB or more, checkpoints incomplete (Source [29]). None fits (Inference for UniRig).
Weak or no evidence for CSM, Sloyd, Kaedim, Masterpiece X, Luma, Anything World; none showed character rigging beyond
Meshy or Tripo.

## A first experiment (about $25; sign-up and payment are Desmic's)

**Meshy (Pro).** Multi-image to 3D with front, left, back; `ai_model: meshy-7.5`, `pose_mode: a-pose`, remesh to quads at
about 15,000 (near 30k triangles), the same three pictures as `texture_image_urls`, PBR, 4k, plus a low-poly copy
(40 credits). A second texture with the N1 model (10). Rig with the Mixamo template, fingers, height 1.4 m (5). Three
clips (9). Auto Split by colour for eyes, chest ring and scarf (10). Repaint the back star in the web editor.
**Tripo ($5 top-up).** H3.1 multi-view, detailed texture, PBR, quads, 20,000 faces ($0.45); P2 with quads at 15,000
($1.10); rig with the Mixamo spec ($0.25); retarget two clips ($0.20); segment ($0.40).
**Compare with today's Zip:** likeness (ears, split toes, fingers, the back star); triangle count, loops at the joints,
UV islands; whether eyes, visor or scarf come apart; shoulders after our clips are retargeted to the Mixamo names; clock
time and uploads without the VPN; the look in the game on the RTX.

## Sources (read 18 Dec 2026)

1. https://docs.meshy.ai/api/pricing
2. https://docs.meshy.ai/en/api/multi-image-to-3d
3. https://docs.meshy.ai/api/v2/rigging.md and https://docs.meshy.ai/api/rigging-and-animation
4. https://docs.meshy.ai/en/webapp/guides/3d-model/rigging
5. https://docs.meshy.ai/api/changelog (the animation count is from a search summary: weak)
6. https://docs.meshy.ai/api/v2/models.md
7. https://docs.meshy.ai/api/v2/auto-split.md
8. https://docs.meshy.ai/api/remote-mcp.md
9. https://docs.meshy.ai/en/webapp/guides/texture-edit (via a search summary)
10. https://meshy.ai/pricing
11. https://developers.tripo3d.com/en/docs/animations-rig.md
12. https://developers.tripo3d.com/en/docs/generation-multiview-to-model/standard.md
13. https://developers.tripo3d.ai/en/pricing.md
14. https://developers.tripo3d.ai/en/docs/generation-multiview-to-model/p.md
15. https://developers.tripo3d.com/en/mcp.md
16. https://developers.tripo3d.com/en/docs/billing.md
17. https://fal.ai/docs/model-api-reference/3d-api/hunyuan-3d-v3.1-pro.md
18. https://www.tripo3d.ai/blog/how-to-use-magic-brush (vendor, undated)
19. https://www.tripo3d.ai/blog/ai-3d-commercial-use-license and https://costbench.com/software/ai-3d-generation/tripo-ai/ (they disagree)
20. https://hyper3d.ai/pricing
21. https://www.3dnatives.com/en/hyper3d-rodin-gen-2-5-ai-3d-print-preparation-10092026/
22. https://fal.ai/models/fal-ai/hyper3d/rodin/v2/llms.txt
23. https://helpx.adobe.com/au/creative-cloud/faq/mixamo-faq.html
24. https://reallusion.com/auto-rig/accurig
25. https://www.g2.com/products/meshy (one user review)
26. https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1
27. https://cgworld.jp/flashnews/01-202602-TencentHY3D.html
28. https://huggingface.co/microsoft/TRELLIS.2-4B
29. https://github.com/VAST-AI-Research/UniRig

Weak spots: Tripo's web pricing and terms pages refused the reader (403), so its web-plan prices and licence wording are
second-hand. No independent, controlled test of rig quality was found for any tool. The Blender add-on in this project
also has a paid `generate_3d`; which service it uses was not looked up.
