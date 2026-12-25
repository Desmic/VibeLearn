# TASK AS2 notes: the Gate's face, the door of the way, the seal's lodge

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-AS2.md`. 23 December 2026. Scratch: `_scratch_review/as2/`.

**None of this has been seen in the game.** The stills are Blender's (EEVEE, gloss taken off as `lambertize` does, two
made-up lights). The game's light, haze, paint pass and glow are not Blender's, nothing was judged in motion at true
speed, and nothing with the voice.

## What was made

| File (`public/props/way/`) | Script (`authoring/props/way/`) |
|---|---|
| `gate-face.glb` | `build_gate_face.py` |
| `gate-arch-face.glb` (the arch without its blank plate) | `build_gate_face.py -- arch` |
| `gate-arch-grown.glb` (a plain arch that matches the face, second round) | `build_gate_arch_grown.py` |
| `way-door.glb` | `build_way_door.py` |
| `seal-lodge.glb` | `build_seal_lodge.py` |

Shared: `way_lib.py` (folded leaves, painting and baking, export), `look_way.py` (stills from the GLB), `check_way.py` (opens
each GLB again and measures it), `sheets.py` (lays out `quality/as2/`). Add `quick` for a half-size bake.
Everything: metres, +y up, front +z, origin on the ground. **L is on the left as you face the thing (-x), R on the right (+x), in all three.**

## The Gate's face

The idea: the Gate reads. Its face is one sheet of brass folded into planes, with openings cut for two eyes and a mouth, and what is
alive sits behind the openings. At each temple a book stands open, its spine out from the cheek. Its brows are two
dark strokes that run off the face and sweep up as the town's roofs do. It hangs under an eave of the arch's own stone; a nest sits on
the eave, and red leaves come down one side. The leaning sheet (9 degrees) faces whoever stands under it.

**Which arch:** use `gate-arch-grown.glb`: folded legs of the face's own stone, one line of light, crimson planting. `gate-arch-face.glb` is the
fallback: the old arch without its plate, frame, finial and five middle stones; its cogwheels, straps and square ivy clash with the painted face, so take off at least the
wheels and the ivy if it is used. Either way the scene is named `Prop_gate_arch`. Neither has been tried in the game.

| Node | What | Moves |
|---|---|---|
| `GateFace` | sheet, brows, lids, mouth, pages: one mesh, one material `GateFaceBrass` | 16 shape keys, below |
| `GateEyeL`, `GateEyeR` | the balls (r .172), pivot at their centres (-.365 / .365, 3.149, .456), material `GateEyeInk` | rotation y: -32 to 32 degrees (+ is toward +x); rotation x: -16 (up) to 26 (down). At 0 they look straight ahead, level |
| `GateIrisL`, `GateIrisR` | children of the eyes, material `GateGlow` (an emissive picture; dim or warm it with `emissiveIntensity` / `emissive`) | with the eyes |
| `GateCowl` | the stone eave and back, `GateFaceStone` | still |
| `GateGrown` | nest, red leaves, `GateGrown` | still |

Shape keys, in this order: `blink open smile browUp browSad eyeX eyeY wide round closed teeth browL browR smirk narrow pages`.
`browL` / `browR` one brow alone; `smirk` the right corner of the mouth; `narrow` both lids half in, for reading; `pages` turns two leaves of each book over the gutter and lifts a third.
Looked at from -.9 to 1 (`smile`), -.4 to 1 (`blink`), -.7 to 1 (`browSad`), 0 to 1 (the rest). `eyeX`, `eyeY` (-1 to 1) move only the lids: set them beside the eyes' rotation, as `eyeX` = y / 32, `eyeY` = -x / 25.

Weights for each expression (nothing named is 0):

| Expression | Weights | Use |
|---|---|---|
| rest | none (the mouth is shut) | courteous, waiting |
| asking | browR .85, browUp .15, narrow .05 | "What are you after?": one brow up, mouth level; the mouth's shapes go on top |
| listening | browUp .3, browSad .25, narrow .1 | while he thinks |
| reading | narrow .7, browSad -.25, closed .3 | looking him over: the look comes from movement, not from the pose. Move the eyes from about 4 to 14 degrees down and a little side to side, with `eyeY` and `eyeX` driven. Past 14 the lids cut the pupil |
| puzzled | browR 1, browSad .45, smile -.35, blink -.2 | the moment "I'll let you know." lands |
| let through | smile 1, browUp .85, browSad .45, pages 1, narrow .05 | the answer of its own: both brows up, a wide shut smile, the leaves turned |
| no entry | browSad -.7, narrow .3, smile -.45, browL .5 | to anyone else |
| asleep | blink 1, browSad .15, browUp -.3 | before he comes |

**Always drive the lids with the eyes:** whenever the eyes turn about x by `a` degrees (+ is down), set `eyeY` = -a / 25. Without it the lower lid
cuts the pupil in every expression, not only in "let through" (that was half of AS2-R7).

**A blink sets `blink` to 1, whatever it was** (puzzled holds it at -.2: replace that, do not add to it). Then both eyes shut over every expression above, with the eyes up to 25 degrees down.

For the answer without a line, my suggestion: hold `asking` through his line; `puzzled` for about .8 s, eyes still on him; the eyes go aside
and down to the book, `pages` 0 to 1 to .3 like a riffle; one slow blink; `let through`, and the eyes go past him to the way on.

The mouth on Rhubarb's shapes: the lip-sync's five weights go straight onto `open wide round closed teeth` one to one.
`createFace` alone (only `open` and `smile`) works too.

## The door of the way

A ring of folded stone with a gold lip; in it two pleated leaves, coral at the foot to sea-green at the head, meeting along a curved
seam of light. A dark latch lies across them from a pivot on the frame, its tip turned up as a perch. At the foot the leaves lift off
the sill: a hole for something tiny. It opens by curling back on itself.

| Node | Pivot | Shut to open |
|---|---|---|
| `Frame` | origin | still. The stone spans x -1.56 to 1.56 at the ground, about 2.75 high; **the model blocks nothing by itself**. The ring's opening is 1.48 wide at most, 1.0 at the sill, 2.4 high; clear between the open leaves 1.12 m, 1.05 m at the hook; keep the walkable gap to about 1.0 m |
| `LeafL` | (-.74, 0, 0) | rotation y 0 to +60 degrees (72 before the second round), and shape key `furl` 0 to 1 together with it (away from the player) |
| `LeafR` | (.74, 0, 0) | rotation y 0 to -60 degrees, `furl` 0 to 1 |
| `Latch` | (-.66, 1.74, .275), on the frame | rotation z 0 to +62 degrees, first, before the leaves move; -3 to 3 for a shake |
| `Charms` | child of `Latch`, pivot at the ring they hang from | rotation z = minus the latch's, so they hang straight; a little lag makes them swing |
| `Seam` | origin, material `DoorSeam` | does not move: fade its emissive to 0 over the first tenth of the opening, then hide it |

A heavy thing that only shakes it: leaves y +-1.5 degrees, latch z +-3, the seam's light dipping.

## The lodge by the seal

One room under one folded roof of pale shell, a cousin of sheet 58's shell house. The roof is low on the seal's side (+x) and sweeps up away
from it, because the lodge stands at (-1.3, -46.6) turned .8, which puts the seal at about (3.4, 2.0) in the lodge's own space: a point on
that side would have crossed the seal's rings. Swifts' holes with nests are in the wall the lens passes. The room is real: shelves, books, a table with an open book, a seat, a lamp.

| Node | What |
|---|---|
| `Lodge` | house, garden walls, planting, `LodgeStone` |
| `LeafL`, `LeafR` | resting open (rotation 0 is open); hinges (-.53, 0, .17), (.53, 0, .17); sway y +-3 degrees; `LeafL` y +128 / `LeafR` y -128 shut them (corrected in the second round, AS2-R1, and rendered). `LodgeLeaf` |
| `Glow` | window, round windows, the lamp under the eave and the whole room, `LodgeGlow` (an emissive picture) |
| `Speak` | empty at (0, 2.62, .95), in front of the eave |

## Measured (from the exported files, opened again)

| File | Bytes, first round | Bytes now | Triangles now | Draco |
|---|---|---|---|---|
| `gate-face.glb` | 5,466,032 | 1,780,868 | 22,314 | yes |
| `gate-arch-face.glb` | 71,824 | 71,824 | 7,056 | yes |
| `gate-arch-grown.glb` | new | 468,212 | 7,092 | yes |
| `way-door.glb` | 2,856,792 | 3,088,016 | 26,426 | no |
| `seal-lodge.glb` | 1,582,800 | 1,667,636 | 27,854 | yes |

`check_way.py` found every named node and all 16 keys. The face was also decoded with the game's own `public/draco/draco_decoder.js`: 15,760 points, and every key moves the
part it should. It has not been loaded by three.js itself. **Load a Draco file with `loaderFor()` in `src/kit/kit.ts`;** the loader in `src/city/city.ts` (`genLoader`, about line 307) has no Draco decoder and cannot read one.
Load the face while the level plays, not in the first wait. No page touches the stone at `pages` 0, .25, .5, .75 or 1 (the pages' hidden roots are left out of that count).

## Where they fall short, honestly

- Blender stills only. Not seen in the game, not in motion, not with the voice.
- (Round four, `gate-face.glb`.) The face is one painted canvas since the fourth round (`face_canvas.py`): strokes along the folds, laid by rule and not by a hand. It is calmer than Painting 34 and sheet 58, and plainer on the jaw than on the forehead. At 844x390 the strokes mostly melt together, so there it sits closer to plain brass than the face Desmic was shown.
- (Round four only; gone in r5.) A thin line still shows close up where the mouth's skin meets the cheeks, at the two outer corners.
- The books read as open books at 844 wide. The turning leaves are clear close up and small at 844: the smile and brows carry "let through" there, not the pages.
- From beyond the open door, the leaf on the left of the picture still stands outside the stone. From the player's side it does too, as JB1's walk showed (s-65, 24 December): the camera comes at the door from its side, and I had only looked from the front.
- The lodge's leaves leave a slit about a hand wide or less between them at 128 degrees.
- The door and lodge did not get the new broken strokes.
- `gate-arch-grown.glb`'s back is streaked and plain, with a dark gap under the eave (part of the face's own cowl).

## What I would ask a generator for

The face, picture first: "Front view of a gatekeeper's face made from one folded sheet of old brass, hung under a pale folded stone eave. Large faceted planes, two cut
openings with calm turquoise eyes behind them, a long letterbox mouth, two dark sweeping brow strokes that run past the face, thin cream book pages with rows of handwriting fanned at
each temple. Courteous, a little dry, very old. Painted concept art, broken visible brushwork, warm cream and gold light, violet-blue shadow, crimson leaves on one side. Neutral expression, mouth closed, symmetrical, plain grey background."
Then a model from that picture, untextured first, eyes and mouth as open holes, no fused eyeballs, about 12,000 triangles, front +z. It would still need my eyes, lids, mouth and keys fitted to it.

Paint only (likely the better buy): keep these meshes and names and ask a texture generator for "hand-painted gouache on folded shell and brass, broken strokes of coral, violet and cream, deep blue in the folds, no baked light" on each. UVs exist.
Planting: one dense crimson-leaf cluster (about 600 triangles) to repeat on all three.

## Who places what, and what each needs to know

### GT2: the face and the arch

- **Load** the face with `loadProp('way/gate-face-r5')` (the accepted face; `way/gate-face` is round four) while the level plays, not in the first wait.
- **Place** it on `gate-arch-grown.glb`, under the group named `Prop_gate_arch`: `src/city/court-place.ts` lines 165-173 hide any mesh within 1.6 m of the old face unless it is inside that group.
- **Lids** follow the eyes always: `eyeY` = -a / 25 when the eyes turn `a` degrees down. A blink sets `blink` to 1. The deeper blink has landed, so `browR` and `eyeY` need no fading.
- **The last picture** (`gate.last` in `src/worlds/first-words-run.ts`) opens below the eyes today. Raise the look point by about 1 m at the start, easing to about .5 m at the end, or pull back; check it with the game's name on (AS2-R2).
- **The game's name** comes up at the top centre, over the eyes and mouth: keep it off the face (AS2-R13). In the stills with a stand-in typeface, raising the look puts the name straight across the eyes, so raising it does not settle this: the name needs another place or another moment (`f3-last-picture-*`).
- **The Gate's words** hang at y 3.6 (`src/island.ts:94`), which is the new face's forehead. They need a place above the eave, about 4.9 m, or beside it. The arch's fade box ends at 3.5 m, below the top of the new face (4.87 m): raise that too (AS2-R3).
- **Play** the answer and the riffle in the nearer 48 degree picture, before the wide one.
- The painted face is the Gate's (Desmic, 23 December: "Gate: painted"). No node, material or shape key changed its name in the fourth round, and the eyes stand where they stood.

### WL2: the door of the way

- The game blocks 2.6 m today and the stone is 3.12 m wide. When the door opens, put two side solids in place of the block, about x -1.56 to -.74 and .74 to 1.56 from the door's centre (AS2-R11). Keep the walkable gap to about 1.0 m (AS2-R24).
- Turn `Charms` by minus the latch's angle, so they hang straight.
- The gold catch shows in the open doorway: turn the right leaf a few degrees further than the left if its head stays behind the stone, otherwise leave it (AS2-R28).
- From beyond, the upper half of an open leaf stands outside the stone. First see whether the lens ever looks back at it (AS2-R20).
- If the door looks bare once it is placed, say so (AS2-R30).

### IN1: the lodge by the seal (it stands in `src/city/inward-place.ts`)

- Its leaves rest open at 0; `LeafL` y +128 and `LeafR` y -128 shut them (AS2-R1).
- Shut, a narrow slit stays between them: a task that shuts the door needs a thin meeting strip on one leaf (AS2-R29).
- The room's side walls are there when one looks in (AS2-R6).
- If the lodge looks bare once it is placed, say so (AS2-R30).

## How the run went

For about 35 minutes (08:52 to 09:29) two of my own Blender chains ran at once, against the one-at-a-time rule: stopping the first task left its
script alive. Both used the same final scripts. `check_way.py` ran on the finished files.
Rebuild: `python authoring/props/way/sheets.py <stills folder>` lays out the sheets; the stills' job files are in `_scratch_review/as2/`.

## Second round, 23 December: from the review of the landing

R2, R3 and R13 are for GT2 and R11 is for WL2; they are under those headings above. States as I gave them then; the third round follows.

| Row | State | Sheet (`quality/as2/`) |
|---|---|---|
| R1 lodge leaf signs | done: +128 / -128 shut them | f2-lodge-door-shut |
| R4 question and answer look different | done in stills | f2-face-true-size-844x390 |
| R5 size of the face | done: 5,466,032 to 2,033,308 bytes, no key normals, Draco | table above |
| R6 lodge side walls inward | done | f2-lodge-sides |
| R7 pupils not cut | done in stills, needs `eyeY` driven | f2-face-expressions-b |
| R8 mouth shut, lip not maroon | done | f2-face-expressions-a |
| R9 broken brushwork, pages, nest | partly: pages and nest done, brushwork softer than the paintings | f2-face-beside-the-paintings |
| R10 nest holes and round window | done; the third hole is partly behind the eave from some angles | f2-lodge-close-to-the-wall-1920x1080 |
| R12 true size at 1920 | done; `face-6-true-size-1920.jpg` is the old sheet at 1200 a picture | f2-face-true-size-1920x1080-* |
| R14 lids fill the openings | done | f2-face-blink |
| R15 riffling pages visible | partly: visible close, small at 844 | f2-face-pages-riffle |
| R16 page through the eave, sliver at the jaw | done | f2-face-views |
| R17 what goes under the face | done: a second arch, named first under "Which arch" | f2-arch |
| R18 loose vine leaves | done | f2-door-views |
| R19 charms | done: `Charms` must be turned against the latch | f2-door-opening |
| R20 open leaf past the stone | partly: gone from the player's side, still there from beyond | f2-door-opening |

### New in the scripts

`paint_mat` has broken strokes (`strokes`), drawn lines (`cracks`) and hot edges (`hot`), used on the face and the arch only. `spray` lays its stem on the stone and grows every leaf from a twig.
`look_way.py` with `"restnormals": true` shades a moved shape with the rest shape's normals, as three.js does when a key carries none. `sheets2.py` makes the `f2-` sheets.

## Third round, 23 December: AS2-R21 to R30

The mouth and the face's paint were left as they were. `sheets3.py` makes the `f3-` sheets.

| Row | State | Sheet (`quality/as2/`) |
|---|---|---|
| R21 blink stays open over a raised brow | done: upper lid -28, lower -8; shut over rest, asking and puzzled with the eyes 14, 20 and 25 down | f3-blink-close, f3-blink-844x390, f3-blink-1920x1080 |
| R22 the last picture, three warnings | done in these notes, under GT2 and WL2; stills with the look raised | f3-last-picture-* |
| R23 which arch | done: the grown one first | f3-grown-arch-* |
| R24 clear width | done in the door's table | |
| R15 pages | done: open books, square corners, a gutter, uneven lines; two leaves turn over | f3-books-views, f3-books-riffle |
| R27 reading | done in the expression table; the movement itself has not been seen | |
| R14 lids | strokes, fold line, seam curved down; the colour was finished in the fourth round | f3-blink-close |
| R18 vines | done: the lodge's starts under the eave, the door's far corner has a clump | f3-lodge-vine-*, f3-door-far-corner-* |
| R25 which face, R26 the mouth's surround | the fourth round, below | |
| R20, R28 | waiting for WL2 to place the door | |
| R29, R30 | nothing done; told to WL2 and IN1 above | |

Also asked for: eyes left, right and up (`f3-eyes`), each key alone and the negatives at their limits (`f3-each-key`), the answer as a strip (`f3-answer-*`).
At the limits nothing breaks.

## Fourth round, 23 December: the painted face (AS2-R25, AS2-R26, the lids)

Desmic chose the painted face. `sheets4.py` makes the `f4-` sheets: round three on the left, round four on the right.

| Row | What was done | Sheet (`quality/as2/`) |
|---|---|---|
| R25 the paint | The scattered patches are gone. `face_canvas.py` paints one picture of the face from the front: light gold on the forehead, brass on the cheeks, amber on the jaw, violet only on the sides that turn away; broad strokes along the folds, and nothing on the nose's ridge or beside the mouth | f4-844x390-in-shade, f4-844x390-in-light, f4-1920x1080-* |
| R26 the mouth | Its skin was an oval set back behind a hole in the sheet. It now joins the sheet along the hole's edge, moves with it, and takes its colour from the same canvas. The lips have no dark rim; the shut mouth is one dark line that thins to its corners | f4-close-in-shade, f4-close-in-light, f4-other-shapes |
| R14 the lids | They took the sky's cream in the bake because they lie open there. They are now painted as they look when shut, in the face's brass | f4-close-*, blink |

All 16 shape keys keep their names; `open`, `wide`, `round` and `teeth` keep the shapes they had, `closed`, `smile` and `smirk` now thin to their corners.
The cowl, the books, the brows and the eyes keep their design and colours; they were baked again in the same picture.

## Fifth round, 23 December: stronger paint, in a file of its own

`public/props/way/gate-face-r5.glb` (1,778,772 bytes, 22,314 triangles, md5 `61656c38105c66e7c54d33e9b633a2d5`). `gate-face.glb` stays round four, byte for byte.
Same names, 16 keys in the same order, eyes, blink and books. Build: `build_gate_face.py -- full r5`; `sheets5.py` makes the `f5-` sheets.

- Paint (`planes()` in `face_canvas.py`): ten planes on each half, each a solid shape of light, orange or deep colour that stops at the folds, with a few broad drags inside it. Light: forehead middle, nose ridge, upper cheeks. Deep: violet-brown above the eyes; red-orange, crimson and a little violet on the jaw's sides and under the chin. Round the mouth it stays plain orange.
- The nose is lit from one side; its shaded side is amber.
- The thin line at the mouth's lower corners came from its skin standing out past the sheet there; its edge now overlaps the sheet by 0.4 to 0.8 % where it was 2 to 3 %.
- Not seen: the game, motion, voice. The round lids are left for later.
- **Accepted as the Gate's face** by the supervisor, 23 December 23:52, with two mends, baked into the same file: no red spot beside the nostril, and violet-brown in place of the crimson above the eyes. Not rendered again by me; GT2's run of the Gate's scene shows it.

### For GT2

Load `public/props/way/gate-face-r5.glb`, with the switch `gateface=r5` on the address. Names, the 16 keys and their order, the eyes' places, the blink and the books are those of `gate-face.glb`. Look at two things: that the brows stand clear of the violet-brown under them, and that nothing red is left beside the nose.

## 24 December: from the review of round five and JB1's first joined walk

Run as Claude Opus 5.6 (`claude-opus-5-6`). No model file was changed.

| Row | State |
|---|---|
| R31 provenance | mended: `gate-face.glb` also names `face_canvas.py`; the r5 line says the mouth's join is closer. `-- r5` alone builds the same file as `-- full r5` |
| R32 r5 is not the default | GT2's, see below |
| R33 the mended paint seen in no picture | Blender stills queued (run r13); the game still has to show it |
| R34 `face_canvas.py` alone showed round four | mended: it shows round five, `r4` after the file name shows round four |
| R35, R36 bytes, file to load | mended above |
| R37 `check_way.py` on the mended file | queued (run r13) |
| R20 open leaf past the stone | open again: it shows from the player's side too (s-65) |

Run r13: logs `_scratch_review/as2/log-r13-*.txt`, end mark `done-r13.txt`; then `python -B authoring/props/way/sheets5.py E:/Projects/VibeLearn/_scratch_review/as2` lays the `f5-` sheets.

### To make round five the default (GT2, `src/worlds/first-words-gate-face.ts`)

Line 18: `face: 'way/gate-face-r5'`. Line 20: `others: { r4: 'way/gate-face' }`, so that `gateface=r4` still compares. `src/city/gate-face.ts` needs no change.

### The three things against painting 34, from JB1's full-size stills

- **The Gate's face** (844x390, rest/gate s-01): eyes, brows, mouth and books read at once. The still shows round four: one brass brown, no clear split of light and shade, a plain jaw. Round five is the answer to that and is not in the picture.
- **The lodge** (1920x1080, s-71, s-72): the window, the lit room and the open door read well. The roof is one long flat grey slope, the front wall one flat violet-grey, and the eave ends in a plain straight edge. Painting 34 has cream planes against deep violet, coral drags and long pointed eaves there. The planting is a few small tufts.
- **The door** (1920x1080, s-64 to s-66): seen from its side it is a peach stone post; the leaves hardly show until it opens. Open, the left leaf stands well outside the stone and the raised latch sticks up over the top like a loose plank (s-65). Close (s-66) the leaves and gold lip are good; the stone is soft and blotchy with no crisp strokes.

**Next round: the lodge.** It is on screen for the whole exchange at the seal, up to a third of the width, and is the plainest of the three. Work: roof and walls in solid planes like round five's face (cream light, deep violet shade, coral drags), a longer swept eave with a point, three or four large crimson clumps. Same file and node names.
The door second: a smaller turn or tighter curl for the left leaf, a lower latch when open, and the same paint on the stone. Its turn and latch angles are WL2's data (`WAY_DOOR.leaf`, `latch`).

## Shots for the joined run

For JB1. Both sizes, 844x390 and 1920x1080.

1. **The Gate's face, round five.** Address `film=0&run=gate&gt2hold=1&gateface=r5`; `gt2-look.mjs <size> <name> gateface=r5`. Stills: asleep, eyes just open, at rest close, asking, puzzled, a blink, pages turning, the last picture. Check `__vlGateFace.now.face` says `way/gate-face-r5`. Look for: brows clear of the violet-brown under them; nothing red beside the nose; the jaw's red reading as shade and not a beard; no yellow lamp discs round the head (GT2-D4).
2. **The door.** `wl2-look.mjs <build>/out <folder> <size> door`. Stills: `shut`, `opening-*`, `open`, `from-beyond`, `looking-back`. Also one from where the walk's own camera stood in s-65, door open: the left leaf and the latch.
3. **The lodge at the seal.** In the whole walk, `the-seal` and every `exchange-*`; also one from the pool's rim before the seal, one close to its door and window, and one with no floating words over it.
