# Meshy Pro: setting it up for best results (task MS1, research only)

20 December 2026. Asked by Desmic: he now has Meshy Pro and wants it set up "for best results", by API and MCP.
Read from Meshy's own public pages on 20 Dec 2026 (no sign-in, nothing installed, no key used). Builds on
`docs/CHARACTER-TOOLS-RESEARCH-20261218.md` (which recommended Meshy) and section 2 of
`docs/research/ANIMATION-FRONTIER-RESEARCH-20261220.md` (clips baked onto our 17 shared bone names).
Each claim names its page as Source [n]; anything else is marked Inference.

Before the next order, check Meshy's own changelog for texture_model 'meshy-7' (a digest says it retires on
31 December) and update authoring/meshy/requests/*.json if it has gone.

## 0. The answer in short

- **Use API v2** (`https://api.meshy.ai/openapi/v2/...`). v1, the old preview/refine flow and the local npm MCP server
  all stop working on **15 March 2027** [1][2][11]. The 18 Dec research quoted v1 names; several changed (below).
- **Newest model: Meshy 7.5** (`ai_model: "meshy-7.5"`, which `latest` also means today) [3][6]. For textures,
  `meshy-7` (realistic, PBR, up to 8K) or `meshy-n1` ("Best for stylized and low-poly game assets", base colour only,
  2K) [6]. For a painted, Arcane-like look, try both on the same mesh (Inference).
- **Hero character:** Multi-Image to 3D, front first plus left, back, right; `pose_mode: "a-pose"`,
  `geometry_resolution: "4k"`, `image_enhancement: false`, remesh to about 30,000 triangles while keeping the raw mesh,
  plus a low-poly copy. 45 credits. Rig 5, five clips 15 (or 9 if the free walk is used). **About 65 credits a
  character, so about 15 characters a month** out of Pro's 1,000 credits, before any retries [4][7].
- **Licence:** paid output is the customer's to own and can be kept private; Free output is CC BY 4.0 [7][8].
  Meshy may train on inputs and outputs unless you opt out through support [8].
- **MCP:** official, by Meshy. The remote server `https://mcp.meshy.ai/mcp` (OAuth or key) is the one to use; the local
  npm server `@meshy-ai/meshy-mcp-server` retires with v1 [10][11].
- **Files are deleted after 3 days** on Pro [1][8]: the tool must download everything at once.

## 1. The API today

**Base and key.** Base `https://api.meshy.ai/openapi/v2`; send `Authorization: Bearer <key>` on every request; keys
start `msy_` and need Pro or higher; the key is shown once when made [2][10]. A create call returns `202 Accepted` with a
task object (`status: PENDING`, `output: null`) and headers `Location` and `Retry-After`. Poll
`GET /openapi/v2/tasks/{id}` waiting `Retry-After` seconds between reads, or stream (`/stream`) or use webhooks; typical
runs take about 2 minutes. Final states `SUCCEEDED`, `FAILED`, `CANCELED`. Results are in `output`; every URL is
signed and dies at `expires_at` [2][5].

**Endpoint families (v2)** [2]: 3D generation (Text to 3D, Image to 3D, Multi Image to 3D); 3D processing (Remesh,
Convert, Resize, UV Unwrap, Model Edit, Retexture); rigging and motion (Rigging, Rigging Check, Animation, Text to Motion,
Video to Motion); images (Text to Image, Image to Image, by nano-banana and GPT Image models [4]); 3D printing (Multi-Color
Print, Analyze/Repair Printability, Auto Split, Relief); account (Balance, Usage); nine "Creative Lab" novelty endpoints.

Paths used here: `POST /openapi/v2/multi-image-to-3d`, `/image-to-3d`, `/text-to-3d`, `/remesh`, `/retexture`,
`/rigging`, `/rigging/check`, `/animations`; `GET /openapi/v2/animations/library`; `GET /openapi/v2/tasks/{id}` [3][5][12-16].

**Models** [6][3]:

| `ai_model` | What Meshy says it is for |
|---|---|
| `meshy-7.5` = `latest` = `meshy-standard-latest` | newest; "detailed hero assets and close-up renders"; 4K geometry on multi-image; low-poly copy |
| `meshy-7.1` | detail "built as real geometry"; printing |
| `meshy-6-lite` | drafts, a quarter of the cost |
| `meshy-6`, `meshy-7` | deprecated (`meshy-7` for geometry retires 31 Dec 2026, `meshy-6` 28 Jan 2027) |
| `meshy-t2.5` (= `meshy-smart-topology-latest`) | Smart Topology triangles; "game characters to rig and animate"; single image only |
| `meshy-t2` | Smart Topology, fastest, keeps parts separate; "many props for game scenes" |
| `meshy-t3-preview` | Smart Topology quads, easier to rig and edit; single image only |

Texture models (`texture_model`, **required in v2 whenever `should_texture` is true**, no default) [3]: `meshy-7`,
`meshy-n1`, `meshy-6-lite`. Multi-Image accepts only `meshy-7` and `meshy-n1`, and has no Smart Topology models [3][12].

**Parameters that decide quality** (v2 names; Image to 3D [3] and Multi-Image to 3D [12]):

| Parameter | Values (default) | Notes |
|---|---|---|
| `image_url` / `image_urls` | one / 1 to 4 images; URL or `data:` URI; JPG, PNG, WebP; 20 MB; at least 32 px | multi: front first, then up to three of left, back, right (top, bottom on 7.5) [12][17] |
| `ai_model` | above (`latest`) | `model_type` is a v1 name and returns 400 in v2 [3] |
| `geometry_resolution` | `standard`, `2k`, `4k` (`standard`) | +5 credits; `4k` needs 7.5 [4][12] |
| `should_remesh` | bool (`false`; `true` on 6-lite) | needed for `topology` and `target_polycount` on 7.x |
| `topology` | `triangle`, `quad` (`triangle`; `quad` on t3) | GLB stores only triangles; quads survive only in OBJ/FBX [13] |
| `target_polycount` | 100 to 300,000 (30,000) remeshed; t2.5 100 to 30,000 (15,000); t2 100 to 15,000 (4,000); t3 quads 100 to 15,000 (7,500) | `decimation_mode` 1 to 4 (ultra..low) overrides it |
| `auto_polycount` | bool (`false`) | t2.5 and t3 only; not with `target_polycount` |
| `save_pre_remeshed_model` | bool (`false`) | keeps the full-detail mesh as `model_urls.pre_remeshed_glb` |
| `pose_mode` | `a-pose`, `t-pose`, omitted | `is_a_t_pose` is the deprecated v1 form |
| `symmetry_mode` | `off`, `auto`, `on` | **deprecated, no effect** [12] |
| `should_texture` | bool (`true`) | |
| `texture_model` | `meshy-7`, `meshy-n1`, `meshy-6-lite` | see above |
| `enable_pbr` | bool (`false`) | metallic, roughness, normal; 400 with `meshy-n1` |
| `texture_resolution` | `2k`, `4k`, `8k` (`2k`) | 4K/8K only with `meshy-7`; 8K costs +5 [4] |
| `texture_prompt` | up to 800 chars | 400 with `meshy-n1`; not together with `texture_image_url` |
| `texture_image_url` / `texture_image_urls` | one image / 1 to 4 images | image-guided texture; with `meshy-n1` the image is used as the front view [3] |
| `image_enhancement` | bool (`true`) | Meshy: "Turn it off for high-quality inputs" [17] |
| `remove_lighting` | bool (`true`) | ignored by the current texture models in v2 [3][14] |
| `add_low_poly`, `low_poly_detail`, `low_poly_target_formats` | bool; `high`, `low`; `glb`, `fbx`, `usdz` | 7.5 only, +10 credits; textured needs `texture_model: "meshy-7"`; low-poly with a baked normal map [3][17] |
| `target_formats` | `glb`, `obj`, `fbx`, `stl`, `usdz`, `3mf` (`["glb"]` in v2) | |
| `moderation` | bool (`false`) | screens inputs; a flagged request is a 400 and no task |
| `auto_size`, `origin_at` | bool; `bottom`, `center` | real-world height estimate |
| `multi_view_thumbnails`, `thumbnail_resolution`, `alpha_thumbnail` | bool; `512`, `1024`; bool | four-view previews (+5 s) |

Text to 3D v2 is now one call (omit `mode`); the `preview`/`refine` modes are deprecated; there is no `art_style` [16].
Retexture v2 renamed `text_style_prompt` to `texture_prompt`, `image_style_url` to `texture_image_url`,
`enable_original_uv` to `uv_mode` (`auto`, `preserve`, `regenerate`), and adds `multiview_image_urls` (1 to 4) [14].
Remesh v2 rejects `resize_height`, `origin_at`, `auto_size`, `convert_format_only` (use Resize and Convert) [13].

## 2. Characters that will be rigged

**Input pictures** (Meshy's own advice):
- "A clear subject on a simple background", 512 px or more (the blog says over 1040 px), even lighting, near-orthographic
  view with no strong perspective, one subject per picture [17][18].
- Multi-view: same object and similar lighting in every view, backgrounds removed from all of them; without a back view
  the back "may be missing or wrong" [17][18]. Up to 4 views, front first [12].
- `image_enhancement: false` for clean, high-quality sheets [17]. Our painted three-view sheets qualify (Inference), and
  keeping it off should keep the painted look rather than Meshy's idea of it (Inference).
- Pose: A-pose or T-pose at generation is meant for characters "you plan to rig"; Meshy does not say which is better [17][19].
  Asking for a T-pose in a text prompt is unreliable; use the `pose_mode` switch [19]. Pose fails if the picture is judged
  NSFW or the figure is not humanoid [19]. Choose **A-pose** (Inference: better shoulders when skinned, and our bone rests
  are re-derived anyway).
- Meshy's web guide recommends Smart Topology for rigging ("Cleaner topology deforms more predictably") [17], but Smart
  Topology takes a single picture only [3]. For three-view heroes use Meshy 7.5 multi-view with remesh; for single-picture
  townsfolk try `meshy-t2.5` at 15,000 (Inference).

**Polycount.** Rigging accepts at most **380,000 triangles** (a quad counts as 2); Meshy says remesh to 300,000 or less, or
150,000 or less as quads [15]. Our shipped people are about 14,000 triangles made in Blender from a dense source
(`authoring/characters/people/README.md`). So ask for `should_remesh: true`, `triangle`, 30,000 (rig-ready and light), keep
the full mesh with `save_pre_remeshed_model` for our Blender bake, and take the 7.5 low-poly copy as a third option
(Inference).

**Rigging** (`POST /openapi/v2/rigging`) [15]: `input_task_id` (a succeeded task of yours) or `model_url` (GLB, not both);
`animation_type` `biped` or `quadruped`; `height_meters` (v2 default: the model's own size; v1 defaulted to 1.7);
`skeleton_template` (v2 default `mixamo`): `meshyrig`, `mixamo`, `ue5_mannequin`, `max_biped`, `unity_humanoid`,
`maya_human_ik`, `blender_rigify_basic_human`, `cc5_hd_neutral_base`, `daz_genesis9`; `include_fingers` (default false).
Needs: a textured humanoid or four-legged model (v1 page: untextured meshes are "isn't suitable") [20], limbs clearly
apart, standing, no base, **face toward +Z** (the glTF forward), under the triangle limit [15][21]. Returns
`rigged_character_glb_url`, `rigged_character_fbx_url`, and `basic_animations` with walking and running GLB, FBX and
armature-only GLB [15]. **Bone count is not documented**; the pages mention Mixamo-style finger names such as
`LeftHandThumb1`, a `headfront` tip bone, tip bones with no skin weight, and possible extra bones for hair or clothing
[15][20]. No ear bones are offered (18 Dec research [3] there). Rigging Check (`POST /openapi/v2/rigging/check`,
`input_task_id` only, 1 credit) answers `riggable`, `animation_type`, `animatable` and coded `reasons` from the preview
picture [21][4].

**Animation library** (`GET /openapi/v2/animations/library`, free) [5]: filters `search`, `category`, `sub_category`,
`action_ids` (up to 200). Biped categories `WalkAndRun`, `BodyMovements`, `DailyActions`, `Fighting`, `Dancing`. Each entry
has `action_id`, `name`, `key`, `category`, `sub_category`, `preview_url`, `rig_type`. The docs give no total; the pricing
page says "Over 500" [7]. Create with `POST /openapi/v2/animations`: `rig_task_id` plus exactly one of `action_id`,
`action_ids` (1 to 10, merged into one file, in the order sent) or `motion_task_id` (a Text or Video to Motion clip, named
`retarget_clip`); optional `post_process` `{operation_type: change_fps | fbx2usdz | extract_armature, fps: 24|25|30|60}`.
Output: `animation_glb_url` (character plus clips), `animation_fbx_url`, and the processed files [5][20]. Clips come on
the rig Meshy made for that character, so each character is animated separately; with `skeleton_template: "mixamo"` the
bone names should map to our 17 through the general baker's bone map, the same as Mixamo files (Inference). Library clip
names look like `Armature|walking_man|baselayer` [20].

## 3. Credits and limits on Pro

- **1,000 credits a month**, reset monthly, not carried over; bought credit packs do not expire [7]. Price shown
  Rs 1,699 a month (a 50% first-year sale was on) [7]. API and MCP included; "Your plan's monthly credits pay for API
  requests" [4]. No page says in plain words that web and API share one balance; the wording implies it (Inference).
- **Costs** [4]: Meshy 7.5 or 7.1 mesh only 20, textured 2K or 4K 30, 8K 35; 4K/2K geometry +5; low-poly copy +10;
  6-lite and Smart Topology t2/t2.5 textured 15 (t3 20); Retexture 10 (8K 15); Remesh 5; UV Unwrap 5; Model Edit 20;
  Convert 1; Resize 1; Rigging 5; Rigging Check 1; Animation 3 per clip; Text to Motion 10 (prime) or 3 (swift); Video to
  Motion 5 a second (2 to 60 s); Text to Image 3 to 9. Failed tasks are refunded [5]. PBR adds nothing (none listed).
- **Limits** [9]: 20 requests a second, **10 tasks at once** (PENDING or IN_PROGRESS); the 11th gets 429
  `NoMorePendingTasks` with no `Retry-After`. Queue priority "Default" on the API page, "High queue priority" on the
  pricing page [7][9] (they disagree in wording; Premium and up are ranked higher).
- **Retention: 3 days** for API files on Pro (14 on a Studio team) [1][8]. Pricing also lists "4 free retries per task"
  and unlimited downloads for the web app [7]; whether retries apply to the API is not stated.

**One hero character:** generation 45 (30 + 4K geometry 5 + low-poly 10) + optional N1 retexture 10 + rig check 1 +
rig 5 + four library clips 12 (walk and run come free with the rig) = **about 73 credits, 63 without the second
texture**. A prop on Smart Topology with N1: 15. So roughly 12 to 15 characters, or 60 props, a month, before retries
(Inference from [4]).

## 4. Licence on Pro

- Ownership (Terms 3.2): paid customers "own their Customer Output" and may keep content private [8].
  Pricing: "Private & Customer owned" and a "Commercial-ready private license" [7].
- Free plan, by contrast: CC BY 4.0, "commercial use with attribution", owned by Meshy [7][8]. Anything made on the
  free plan before Pro must be credited.
- Things that bind us (Terms) [8]: 2.4 the service may embed metadata or watermarks and we must not "remove, alter,
  disable, or otherwise tamper with such identifiers" (our Blender re-bake writes new files; whether that counts is
  unclear: **Desmic's call**, Inference); 2.6 no using outputs "to train, develop, or improve AI models" that compete; 2.9
  Meshy may use non-Enterprise inputs and outputs "to train, validate, test, or improve Services", with an opt-out by
  contacting support (**Desmic's call**: our concept paintings are the inputs); 3.7 shared links are not private;
  7.2 output may not be unique.
- No AI-disclosure requirement was found in the parts read (unlike Tencent's 6.6). Our credits line saying which assets
  began as AI generations still covers both (Inference). Record the licence in `public/kits/LICENSES/` as for Tencent.

## 5. The MCP server

Two **official** servers, both by Meshy LLC [10][11]:

- **Remote (recommended by Meshy):** `https://mcp.meshy.ai/mcp`, Streamable HTTP, OAuth or `Authorization: Bearer msy_...`.
  21 tools: `get_balance`, `get_account`, `get_task`, `list_tasks`, `text_to_3d_preview`, `text_to_3d_refine`,
  `image_to_3d`, `multi_image_to_3d`, `texture_model`, `remesh_model`, `resize_model`, `check_rigging`, `rig_model`,
  `animate_model`, `list_animations`, `text_to_motion`, `text_to_image`, `image_to_image`, `image_to_relief`,
  `create_upload`, `download_model` [10].
- **Local:** npm `@meshy-ai/meshy-mcp-server` (https://github.com/meshy-dev/meshy-mcp-server), Node 18+, key in
  `MESHY_API_KEY`, 28 tools prefixed `meshy_` (adds cancel, convert, UV unwrap, usage, printing). It "stops working on
  March 15, 2027" with v1; both register as `meshy`, so only one at a time [11].

**Configuring Claude Code, key never in a tracked file.** Best: OAuth, so no key is stored anywhere:

```text
claude mcp add -s user --transport http meshy https://mcp.meshy.ai/mcp
# then in Claude Code: /mcp -> meshy -> Authenticate (Desmic signs in once in his browser)
```

With a key instead, Meshy's command is `claude mcp add -s user --transport http meshy https://mcp.meshy.ai/mcp --header
"Authorization: Bearer msy_YOUR_API_KEY"` [10]. That writes the key into the user-level `~/.claude.json`, which is not in
the repo but is plain text. To read it from the environment instead, a user-scope entry with Claude Code's `${VAR}`
expansion (Inference from Claude Code's MCP docs, not checked today):

```json
{ "mcpServers": { "meshy": { "type": "http", "url": "https://mcp.meshy.ai/mcp",
  "headers": { "Authorization": "Bearer ${MESHY_API_KEY}" } } } }
```

Claude Desktop: Settings > Connectors > Add custom connector with the URL (OAuth, no JSON needed) [10].

**What it adds over a script.** Quick one-off tries from a conversation, `create_upload` for local pictures, and
`get_account` listing what the plan allows [10]. It adds nothing a script cannot do, and a script keeps the exact request,
the credits spent and the provenance on disk. Use the MCP for exploring and the script for anything that goes in the
game (Inference).

## 6. Recommended setup for this project

**Key.** `MESHY_API_KEY=msy_...` in the repo-root `.env` (git-ignored by `.env` in `.gitignore`), read the same way
`tools/voice.mjs` finds its key (this folder or a folder above). Desmic makes the key at Meshy's API Keys page (shown
once) and pastes it there himself.

**`tools/meshy.mjs` (sketch; not written).**

```text
node tools/meshy.mjs balance                                   GET /openapi/v2/balance
node tools/meshy.mjs library [--category DailyActions] [--search wave]   (free) prints action_id, name, category
node tools/meshy.mjs run <kind> <request.json> --name <slug>   kind = multi-image-to-3d | image-to-3d | retexture
                                                               | remesh | rigging | rigging/check | animations
node tools/meshy.mjs fetch <task-id> --name <slug>             re-download a task still inside its 3 days
```

- Request files live in `authoring/meshy/requests/*.json`; an image field may name a local PNG
  (`"@authoring/concepts/hy3d-in/mira-front-20261220.png"`), which the tool turns into a `data:image/png;base64,` URI
  (20 MB limit), so nothing has to be hosted.
- `run`: POST, read `Location` and `Retry-After`, poll `GET /openapi/v2/tasks/{id}` honouring `Retry-After` (fall back
  to 5 s), print progress; on 429 `NoMorePendingTasks` wait for one of ours to finish; on 402 stop and say credits ran
  out; on FAILED print `task_error` (credits refunded).
- On SUCCEEDED, download at once (3-day retention) every URL under `output` (`model_urls.*` including
  `pre_remeshed_glb`, `texture_urls[*].*`, `thumbnail_url(s)`, `low_poly.model_urls.*`, `rigged_character_*`,
  `basic_animations.*`, `animation_*`) into `E:\Projects\VibeLearn\assets\third-party\meshy\<yyyymmdd>\<slug>-<task-id>\`
  (git-ignored as `/assets/third-party/`), plus `task.json` (the whole task object) and `PROVENANCE.txt`: date, tool
  version, endpoint, request body with data URIs replaced by the source path and its SHA-256, task id, `ai_model`,
  `texture_model`, `consumed_credits`, `face_count`, `expires_at`, and the licence line "Meshy Pro (paid): customer-owned,
  private; Terms 3.2, read 20 Dec 2026; do not strip embedded identifiers (2.4)".
- Then append one line to `authoring/characters/ai/people/README.txt` (or the props README) as for the Tencent models.
- Never prints the key; never sends `moderation: true` by default (it only blocks).

**(a) Hero character from our three-view sheets** (`POST /openapi/v2/multi-image-to-3d`, 45 credits):

```json
{
  "image_urls": ["@front.png", "@left.png", "@back.png", "@right.png"],
  "ai_model": "meshy-7.5",
  "geometry_resolution": "4k",
  "pose_mode": "a-pose",
  "image_enhancement": false,
  "should_texture": true,
  "texture_model": "meshy-7",
  "texture_resolution": "4k",
  "enable_pbr": true,
  "should_remesh": true,
  "topology": "triangle",
  "target_polycount": 30000,
  "save_pre_remeshed_model": true,
  "add_low_poly": true,
  "low_poly_detail": "high",
  "low_poly_target_formats": ["glb"],
  "target_formats": ["glb", "fbx"],
  "multi_view_thumbnails": true,
  "thumbnail_resolution": 1024
}
```

Our sheets have front, side and back; a right view is optional (drop it rather than mirror the left if the costume is
not symmetric). Then the painted alternative on the same mesh (`POST /openapi/v2/retexture`, 10 credits):
`{"input_task_id": "<task above>", "texture_model": "meshy-n1", "multiview_image_urls": ["@front.png", "@left.png",
"@back.png", "@right.png"], "uv_mode": "preserve", "target_formats": ["glb"]}`. Compare both under the game's painted
shader on the RTX before choosing (Inference).

**(b) A prop from one painting crop** (`POST /openapi/v2/image-to-3d`, 15 credits):

```json
{
  "image_url": "@authoring/concepts/props/<crop>.png",
  "ai_model": "meshy-t2.5",
  "target_polycount": 4000,
  "should_texture": true,
  "texture_model": "meshy-n1",
  "target_formats": ["glb"],
  "multi_view_thumbnails": true,
  "thumbnail_resolution": 1024
}
```

For a hero prop seen close: `"ai_model": "meshy-7.5"`, `"image_enhancement": false`, `"texture_model": "meshy-7"`,
`"add_low_poly": true` (40 credits). For a prop made of separable parts: `"ai_model": "meshy-t2"` (keeps parts separate [6]).

**(c) Rig a finished character and fetch a walk, an idle and three gestures.**

1. `POST /openapi/v2/rigging/check` `{"input_task_id": "<task from (a)>"}` (1 credit); stop if `riggable` is false.
2. `POST /openapi/v2/rigging` (5 credits; walk and run come with it):

```json
{ "input_task_id": "<task from (a)>", "animation_type": "biped", "skeleton_template": "mixamo",
  "height_meters": 1.65, "include_fingers": true }
```

   (`height_meters` per character; on a remeshed triangle mesh. The v1 page says `include_fingers` fails on a quad
   input, so keep `topology: "triangle"` [20].) To rig our own Blender-cleaned mesh instead, send `"model_url": "@mira.glb"`
   (GLB, facing +Z, textured).
3. `GET /openapi/v2/animations/library?category=DailyActions` and `?category=BodyMovements`, pick one idle and three
   gestures (for example a wave, a nod, a point) by `name` and `preview_url`; the ids are not on any public page, so the
   tool prints them.
4. `POST /openapi/v2/animations` (12 credits for four clips, merged in one GLB in this order):

```json
{ "rig_task_id": "<rigging task>", "action_ids": [<idle>, <wave>, <nod>, <point>] }
```

   The walk is `basic_animations.walking_glb_url` from step 2; if a library walk is preferred, add its id (3 more).
   Then bake through the general baker with a `mixamo` bone map to our 17 names (ANIMATION-FRONTIER section 2a, step 2).

## 7. Meshy against Tencent HY 3D one-shot (only as far as the pages go)

Likely better with Meshy:
- **Rig-ready output:** A-pose or T-pose at generation, a remesh to a set triangle or quad count, a game low-poly copy
  with a baked normal map, a rigging check and an auto-rig onto nine skeleton templates including Mixamo [12][15][17][21].
  The Tencent one-shot gave us 1.5M triangles in whatever pose the sheet had (`ai/people/README.txt`).
- **Scripting and volume:** a documented REST API and an official MCP, 10 tasks at once, about 15 characters a month
  of credits, against the one-shot's 5 a day by hand in the browser [2][9][10].
- **A stylised texture model** that Meshy itself positions for stylised game assets (N1) and a retexture call to try a
  second look on the same mesh for 10 credits [6][14].
- **Animation:** 500+ library clips, text and video to motion on the same rig [4][5][7].
- **Licence:** paid output owned by us, no AI-disclosure clause found [8] (Tencent's 6.6 asks for one).

Likely worse or unknown:
- **Raw geometric detail:** Meshy's remesh tops out at 300,000 and rigging at 380,000 triangles; the 4K geometry mesh's
  size is not stated. Whether Meshy 7.5 matches HY 3D's 1.5M-triangle sheets for painted faces is untested (Inference).
- **At most 4 views**, front first [12] (HY 3D through hosts takes up to 8; 18 Dec research [17] there).
- **No extra bones** (ears, hem): still ours in Blender [15] and 18 Dec research.
- **3-day file life** and training on our inputs unless opted out [1][8]; credits run out, while the Tencent one-shot is
  a daily allowance.
- Rig quality: one user review called it the weakest part (18 Dec research [25], a single review).

## 8. Not checked

- The Balance endpoint's path (assumed `/openapi/v2/balance` from the nav name; check before use).
- The total and the ids of library clips (needs a key).
- Whether web and API credits are one pool, and whether "4 free retries" applies to the API.
- Claude Code's `${VAR}` expansion inside MCP `headers` (from memory of Claude Code's docs, not read today).
- Meshy's Acceptable Use Policy and any webhook signing; the GitHub repo of the local server was named, not opened.

## Sources (read 20 Dec 2026)

1. Meshy API v1 Quick Start (retention, v1 end date). https://docs.meshy.ai/en/api/quick-start
2. Meshy API v2 Quick Start. https://docs.meshy.ai/en/api/v2/quick-start
3. Image to 3D v2 (models, Smart Topology, texture models). https://docs.meshy.ai/en/api/v2/image-to-3d (and v1: https://docs.meshy.ai/en/api/image-to-3d)
4. API Pricing. https://docs.meshy.ai/en/api/pricing
5. Animation v2. https://docs.meshy.ai/en/api/v2/animation (and v1: https://docs.meshy.ai/en/api/animation)
6. Models v2. https://docs.meshy.ai/en/api/v2/models
7. Meshy pricing page (plans, Pro features, licence wording). https://www.meshy.ai/pricing
8. Meshy Terms of Use (sections 2.4, 2.5, 2.6, 2.9, 3.2, 3.3, 3.7, 7.2). https://www.meshy.ai/terms-of-use
9. Rate Limits. https://docs.meshy.ai/en/api/rate-limits
10. Remote MCP Server. https://docs.meshy.ai/en/api/remote-mcp
11. Local MCP Server. https://docs.meshy.ai/en/api/local-mcp
12. Multi-Image to 3D v2. https://docs.meshy.ai/en/api/v2/multi-image-to-3d (and v1: https://docs.meshy.ai/en/api/multi-image-to-3d)
13. Remesh v2. https://docs.meshy.ai/en/api/v2/remesh
14. Retexture v2. https://docs.meshy.ai/en/api/v2/retexture
15. Rigging v2. https://docs.meshy.ai/en/api/v2/rigging
16. Text to 3D v2. https://docs.meshy.ai/en/api/v2/text-to-3d
17. Web app guide, Image to 3D. https://docs.meshy.ai/en/webapp/image-to-3d
18. Meshy blog, Meshy 5 Image to 3D (input advice; via a search summary). https://www.meshy.ai/blog/meshy-5-image-to-3d
19. Help centre, A-pose, T-pose or custom poses. https://help.meshy.ai/en/articles/10255659-how-to-generate-3d-models-with-a-pose-t-pose-or-custom-poses
20. Rigging v1 (legacy; requirements, bone-name hints). https://docs.meshy.ai/en/api/rigging
21. Rigging Check v2. https://docs.meshy.ai/en/api/v2/rigging-check
