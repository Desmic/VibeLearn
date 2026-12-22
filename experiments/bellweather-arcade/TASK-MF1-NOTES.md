# Task MF1 notes: Mira's face in her close-up

Brief: `docs/briefs/task-MF1.md`. Worker model: Claude Opus 5.6 (claude-opus-5-6), 22 Dec 2026, on Desmic's PC (main).

## What drives her face
- `public/characters/mira.glb`: eyes and upper lids are bones (EyeL/R, LidL/R); mouth and brows are shapes (morphs).
  `kit/face-rig.ts` works out blink, open, smile, browUp, browSad, eyeX, eyeY from the named feeling and the voice;
  `src/people/real-people.ts` lays them on the bones and shapes, and a recorded line's mouth over them
  (`PEOPLE_MOUTH`, first-words-mouths.ts).
- Her feeling, highest first: `emptied`; the `feel` of the motion she plays (`PEOPLE_MOTIONS` dome/offer/go/shield, all
  `resolve`); the feeling read from the line's voice direction (kit/face-rig.ts feelingFor); what painted-life.ts asks for.
  So through `refuse` and `give` she already wore `resolve`; the old `resolve` was too weak to beat the smile sculpted and
  painted into her. The `parting` face painted-life.ts asks for as she turns to Zip never shows (the dome's `resolve` wins).
- Feelings: face-rig.ts FEELINGS, `PEOPLE_FACE.feelings` (emptied, resolve, parting), first-words-court-acting.ts.

## Causes found in the model
- Lips were parted 3 mm above the sculpt's crease, across the upper lip's underside; the jaw dropped as much at the
  corners as in the middle (a box); behind it a small dark ball, narrower than the mouth, with the world beside it.

## Done
- `authoring/characters/people/mira_face_mf1.py`, on `mira-before-mf1.blend`: old cut closed, new one along the crease;
  lips that turn in, a closed throat darkening with depth, one row of upper teeth, a tongue; `open` an oval; new shapes
  `firm`, `browKnit`, `eyeWide`, `lidTense`; a rim round each eye back to the lid's shell (one saw through beside the ball).
- Replaced files kept: `authoring/characters/people/mira-before-mf1.glb|blend`.
- `people-acting.ts` PEOPLE_FACE: `resolve`, `shapes`, `shapeRate`, `lidUp`, `smileLife`; `real-people.ts` lays them on, only
  on a face that has the shapes (hers).
- mira.glb 1,087,020 -> 1,179,872 bytes (+8.5 %), 14,073 -> 15,069 triangles.
- Probe: `tools/probes/mf1-face.mjs` (mf1-run.sh takes the lock, mf1-build.sh builds a copy). Builds b0 (before), b1 to b6 (b6 = what is in the tree).

## Measured (Chrome, RTX, High, muted, `run=warden`)
- b0 (before) and b1, b2, b4, b5, b6 at 844x390 and 1920x1080 (b1/b2/b4 as listed in l*.txt): 0 page errors. `npx tsc --noEmit` clean.
- Pairs in `quality/mf1/` (top before, bottom after) are b0 against b6, the model in the tree; `morning-844.jpg` is from b4;
  `blender-after.jpg` is Blender (resolve, firm alone, open alone, both).
- b5: eye rims brown instead of red-brown. b6: `firm` had a step 10 mm from the lips that dented her left cheek; it fades now.
  (Splitting the cheek's triangles was tried first: it left new marks and did not cure it.)

## Weak
- In the `refuse` film shot at 844x390 her face is small; the change reads mostly in `give`.
- Shut mouth from the front in `refuse` leans slightly worried. Dial: `PEOPLE_FACE.shapes.resolve.firm` (.88).
- Old and left: a blink leaves white at the outer corners; ragged lash and hair edges; a small bright glint on her left cheek; a blink reads as two flat brown ovals.
- In `give` she looks at Zip, not the Warden, for 2.2 s (`MIRA_ACT.lookSecs`, existing staging, left alone).

## Next
- Nothing planned. Nobody has watched it move; no ear has judged the lips against the voice.
