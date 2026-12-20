# Task PM2: the town's crowd as real people (five townspeople from Meshy in place of the toy figures)

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`experiments/bellweather-arcade/authoring/characters/people/README.md` and `TASK-PM1-NOTES.md` (how Mira and the old
man were made game people, and what was learnt), `TASK-AN1-NOTES.md` and `TASK-AN2-NOTES.md` (the clips, the motion
layers, the bone maps, sitting and talking), `docs/research/MESHY-SETUP-20261220.md` section 4, `docs/DIRECTING.md`.

## Why

Every review of the level names the same flaw first: beside Zip, Mira and the old man, the crowd is toy figures with
big heads (see `quality/an2/an2-contact-sheet.jpg`). Desmic's bar: "We want to match the quality of a AAA game."
Meshy (his Pro plan, 20 Dec) has now made five townspeople from our agreed concept sheet
(`authoring/concepts/out/40-people-pursuits-chatgpt-20261219.png`), in the painted style, arms out, and rigged them.
Look at `experiments/bellweather-arcade/quality/meshy/townspeople-meshy-20261220.jpg` first.

On disk, git-ignored, read-only for you, under `assets/third-party/meshy/20261220/`:

- `town-<who>-*/output.model_urls.glb.glb`: the textured model (20,000 triangles, 2K colour, normal, roughness,
  metallic maps beside it), who = `baker`, `gardener`, `tuner`, `weaver`, `kiter`.
- `rig-town-<who>-*/output.rigged_character_glb_url.glb`: the same model skinned by Meshy on its Mixamo-named skeleton
  (66 joints with fingers), plus a walk and a run. Heights asked: baker 1.60, gardener 1.75, tuner 1.75, weaver 1.55,
  kiter 1.78 m.

## What to build, in order; finish and watch each part before the next

1. **One person all the way through first** (the weaver). The shortest sound road from Meshy's rigged GLB to a person
   the game's `buildRealPerson` can make: our clip skeleton's bone names and rest (arms lowered as PM1's `hang` did, so
   the shared clips play), Meshy's skin weights kept where they are good (they were made for this mesh; PM1's were by
   distance), a light model (aim 8,000 to 10,000 triangles, 1024 maps, Draco and WebP, under about 600 KB), eyes that
   blink and a mouth that can smile and open if the 20k face allows it cheaply (a crowd person is seen at 3 to 15 m;
   say honestly what the face can do). Extend `build_person.py` or write a sibling; one script for all five, what
   differs as data. Watch her on the clip stage with the standing, walking, talking and sitting clips.
2. **The other four** through the same script. A contact sheet of all five on the stage, front and three-quarter.
3. **The crowd.** Replace the toy townsfolk with these five wherever the level shows people: the court (the walkers,
   the talking pairs, the two on the bench, the rider's listener), the film's gathering and carriers, the run. Five
   models must not read as five clones repeated: vary by height (a few per cent), by cloth tint within the palette
   (a shader tint on the cloth regions, not the skin), by clip set and pace (AN1 gave each person their own stance and
   breath). Keep `people=kit` as the switch back to the toy figures. People who have a named role keep it (the old man,
   Mira, the child and the friends as they are unless one of the five fits better: say what you chose).
4. **Cost.** Read the frame time once in the morning scene and once in the film's board 4 before your change and after,
   same probe, same settings (nvidia-smi near idle first). If the crowd costs more than about 2 ms of GPU time in the
   morning, make a second, lighter model for people beyond about 12 m, or share skeleton updates; say what you did.
5. **Seen.** Record the morning walk and the film's board 4 at true speed on the RTX, 844x390, High, muted. Stills
   beside AN2's. Say what a viewer now reads in the crowd and what still gives it away.

## Rules

- Yours: `authoring/characters/people/**`, `public/characters/<who>.glb|json`, `src/people/**`, `src/painted-life.ts`,
  `src/court-scene.ts`, `src/film/cast.ts`, `src/film/gathering.ts`, `src/stage-clips.ts`, `src/townsfolk-rig.ts`,
  `tools/asset-budgets.json`, probes `tools/probes/pm2-*`, `TASK-PM2-NOTES.md`, pictures and recordings in
  `quality/pm2/`. Change only what this task needs in `src/main.ts` and `src/first-run.ts`.
- Not yours: `src/story.ts`, `src/city/**`, `src/zip/**`, `src/warden-figure.ts`, `src/kit/**` (say what you need
  changed), `tools/meshy.mjs`, anything under `assets/third-party/` (read only; copy what you work on into the
  `.blend`, never edit the raw files, and do not strip any identifier Meshy embedded in them).
- Blender 5.2 from the command line (`"E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b ... --python`);
  not the Blender connector. `*.blend1` stays out of git.
- Nothing is downloaded, installed or generated: no calls to Meshy or any other service. If a model needs a new
  generation (a broken hand, a face that cannot be saved), say so in the report; the supervisor orders it.
- Licence: add the five to `public/kits/LICENSES/meshy.txt` (task ids are in each folder's `PROVENANCE.txt`).
- No lanterns. Nobody modelled on a real person. The film rule holds: nothing here becomes a meter or a goal.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The game
  window lock: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (wait if it exists; never move a lock you did
  not take), release by `mv` to `_scratch_review/gamelock-done-<time>-pm2`. Close every browser you opened.
- No git changes. No subagents. Never delete files on this PC. Keep line endings.

## Report

At most 30 lines: each person's triangles, file size and what the face can do; where the five now stand in the level
and how they are varied; frame time before and after in the morning and in board 4; what a viewer reads in the crowd
now; what still gives it away; which models need a new generation.
