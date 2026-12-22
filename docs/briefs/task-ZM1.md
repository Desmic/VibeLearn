# Task ZM1: Zip's new body, sculpted in real plates, in the game behind a switch

23 December 2026. Supervisor: Claude. Owner: Desmic. Environment: `docs/briefs/ENVIRONMENT.md` (its 20 Dec
block). Keep `experiments/bellweather-arcade/TASK-ZM1-NOTES.md`; write the model you run as at its top.

## Why

Desmic, 22 Dec: "zip which is our main character looks plain compared to npcs, and I agree we need to work on
our main character, give it superhero feels, make skin texture remind player that he is made up of millions of
nanobots, all expressive features that we discussed earlier". Task ZN1 did what code can do (plates drawn over
a dark body, the ring's V, a colour per place, feelings that repaint him, flakes, the making, the long scarf).
What code could not give him is in `TASK-ZN1-NOTES.md` ("What code can't reach"): he still reads partly as a
glossy suit, his hands and feet are smooth, his hair is a cap in profile. Desmic, 23 Dec: "yes for zip's model".

So a new sculpt was made on 23 Dec. Look at these before anything else:

- The sheet Sol drew: `experiments/bellweather-arcade/authoring/concepts/out/59-zip-hero-plates-chatgpt-20261223.png`
  (its prompt and what it missed: the `.txt` beside it).
- What Meshy made from it, in `experiments/bellweather-arcade/authoring/characters/ai/zip-v5/`:
  `zip-v5-meshy-model-20261223.glb` (120,000 triangles, one mesh, one material, 2048 base colour, a second
  2048 map and a 2048 normal map; T pose; glTF units, about 1.9 tall, centred on its middle),
  `zip-v5-meshy-rigged-20261223.glb` (52 bones named `mixamorig:*`, three bones per finger, no face, hair or
  scarf bones), and four clips on that rig, each a whole GLB with the skin: `...-hero-idle-...` (8 s),
  `...-cast-...` (4 s), `...-making-...` (6 s), `...-landing-...` (4.5 s; he starts about 3.3 up and drops).
  `sheet-model-20261223.jpg` and `sheet-motions-20261223.jpg` are stills of them; `rig-info-20261223.json`
  lists the bones. `authoring/characters/look_glb.py` is the Blender script that made those stills.
- Who he is: `docs/THE-STORY.md` section 3 and `docs/WORLD-BIBLE.md`, the Zip section (the six things about
  his body Desmic approved on 22 Dec are there). He has no fixed colour; the scarf is the one thing on him that
  is not him; original only, no existing hero's emblem, suit or pose.

## Above everything else in this brief

Desmic: "no amount of rule should hinder our creative freedom, this is very imp". What follows is a direction
and what I know, not a list to tick. Judge by the picture: beside today's Zip in the same light, is the new
one the hero you cannot stop looking at, made of many small living things holding a person's shape by choice,
and has he kept everything he could already do.

## What to build. See each in the game before the next.

1. **Get him into the game, standing, behind `?zip=v5`.** Today's Zip (`src/zip/zip-v4.ts`, the default) stays
   the default until Desmic has seen both. A Blender script beside the others
   (`authoring/characters/zip-v5/build_zip_v5.py`, run as its own background Blender, never inside the Blender
   that is already open on this PC) that turns the Meshy files into `public/characters/zip-v5.glb` and its
   `.json`: his height and feet on the ground as v4, facing as v4. Read how v4 was built from Meshy's first
   model (`authoring/characters/zip-v4/build_zip_v4.py`, `TASK-ZC5-NOTES.md` if it exists, `src/zip/zip-v4.ts`,
   `public/characters/zip-v4.json`) and reuse what holds.
