# Task C4: the city frame, second pass: values, streets, lit dusk, the court's rock, and the city ready to be the default

## Why
Desmic, 14 Dec 2026: "we need to aim for AAA quality it feels like"; 13:53: "don't sacrifice quality for this, we can
scale down for phones, please remove all this limits, make the best game possible".

C3 took the lavender wash out and rebuilt streets and districts from the generated kit (read `TASK-C3-NOTES.md`). The
same four views on his real card (RTX 3060 Laptop, 1920x1080, High, 7.7 ms a frame, 18 s load):
`/tmp/claude-0/rtx-grid-c3.jpg` (V2 and V4, morning and dusk: look at it first, then at the targets
`authoring/concepts/out/23-city-outlook-*.jpg` and `24-city-wide-*.jpg`). What the supervisor sees:
1. morning is over-exposed: isle tops, terraces and several walls are white, with no stone left in them;
2. the street copies are dark brown and navy spikes on that white ground: spotty, busy, nothing like the target's
   warm lit stone massed into streets;
3. dusk is the better frame and still has almost no lit windows;
4. two scripted rocks remain in the wide view: the court's own drum in the middle and the green-topped rock above it;
5. the sea at dusk is rust-brown where the target is violet-rose cloud.

Read first: `docs/briefs/ENVIRONMENT.md`, `docs/briefs/task-C3.md`, the C3 notes, `docs/skills/bellweather-look.md`.

## What to build, in order; finish and look at each part before the next
### A. Values (morning first)
- No surface of stone, paving or rock clips to white in V2 or V4: measure the share of pixels above .92 luminance in
  the middle band before and after, and bring it to the targets' (measure them). Tops keep their paving colour and
  pattern; the key stays warm.
### B. Streets that read as streets
- Copies in the family of the heroes' lit stone: gain and a rose-cream tint so their mean luminance and saturation sit
  within .05 of the heroes' in the same frame; the navy roofs toward dusk violet. Mass them: rows along the terraces'
  edges and lanes, heights stepping, fewer lone towers; leave open paving for squares. Awnings, hangings and trees
  between them from the kit that exists. One instanced mesh per kind and district so the copies cull (V1 is at 4.06 M
  triangles because none do).
### C. Dusk lit
- Windows that show: widen the window mask at import (glass by hue and by the generator's roughness), raise the
  emission, and let the post's glow take it; lanterns along the bridges and terrace rims from data. In V2 and V4 at
  dusk the count of lit points should read at a glance.
- The sea and far cloud at dusk toward violet-rose (the city's own dusk sun colour for the sea if the kit allows; the
  fewest listed hooks if not).
### D. The court's rock, and the last scripted rocks
- Stand the court on a generated large isle scaled to it (the court's floor, walls and colliders do not move: only
  the drum under them changes), and replace or hide the green-topped scripted rock in the wide view when the city is on.
### E. Ready to be the default
- The attack's drained mood with the city's air (a hook in `src/story.ts` is allowed: the fewest lines, listed).
- Run the whole play-through test with the city on (`node tools/flowcheck.mjs --input touch --viewport 844x390
  --reading` with `VL_EXTRA='&city=1'`, about 40 minutes under your lock) and fix what the city breaks in the files
  you own; report anything else it shows. Do not flip the default yourself.

## Numbers
No caps on High. Report per view: triangles, draw calls, texture memory, megabytes; the band numbers of C3's tool
before and after; the clipped share. Medium and Low keep working and are scaled down from High.

## Constraints
- Everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18).
- Files: `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `public/PROVENANCE-authored.json`, `experiments/bellweather-arcade/TASK-C4-NOTES.md`, and
  the listed hooks (each inert without `?city=1`). The painted material files stay read-only: wrap from `src/city/`.
- Raw third-party files never enter the repo. Do not weaken what any check asserts. Keep each file's line endings.
  Game jobs run under your lock. No network downloads. Commit after every finished step and keep the notes current
  (the machine restarted twice today).
- The software renderer here is not his card; the supervisor takes the same views on the RTX after your report.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
