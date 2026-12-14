# Task C1c: the city's ground, air and surfaces (the outlook and the wide view hold up)

## Why
Desmic, 14 Dec 2026: "we need to aim for AAA quality it feels like"; "let the first area of the game be a floating
city, work on graphics, world design, objects, textures etc."; "adult arcane like with our twist on it, world feels
like art feeling".

The supervisor's look at task C1b (`/tmp/claude-0/C1b/after/targets-1280x720.jpg`: each view beside its target
picture; `/tmp/claude-0/C1b/close-final/compare-all.jpg`): the buildings now have designs, and the frames are still
far from the targets. What is wrong, most important first:

1. **The ground the city stands on is toy-like.** C1's terraces are banded drums with flat plank tops. The target
   (`24-city-wide`) has tapering rock with strata, roots and plants spilling over retaining walls, long cloth
   hangings, thin waterfalls, and each isle has one clear top. Rock is the thing procedural modelling does well
   (noise, displacement, remesh): it should be the best-made thing in the wide view.
2. **No value design.** V2 and V4 are one crowded band of mid values and saturated colour (worker's own verdict:
   rules 2 and 3 fail). The targets are three planes: a dark-warm near, a clear middle, a pale far, with 40% quiet.
3. **Surfaces are flat colour.** City pieces use a 40-line material (`src/city/paint.ts`); the Conservatory and the
   court use the game's painted materials (`src/graphic-material.ts`, `src/painted.ts`, `src/surfaces.ts`,
   `src/kit/finish.ts`) and look far better for it. Purple and orange roofs are louder than anything in the bible's
   palette.
4. **Forms are thin and straight** where the concept sheet is thick and curved (brass feet, curled roofs).

Read first: `docs/briefs/ENVIRONMENT.md`; `docs/briefs/task-C1.md` and `task-C1b.md`;
`experiments/bellweather-arcade/TASK-C1b-NOTES.md`; `docs/skills/bellweather-look.md`; `docs/WORLD-BIBLE.md`
sections 2 and 5; the four target pictures in `experiments/bellweather-arcade/authoring/concepts/out/`
(`22-`, `23-`, `24-`, `25-city-*-chatgpt-20261214.jpg`): look at each before you start; the two sheets named above.

## How to work
One long run, about six hours, checkpoints with commits, your own look loop over `tools/cityviews.mjs` (two rounds
per checkpoint), always with each view beside its target (`--beside`). Models by headless Blender Python (`bpy`
5.3.1 is installed), no downloads, original designs. Fewer, better things.

## What to build, in order; finish and look at each part before the next
### A. Rock and terraces
- One rock family that replaces C1's drums: an isle is a tapering mass of stratified rock (noise-displaced,
  remeshed, decimated; glyph strata as bands in vertex colour and in the tile), with a clear top, retaining walls
  that flare at the foot like a bell, roots and hanging gardens at the lip, two or three long cloth hangings, one or
  two thin falls of water with mist where they end, and mooring lines of light to the next isle. Three sizes, two
  or three variants each. The court's own isle and Blossom Isle get the same underside.
- Tops are paved in the court's own stone, with planted beds and trees, not planks.
### B. Value design and air for V2 and V4
- Three planes per view by distance and by atmosphere (bible rule 7), strong enough to see: far isles and spires
  fall to two pale values; the middle keeps colour; the near (rail, court, the nearest terrace) carries the darkest
  shade. At least 40% of each frame quiet. One focal point per view (V2: the foundry's bell; V4: the court's isle),
  with the highest contrast there. Thin what crowds it: fewer isles in V4 if that is what it takes.
- Palette discipline: roofs, cloth and stone inside the bible's palette at the saturation the targets show (dusty
  rose stone, cream, brass, dusk violet in shade); no loud purple or orange planes.
### C. Surfaces
- Put every city piece on the game's own painted material path, the one the Conservatory uses, with the bible's
  material families (saidstone, bellbrass, weft cloth, hard light): light and shade painted in, brush detail at two
  scales in world metres, rims, a stepped specular band on brass, ambient occlusion baked into vertex colour by
  your Blender scripts (real occlusion, not a height gradient). Compare one wall close up, before and after.
### D. Thicker, curved forms on the five heroes
- With Blender's own modifiers (bevel, subdivision, curve and lattice deforms): brass bell feet as heavy as the
  concept sheet's, roofs that curl, the market's arcade of tall oval arches with draped awnings, plants and an
  awning on each floor of the home-stack, columns with entasis. Keep each hero inside the asset budget as C1b did
  (models change, not budgets).

## Not in this task
The court's walk, colliders, people, Zip, interface, story. Task W1 runs beside you and owns the attack scene, the
Warden and new `src/portal/**` and `src/kit/portal.ts`.

## Constraints
- Everything behind `?city=1`; switch off unchanged (`npm run -s check` 18 of 18). Smoke test with the switch on:
  `node tools/flowcheck.mjs --only title,meet --viewport 844x390 --reading` with `VL_EXTRA='&city=1'`.
- Budget on High per view: at most 1,300,000 triangles in all and 160 draw calls more than switch-off;
  `public/city/` at most 12 MB. Medium and Low: the same city thinned; measure them this time.
- Files: `authoring/city/**`, `public/city/**`, `src/city/**`, `src/worlds/first-words-city.ts`,
  `tools/cityviews.mjs`, `public/PROVENANCE-authored.json`. The painted material files are read-only for you: call
  them, do not change them; if you need a change there, propose it.
- Do not weaken what any check asserts. Keep each file's line endings. Game jobs run under your lock.

## Measure and report
- Per view, before (C1b's build b-50f622d55b02) and after: triangles, draw calls, memory, megabytes; High, Medium, Low.
- Sheets: each after-view beside its target at 1280x720 and 844x390; rock family close pairs; one wall close up
  before and after; each hero beside its concept crop.
- For each view, the seven rules in one line each; and for V2 and V4 a grey-scale copy of the frame beside a
  grey-scale copy of the target, with one sentence on the value groups.
- Not verified: a real GPU, a phone, a person's eye.

If a constraint cannot be met, stop and report instead of working around it. Put every deviation, extra idea or
doubt under "Proposed changes" in your report; do not silently change the brief.
