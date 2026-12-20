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

## The town's five (task PM2, 20 Dec 2026): `build_meshy_person.py`

The baker, gardener, tuner, weaver and kite-rider were made and rigged by Meshy from the agreed concept sheet (raw files in
`assets/third-party/meshy/20261220/`, read only). One script turns each rigged GLB into a game person; the differences
between them are data at its top (`PEOPLE`: height, eyes, brows, mouth, chin, whether the lips part, extra bones).

    "E:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup --python build_meshy_person.py -- <who> [upto] [start]

Stages: load (the rigged GLB) · low (to ~8.2k tris, face, hands and head kept finer) · lips (the mouth and brows made finer,
the lips cut apart along their painted line) · rig (Meshy's 66 Mixamo joints onto our 21 clip bones, weights carried over;
the gardener's dress chains become ClothF/ClothB) · hang (arms lowered as PM1) · material (colour and normal at 1024) ·
face (lid shells closing by the shape `blink`, a dark inside of the mouth; shapes smile, open, press, browUp, browSad) ·
mask (the cloth, as a vertex colour, for the game's tint) · export (Draco, WebP, Meshy's XMP kept in asset.extras) · save.
Writes `public/characters/<who>.glb|json`, `src/people/rigs/<who>.ts` and `<who>.blend` here (`*.blend1` stays out of git).

The faces are Meshy's paint on a coarse mesh: the eyes are painted and cannot turn; the lids close; the mouth smiles a little
and opens a little (weaver, baker, gardener: a dark gap; tuner and kite-rider: the jaw and beard move, the painted grin stays).

## The child and six younger townspeople (task PM3, 20 Dec 2026)

Seven more entries in `PEOPLE`, the same script: `child` (1.15 m, 11k triangles, the face finer: seen closest, in the
film's scarf and the court) and the six from sheet 57, `twists`, `braid`, `topknot`, `cloud`, `seagreen`, `tails` (8.2k).
Their faces were measured on front renders of the rigged GLB 0.3 m across (eyes, brows, mouth line, chin). Options the
earlier five do not use (each off unless set): `lipFlood` (which side of the cut each lip face is on, by the mesh itself:
the faces under the line flooded across uncut edges), `lipTaper` (the opening's ends stay shut: a lens, not a box),
`lidRows` (rows of the lid shell, 9 here), `lidBand` (the lid's own UVs: skin, then a lash band at its edge), `lidLift`
and `lidNormals` (the lid sits off the painted eye and shades smooth). What their faces do: blink, smile, open (the lips
part along their line: a dark lens; the bearded topknot opens under the moustache), press, brows up and sad. Closest up
the closed lid reads a little darker than the skin round it.
