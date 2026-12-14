# Task C3: the frame, not the models: air and light to the target pictures, streets and isles from the generated kit

## Why
Desmic, 14 Dec 2026: "we need to aim for AAA quality it feels like"; "adult arcane like with our twist on it, world
feels like art feeling"; 13:53: "don't sacrifice quality for this, we can scale down for phones, please remove all
this limits, make the best game possible".

C2 to C2c gave the city five generated hero buildings and three generated isles at full quality. The first look on
his real card (RTX 3060 Laptop, 1920x1080, 7.4 ms a frame; `/tmp/claude-0/rtx-grid.jpg`: V2 and V4, morning and dusk:
look at it first, then at the targets `authoring/concepts/out/23-city-outlook-*.jpg` and `24-city-wide-*.jpg`) says the
models are no longer the problem. The frame is:
1. the city's air washes everything past the rail to pale lavender: the target has a clear, warm, saturated middle
   distance and keeps its haze for the far isles;
2. every building that is not one of the five heroes is a scripted toy (plain boxes, the leaning block on the right
   of V4), and every district stands on a scripted drum;
3. the light is flat: the target has a low warm key, rose bounce in the shade, lit windows and long soft shadows.

Read first: `docs/briefs/ENVIRONMENT.md`, `TASK-C2c-NOTES.md`, `docs/skills/bellweather-look.md`, `docs/WORLD-BIBLE.md`
sections 2 and 5, `src/city/city.ts`, `src/city/gen-look.ts`, `src/worlds/first-words-city.ts`.

## What to build, in order; finish and look at each part before the next
### A. Air and light (V2 and V4 are the test)
- Measure first: in the two targets and in our V2 and V4, mean luminance, saturation and hue in three depth bands
  (near: the rail and court; middle: the lower town and the nearest isles; far), and the contrast inside the middle
  band. Write the numbers down; they are the before.
- Then bring the middle band to the target's: the city's air starts farther out and is warm (peach-gold toward the
  sun, never milk-lavender over nearby stone); the key is lower and warmer with a rose bounce in shade; shadows
  from the heroes and isles onto the terraces; lit windows carry dusk. Use the game's own mood system (the air and
  light per time of day are data); list every hook outside `src/city/`, each inert without `?city=1`.
- Morning and dusk both; dusk should be the showpiece (lamp-gold windows against violet shade).
### B. Streets from the generated kit
- In every district seen from V2 and V4, replace the scripted street buildings with instances of the five generated
  buildings: scales about .45 to 1, turns, a per-instance tint and gain so a street does not read as copies (data in
  `first-words-city.ts`; instanced draws; the heroes themselves keep their places). Keep bridges, craft, people.
  Retire the scripted pieces that read worst first (say which).
### C. Districts on generated rock
- Stand each district that V2 and V4 show on a generated isle (the large isle's flat top is about 41 m across at
  scale 1; scale and turn per district; the canopies are already cut) in place of its scripted drum; the rim's
  parapet, hangings and vines are the district's edge. Falls from the spouts where they read.
### D. Report honestly
- V2 and V4 beside their targets, morning and dusk, at 1920x1080, before and after, and the band numbers.
- One line per district: better or worse than what it replaced.

## Not in this task
The court itself (the arch, the Conservatory: V1 and V3); new generated models (the supervisor is generating a whole
town isle; if `/tmp/claude-0/hy3d/in/town-main-tex.glb` lands, import it and stand it as the nearest far isle).

## Numbers
No caps on High. Report per view: triangles, draw calls, texture memory, megabytes. Medium and Low keep working and
are scaled down from High.

## Constraints
- Everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18). Smoke test with the switch on:
  `node tools/flowcheck.mjs --only title,meet --viewport 844x390 --reading` with `VL_EXTRA='&city=1'`.
- Files: `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `public/PROVENANCE-authored.json`, `experiments/bellweather-arcade/TASK-C3-NOTES.md`, and
  the listed hooks. The painted material files stay read-only: wrap from `src/city/`.
- Raw third-party files never enter the repo. Do not weaken what any check asserts. Keep each file's line endings.
  Game jobs run under your lock. No network downloads. Commit after every finished step.
- The software renderer here is not his card: colours and glow differ. The supervisor takes the same views on the
  RTX after your report (`tools/cityviews.mjs --gpu` on his PC).

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
