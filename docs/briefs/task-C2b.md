# Task C2b: the generated heroes look in the game as they do in a neutral render; generated isles

## Why
Desmic, 14 Dec 2026: "we need to aim for AAA quality it feels like"; "adult arcane like with our twist on it, world
feels like art feeling"; "let the first area of the game be a floating city, work on graphics, world design,
objects, textures etc.".

Task C2 put the five generated hero buildings in the city (read `experiments/bellweather-arcade/TASK-C2-NOTES.md`
and the worker's sheet `/tmp/claude-0/C2/look/heroes-sheet2.jpg`). The supervisor's look: the silhouettes are far
better than the scripted ones, and **the game throws most of the models away**. In a neutral Blender render
(`/tmp/claude-0/hy3d/foundry-sheet.jpg`, `three-sheet.jpg`, `market-sheet.jpg`: look at them first) the same files
are rose-cream stone, warm brass, soft violet cloth, readable windows. In the game they are dark brown with hard
navy shade and orange blotches; the market is a dark mass on the left of the outlook; close up the surfaces are
faceted. Every close view was also taken from the shade side. The foundry and sign-works stand much smaller than
the buildings they replaced (13.9 m wide against 34 m; 7.6 m against 14.4 m).

Read first: `docs/briefs/ENVIRONMENT.md`, `docs/briefs/task-C2.md`, the C2 notes, `docs/skills/bellweather-look.md`,
`docs/WORLD-BIBLE.md` sections 2 and 5, the target pictures `authoring/concepts/out/2[2-6]-city-*.jpg`.

## What to build, in order; finish and look at each part before the next
### A. The look of a generated model in the game (the main part)
Goal: under the morning sun, each generated hero's sun side reads as its neutral render does, and its shade side
is no darker than the Conservatory's shade. Make it measurable before you change anything:
- A sheet per hero, same framing: neutral render | in the game, sun side | in the game, shade side. Extend
  `tools/cityviews.mjs` with a sun-side close angle (and let close shots include the accents).
- Numbers: mean luminance and saturation of the sun side against the neutral render; the sun-to-shade ratio of a
  generated wall against the same ratio on a Conservatory wall in the same frame.
Then find the causes; measure each by switching it off alone (URL switches are fine for look-dev, remove or
document them after). Suspects, most likely first:
1. the albedo's colour space, its gain, and the 1024 resize (mean luminance .33 in sRGB is dark; the neutral
   render lit it with a bright world);
2. occlusion and top-light baked into vertex colour multiplied onto an albedo that already carries painted
   occlusion (soften, clamp at a floor, or drop for generated models);
3. the shade family and banded terminator of the painted path on a detailed textured surface (the Conservatory's
   settings assume flat colour and big planes; give the generated material its own, softer, warmer shade);
4. normals: the retopologised mesh shades faceted; give the import step smooth, weighted normals with a sharp-edge
   angle, and say what angle you chose after looking;
5. the world-space wash and grain of `graphicMineral` over a texture that already has paint in it (weaken);
6. no environment for brass: a small static sky probe for the generated materials only, if it is cheap (measure).
A per-hero colour grade in the import step (lift, gain, a limited hue turn, saturation), written in the data and
reported, is allowed: use it to bring the market out of brown toward rose stone and violet cloth, and to keep teal
for speech (the market's back wall came out teal: grade it toward navy glass or cream). 2048 albedo on High for
the two heroes nearest the camera if it shows; Medium and Low keep 1024 and 512.
### B. Size and place
- The foundry and the sign-works fill their terraces as the scripted ones did (a per-hero scale in the data; the
  bell must read from the outlook, V2). The market must not block the outlook's middle: turn, move or scale it so
  V2 keeps its three planes and the foundry's bell is the focal point.
### C. Generated rock isles (when they land; the supervisor will message)
- `/tmp/claude-0/hy3d/in/isle-l-tex.glb`, `isle-m-tex.glb`, `isle-s-tex.glb` (8 to 17 thousand triangles, trees,
  parapet, hangings and a tapering underside; concept sheet `26-city-isles`). Import them with the same script.
  Use them first where an isle carries no buildings (the small free isles, mooring isles, far isles in V4 and
  around the court), instanced with turns and scales; `cityisle=scripted` gives the scripted ones back. Do not put
  buildings on them in this task. Say whether one of them could carry a district later and what it would need.
### D. Report honestly
- For each hero and each isle: one line, better or worse than what it replaced, seen from the sun side and the
  shade side.

## Budgets (changed by the supervisor for this task)
- `public/city/` at most 24 MB (the scripted heroes stay for the A/B until Desmic has compared both on his GPU).
- On High per view at most 1,300,000 triangles and 160 draw calls more than switch-off, as before. Report texture
  memory per tier; if High goes past 80 MB for the city, say so and propose what to cut.

## Constraints
- Everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18). Smoke test with the switch on:
  `node tools/flowcheck.mjs --only title,meet --viewport 844x390 --reading` with `VL_EXTRA='&city=1'`.
- Files: `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `tools/checks.json`, `public/PROVENANCE-authored.json`,
  `experiments/bellweather-arcade/TASK-C2b-NOTES.md`. The painted material files (`src/graphic-material.ts`,
  `src/painted.ts`, `src/surfaces.ts`, `src/kit/**`) are read-only: call them with other settings or wrap them from
  `src/city/`; if they need a change, propose it.
- Raw third-party files (`/tmp/claude-0/hy3d/in/`) never enter the repo. Do not weaken what any check asserts.
  Keep each file's line endings. Game jobs run under your lock. No network downloads.

## Measure and report
- Before (build b-4631c02f0b2e) and after: the numbers of part A per hero; per view V1 to V4 triangles, draw calls,
  texture memory on High, Medium, Low; megabytes in `public/city/`.
- Sheets you looked at: the three-column sheet per hero before and after; each view beside its target at 1280x720
  and 844x390 (open both); the isles close and in V4.
- Not verified: a real GPU, a phone, a person's eye.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
