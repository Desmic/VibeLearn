# Task PM1 notes: Mira and the old man of the glass flowers, as real people

Brief: `docs/briefs/task-PM1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.

## Read
- Brief; ENVIRONMENT 20 Dec block; DIRECTING; THE-STORY (Mira rows); AV1 notes; ZC1 notes; WD1 notes + build_warden.py;
  SC2 notes; court-scene.ts, first-words-court-acting.ts, painted-life.ts, townsfolk-rig.ts (the Townsperson interface).
- Pictures: sheets 54, 55; paintings 40, 41; av1 run-give, run-hush, glass, group.

## How the people are driven today (what my people must answer)
- Old man = court actor `glass` (court-scene.ts, `buildTownsperson(111, …)`), acting by `p.act` + `applyPose` over the
  clips, `lookAt`, `feel`, `update(dt, moving, reduced, still)`, `soul(white, drain)`, `setBase`, `bones.HandR` (the lily),
  `headScale`, `root.userData.shotSubject`.
- Mira = `miraP` in painted-life.ts (`buildTownsperson(97, …, miraLook)`), with `root.userData` cues (offering, stepping,
  departing, answering, quiet, speaking), `speaker`, `face.rest`.
- Both: the Townsperson interface (townsfolk-rig.ts). Bone names Hips, Spine, Chest, Neck, Head, UpperArm/LowerArm/Hand
  L/R, UpperLeg/LowerLeg/Foot L/R; rest = identity rotations, arms hanging.

## Plan
1. Blender `authoring/characters/people/build_person.py` (one script, both people): high (import, Z-up fix, scale to
   height, weld), low (weighted collapse ~13k), face cuts (eyes, mouth), unwrap, bake (colour, normal from forms), rig
   (townsfolk bone names + fingers, eyes, lids, jaw, cloth chains), weights, arms lowered to hang (applied as rest),
   face shapes (smile, open, browUp, browSad), export GLB + JSON.
2. `src/people/real-people.ts`: loads, rebuilds skeleton with identity rests, implements Townsperson + motions + face.
3. Use in painted-life.ts (Mira) and write the exact change for court-scene.ts (the glass actor).

## Measured (Mira, after scale to 1.65 m; she faces -Y, her left is +x)
- Eyes (painted openings): centres (±.0388, z 1.4618), half-width .0195, half-height .0085; iris r ~.009.
- Brows z 1.482-1.496. Mouth parting z = 1.4034 + 3.6 x², corners x ±.0265. Chin z ~1.36.
- Arm (A-pose ~40°): shoulder (.165, 0, 1.215), elbow ~(.265,-.03,.99), wrist ~(.335,-.055,.85), tips ~(.41,-.05,.725).

## Done
- Mira in Blender (`authoring/characters/people/mira.blend`, script `build_person.py`): `public/characters/mira.glb`
  1,087,020 B, 14,073 tris, 28 bones; shapes smile/open/press/browUp/browSad; eyes as balls with lids on bones; looked
  at face, body front/3-4, hung arms, a test pose, open/smile/neutral.
- Old man in Blender (`elder.blend`): `public/characters/elder.glb` 1,178,428 B, 13,371 tris, 28 bones (BeardB, Sash1,
  Sash2 parented to Head/Hips). Face moved 1.2 cm to x 0 (`shift_x`). Looked at: front, face with eyes, a bend + arm
  forward (clean after the sash was limited to its front layer and parented to the hips; first try tore the waist and
  dragged the sandals), mouth open.
- Game code: `src/people/person-rig.ts`, `rigs/mira.ts`, `rigs/elder.ts` (written by the export),
  `real-people.ts` (buildRealPerson, preloadPeople, realPeopleOn), `people-acting.ts` (look, face numbers, motions
  breathe/walk/turn/dome/offer/go/emptied/plant, cloth sway, MIRA_ACT).
- painted-life.ts: Mira is the real one on `level=city` (A/B: `people=kit`); her acting under the Warden: looks up at
  him, dome raised and held, on her second answer turns to Zip and holds the look 2 s (feel 'parting'), then back to him;
  walks out ('go', no look back), offers at the rim ('offer').
- asset-budgets.json entries; `authoring/characters/people/README.md`.
- tsc clean.

## Changes for files that are not mine
1. `src/court-scene.ts` (the old man of the glass flowers as the real person):
   - add at the imports: `import { buildRealPerson, realPeopleOn } from './people/real-people';`
   - line 69: replace `const p = buildTownsperson(d.seed, o.clips, o.kit);` with
     `const real = d.id === 'glass' && realPeopleOn(); const p = real ? buildRealPerson('elder', o.clips, d.seed) : buildTownsperson(d.seed, o.clips, o.kit);`
   - line 71: replace `p.headScale = 1.12;` with `p.headScale = real ? 1 : 1.12;`
   (`_scratch_review/pm1/patch-court.py` applies the same to a copy of the built `court-scene.js`, which is how I watched him.)
2. `authoring/characters/people/*.blend1` (~100 MB, with the raw inside) are git-ignored (`*.blend1`). The raw models
   `authoring/characters/ai/people/*-hy3d-oneshot-*.glb` are NOT matched by .gitignore: never `git add` that folder whole.

## Seen (RTX 3060 Laptop, ANGLE D3D11, High, 844x390, muted; nvidia-smi 165 MiB / 0 % before)
- Run 1 (12:10, a copy of the build with the court patch above, `_scratch_review/pm1/out`): both load (`mira:true`,
  `elder:true`), no page errors. Pictures `quality/pm1/run-t*.png`, `a-glass-*.png`, `mira/run-t*.png`.
- Mira, morning (`mira/run-t004`): reads as sheet 54: hair up, leaf skirt, cape, sandals; arms hang naturally; painted
  look sits with the court. Her going (`run-t049`, `t051`): from behind, cape and hair read, she walks out to him.
- Old man at his stop (`a-glass-close`, `close2`): bent over the bed of glass lilies, the arm out, the hair and braid and
  sash read like sheet 55 at that distance. After the scene he stands pale among the followers (`run-t051`, right edge).
- Wrong in run 1: the dome raised her hands across in front of her face (one hand at her face, like a wave): z sign of
  the arms was backwards (left arm's z+ brings it in). Fixed (dome arms up and out). In 'give' she stayed facing the
  Warden, so the look to Zip was a head turn only, hard to see: now her body turns ~55 % of the way to him for 2.2 s.
- Frame time: wide of the court with both people in the scene 10.98 ms median / 12.58 p90; the old man close 5.98 / 6.36;
  the Warden scene (Mira, the Warden, the crowd) 17.16 / 27.6 at t10 and 9.02 / 20.73 in 'give'.

- Run 2 (12:21, `_scratch_review/pm1/out2`, `quality/pm1/r2/`): the dome now reads: both arms up and out over the two
  of them, face to the Warden, set mouth (`r2/run-t042`, refuse). 'give': at t46 she turns to Zip, but with .55 of the
  turn plus the head the director's 'mira' shot (between her and the Warden) sees the back of her head; at t47 she is
  back, arms up. Turn cut to .3 after this run (not watched since) so the face stays in three-quarter while she looks.
- Can her decision be followed without text? Partly: dome up and held, a turn to Zip, back, then the walk out read as
  actions; the look itself is not readable from the 'mira' shot. Needs a reverse shot from Zip's side for the look
  (`src/worlds/first-words-run.ts`, not mine: a shot for step 'give' from behind Zip toward her face).
- Last tsc (12:27): my files clean; one error in another worker's file in progress (`src/opening-film.ts`: './film/cast').

## Next
- Watch the turn at .3; the supervisor applies the court-scene change; a close of the old man's face at play distance;
  the elder's own 'plant' motion is unused (the court's acting drives him).
