# Task C2: the five hero buildings as generated models (behind `?city=1`)

## Why
Desmic, 14 Dec 2026: "we need to aim for AAA quality it feels like"; "let the first area of the game be a floating
city, work on graphics, world design, objects, textures etc."; on generating the five hero buildings in Tencent's
3D generator on his account: "yes, also you can use their studio it has 100 generations per day, see if that helps
as well".

Three passes of scripted buildings (C1, C1b, C1c) ended "half-way to the concept sheet": flat walls, thin forms.
C1c's own verdict: scripted buildings have plateaued; generated models replace them. The supervisor has generated
the five heroes in Tencent HY 3D Studio from our own cut-outs of the concept sheet
(`experiments/bellweather-arcade/authoring/concepts/hy3d-in/<name>.png`; names `foundry`, `market`, `courier`,
`signworks`, `homestack`), then retopologised (8.7k to 20.8k triangles each) and UV-unwrapped them there.

## What you have
- `/tmp/claude-0/hy3d/in/<name>-uv.fbx`: the five retopologised, UV-unwrapped meshes, no material, no texture
  (FBX, Y up, object scale 0.01, about 1 unit tall, one mesh `mesh_rep_0_ori_repair`, one UV layer `UVMap`).
  These are raw third-party files: read them, never copy them into the repo.
- Textures are being painted on Tencent's side now (about two hours each, started 09:28 to 10:06 IST). When one
  lands the supervisor puts it at `/tmp/claude-0/hy3d/in/<name>-tex.*` (format not known yet: FBX or GLB with an
  albedo image, same mesh and UVs) and sends you a message. Build the pipeline so a texture drops in with one
  command per building. Until then use a stand-in: one flat palette colour per building with real baked occlusion
  in vertex colour. Do not spend time faking textures.

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/briefs/task-C1c.md` and
`experiments/bellweather-arcade/TASK-C1c-NOTES.md`; `docs/skills/bellweather-look.md`; `docs/WORLD-BIBLE.md`
sections 2 and 5; `experiments/bellweather-arcade/authoring/concepts/README.md`; the target pictures
`authoring/concepts/out/2[2-5]-city-*-chatgpt-20261214.jpg` (look at each); `src/city/city.ts`, `src/city/paint.ts`
and `CITY_HEROES` / `CITY_HERO_LOOK` in `src/worlds/first-words-city.ts`.

## What to build, in order; finish and look at each part before the next
### A. Import pipeline (headless Blender Python, `bpy` 5.3.1)
`authoring/city/import_generated.py <name> [--tex <file>]`: reads the raw file from a path given by an environment
variable or argument (default `/tmp/claude-0/hy3d/in`), and writes `public/city/city-gen-<name>.glb`:
- Z up to the game's axes, origin at the centre of the base, scaled to the height of the scripted hero it replaces
  (measure `city-hero-<name>.glb`), front (the side the cut-out shows) turned to where the scripted hero's front is.
- Mesh hygiene: weld, drop loose islands under a size you choose and report, consistent normals, a closed or
  hidden base, no faces below the base plane. Report triangles in and out.
- Vertex colour: real ambient occlusion and a top-light, baked as C1c's scripts do (`city_common.py`).
- Texture when given: albedo out as `public/city/tex/gen-<name>.jpg` at 1024 (and `-512` for Low), resized and
  compressed here; if the albedo has baked-in light, say so and flatten what you can (the game lights it).
- Quantize as `quantize.py` does. Record each file in `public/PROVENANCE-authored.json` following the entries
  there, with a field that says plainly: generated with Tencent HY 3D Studio (hy3d.tencent.ai, "3D Generation -
  V3.1", 14 Dec 2026) from our own concept cut-out, retopology and UVs by the same tool, cleaned and baked by this
  script; licence terms of that site not yet read by us (the supervisor is checking). If the repo has a separate
  place for third-party provenance, use the one that fits and say which.
### B. In the city
- The five generated heroes stand where the scripted ones stand (`CITY_HEROES`), each as its own mesh (one draw
  each) with one material per building on the game's painted material path used by the other city materials
  (`surf`, `graphicMineral`, `toned`, `airy` in `city.ts`): albedo map times vertex colour, so it sits in the same
  light, shade family and air as its neighbours. Data in `first-words-city.ts`, no special cases in code.
- `cityhero=scripted` gives the scripted heroes back (an A/B); the scripted models and their movers stay in the
  repo and work under that switch. With generated heroes the sign-works' sliding panes are off.
- One warm focal accent per hero as now (lumen gold) if you can place it well from data (a small emissive card or
  point at the bell, the kiln mouth, the lamp); skip it rather than do it badly.
### C. Fit and finish (only after A and B are in and measured)
- Foot of each building meets its terrace (no gap, no float; a plinth piece from the scripted kit if needed).
- Low tier: a decimated copy (about 40%) and the 512 texture; Medium as High unless numbers say otherwise.
- Hero focal points in `CITY_HERO_LOOK` updated to the new models.

## Not in this task
More generated models (isles, street buildings): the supervisor is generating those; your pipeline should take
them later with a name and a height. The court's walk, colliders, people, story, interface, portal, say line.

## Constraints
- Everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18). Smoke test with the switch on:
  `node tools/flowcheck.mjs --only title,meet --viewport 844x390 --reading` with `VL_EXTRA='&city=1'`.
- Budget on High per view: at most 1,300,000 triangles in all and 160 draw calls more than switch-off;
  `public/city/` at most 12 MB in all.
- Files: `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `public/PROVENANCE-authored.json`, `experiments/bellweather-arcade/TASK-C2-NOTES.md`.
  The painted material files are read-only for you.
- Raw third-party files never enter the repo. Do not weaken what any check asserts. Keep each file's line endings.
  Game jobs run under your lock (`flock /tmp/claude-0/game.lock.1`). No network downloads.

## Measure and report
- Before (build b-2c6d3a7c0f4f) and after, per view V1 to V4 on High, and Medium and Low once: triangles, draw
  calls, texture memory, megabytes in `public/city/`.
- Sheets (look at them yourself): each view beside its target (`tools/cityviews.mjs --beside`), at 1280x720 and
  844x390; each hero close, scripted and generated side by side with its concept crop.
- For each hero one honest line: what is better than the scripted one, what is worse (melted detail, wrong scale,
  texture light, back side). Say which heroes should be regenerated and what input would fix them.
- Not verified: a real GPU, a phone, a person's eye.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
