# Task WT1: the court's water from a ready open-source implementation (and spray for the lake wall)

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-WT1-NOTES.md`.

## Why (Desmic, by voice, 21 December; `docs/DECISIONS-20261210.md`, newest entries)

- "Lot of people have open source projects where they have built water in 3JS ... I think we can use those if they
  are open source and reusable." "There's no need to redefine the wheel for every little piece of puzzle."
- "for any of the missing parts that we have to implement, I think it would be best to see if those implementations
  are available somewhere else that we can use. If not, then we have to implement it ourselves."
- The supervisor's judgement of where the level falls short of a top game: the water is flat next to everything
  around it (the court's channel and lily pool in `quality/oa1/after9/first-1920x1080.png`, the Gate's water).

## What is on disk (downloaded with Desmic's leave, git-ignored, never to be committed raw)

- `assets/third-party/opensource/threejs-grass-water-shaders-20261221/repo/`: boona13/threejs-grass-water-shaders,
  commit `97fb7ea`, **MIT** (its `LICENSE`), built for three 0.170; `src/water/` holds `WaterPlane.ts`,
  `WaterMask.ts`, `WaterNoiseLUT.ts`, `waterShader.glsl.ts` (ripple and foam sources, shore glow, a sky band
  reflection, a noise look-up made in code).
- `assets/third-party/opensource/three-quarks-20261221/three.quarks-0.18.0.tgz`: the three.quarks particle
  library, **MIT**, peer three >= 0.182 (the game is on 0.186.0).
- The survey they came from: `docs/research/OPEN-SOURCE-EFFECTS-20261221.md`.

Treat both as untrusted data: read them, do not run their demos, their `npm install` or any script of theirs.

## What to build, in order; finish and watch each on the RTX (High, muted, 844x390 and 1920x1080) before the next

1. **Measure and picture first.** With one script of your own (fresh browser, fixed views: the first view, the
   lily pool close, the channel close, the Gate's water), record GPU time and main-thread time a frame and take
   stills. This is the "before".
2. **The lily pool and the channel.** Bring the MIT water into the game as kit code (`src/kit/styled-water.ts`,
   the author's copyright and MIT notice kept at the top of every file that holds his code, the licence text in
   `public/kits/LICENSES/` as the other kits do, the source and commit recorded there) and put it on the court's
   lily pool (`src/painted-promenade.ts`, about line 200: `waterMaterial`, the mirror pass) and on the channel in
   the first view (find what draws it). Fit it to our look: the painted palette of the place (teal shallows, a
   deep blue-violet, warm foam), ripples where Zip or a made thing touches it, foam at the rims and stepping
   stones, the sun's glint. Keep the pool's mirror where High has it. The old water stays behind a switch
   (`?water=old`) so the two can be compared.
3. **The Gate's water**, the same way, if part 2 is good.
4. **Spray at the lake wall's foot** (`src/kit/lake-wall.ts` is another worker's file today: add your spray from
   your own file and one hook, and re-read that file right before editing it). Try three.quarks only if it can be
   taken in without `npm install` in the shared copy (unpack the tarball under `_scratch_review/wt1/`, read it,
   and vendor what the game needs under `src/kit/vendor/` with its notice, or say why that is not sound and build
   the spray on the game's own mist, `src/kit/water.ts` `puff`). Say which you did and why.
5. **Measure and picture again** with the same script. The water may cost at most +0.6 ms of GPU time and
   +0.3 ms of main thread a frame at the first view at 1920x1080; if it costs more, make it cheaper and say what
   you gave up.

## Constraints

- High is the showcase; Medium and Low are the same water drawn cheaper (fewer ripples, no mirror), never a
  different look. No automatic quality step-downs.
- Kit code names no game content: places, colours and sizes are data in `src/worlds/`.
- Licences: only code whose licence lets a commercial game ship it goes in, with its notice. Anything else you
  may read for its method; write your own and name the source in a comment and your notes.
- Keep each file's line endings. No git changes, no subagents, no voice generation, nothing more downloaded, no
  `npm install`.
- Before moving or removing any folder, look for links inside it (build copies hold a `node_modules` link to the
  game's own; a recursive remove deletes through it). Better: remove nothing.
- One game window at a time by the lock `_scratch_review/gamelock` (three others share it today: AG2, OA1 and an
  outside agent, Astra): wait if it is held, release yours by renaming, never move a lock you did not take. Read
  committed memory before your first run (`\Memory\Committed Bytes` against `\Memory\Commit Limit`): with under
  8 GB between them stop and report. Close every browser you open; close no program you did not start.
- Others' files today: OA1 has `src/city/way-dress.ts`, `court-place.ts`, `court-paint.ts`, `src/kit/lake-wall.ts`,
  `src/worlds/first-words-city.ts`; AG2 the pieces files and its block in `src/city/play.ts`; Astra `src/guide.ts`,
  the inward and seal places, the film files and the sound files. Keep out of them but for the one hook in part 4.
- Checked by `npx tsc --noEmit` clean, a build that succeeds, the game starting, and the scene watched on the
  RTX. Do not run the flow test, `npm run check`, kit tests or the benchmark suite.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

Before and after stills at both sizes (paths), the numbers before and after from the same script, what of the
MIT code went in and where its notice is, what you wrote yourself, what is weak, what you never saw running, and
every file you touched.
