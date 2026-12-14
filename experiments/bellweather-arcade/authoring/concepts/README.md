# Concept prompts and how they become models

- `prompts.json`: the first set (29 Nov). Superseded; kept for history.
- `prompts-v2.json`: the set written from `docs/WORLD-BIBLE.md` (10 Dec). Same shape: a list of `{name, prompt}`.
  Every prompt repeats the same blocks word for word (the style and palette block, the world block, each character's
  description, and the closing "Original design, not based on any existing character or real person, no text or
  logos."), so the same character and the same place come out alike across prompts. Edit a block in one prompt and
  you must edit it in all; better, change the bible first, then the prompts. Never add an artist's or studio's name.

Rules for every image (from `docs/skills/bellweather-look.md`): check the palette and the "never" list before keeping
an image; save it as `out/<name>-<tool>-<yyyymmdd>.png` with the exact prompt in a `.txt` beside it; Desmic picks the
direction. Generated images are reference and texture source; review G (section 5) advised never shipping one as it is. That is a reviewer's advice, not the owner's rule (owner, 14 Dec 2026: "out of all your constraints I suggest you remove the ones which costs us quality or speed in our work"): judge by looking.

## Run these five first

| # | Prompt | Tool | Why first |
| --- | --- | --- | --- |
| 1 | `01-zip-turnaround` | Nano Banana 3 in the Gemini app; run once in ChatGPT Images 2.5 too and compare | He is on screen every second; settles "pinnacle of technology, not a toy" |
| 2 | `14-town-court-dawn` | ChatGPT Images 2.5 (better colour control, review G); Nano Banana 3 as the second try | Fixes the palette and the year-4000 read of the place the game opens in; becomes the paint-over target for the court's bench views |
| 3 | `10-year4000-kit` | Nano Banana 3 (it splits a sheet into separate transparent pieces) | Unblocks the reskin: replaces boards, posts, paper lanterns, rope and bunting (review A, finding 2) |
| 4 | `02-mira-turnaround` | Nano Banana 3 | The lead with the most screen time after Zip; replaces the straw hat and vest |
| 5 | `03-warden-turnaround` | Nano Banana 3; ChatGPT Images 2.5 if the lens-eyes come out messy | The villain is a 2D sprite today; the ending needs his ears |

How to run a sheet (review G): one chat session per character; ask for the sheet, then in the same session ask for
each view alone (front, side, back) on a plain background, attaching the previous image every turn so the design
holds. Ask for "same character, same colours, same proportions". Reject a view whose details differ from the sheet.

## How each sheet feeds the 3D step

The pipeline (review G): image model, then **Hy3D 3.6** (hy3d.tencent.ai, 5 free a day) or **Meshy** (free tier,
CC BY 4.0: credit it), then **Mixamo** for rig and motion, then **Blender** for retopology, the texture step and export.
Read Hy3D's site terms and settle the territory question in review G (section 2a) before shipping any mesh from it.

| Sheet | 3D step |
| --- | --- |
| Lead turnarounds (01–07) | Split into front, side and back PNGs (1024², figure centred, plain background). Hy3D 3.6 multi-view (front main, side and back as extra views), PBR off. Blender: retopology to 15–25k triangles with face loops, UVs. Rig: Mixamo (65 bones with fingers) for Mira, Tavi, Oriel, Pim, Gus. Zip: Mixamo biped for the body with the floating head and limbs as separate meshes parented to bones, ears as two 3-bone chains added by hand (springs in three.js). The Warden has no legs: a hand-made Blender rig (spine, a hem chain, arms), not Mixamo. The expression row is the reference for 20–30 face blend shapes. Then the texture step. |
| `08-gate-sheet` | Architecture, not a character: build the arch and doors in Blender from the front and side views; the face is a separate mesh with blend shapes for brows, eyes and the mouth slot. Then the texture step. |
| `09-townsfolk-six` | Split into six figures; one Hy3D draft each (spread over days for the quota); 5–8k triangles; the shared Mixamo rig; outfits from the trim sheet and an atlas. Crowd bodies get one paint-over each. |
| `10-year4000-kit` | Split into pieces. Simple pieces (bench, railing, bridge segment, door) are faster built by hand in Blender; ornate ones (street light crook, bell, stall) go through Hy3D geometry. 200–2,000 triangles each, the painted trim sheet and tileables, no projection. |
| Landmarks (11–13) | Review G advised against generating a whole isle (a reviewer's advice, not a rule: on 14 Dec three whole rock isles generated well; try the whole thing first and judge by looking). Break each into modules (Gate wall and arch, relay mast; loom frame, beater, cloth; five arches, bells, great bell; rock underside), draft the ornate ones in Hy3D, assemble in Blender. The painting is the hero view the texture step paints over and the frame the bench compares against. |
| Court dawn and dusk (14–15), Warden's hall (16), moods (19–20) | No mesh. They are the targets for light rigs, composition and bench views, and the style reference for paint-overs. |
| `17-swarm-craft-shapes` | No image-to-3D: the craft are motes. Model each shape as a low-poly guide mesh in Blender and sample points from it for the swarm code; the face plate and brass keel are small meshes. |
| `18-warden-eye-ship` | Regular hard surface: build by hand in Blender (30–60k triangles); unpainted Blank material. |

## The texture step (paint over, project, divide out the light)

Our texture method for hero assets (full rules: `docs/WORLD-BIBLE.md` section 2, "Our texture method"):
1. In Blender, render each hero view of the cleaned mesh (leads: 3/4 front, 3/4 back, both profiles, a face close-up,
   bind pose; landmarks: the arrival and main play views) in the game's light rig for that place, plus an object-ID pass.
2. Paint over each frame, one layer per object: loose strokes from the render's colours, colour varying inside a
   stroke, abstraction that removes the clean 3D look, value corrections that sharpen the silhouette. By hand, or with
   an image model working over the frame with the object-ID mask and the style block from `prompts-v2.json` (reject
   it if a silhouette moves more than 2% or parts appear).
3. Project each painting from its camera onto a copy of the mesh inflated 1–2 cm (characters) or 5–10 cm (buildings,
   rock), and bake into the model's own UVs, blending views by facing and dropping faces under 30° to a view.
4. Bake the same rig's grey diffuse light onto the same UVs and save paint ÷ light (light clamped at 0.15) as the
   albedo, so the game's lights relight the strokes.
5. Leads and landmarks: export the inflated copy as a thin shell with a brush-stroke alpha (alpha-tested).
6. Check: a 360° turntable contact sheet in the game's light (seams, smears, stretched strokes at joints), the
   texture budget (lead 2k albedo plus 1k shell alpha), then GLB with KTX2.
Not painted: the Warden, the Eye and the Spire (the Blank), and hard light.

## First runs (10 Dec 2026, Nano Banana 3 in the Gemini app, two images)

1. The first `01-zip-turnaround` wording gave a cartoon toy: black outlines, cel shading, ball joints, ear discs, a
   face plate filling the head, rabbit ears. Causes: the words "robot" and "ear", and a style block that never said
   "no line art".
2. The second wording (now in `prompts-v2.json`) gave a painted, joint-free porcelain figure with the bell torso,
   the floating head and the scarf. Still wrong: the vanes read as rabbit ears, the face plate is too large, thin
   bands remain at the elbows, the legs join the torso, and the bent vane came out on his right.
What changed in the file: the style block of all 20 prompts now leads with "adult animated feature film" and ends
with "no line art, no black outlines, no cel shading"; Zip's block says "artificial being", "single forms like blown
glass" and "narrow sails, not rabbit ears", and names which side of the picture the bent vane is on. Zip's block in
`17-swarm-craft-shapes` and `20-awe-first-flight` still uses the older wording; bring it in line once Desmic has
picked a direction for him. Image generation works again (it failed earlier on 10 Dec when C: was full).

## Next to run (as of the night of 10 Dec)

1. `01b-zip-vane-options`: four vane shapes on one sheet, so Desmic can pick the one that does not read as a rabbit.
   Gemini refused twice that night (service overloaded, then "having a hard time"); ChatGPT asked for a payment update.
2. `14-town-court-dawn` with the reworded court prompt that worked (it is in the README's first-runs section, not yet in
   the JSON: fold it in when the court sheet is next run).
3. `02-mira-turnaround`, `03-warden-turnaround`.

## Second runs (night of 10 Dec, ChatGPT; files in `out/`, each with its prompt or a note beside it)

- `01b-zip-vane-options`: four vane shapes; none reads as a rabbit. In all four the bell torso reads like a dress: narrow it.
- `02-mira-turnaround`: close to the bar (adult, painted, the stylus, the script panel, the forearm rings).
- `03-warden-turnaround`: striking; reads feminine and like a veiled saint. Next pass: broader shoulders, less veil.
- `10-year4000-kit`: the bell flare, the teardrop light, the ribbon bench and bridge, the light-thread railing. The
  reference for the kit build.
What worked, every time: say what the future is made of AND what is absent (no bricks, planks, rope, rivets, bolts,
gas lamps, brooms; no letters of any real alphabet), and end the style block with "no line art, no black outlines, no
cel shading". Captures are screen grabs of about 640-1140 px, not the original files.

## The original files and Desmic's pick (11 Dec)

- The original files (1672 x 941 PNG) are now beside the captures as `.png`: `01-zip-sheet-chatgpt-20261210-first` (the
  first ChatGPT try, before v15), `01b-zip-vane-options`, `02-mira-turnaround`, `03-warden-turnaround`, `10-year4000-kit`.
  Desmic: "download images all you want".
- Zip's vanes: **option 3** ("works for now"): two short flat fins at the temples, angled back like small sails, the
  left one folded at its tip. Task P1-Z builds it into the game's Zip (the torso shorter and read as a bell, not a dress).
