# Task ZF1: Zip's face says dread, then loss, in the Warden's scene

21 December 2026. Supervisor: Claude. Owner: Desmic. Environment and how to run the game: `docs/briefs/ENVIRONMENT.md`.
Keep your own `experiments/bellweather-arcade/TASK-ZF1-NOTES.md`.

## Why

- Desmic (20 Dec, `docs/DIRECTING.md`): the story is told like a film, by camera, acting, sound and light. "It's
  like a really good movie." The Warden's scene is the first level's heart: Mira gives her words away for Zip
  while he watches and can do nothing.
- What the scene shows today (`experiments/bellweather-arcade/quality/ag2/face-b0-1920/t039_0.png`, 1920x1080,
  the `give` step): Zip stands in profile at the left edge with a small closed smile while Mira is emptied in
  front of him. Worker AG2 logged the shapes he wears there: `dread` is fully on (wide 1, frown 1, browSad 1,
  browUp .5, and press .6 forced because his voice is taken), and at `fall` `loss` is on (blink .75, frown 1,
  browSad 1). It set other mouths by hand at the same held frame (press 0, open .3, ee, pucker, frown 0) and
  they looked almost the same: "the v4 mouth corner turns up whatever the shapes say." See
  `TASK-AG2-NOTES.md` (the "face" lines) and `quality/ag2/face-b4-1920/var-*.png`.

## What to build, in order; finish and watch each on the RTX before the next

1. **Find out why his mouth smiles whatever the shapes say.** Look at the v4 head close, face-on and three-quarter,
   at rest, with `frown` 1 alone and with `dread` and `loss` (a probe of your own, or `tools/probes/ag2-face.mjs`).
   Is the smile in the mesh at rest, painted in the texture, a shape that moves too little, or the forced
   `press`? Say which, with stills.
2. **Make the model able to say it.** In the model's own source (`authoring/characters/zip-v4/build_zip_v4.py`,
   `zip-v4.blend`; `TASK-ZC4-NOTES.md` says how it was built and exported): a rest mouth that says nothing
   (level corners), and `frown` and `browSad` shapes strong enough to read at the scene's distances at 844x390.
   Keep everything else about him: his looks were judged by Desmic and stay. Back up before changing
   (copy beside the original with `-before-zf1` in the name; do not delete anything).
3. **The expressions** (`src/zip/zip-expressions.ts`, v4 table): `dread` (he sees what is about to happen and
   cannot speak: brows up and in, eyes wide and on her, mouth open a little, corners down) and `loss` (it has
   happened: eyes shut or cast down, head bowed, mouth slack and down). If the forced `press` while his voice is
   taken fights them, let a held expression override it.
4. **The camera** (`src/worlds/first-words-run.ts`, the shots; `src/first-run.ts` only its `refuse`, `give` and
   `fall` lines): a cut to Zip's face, three-quarter, at `refuse` or within `give`, long enough to read
   (about 1.5 s), so the film shows him seeing it, then back to Mira. Keep the scene's length and the other steps.
   The player must still see Mira's giving.
5. **Watch the scene** from `refuse` to `after` at 1920x1080 and 844x390 with
   `bash tools/probes/an5-run.sh tools/probes/an5-scene.mjs --root <build> --viewport 1920x1080 --input keyboard --out <dir> --what warden --at 36,37,38,39,40,41,42,43,44 --step 1 --extra "&simlife=1"`
   (it takes the game lock itself; `AN5_BUILD=1 AN5_LABEL=<label>` builds first). Would a stranger, with the
   sound off, say what he feels in each still?

## Constraints

- The inner story is never a mechanic, meter, reward or goal: this is acting and camera only.
- His rest face elsewhere in the game may lose its smile; his `delight`, `joke` and `wonder` must still read
  (take one still of each, before and after).
- Another agent (Astra) may later edit `src/first-run.ts` for the first-making shot only (`faceNow`); keep your
  edits in that file to the three scene lines and re-read it right before each edit. OA1 is editing the court
  files; a new worker SH1 has `src/main.ts`. Keep out of both.
- Keep each file's line endings (`src/first-run.ts` and `src/zip/zip-expressions.ts` are LF). No git changes, no
  subagents, no voice generation, no calls to outside services (no Meshy), nothing downloaded, no `npm install`.
- Raw model files stay out of git as they are today; write temp files under `_scratch_review/zf1/` on drive E.
- Before moving or removing any folder, look for links inside it (a build copy's `node_modules` is a link to the
  game's own). Remove nothing.
- One game window at a time by `_scratch_review/gamelock` (others share it): wait if held, release yours by
  renaming to `gamelock-done-<time>-zf1`, never move a lock you did not take. Read committed memory before your
  first run and stop if under 8 GB is free. Close every browser you open and close no program you did not start.
- Runs are muted, landscape, on the RTX, at 844x390 and 1920x1080. Look at every still you take.
- Checked by `npx tsc --noEmit` clean, the build succeeding, the game starting and the scene watched. Do not run
  the flow test, `npm run check`, kit tests or the benchmark.
- If a constraint cannot be met, stop and report; do not work round it.

## Report

What made him smile; what changed in the model, the expressions and the shots; stills before and after at both
sizes for `refuse`, `give`, `fall`, and for delight, joke and wonder; what is weak; what you never saw running;
every file you touched.
