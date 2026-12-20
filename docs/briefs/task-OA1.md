# Task OA1: the opening area remade around the wall of water (paintings 39 and 34)

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md`, `docs/WORLD-BIBLE.md` (the world's shape: the lake bends up the sky into a wall of water and the
far shore hangs overhead), `experiments/bellweather-arcade/TASK-FL1-NOTES.md` (the lake wall, `src/kit/lake-wall.ts`,
and how to keep it in the level), `TASK-SC1-NOTES.md`, `TASK-PM2-NOTES.md`, `TASK-C1c-NOTES.md` and `TASK-C4-NOTES.md`
(how the city round the court is laid out from data), and the code named below.

## Why

Desmic, 20 Dec, by voice: "the current opening area ... I think the props and the people and the side characters are
good, but the opening area itself needs to improve. I think we have our source reference images. I think the opening
area with the wall of water would make better sense. Give the sense of beauty, scale, wonder. That we are trying to
achieve."

The references are the agreed art direction: `experiments/bellweather-arcade/authoring/concepts/out/
39-arrival-court-chatgpt-20261219.png` (this very court) and `34-wind-print-habitat-chatgpt-20261217.png` (the town).
Look at them beside the game today (`quality/sc1/a-wide-1920x1080.png`, `quality/pm2/morning/m01-start.png`,
`quality/fl1/r2/film-r2-contact-sheet.jpg`):

- Today the court is boxed in by dark-blue blocky buildings and a square arch from older kits; the eye stops at ten
  metres. In the paintings the court is open: a low rail, and beyond it the lake rising as a wall of deep turquoise
  water that fills a third of the picture and curves over the top of the sky, with the far shore's white terraces and
  red trees hanging overhead in the sun and riders leaving white wakes on it.
- Today the wall of water is built only by the opening film, stands 400 m off with a radius of 950 m, and reads as a
  thin pale band. From the court it is not a presence at all.
- Today the sky is pale sand over a pink cloud sea, the buildings are small and near. In the paintings there are three
  depths: a great red tree's canopy overhead, winged coral-red halls stacking up in terraces with tiny people on their
  galleries, then the water and the shore above. That is where the scale comes from.

The people, the props, the stream, the red painted path and the play stay. The place round them is remade.

## What to build, in order; finish and watch each part before the next

Before anything: take "before" stills from fixed camera spots you will reuse (Zip's first standing spot after the
film, the play camera looking each of four ways from the court's middle, one high wide shot) at 844x390 and 1920x1080.

1. **The wall of water is the place's great sight.** Always in the level, film or no film. From Zip's first standing
   spot and from the play camera in the court it fills about a third of the frame on its side: it rises from beyond
   the court's rail, bends up and over, and its upper part with the far shore is overhead when the player looks up.
   Deep turquoise at its foot, lit and paler with height (air between), a clear painted far shore (terraces, white
   houses, cypresses, red trees, hanging in the sun, big enough to read as a town and not as specks), slow glints,
   three or four riders' wakes crossing it, isles hanging from the top of the sky as in the paintings. No white flecks
   that read as snow (FL1 saw them; find the cause). The side of the court that faces the water is open: a low rail,
   nothing taller than a person between the court and the water. The first view the film hands over to frames it with
   Zip. The film's board 2 uses the same wall: keep the film working and say what it shows now.
2. **The court's own place, to painting 39.** The dark-blue blocky buildings and the square arch go (the data's retire
   rules exist for this). In their place the painting's things: pale cream folded-stone surfaces in faceted planes,
   the great red tree whose canopy roofs part of the court with the bells hung in it, the curved nest wall with its
   arched alcoves on the side away from the water, flowering beds, the dusk-violet painted ground. Keep every mark the
   play, the film and the people stand on (stations, benches, the pool, the stream and its stones, the way to Blossom
   Isle, walkable area, collision): move a building, never a mark; if a mark must move, list it in your notes with why.
3. **The town beyond, in three depths.** Near: canopy and the stall roofs. Middle: winged halls and folded-shell houses
   on terraces stepping up and away, 30 to 60 m tall as seen from the court, warm light in their galleries, a few tiny
   figures and craft moving on them. Far: the water and the shore. Each depth a step paler and bluer than the one
   before. Nothing in the middle depth hides the wall from the court's water side.
4. **Sky and light of painting 34 for the morning.** A saturated blue sky with painted cloud, a warm low sun, violet
   shadows, coral and cream holding their colour (no sand haze over everything). The Warden's scene still drains the
   colour as it does now; the dusk and night moods keep working.
5. **The paintings' buildings as models.** The supervisor is having six pieces drawn and generated (winged hall,
   folded-shell house, great tree, nest wall, floating isle, kite-maker's stall) and will send their paths by message.
   Until then build parts 1 to 4 with stand-ins shaped and coloured like the paintings (never the old dark-blue kit).
   When the pieces arrive, make game pieces of them by a script under `authoring/place/` (decimate, 1K or 2K maps,
   Draco and WebP, our painted material, instanced where repeated) and put them in.

Budgets: at 844x390 High the morning's GPU time stays within 1.5 ms of today's 9.66 ms (measure before and after with
`tools/probes/pm2-time.mjs` or the like); the new models add at most about 6 MB of download; no automatic quality
step-downs. Medium and Low draw the same place cheaper.

## Rules

- Yours: `src/city/city.ts`, `src/worlds/first-words-city.ts`, `src/worlds/first-words-court-kit.ts`,
  `src/worlds/first-words-court-garden.ts`, `src/kit/lake-wall.ts`, the `lakeWall` block of
  `src/worlds/first-words-film.ts`, the sky and look data and kit (`src/worlds/first-words-look*.ts`,
  `first-words-moods.ts`, `src/kit/sky-mood*.ts`, `cloud-sea.ts`, `horizon-clouds.ts`), `authoring/place/**` (new),
  `public/props/place/**` (new), `tools/asset-budgets.json` (your entries), `public/kits/LICENSES/meshy.txt` (your
  entries), `tools/probes/oa1-*`, `TASK-OA1-NOTES.md`, `quality/oa1/`. Change only what this task needs in
  `src/main.ts` and `src/opening-film.ts`.
- **Two other workers are active** in this working copy: PM3 (`src/people/**`, `src/painted-life.ts`,
  `src/court-scene.ts`, `src/film/**`, `src/townsfolk-rig.ts`, `src/stage-clips.ts`, `authoring/characters/people/**`)
  and ZC5 (`src/zip/**`, `src/zip-rig.ts`, `src/kit/face-rig.ts`, `authoring/characters/zip-v4/**`). Do not edit
  their files; write what you need from them in your notes. In shared files (`src/main.ts`,
  `tools/asset-budgets.json`, `meshy.txt`) make small whole edits and re-read the file just before each edit. Never
  leave the tree in a state that does not compile. If `npx tsc --noEmit` shows errors in files that are not yours,
  wait a few minutes and try again.
- Not yours: `src/story.ts`, `src/worlds/first-words-run.ts`, `tools/meshy.mjs`, anything under `assets/third-party/`
  (read only; keep Meshy's embedded identifier as PM2 did).
- Blender 5.2 from the command line only. Nothing is downloaded, installed or generated; no calls to Meshy.
- The film rule holds. No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`,
  start, watch on the RTX at 844x390 landscape, High, muted. The game window lock is shared by three workers:
  `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (wait and retry if it exists; never move a lock you did not
  take; hold it only while a browser or a build of yours runs, a few minutes at most), release by `mv` to
  `_scratch_review/gamelock-done-<time>-oa1`. Close every browser you opened.
- No git changes. No subagents. Never delete files on this PC. Keep line endings.
- Look at every still and be hard on it against the two paintings: would a stranger shown your first view say "what
  is that place"? If a constraint cannot be met, stop and report; do not work around it.

## Report

At most 30 lines: what the first view shows now (with the still's path), what was retired and what stands in its
place, any mark that moved, the wall's numbers (distance, size, share of the frame), frame time before and after,
download added, what the film's board 2 shows now, where the place still falls short of the paintings and what would
close it.
