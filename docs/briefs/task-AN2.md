# Task AN2: Meshy's acting clips on our people, mouths that follow the voices, the Warden's clips, and people who sit

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`experiments/bellweather-arcade/TASK-AN1-NOTES.md` in full (the baker, the bone maps, the stage, the motion layers,
what each clip looked like), `TASK-LS1-NOTES.md` in full (the lip sync and its "Changes for files that are not mine"),
`docs/research/MESHY-SETUP-20261220.md` sections 2 and 4, `docs/DIRECTING.md`.

## Why

Desmic, 20 Dec: "if you are struggling with animations ... you can use free animations, blender, infer animations off
of videos"; then: "I have meshy pro now ... set it up and start using it". Meshy has rigged our own Mira mesh on a
Mixamo-named skeleton (66 joints) and given thirty acting clips on her proportions. They are on disk, git-ignored, in
`assets/third-party/meshy/20261220/`: `rig-mira-*/` (the rigged character, a walk, a run) and `anim-mira-a-*/`,
`anim-mira-b-*/`, `anim-mira-c-*/` (each `output.animation_glb_url.glb` holds ten clips; each folder has `task.json`
and `PROVENANCE.txt`). The clips:

- a: Talk with Hands Open, Listening Gesture, Shrug, Cheer with Both Hands, Confused Scratch, Look Around Dumbfounded,
  Kneel on One Knee and Stand, Stand to Sit Transition, Chair Sit Idle, Depressed Full Turn Left.
- b: Talk with Right Hand Open, Stand and Chat, Agree Gesture, Formal Bow, Big Wave Hello, Idle 3, Idle 6, Long Breathe
  and Look Around, Walk Slowly and Look Around, Sit to Stand Transition.
- c: Catching Breath, Charged Spell Cast, Mage Spell Cast, Happy Sway Standing, Happy Jump, Bend Over Pick Up Inspect,
  Idle Turn Left, Idle Turn Right, Walking Scan with Sudden Look Back, Slap Reaction.

AN1 left exactly the gaps these fill: sitting placed nowhere, no small emotional acting, a start too small to read.
LS1 made mouth cues for all 184 voiced clips but nothing is on a face yet. The Warden's baked clips are not loaded.

## What to build, in order; finish and watch each part before the next

1. **Bake Meshy's clips.** A bone map for Meshy's Mixamo-named GLB (`tools/bonemaps/meshy-mixamo.json`; the GLB's
   bones are `mixamorig:Hips` and so on, which three's loader reads without the colon; AN1's `mixamo.json` is the
   model, and its note about hips baking 0.18 low on the one-frame test must be settled here on real clips). Bake all
   thirty into clip files the level loads only where used (`public/characters/meshy-acting.json` or split). Say the
   sizes.
2. **Watch them on the stage** (`?stage=clips`): every clip on Zip, Mira and the old man, four frames each, and a
   true-speed recording of the stage. For each: clean, usable with a fix, or not for us. Be hard: a clip that reads as
   a stock gesture from another game is not for us.
3. **Mouths.** Apply LS1's hookup (its notes list the exact lines; `node tools/probes/ls1-hookup.mjs <copy>` shows
   them applied to a copy). Then watch three voiced lines close on the RTX with the lens on the speaker's face (Mira's
   greeting, one line of the Warden's, one of Zip's): does the mouth close on the P, B and M sounds, does it rest in
   pauses, does it fight the expression already on the face (a smile must survive speech). Tune the face-map gains
   by eye. It is muted on this PC: judge the mouth against the cue track's own timing, and say so.
4. **The Warden's clips.** Wire `public/characters/warden-clips.json` into `src/warden-figure.ts` as AN1's notes say:
   Talk under his lines, the spell clips under his taking, his authored acting kept on top. Watch his scene
   (`run=warden`). His left arm never leaving the robe is a fault to fix here if the map allows.
5. **Use the new clips where the level acts.** People who sit (the two sit clips and the sit idle, on the court's
   benches and rims, with the seat's height taken from the place; one person who sits down as Zip passes and one who
   gets up); talking pairs that listen and answer (Talk, Listening, Agree, Shrug) instead of two people playing the
   same idle; the crowd's cheer in the film's board 4 and its turning away; Mira's greeting (a wave, then open hands);
   Mira emptied (the Depressed turn, slowed); Zip's start at his first made thing (the Slap Reaction or the Happy Jump,
   scaled, in place of HitHead which was too small to read); Zip after the loss (Catching Breath, slowed); Zip made in
   the film (Long Breathe and Look Around, then looking at his hands). Keep the authored acting on top where it exists.
6. **Seen.** Record the morning, the Warden's scene and the film's boards 4 and 5 at true speed on the RTX, 844x390,
   High, muted. Stills beside AN1's. Say what a viewer would now read in each body, and what is still stiff.

## Rules

- Yours: `tools/bake-ual.js`, `tools/bonemaps/**`, clip files under `public/characters/`, `src/kit/motion-layers.ts`,
  `src/kit/lipsync.ts`, `src/kit/voice.ts`, `src/worlds/first-words-mouths.ts`, `src/people/**`, `src/zip/**`,
  `src/zip-rig.ts`, `src/townsfolk-rig.ts`, `src/face-rig.ts`, `src/painted-life.ts`, `src/court-scene.ts`,
  `src/worlds/first-words-court-acting.ts`, `src/warden-figure.ts`, `src/stage-clips.ts`, `src/guide.ts`,
  `src/main.ts`, `src/first-run.ts`, `src/film/**`, `src/opening-film.ts`, `src/worlds/first-words-film.ts`, probes
  `tools/probes/an2-*`, `TASK-AN2-NOTES.md`, pictures and recordings in `quality/an2/`. No other worker is active in
  the game's code now; still, change only what this task needs in `main.ts`, `first-run.ts`, `guide.ts` and the film.
- Not yours: `src/story.ts`, `src/city/**`, `src/worlds/first-words-run|play|inward.ts`, `tools/meshy.mjs`, anything
  under `assets/third-party/` (read only). Changes they need go in your notes under "Changes for files that are not
  mine".
- Nothing is downloaded, installed or generated: no calls to Meshy (the supervisor orders clips; say in your report
  which further clips you want, by the names in `docs/research/meshy-motion-library-20261220.tsv`). No voice generation.
- Licence: add `public/kits/LICENSES/meshy.txt` (Meshy Pro, paid plan: customer-owned output, Terms 3.2, read 20 Dec
  2026; clips from its animation library retargeted onto our own rigged character; the raw files stay out of git).
- The film rule holds: nothing here becomes a meter, a prompt or a goal.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch. The game
  window lock as before: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (wait if it exists; never move a lock
  you did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-an2`. Close every browser you opened.
- No git changes. No subagents. No Blender. Never delete files on this PC. Keep line endings.

## Report

At most 30 lines: of the thirty clips how many are clean on each character and which are not for us; the mouths as
seen; the Warden with his clips; where sitting, talking and the reactions now play; frame time read once in the
morning and in the Warden's scene; what still reads stiff; the next clips to order.