2. **He keeps every way he had of showing himself.** v4 has eyes that look, lids that blink, a jaw, shapes
   for feelings and for speech, hair locks that move, finger curls, the scarf's bones, and the fields the
   skin and the lines of light are drawn from (`src/zip/zip-body.ts`, `zip-senses.ts`, `src/kit/cell-skin.ts`,
   `cell-motes.ts`, `cloth-strip.ts`, `living-patterns.ts`, `src/worlds/zip-hero-look.ts`,
   `zip-v3-feelings.ts`). The Meshy sculpt has none of these: its eyes are painted on one closed surface.
   How he gets them back is yours to decide and to say in your notes (v4's head and face on the new body
   with the new hair; or eyes, lids and shapes built into the new head; or something better). What must be
   true at the end: he blinks, looks, speaks with his mouth and shows each feeling at least as well as v4.
3. **The skin: real plates and the living skin together.** ZN1's skin draws plates in the shader over a dark
   body. Now the plates are sculpted (in the mesh where they are large, in the normal map where they are
   fine). Marry the two so that close up the sculpted edges catch light, and the colour per place, the
   feelings, the loss of his voice, the flakes that leave and come home and the making all still play over
   them. The sculpt's own colours (pearl plates, petrol seams, a peach face, brown brows) are a starting
   mask, not his colour: the game chooses his colour. The face must not read as bare human skin.
4. **His motion.** His existing walk, run and other clips must drive the new body (bone names or weights
   carried over, whichever is sound). Then the four new clips, used where they belong: the hero idle as his
   standing idle; the cast where a word comes true (`making(at, big)` on `window.__vlZipV3` and its callers);
   the two-handed making for a big making, with the tiredness after it; the landing for the hero's arrival
   (`gather(secs, fromMetres)`), offered as a call even if the opening film does not use it yet. I have seen
   these four only as eight stills each: watch them, and say plainly which are good enough and which are not.
5. **Tiers.** High shows the sculpt at its best with no budget (report triangles, textures, megabytes).
   Medium and Low are the same figure drawn cheaper, never a different look.
6. **See him.** The same stills ZN1 took, v4 beside v5: at the play camera, at a talk and close, in the
   court's sun, the dark passage and the pool, each feeling, at 844x390 and 1920x1080. Look at every one.

Small things the sculpt got wrong, to mend or to leave by your own eye: a small human ear on each side (the
bible says his feeling shows in the patterns of light on him, not in ears; the sheet asked for none); the
fingertips are smooth; the hair's back is one mass; the brows are painted flat brown.

## How to work here

- Notes as you go, so a restart can resume you. Every defect you see and do not mend gets an id (`ZM1-D1`...)
  with the build, the place, the evidence file and its status, in your notes; I copy them to
  `experiments/bellweather-arcade/qa/found-20261222.md`.
- Disk: drive E was filled by build copies last week. Build into ONE fixed copy
  (`_scratch_review/zm1/game-a`, built over in place), save sheets as JPEG, keep only the sheets that are
  evidence under `experiments/bellweather-arcade/quality/zm1/`, and keep Blender working files out of
  `public/`. Check `df -h /e` before a large write. Drive C has almost no room: nothing large goes there.
- Looking at the game: `VL_LOOK=1` with the probes built on `tools/probes/lib/player.mjs` (two windows may
  share the card for looking; never report a time or a frame rate from a look run). Muted, landscape only,
  844x390 and 1920x1080, on the RTX; close every test Chrome you open; never close Desmic's Chrome, his
  `node tools\serve-local.mjs 8062`, or the Blender that is already running.
- Checked by: `npx tsc --noEmit` clean, `bash tools/build.sh` succeeds, the game starts with and without
  `?zip=v5`, and you have watched him. Not run: the flow test, `npm run check`, kit tests, benchmarks.
- No git commands that change anything, no `npm install`, no downloads, no outside services, no subagents,
  no voice generation. Keep each file's line endings. Kit code (`src/kit/`) names no game content.
- If something in this brief cannot be done as written, stop and say so in your report; do not work around it.

## Report

What is in the game and behind which switch; how he got his face back; which of the four clips you would
ship; the numbers per tier; the stills to look at first (paths); what you did not see or could not judge
(true speed, sound); the defects with their ids; and your own ideas for him that are not in this brief.
