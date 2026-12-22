# Task MF2: faces in the Warden's scene

23 December 2026. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-MF2-NOTES.md`.

## Why

The Warden's scene is the level's heart: he takes Zip's speech in front of the town and Mira steps between.
Desmic: "It's like a really good movie". In a film the faces carry it. Task MR1 gave Mira her acting; these
are what a viewer still catches.

## What was seen

The rows below are in `experiments/bellweather-arcade/qa/found-20261222.md` (and, where a row's id starts with a letter and a number such as G05 or F13, in
`experiments/bellweather-arcade/quality/av4/ODDITIES.md`). Read each row there: it has the build, the
place, the evidence file and what is already known of the cause. Look at the evidence before you change anything.

- MR1-D4, D1222-41: Mira's shut lids are flat brown ovals with white at the corners.
- D1222-42: the elder (and the baker) behind her smile through the whole grave scene.
- D1222-40: she leans worried more than resolved.
- D1222-43: in "give" she looks at Zip, not the Warden, for 2.2 s.
- D1222-44: ragged lash and hair edges; a small bright glint on her left cheek.
- D1222-46: the scene's own shots do not show her plant herself (she is leaving frame from 3.5 s).

## Yours to change

`src/people/` (looks, lids, the townspeople's faces in a scene), Mira's model and its Blender source under
`experiments/bellweather-arcade/authoring/characters/people/` (keep a dated copy of any file you rebuild;
`mira-before-mf1.blend` is the earlier one), and the staging of the Warden's scene in `src/first-run.ts`
(only the scene; what comes after it is task TS4's, in the same file: mark your lines). Mira has no hat.
Nobody is modelled on a real person.

