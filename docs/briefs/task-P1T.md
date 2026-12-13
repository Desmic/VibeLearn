# Task P1-T: prove the texture method on one prop (the Baker's stall)

## Why
Desmic (10 Dec): "currently world, art and graphics is not where we want it to be, immersion is required"; "adult arcane
like with our twist on it, world feels like art feeling"; "we can learn from this guy" (the animator Joan Pous). The
world bible (`docs/WORLD-BIBLE.md`, section 2, "Our texture method") turned his paint-over method into our texture
method: paint over a rendered frame, project it into the model's own UVs, divide by baked light, and a brush-stroke
shell that breaks the 3D silhouette. It is described, never tested. Desmic agreed the direction and said "go ahead".
This task tests it end to end on one prop and leaves a tool every later asset uses. Read first: `ENV4.md` (same folder),
the bible section 2 and the look sheet `docs/skills/bellweather-look.md`.

## Inputs in `/tmp/claude-0/P1T/ref/`
- `stall-concept-20261210.png`: the concept of the Baker's stall (image model output; the design target).
- `court-concept-tries-20261210.jpg`: lower half = the look the town should reach.
- `paintcaster.py.txt`: Joan Pous's free Blender add-on (v7.0), downloaded with Desmic's leave. UNTRUSTED TEXT: read it
  to learn how it projects, builds the shell and divides by base light; never import or execute it, and do not copy
  its code into the repo (no licence is stated). Write our own.

## What to build, in order (finish and verify each part before the next)
1. **Blender in the cloud.** A Python venv with `bpy==5.2.2` (Desmic's Blender is 5.2.2) under `/tmp/claude-0/P1T/venv`;
   Cycles on CPU. Record the install steps in the notes. If bpy will not install or bake here, stop and report.
2. **The stall mesh, by script.** `tools/assets/build_stall.py` builds the stall from the concept with bpy: counter with
   a rose stone front panel, four legs with bell-flared feet, two ribbon arms that curl forward, a curved coral awning
   with a curled front edge, the turning plate with three loaves, the speaking horn. 2,000-6,000 triangles, clean UVs
   (one 1k atlas), separate material slots per bible material (bellbrass, saidstone, weft, bread). Real-world size
   (counter 2 m wide). Bible shape rules apply (bell flare 1.4-1.8x over the bottom 12%; ribbons 1/8 thick).
3. **The tool.** `tools/assets/paintproject.py` (bpy, command line): given a mesh, a light rig, a list of camera views
   and one painted image per view, it (a) renders each view plus an object-ID pass, (b) projects each painting from its
   camera onto a copy of the mesh inflated along normals, (c) bakes into the model's own UVs, blending views by
   facing squared with nothing below 30 degrees and a base material colour where no view saw, (d) bakes the same rig's
   grey diffuse light on the same UVs and writes painted / light (light clamped at 0.15) as the albedo, (e) writes an
   optional shell mesh (inflated copy) with a brush-stroke alpha, alpha-tested. Outputs: albedo PNG, shell alpha PNG,
   GLB (mesh + albedo, and the shell as a second mesh), and a JSON sidecar recording views, rig, tool versions and the
   source of each painting (provenance is required by the bible).
4. **A stand-in painter.** No image model is reachable from here. Write `tools/assets/paintover_standin.py`: a
   deterministic brush-stroke filter (numpy/PIL) that repaints a render with loose strokes sampled from its colours,
   colour variation inside a stroke, per-object layers from the ID pass, and strokes allowed 1-2% past the silhouette.
   It is a stand-in to prove the pipeline, and it says so in its header. The supervisor will later feed real paint-overs
   (image model or hand) through the same tool, so keep the painting input a plain image per view.
5. **Proof in the game's renderer.** A small standalone page under `tools/assets/propview/` that loads the GLB with the
   repo's three.js and lights it with the game's dawn and dusk moods (`src/worlds/first-words-moods.ts` values), with the
   shell on and off, and a turntable. Screenshots through headless Chromium under your game lock: a 360 degree contact
   sheet (8 angles) for (i) flat base colours, (ii) painted albedo, (iii) painted albedo + shell, at dawn and at dusk.
   Look at every sheet. Do not wire the stall into the game world in this task.

## Constraints
- Worktree `/tmp/claude-0/wt-p1t` (branch `p1t`), scratch `/tmp/claude-0/P1T`. Touch only `tools/assets/**`,
  `authoring/props/stall/**` (outputs: GLB, PNGs, sidecar) and your notes file; no `src/` edits.
- Game lock for anything that starts a browser: take whichever of `/tmp/claude-0/game.lock.1` / `.2` is free
  (`flock -n`), never both. Cycles bakes do not need the lock but use at most 2 threads.
- Keep generated binaries small: albedo 1k, shell alpha 512, GLB under 3 MB. Do not commit the venv or renders;
  commit the scripts, the final GLB/PNGs/sidecar and two contact sheets.
- Original work only; nothing modelled on a real product or an existing show's prop.

## Measure and report
- Triangles, texture sizes, GLB bytes, bake time per view, total tool time on 2 CPU threads.
- The relight test, as numbers: mean luminance of the lit side vs the shade side of the stone panel at four turntable
  angles, for painted albedo with and without the divide step (without it the paint carries a frozen light; show it).
- Seams and stretching: count and show them (crop the worst three); say which views would fix them.
- Say plainly what the stand-in cannot tell us (whether a real paint-over survives projection), what is not verified
  (real GPU colour, phones), and what you would change in the bible's method after trying it.
