# Task C1: the first area reads as a floating city (a slice at the new bar)

## Why
Desmic, 14 Dec 2026: "with gpt 6.3 astra released we need to raise the bar ... it is almost AAA quality game in
approx. 12 hours of work, so let the first area of the game be a floating city, work on graphics, world design,
objects, textures etc." and "we need to aim for AAA quality it feels like". Earlier: "adult arcane like with our
twist on it, world feels like art feeling"; "immersion is required"; every lower graphics setting must be a
scaled-down version of the highest, not a different game.

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/RAISE-THE-BAR-20261214.md` (sections 1 and 3: how the GPT-6.3 Astra
builds are made, and what we take from them); `docs/WORLD-BIBLE.md` sections 1, 2 and 5 (shape language, materials,
palette, the texture method, "feels like art" as seven rules, the town court and "beyond the rail"); the code that
builds the first area today (`src/island.ts`, `src/vista.ts`, `src/painted-backdrop.ts`, `src/painted-landmarks.ts`,
`src/court-kit.ts`, `src/worlds/first-words-court-kit.ts`, `src/kit/kit.ts`, `src/quality.ts`) and the authored
pieces (`authoring/`, `public/props`, `public/landmarks`, `public/kits`).

## Where things stand
The first area is a court on a floating isle. What lies beyond its rail (the lower town's terraces, the spires, the
ribbon bridges) is flat painted cards and far meshes. Players and testers call the place a "town" or a "courtyard".
The world bible already says the town is larger than the court; this task makes that true in geometry.

## How to work (the method of the builds we studied)
- **One long run, a finish line, checkpoints.** The finish line: at four fixed views, the first area reads as one
  district of a large floating city, and each view passes the bible's seven "feels like art" rules by your own
  frame-by-frame check. Budget: about six hours of work. Commit at every checkpoint.
- **Models in batches by headless Blender Python.** `pip install --break-system-packages bpy==5.3.1` in the cloud
  (CPU only; no Cycles renders needed). One script per family under `authoring/city/`, one shared module for
  scale (1 unit = 1 m), origin (ground centre), axis, naming (`city-<family>-<variant>`), palette and materials.
  Export GLB (Draco as the existing props do) to `public/city/`. Every model must import with no transform fix.
- **Your own look loop.** After each checkpoint, take the four views, look at every frame, write down the three
  weakest things against the seven rules, fix them, take the views again. Two rounds at most per checkpoint.
- **No downloads.** Everything is made by your scripts or in code. Original designs in the town's shape language
  (bell flare, ribbon, open vowel); nothing copied from a film, a game or a real culture's dress or buildings.

## What to build, in order; finish and look at each part before the next
### A. The views and the pipeline (first hour)
- `tools/cityviews.mjs`: four fixed cameras, each at 1280x720 and 844x390, morning (and dusk if the build has a
  dusk look switch), with the switch off and on, into one labelled sheet per size. V1: arriving, behind Zip,
  toward the Conservatory's arch. V2: at the outlook rail, looking out and down. V3: from the bell garden back
  across the court to the skyline. V4: a high wide view that shows the court as one district among others (use the
  game's own free-camera hook; do not add a new story shot). Save the "before" sheets first.
- One building family end to end: script -> GLB -> loaded behind `?city=1` -> seen in the views. Only then batch.
### B. The lower town as real geometry
- Terraces stepping down 20 to 80 m below and around the rail. Ten to fourteen building families (homes, a
  bell-foundry, a sign-works, a market hall, towers, stair-streets, roof gardens), each with two or three variants:
  oval windows lit gold, awnings, signs in the town's lettering, the said seam on what is compiled.
- Placement is data (`src/worlds/first-words-city.ts`): tables of family, position, turn, scale, district. Instanced.
### C. The skyline and the undersides
- Six to ten spires, 40 to 120 m, with bell flares. Ribbon bridges of hard light between terraces and toward
  Blossom Isle. Two or three neighbour districts on their own rock at three distances.
- What holds a city up: the isles' undersides (rock, roots, hanging gardens, mooring lines, the town's cloth and
  words falling toward the cloud sea). The court's own isle gets its underside too.
### D. Life and air
- Traffic that makes it a city: small craft on two or three lanes (instanced, on splines), kites, lamp drones,
  windows that are not all lit alike, people as far dots on bridges. Atmosphere by the bible's rule 7 (planes
  separate every 30 m; isles at 200 m are two values).
### E. The court's own objects and surfaces
- Twelve to twenty props and surfaces at the same bar: paving, the rail, lamps, the Baker's stall, benches,
  planters, sign posts, mooring gear at the cradle. Textures by the bible's method where you can, or painted in
  code; one tileable painted texture per material family. Detail goes where the eye goes (rule 3).
### F. Tiers and numbers
- Highest and High show everything. Medium thins instances and texture size. Low keeps a reduced version of the
  same city (not the old cards) if it fits the budget below; if not, say so and leave Low on the cards.

## Not in this task
People (Mira, the folk), Zip, the interface, the story's lines, the stations, other isles' own ground. Task D1 runs
beside you and owns `src/kit/utter.ts`, `src/utter-lab.ts`, `src/kit/made-things.ts`, `src/worlds/utter-lab.ts` and
new `src/dream/` files.

## Constraints
- Everything new is behind `?city=1`. With the switch off the build is unchanged: `npm run -s check` 18 of 18.
- The walkable ground, colliders, the story's places, the camera's story shots and every flow check stay as they
  are. You dress and surround; you do not move the court. Run the opening only as a smoke test with the switch on:
  `node tools/flowcheck.mjs --only opening --viewport 844x390 --reading` with `VL_EXTRA='&city=1'` (two known
  failures on main are listed in `docs/STATE.md`; any other is yours to explain). No full flow test, no blind run.
- Do not weaken what any check asserts.
- Budget on High, per view, reported from `renderer.info`: at most 900,000 triangles and at most 150 draw calls
  more than today; `public/city/` at most 12 MB in all.
- Files you may edit: new `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs` (listed in `tools/checks.json`), `public/PROVENANCE-authored.json` (add your pieces). Hooks
  in `src/main.ts`, `src/island.ts`, `src/vista.ts`, `src/quality.ts`: as few lines as will do, each listed.
- Keep each file's line endings. Game jobs run under your lock.

## Measure and report
- Before and after, per view: triangles, draw calls, textures and geometry memory from `renderer.info`; megabytes
  added; build size.
- Evidence: the before and after sheets at 1280x720 and 844x390, and one sheet per checkpoint. Look at every frame.
- For each view, the seven rules: pass or fail, in one line each, by your own eye.
- Say plainly what is not verified: a real GPU (colour, glow, frame time), a phone, a person's eye.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
