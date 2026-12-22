# Task ZN1 notes: Zip is the hero, and he is made of millions

Worker: Claude Opus 5.6 (`claude-opus-5-6`), on Desmic's PC, 22 Dec 2026. Brief: `docs/briefs/task-ZN1.md`.

## Log
- Build script `tools/probes/zn1-build.sh` (builds to `_scratch_review/zn1/game-<label>`; `public` and `node_modules` are
  junctions: never remove those folders recursively). `b0` = the working tree before this task.
- Added by the supervisor mid-task (Desmic, 22 Dec: "I approve of the pitches"), mine to build:
  - his body is the only meter (voice taken: throat dark, body still and grey; colour returns cell by cell); a making costs
    him (wave ring -> arm, cells stream off the hand, thinner for a breath; a big making earns a held pose).
  - Empathy you can see: near someone, the cells on the side of him that faces them take their clothes' two main colours and
    rhythm; fades as he leaves; Mira strongest; people's colours from their data or materials, never per name in kit code.
    The Warden's body never does it; near the Warden Zip's cells do something else (my judgment: draw back, go pale).
  - The scarf is the one thing that is not him: whole and orange whenever he dims, greys, thins, scatters. Deliberate.
  Leave ready (do not build the scenes): one call that gathers him from motes at a place over a time, and its reverse
  (scatter), scarf whole throughout (for the opening film's arrival); abilities are forms: `marks` must read at the new
  strength, and the report says how a new form hooks in.
- Probe `tools/probes/zn1-look.mjs` (parts court, feel, dark, pool, move, make); before stills in _scratch_review/zn1/b0-844.

## Design (chosen after the before stills)
- Before: at every distance he read as a bare cream mannequin on cream paving; the eight feelings could not be told apart from the
  play camera (b0-844/court/feel-*). The people beside him wear dark indigo, red, ochre.
- Now: raised plates of warm pearl over closed plates of deep petrol, plate by plate, no outlines: a V from the shoulders, blades down
  the limbs, dark joints. Lines of light on a dark bed (the cause of "cyan over him at low sun": light added on a sunlit pale skin).
  A lean passes over all plates like a flock turning; each plate has its own tilt and glint. Motes lift off and come home. Two long
  scarf tails behind (cloth), the model's short front tails taken off (they covered the ring).
- Files, mine: `src/kit/cell-skin.ts` (plates), `src/kit/cell-motes.ts`, `src/kit/cloth-strip.ts`, `src/zip/zip-body.ts` (joins them to
  him; `figureAt` = the figure), `src/zip/zip-senses.ts` (who is near and their cloth's colours, the Warden, his words, a thing made),
  `src/worlds/zip-hero-look.ts` (all numbers and colours). Hooks marked "(task ZN1)": `src/zip/zip-v3.ts`, `src/zip/zip-v4.ts`,
  `src/kit/living-patterns.ts` (patBed, patThroat), `src/worlds/zip-v3-feelings.ts`, `src/people/real-people.ts` (one line: userData.tint).
- Iterate: edit, `bash tools/probes/zn1-again.sh w1`, `VL_LOOK=1 node tools/probes/zn1-look.mjs <w1>/out <dir> 844x390 court,feel,...`,
  `tools/probes/zn1-sheet.py`.
- w1a: first look: a hero at once. Too bright in the sun, ring lost, empathy patch noisy -> w1b.
- w1c (all scenes at 844x390): grey, gather, scatter, words home, making all work. Mended after it: a broad bright bar down his belly
  (a lane where the lanes open out), making held longer, flakes larger. f1 = first build of the whole working tree.
- Hook for a new form: `ZIP_V3_ABILITIES[id]` (standing mark, crown lift) through `v3.unlock(id)`, and `v3.form(skin | null)` with a
  `ZipMoodSkin` while the ability is in use. Arrival: `await v3.gather(secs, fromMetres)`; reverse `v3.scatter(secs, toMetres)`.
- f2 (b-b14283c47338) looked at at 844x390 and 1920x1080: he holds in court, arches and pool; feelings and grey plain from the play camera.
  Mended after: a bright bar down the belly in strong feelings, the hip line that read as a leotard's edge, more of a neighbour's colour.
  f3 = the build for the report's sheets.
- Defects (all 23 Dec, RTX): ZN1-D1 the broad line on the belly (f1, 844x390, joy/fear/courage; mended f3). ZN1-D2 his `far` still
  whited out by mist by the court's near corner (b0 and mine alike, both sizes; open, not his). ZN1-D3 a made word's floating word
  ("kite") passes as a big blurred card between lens and him (w1c 844x390 move-05..21; open, the play's). ZN1-D4 fallen/laid scarf after
  `scatter` keeps its wrap's round shape on the floor (f2; open, small).
- f6 (b-48786125a575) = the state of the tree at the end. Sheets in `quality/zn1/`: before-after-{844,1080}, feelings-{844,1080},
  run-stop-turn, making (f6) and apart-and-together (f5: the gather, scatter, grey and Warden code is the same in f6).
  Last changes: his dark plates have one colour at both sizes (seam light kept as an average when plates are under a pixel), surprise no
  longer burns out, the stop's ripple shows (it had never fired), the fallen scarf lies on the paving (ZN1-D4 closed).
- ZN1-D5 f6 at 1920x1080, `pool` run, 23 Dec about 01:30: the great tree without its leaves and the pink isles undressed; f3 and b0 had
  them, and f6 at 844x390 has them. Seen once, cause not looked for (late loading on a shared card, or another task's work in the tree).
- Not done: the film's own start, a phone, true speed, any number, `?zip=v3` in the running game; the real Warden (an empty stand-in
  group of his name was used).
