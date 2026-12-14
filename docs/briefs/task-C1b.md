# Task C1b: the city stops looking like toys, and rises around the court

## Why
Desmic, 14 Dec 2026: "we need to aim for AAA quality it feels like"; "let the first area of the game be a floating
city, work on graphics, world design, objects, textures etc."; earlier "adult arcane like with our twist on it,
world feels like art feeling".

The supervisor's look at task C1's frames (`/tmp/claude-0/C1/after/sheet-1280x720.jpg`, and
`/tmp/claude-0/zipfix/c1-v2v4.jpg` at full size): the city exists and is inside its budget, and it is not at the
bar. Beside the authored Conservatory it reads as a toy village:

1. Buildings are cylinders and domes with dot windows. Each family's script is 24 to 48 lines; a building needs
   design, not a primitive.
2. From inside the court (V1, V3) almost nothing changed: the whole city lies below the floor. A city is also above
   and beside you.
3. Everything is one size of round thing. No hierarchy: no landmark, no street, no reason for the eye to go anywhere.
4. Flat colour with dots. No material breakup, no depth at openings, no painted surface.
5. Too many bright accents (V2, V4), bridges across the frame.

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/briefs/task-C1.md`; `experiments/bellweather-arcade/TASK-C1-NOTES.md`;
`docs/WORLD-BIBLE.md` sections 2 and 5 again, slowly (shape language, material families, the texture method, the
seven rules); how the Conservatory was made and how it looks in the frames (`authoring/build_atelier.py`,
`authoring/deepen_atelier.py`, `src/atelier.ts`): **that building is the bar for anything within 60 m of the player.**

## How to work
As C1: one long run, checkpoints, your own look loop over `tools/cityviews.mjs` (two rounds per checkpoint), models
by headless Blender Python, no downloads, original designs. Budget: about six hours. Before modelling each hero
building, write five lines in your notes: what it is for, who works there, its silhouette in one sentence, its one
focal feature, where the eye enters. Then build it. Look at each hero building alone, close (add a `--close <name>`
option to the views tool: three-quarter view at 25 m and a detail view at 6 m), before placing it.

## What to build, in order; finish and look at each part before the next
### A. Five hero buildings at the Conservatory's level
- The bell-foundry, the sign-works, the market hall, a courier tower (the berth plates say this is where couriers
  are kept) and one tall home-stack. Each 200 or more lines of its own script: a composed silhouette (base, body,
  crown; asymmetry allowed), openings with depth (reveals, sills, mullions, awnings that cast), trim ribbons that
  curl at their ends, the bell flare at every vertical's foot, a door a 1.75 m person fits, rails, a sign in the
  town's lettering, roof gear, one focal feature each (the foundry's great bell being poured, the sign-works'
  moving panes, ...). 8,000 to 25,000 triangles each.
- Surfaces: one painted tileable per material family as the bible's table says, plus vertex-colour grime and light
  as C1 does. If you can do the bible's projected paint-over for the hero five, do; if not, say what stopped you.
### B. The city rises around the court
- An upper town: two or three higher terraces and towers behind and beside the court (not in the arch's gap, where
  the far Spire and the moon are framed), so that V1 and V3 show city above the roofs. Overhead ribbon bridges with
  craft passing over the court at height. Nothing may put the court's walk in shadow at morning.
- The hero five stand where the first three minutes look: two visible from V1, two from V2, one from V3.
### C. Hierarchy and quiet
- Three sizes of thing: landmarks (the hero five, the spires), streets of mid buildings (rebuild C1's homes,
  rowhouses and towers to half the hero detail, ribbon roofs instead of domes and cones), and far silhouettes in
  two values. Streets: buildings line a way that leads somewhere, with stairs and a square.
- Accents: three bright accents at most per view (rule 4). Fewer, wider bridges that lead toward each view's focal
  point (rule 5). At least 40% of each frame quiet (rule 3).
### D. The court's edge
- What C1 left: the kites' lines that run to where the old painted terraces were; the mist at the falls that now
  sits above the lowered cloud sea; how the lowered sea looks from the skiff's first flight (`title=0&beat=skiff`
  with the switch on: look, and report; fix only inside your files).

## Not in this task
Props on the court's walk, the court's paving, people, Zip, the interface, the story. Task D1 owns the utter and
dream files (see `docs/briefs/task-D1.md`).

## Constraints
- As C1: everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18); walkable ground,
  colliders, story places, story shots and flow checks untouched. Smoke test with the switch on:
  `node tools/flowcheck.mjs --only title,meet --viewport 844x390 --reading` with `VL_EXTRA='&city=1'`.
- Budget on High per view: at most 1,300,000 triangles in all and 160 draw calls more than with the switch off;
  `public/city/` at most 12 MB. Medium and Low: the same city thinned, never the old cards.
- Files: as C1 (`authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `public/PROVENANCE-authored.json`); hooks in `src/main.ts` and `src/vista.ts` only where
  C1 already has them, each change listed.
- Do not weaken what any check asserts. Keep each file's line endings. Game jobs run under your lock.

## Measure and report
- Per view, before (C1's build b-137f5d00f1da) and after: triangles, draw calls, memory, megabytes.
- Sheets: before and after at 1280x720 and 844x390; each hero building's close pair; one sheet per checkpoint.
- For each view, the seven rules, pass or fail, one line each. For each hero building, your five lines and whether
  the frame shows them.
- Honest comparison in one paragraph: put a hero building beside the Conservatory in one frame and say which is
  better made, and why.
- Not verified: a real GPU, a phone, a person's eye.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
