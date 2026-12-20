# Task AN1: the motion library widened and laid under the people, and the engine layers that make it read as alive

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/research/ANIMATION-FRONTIER-RESEARCH-20261220.md` in full (sections 1 to 3 and Q5, Q6 above all),
`docs/DIRECTING.md`, and in `experiments/bellweather-arcade`: `tools/bake-ual.js`, `src/zip-rig.ts`,
`src/zip/zip-v3.ts`, `src/zip/zip-motion.ts`, `src/people/**`, `src/townsfolk-rig.ts`, `TASK-PM1-NOTES.md`, the ZC4
part of `TASK-ZC1-NOTES.md`, `TASK-WD1-NOTES.md`.

## Why

Desmic, 20 Dec: "if you are struggling with animations, do look into what is at the frontier of creative projects,
you can use free animations, blender, infer animations off of videos etc., do some Research". The research found that
the characters already play captured clips from the Quaternius Universal Animation Library (CC0, on disk at
`assets/third-party/quaternius/ual/UAL1_Standard.glb`), but only 15 of its 43 clips are baked, none is acting, and the
clips are mixed by hand-set weights. The people stand stiff with arms hanging (`quality/zc4/21-sheet-making-loss-move.png`,
`quality/pm1/r2/run-t042-844x390.png`, `quality/fl1/film-contact-sheet.jpg`). This task is the research's first
experiment and its engine layers, with what is already on this PC: nothing is downloaded.

## What to build, in order; finish and watch each part before the next

1. **One baker for any humanoid.** Make `tools/bake-ual.js` general: a source file (GLB; FBX and BVH if three's
   loaders make it cheap) plus a bone-map file (JSON under `tools/bonemaps/`) gives our clip JSON. Bake all 43 UAL1
   clips. Add an upper-body map for the Warden (`public/characters/warden.json`: he has no legs). Say the size of the
   clip file before and after; if it grows past about 1 MB, split it so the level loads only what it plays.
2. **A stage to see them.** A switch of your own (`?stage=clips`) that stands Zip, Mira and the old man side by side
   on the court and plays any clip by name (`window.__vlStage.play(name)`), so every clip can be filmed. Film all 43
   on the RTX at 844x390 as contact sheets (four frames a clip is enough), and look at every one: broken shoulders,
   wrists, feet through the floor, hands through the body. Fix the map or the A-pose turn (`zip-v3.ts` `afterMix`)
   where they break.
3. **Blending that carries weight.** Replace hand-set weight mixing with: cross-fades with inertia (a short
   decaying offset from the old pose, the "dead blending" the research names), an additive breath and weight-shift
   layer on every standing person (`AnimationUtils.makeClipAdditive`), feet that stay planted while a foot is down
   (a foot lock with a two-bone leg solve), eyes that dart and lead a turn, the head following the eyes. As one
   shared piece (`src/kit/motion-layers.ts`, no game names in it) used by Zip and the people.
4. **Use them where the level acts.** With the clips that came out well: the old man at his glass lilies (kneel
   and fix, stand, look at what he made); a person speaking a thing into being (the spell enter, idle, cast clips);
   Zip's reactions (a flinch at the Warden's taking; a start at his first made thing); sitting people who sit down
   and get up; idles that differ from person to person. Zip's arms must stop hanging: a rest pose with life in it.
   Keep the acting that exists (the dome, the offer, the going) and lay it over a body that is already moving.
5. **Seen.** Record the stage and the morning at true speed on the RTX, 844x390, High, muted; take stills beside
   the earlier ones named above. Say plainly which clips you would keep in the level and which read as borrowed
   from another game (a sword swing is no use to us).

## Rules

- Yours: `tools/bake-ual.js`, `tools/bonemaps/**`, `public/characters/zip-ual-clips.json` and new clip files beside
  it, `src/kit/motion-layers.ts`, `src/people/**`, `src/zip/**`, `src/zip-rig.ts`, `src/townsfolk-rig.ts`,
  `src/painted-life.ts`, `src/court-scene.ts`, `src/worlds/first-words-court-acting.ts`, a stage file of your own
  (`src/stage-clips.ts`), probes `tools/probes/an1-*.mjs`, `TASK-AN1-NOTES.md`, pictures and recordings in
  `quality/an1/`.
- Not yours (two workers are active): `src/main.ts`, `src/story.ts`, `src/first-run.ts`, `src/guide.ts`,
  `src/city/**`, `src/warden-figure.ts`, `src/worlds/first-words-run|play|inward.ts` (the run's worker);
  `src/opening-film.ts`, `src/lab-scene.ts`, `src/film/**`, `src/worlds/first-words-film.ts`, `src/kit/lake-wall.ts`
  (the film's worker, who calls `buildRealPerson` and Zip's `express`: keep those calls working as they are). Where
  one of those files must change (the stage's switch in `main.ts`, the Warden's clips in `warden-figure.ts`), write
  the exact file, line and replacement in your notes under "Changes for files that are not mine"; reach the stage
  through what the game already exposes on `window` until then.
- Nothing is downloaded or installed: only the library already on disk. The next sources (UAL2, Mixamo, motion from
  Desmic's phone video) wait for him. Record the library's licence where the clips ship (`public/kits/LICENSES/`),
  if it is not there already.
- The film rule holds: nothing here becomes a meter, a prompt or a goal.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The
  game window is shared: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it
  exists; never move a lock you did not take; run tsc and the build only while you hold it), release by `mv` to
  `_scratch_review/gamelock-done-<time>-an1` when your browser is closed. Keep each hold short.
- No git changes. No subagents. No voice generation. Never delete files on this PC. Keep line endings.

## Report

At most 30 lines: how many clips bake cleanly onto each of Zip, Mira, the old man and the Warden; which you used
where; what the body does now that it did not; frame time read once on the stage and in the morning; what still
reads stiff or borrowed; what the next source of motion should supply first.
