# Task C2c: the generated models at full quality on High (no caps)

## Why
Desmic, 14 Dec 2026, 13:53, after the supervisor explained a texture-memory line it had written into the last brief:
"there is no phone risk as I said, we can just scale down of games, I explicitly said and now for 1000th time don't
sacrifice quality for this, we can scale down for phones, please remove all this limits, make the best game
possible". Earlier the same day: "we need to aim for AAA quality it feels like"; "adult arcane like with our twist
on it, world feels like art feeling".

C2 and C2b put five generated hero buildings and three generated isles in the city behind `?city=1` and gave them
their own look (read `TASK-C2-NOTES.md`, `TASK-C2b-NOTES.md`, `src/city/gen-look.ts`). Both tasks were held back by
the supervisor's phone caps: albedo resized from 4096 to 1024, no normal maps, a market collapsed to pass a phone
check, isles drawn from their Low copies, no reflections for brass. Those caps are withdrawn
(`docs/briefs/ENVIRONMENT.md`, "Quality first"). The supervisor's look at `/tmp/claude-0/C2b/after1/high/
targets-1280x720.jpg`: the generated models are the only things in the frame that approach the target pictures.

Read first: `docs/briefs/ENVIRONMENT.md`, `docs/briefs/task-C2b.md`, the two notes files,
`docs/skills/bellweather-look.md`, `docs/WORLD-BIBLE.md` sections 2 and 5, the target pictures
`authoring/concepts/out/2[2-6]-city-*.jpg` and the neutral renders `/tmp/claude-0/hy3d/*-sheet.jpg` (look at each).

## What to build, in order; finish and look at each part before the next
### A. High uses everything the generator gave
The raw files (`/tmp/claude-0/hy3d/in/<name>-tex.glb`, read-only) carry a 4096 albedo, a packed metal-roughness map
and a normal map. On High:
- Albedo at full size where it shows. Make the comparison yourself: the same close view and the outlook (V2) at
  1024, 2048 and 4096, side by side at 1280x720 and at 2560x1440; choose per model the smallest size above which
  you cannot see a difference at 2560x1440, and say what you chose. No memory cap.
- The normal map, so stone courses, brackets, cloth folds and roof ribs catch the light (check tangents and
  handedness against the neutral render; a wrong green channel is the usual fault).
- The metal-roughness map with a small sky probe (an environment made from the game's own sky and sun for the
  current time of day, rebuilt when the light changes), so brass reads as brass and glass as glass. Metalness as
  the generator gave it, not capped at .15, once there is something to reflect. Measure what the probe costs.
- The full retopologised meshes (the market's 20,802 triangles back); the isles on High from their full copies with
  their own textures, not the Low copies. `tools/asset-budgets.json` no longer holds `city/` to the phone budget.
- Lit windows: the target pictures show warm lamp-gold windows, and the bible keeps teal for speech. Make an
  emission mask at import from the albedo's window glass (the teal the generator painted), tint it lumen gold
  (#FFC861 family), faint by day, the frame's warm accents at dusk. C2b turned those windows navy: replace that.
### B. The look, second pass (with A in)
- Sun-side saturation down to the neutral render's (C2b left it .1 to .2 above); keep the violet cloth.
- Give the forms their modelling back: C2b's sun-to-shade ratio is 1.0 to 1.45, flatter than the Conservatory's
  1.8 to 1.9. Aim for 1.6 to 1.9 with the shade no darker than the Conservatory's.
- The sign-works' shade up to the others'. The foundry's canopy whole in the outlook at 1280x720 and 844x390.
- The isles: the tree canopies are blobs (and the medium isle's floats on a thread of a trunk). Hide the generated
  canopies (cut them at import by their position above the isle's top) and stand the game's own blossom trees
  where the trunks were; stronger falls with a little mist at the spouts.
### C. Tiers, after High is right
- Medium and Low are scaled down from the finished High: smaller textures, no normal map or probe where it costs
  frames, the decimated copies. Say what each tier drops. Do not hold High back for them.
### D. Report honestly
- For each hero and isle: neutral render | High in the game, sun side | shade side | close detail; one line each.
- Each view V1 to V4 beside its target at 1280x720 and 844x390 (open both), morning and dusk.

## Numbers
Measure and report, High, Medium and Low: triangles and draw calls per view, texture memory, megabytes in
`public/city/`, first-load megabytes for the city. They are reported, not limits. If something would make the game
unplayable on his RTX 4060-class laptop (say so with a measured or reasoned number), flag it; otherwise build it.

## Constraints
- Everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18). Smoke test with the switch on:
  `node tools/flowcheck.mjs --only title,meet --viewport 844x390 --reading` with `VL_EXTRA='&city=1'`.
- Files: `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `public/PROVENANCE-authored.json`, `experiments/bellweather-arcade/TASK-C2c-NOTES.md`.
  If the sky probe needs a hook outside `src/city/` (the place the sky or the light of day changes), add the
  fewest lines that do it, inert without `?city=1`, and list each in your report. The painted material files
  (`src/graphic-material.ts`, `src/painted.ts`, `src/surfaces.ts`, `src/kit/**`) stay read-only: wrap from `src/city/`.
- Raw third-party files never enter the repo. Do not weaken what any check asserts. Keep each file's line endings.
  Game jobs run under your lock. No network downloads. Commit after every finished step (the machine restarts
  without warning; it did at 12:45 today).

## Not verified, say so
A real GPU, a phone, a person's eye. The software renderer here is slow at 4096: if a view cannot be taken at full
size, say which and take it at the largest size that runs.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
