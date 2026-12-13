# Task P1-K: the year-4000 kit, first slice (the town court)

## Why
Review A finding 2: '"Year 4000" is not on screen'. Task W's era layer changes 0.3-4% of pixels; signs are wooden boards
on posts with serif text, bunting is rope and cloth, the skiff is a wooden sailboat, the loom a wooden rack. Desmic (29
Nov): "boat, lanterns etc. feel out of place ... year 4000"; (10 Dec): "currently world, art and graphics is not where we
want it to be, immersion is required", "adult arcane like with our twist on it, world feels like art feeling". He agreed
the world bible and said "go ahead". The kit sheet that came out right is
`authoring/concepts/out/10-year4000-kit-chatgpt-20261210.jpg` (bell-flared lamp with a floating teardrop of teal light,
the ribbon bench, the oval door, the floating light-pane sign with its ribbon bracket, the light-thread railing, the
glyph-edged ribbon bridge, the bell with a teal lip, the kite, the oval window). Build to it.

Read first: `ENV4.md`, `DECISIONS-20261210.md`, `docs/WORLD-BIBLE.md` (sections 2, 3 and 5: shapes, materials, palette,
the ten everyday things, the town court), `docs/skills/bellweather-look.md`, review A findings 2 and 4, the texture
method and its tools (`tools/assets/paintproject.py`, `build_stall.py`, `propview/`,
`authoring/props/stall/paintover-test-20261210/README.md`, `TASK-P1T-NOTES.md`; part 6 has landed: per-part colour match,
true-surface visibility, five views, `bake_stall.py` as the model for a whole chain; the Blender Python with bpy 5.2.2 is
`/tmp/claude-0/P1T/venv/bin/python`), and how the court is dressed today
(`src/worlds/bellweather-props.ts`, `first-words-era.ts`, `src/kit/made-things.ts`, `lumen.ts`, `signal-bells.ts`,
`fibre.ts`, the town's sign and bunting code).

## What to build, in order (finish and verify each before the next)
1. **The kit by script.** `tools/assets/build_kit.py` (bpy, like build_stall.py) builds the nine pieces of the kit sheet as
   separate objects with clean UVs and material slots per bible material, to the bible's sizes and shape rules (bell
   flare 1.4-1.8x over the bottom 12%; ribbons 1/8 thick; ovals 1:1.6), each 200-2,000 triangles, plus a LOD1 at about
   a third. Export one GLB per piece (or one GLB with named nodes) to `public/props/kit/`, uncompressed is fine if Draco
   is unavailable; record what the bible asks that you could not meet.
2. **First textures without waiting for paintings.** Each kit material gets a painted-looking tileable made by script
   (brush-stroke noise in the bible colours, glyph strata for saidstone, the weave for weft, engraved bands for brass) so
   the kit is not flat colour; the texture method's projected paint-overs come later from the supervisor.
3. **Replace the court's old dressing.** In the town court only (not the isles yet): the wooden sign boards and posts,
   rope-and-cloth bunting, old street lanterns, benches and rail segments become kit pieces, placed from data, with the
   bible's rules ("one focal point", "three bright accents at most", no dark vertical in the centre band). Live text that
   the player must read stays readable in the display face on the light-pane signs; decorative text becomes invented
   glyphs. Keep `era=0` as the old look for A/B. Do not touch the skiff, Zip, people, the isles or the story.
4. **A skyline.** Beyond the outlook rail: 6-10 far slender spires with bell flares and emissive oval windows, and the
   lower-town terraces as far cards (bible section 5), cheap (one draw call per layer where possible).
5. **Measure** with review A's method: share of pixels changed by more than 20/255 between `era=0` and the new look at the
   bench views (hero-vista, arch-reveal, courtyard, skiff-court) at 1280 High in software GL; draw calls, triangles and
   texture memory before -> after from `bench=1`; and contact sheets of those views old vs new. Look at every frame.

## Constraints
- Worktree `/tmp/claude-0/wt-p1k` (branch `p1k`), scratch `/tmp/claude-0/P1K`. You own `tools/assets/build_kit.py`, new
  files under `public/props/kit/` and `authoring/props/kit/`, the town-dressing files named above, and new world files
  for the kit placement. Workers P1-L (stops) and P1-V (speech, guide, loud, style, echo, story) work in parallel: stay out
  of their files apart from listed one-line hooks.
- Budgets: the court's added draw calls under 60 and triangles under 150k on High; phones get LOD1 and fewer pieces.
  Never two game instances per lock; use one game lock (`flock -n` on `.1` or `.2`) for anything with a browser.
- The flow test at the default size and 844x390 `--reading` ends with no new failures; `npm run -s check` 18/18.
- Original designs only; nothing modelled on a real product, a real culture's ornament, or an existing show.

## Report
Per file; commits; the pixel-change table and the bench numbers before -> after; contact sheets; what the bible asks
that is not met; not verified (real GPU, phones); Proposed changes in their own section.
