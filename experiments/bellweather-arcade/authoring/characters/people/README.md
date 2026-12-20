# The town's people as game models (task PM1, 20 Dec 2026)

Mira and the old man of the glass flowers, made game people from generated models.

| file | made from | what it is |
|---|---|---|
| `public/characters/mira.glb` (+ `.json`) | `../ai/people/mira-hy3d-oneshot-20261220.glb` | 14.1k tris, 28 bones, 1.09 MB |
| `public/characters/elder.glb` (+ `.json`) | `../ai/people/elder-hy3d-oneshot-20261220.glb` | 13.4k tris, 28 bones, 1.18 MB |
| `src/people/rigs/mira.ts`, `elder.ts` | written by the export | the rig as data (bone rests, eyes, lids, mouth, cloth chains, finger-curl axes) |

Where the raw models came from (the generator, the prompt pictures, the date, the licence) is recorded in
`../ai/people/README.txt`. **The raw models (80-85 MB each, 1.5M triangles) are kept out of git and never shipped.**
Neither are `mira.blend1` / `elder.blend1` (Blender's backups of the files while the raw model was still inside; about
100 MB each; `*.blend1` is git-ignored).

## How they are made

`build_person.py`, run inside Blender 5.2 (one script for every person; what differs is in `PEOPLE`):

```
WHO='mira'; UPTO='export'; START='high'   # then runpy.run_path('build_person.py', init_globals=...)
```

Stages: `high` (import, Z-up fix, scale to height, weld) → `low` (weighted collapse to ~13k; hands, head and face keep
more) → `refine` (the face's features subdivided and shrunk back onto the raw surface; eye openings cut to an ellipse;
the lips parted along one edge chain, corner to corner) → `unwrap` → `bake` (Cycles: colour, and a tangent normal map of
the forms, both 2048) → `material` → `eyes` (balls with a painted iris, lid shells, a dark mouth cavity) → `rig`
(townsfolk bone names + fingers, eyes, lids, cloth chains) → `weights` (distance to bone segments; fingers by
construction; cloth by region) → `hang` (the arms lowered from the A-pose, applied as rest: the shared clips' rest) →
`face` (shape keys smile, open, press, browUp, browSad) → `export` (glTF, Draco, WebP).

`mira.blend` and `elder.blend` hold the finished low model, rig and maps (the raw model removed from them).

In the game: `src/people/real-people.ts` (the loader; a person answers the townsfolk calls), `src/people/people-acting.ts`
(the look, the face's numbers, the motions by name, the cloth sway).
