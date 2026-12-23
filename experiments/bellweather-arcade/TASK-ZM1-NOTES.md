# Task ZM1 notes: Zip's new body (Meshy sculpt of 23 Dec) in the game behind `?zip=v5`

Worker: Claude Opus 5.6 (`claude-opus-5-6`), on Desmic's PC, 23 Dec 2026. Brief: `docs/briefs/task-ZM1.md`.

## Design (chosen after reading v4's build, ZN1's skin and the sheets)
- Face: v4's own head skin (eyes, lids, mouth, 19 shapes; five passes of work) on the new body, the new sculpt's hair over it. The
  sculpt's eyes are painted on a closed surface and it has human ears: its face is not used.
- Skin: the sculpt's plates are cut into single plates (watershed over its texture, in 3D across the UV seams) and baked to a map
  (which plate, how far to its edge, how raised, cavity), so ZN1's skin moves real plates one by one instead of drawing its own.
- Bones: v4's skeleton names at the new joints (three finger bones summed to two), so every clip drives him.
- Clips: the four Meshy GLBs baked to the clip library's format by tools/bake-ual.js.
- Scratch: `_scratch_review/zm1/` (an = analysis pictures, ck = Blender checkpoints, game-a = the one build copy).

## Log
- Changed my mind on the face after seeing both heads side by side (`_scratch_review/zm1/an/heads.jpg`): the new sculpt's face is far more
  alive than v4's (whose eyes sit in 3 cm pits), and its eyes are true bulges. So: eyes cut open onto balls, lids that slide (shape keys), a
  parted mouth and all 19 shapes are built into the NEW head, reusing v4's mouth/scarf/field code (`build_zip_v4.py` imported).
- Steps (authoring/characters/zip-v5/): `dump_v5.py` (Blender: arrays), `seg_v5.py` (numpy: 4,429 plates by watershed, parts, ears off),
  `build_zip_v5.py` (Blender: face, rig, scarf, glb), `maps_v5.py` (numpy: the game's maps). Work dir `_scratch_review/zm1/ck`.
- Measured off the paint: face midline x -.0024 (shifted to 0); eye opening and mouth line in build_zip_v5.py.

## Log (23 Dec)
- Done, in `authoring/characters/zip-v5/`: `v5lib.py`, `seg_v5.py` (4,429 plates, 2,857 of them laid on the finger ends and plain dark; ears
  relaxed into the side of the head), `build_zip_v5.py` + `build_zip_v5_rig.py` (stages load, eyes, mouth, shapes, split, rig, hang, ring,
  scarf, fields, export; checkpoints `ck/v5-<stage>.blend`; `-- <work> <upto> <from>`), `maps_v5.py`, `clips_v5.py`.
- Written: `public/characters/zip-v5{,-mid,-low}.glb`, `zip-v5.json`, `zip-v5-{plates,form,normal,face,face-normal}{,-1k}`, `zip-v5-clips.json`.
- Triangles: High 170,037; Medium 100,642; Low 72,643 (the face, 35k, is the same on all three: its shapes need the points).
- Game: `src/zip/zip-v5.ts` (new), `kit/cell-skin.ts` (CellSculpt), `zip-body.ts`, `zip-v3.ts`, `zip-motion.ts` (a `speed` reading),
  `people/clip-library.ts` (`zipV5`), `main.ts` and `stage-clips.ts` (the switch). v4's path takes none of the new branches.
- Run order: dump_v5 (Blender) -> seg_v5 -> build_zip_v5 (Blender) -> maps_v5 -> clips_v5; build: `bash tools/probes/zm1-build.sh`;
  look: `VL_LOOK=1 ZM1_QUERY=zip=v5 node tools/probes/zm1-look.mjs <game-a/out> <out> 844x390 court,dark,pool,feel,move,make,form`.
- Next: the first look in the game (waiting for the look lock: the supervisor's whole-level run holds it).

## For HA1 (the opening film): the hero's landing
- `const z = window.__vlZipV3` (or the same rig object in code). `z.gather(secs, fromMetres)` makes him out of his flakes, as before. With
  `?zip=v5` it also plays `V5Landing`: he comes together crouched, one hand to the ground, and rises. The crouch fills `secs`; the rise follows
  (about 1.1 s at `secs` 2). `z.gather(secs, from, false)` makes him standing, with no clip.
- The call resolves when his flakes are home, which is before he has finished rising: wait for the rise before giving the player control.
- With today's Zip (v4) the third argument is ignored and he is made standing, so one call serves both.
- To play the clip without the making: `z.act('V5Landing', { blend: .1 })`, only with v5 and once `zip-v5-clips.json` is in.
- STATUS: SEEN in the game, works (`gather(2.4)`, court, 1920x1080).

## Tiers (files as served)
| | High | Medium | Low |
|---|---|---|---|
| triangles | 170,037 | 100,814 | 72,815 |
| textures | 5 at 2048 | 5 at 1024 | 5 at 1024 |
| MB, model and textures | 5.39 | 3.07 | 2.82 |

Plus the clips, 0.16 MB, all tiers. v4's model: 1.54 MB. The face (about 35,000 triangles) is the same in all three.

## Log (23 Dec, later)
- Following `docs/briefs/SWARM-20261223.md`. My lines are marked `(task ZM1)`.
- First stills seen (court, both sizes). Too much light between the plates at first: it now runs in the grooves only.

## The code read's rows (docs/reviews/CODE-REVIEW-CR3b-20261223.md)
- **CR3b-07 mended, in the code (for HA1: call both freely).** A new `gather` or `scatter` settles the one before it first, then goes on from however much of him is there.
- **CR3b-08 mended, in the code (for HA1).** What cast a shadow before he came apart is remembered and exactly that is put back.
- CR3b-03 mended: with reduced motion a wave still ages and fades; only his own drift stands still. With reduced motion none of the new clips is begun either.
- CR3b-10 mended for v4 and v5: the ring's colour is written to the material the ring wears now.
- CR3b-04: see below.
- **CR3b-04: my side is ready, the play's side is still needed (`src/city/play.ts` is PL1's).** PL1, either of these is enough:
  add `id: t.id` to what `__vlPlay.things` lists (his senses then go by the newest number, not the count); or call
  `__vlZipV3?.makingTold()` once and `__vlZipV3?.making(at, big)` for each making. Without either, he still counts, as before.
- CR3b-04 closed: PL1's `tellZip` in `src/city/play.ts` now calls `makingTold()` and `making()` outright; my fallback by `id` stays for other callers.

## Astra's Part C on Zip (seen on v4), and what I changed; statuses are filled in after the look
- G06 the Gate's bloom: his own light has a ceiling in `kit/cell-skin.ts` (`cMost`, .62; half of that over the face). Both bodies.
- No loss of volume after a cast: his plates go out of the arm (small) or the trunk and arms (big), leave dark beds with lit edges, and each sparks as it sits
  down again (`lent`); he is thinner too. The flakes stay lit on the way home. Both bodies.
- Glitter at the edges: idle flakes are fewer and quieter from 2.4 to 5.5 m. Both bodies.
- Scarf as rigid strips: the air a strip feels is capped at 2.3 m/s (`most` in `kit/cloth-strip.ts`). Both bodies. It does not avoid other people's arms.
- Glossy one-piece suit; merging with the lamps at play distance: v5's own carved shell is the answer; judged in the stills.

## Seen in the game so far (RTX, Chrome, High, 1920x1080 unless said; builds b-90163ccc700c .. b-3735938b1a0d)
- He stands, blinks (caught at .74 and 1.0), looks, breathes; every feeling repaints the whole of him; the grey loss works.
- CR3b-03, 07, 08, 10 proven by the probe's `rows` on v4 and v5: all four promises settle, the shadow flags are the same after, the ring's colour moves on
  the faded copy (52c5b8 -> 388b82 -> 52c4b7), a wave goes to 0 with reduced motion.
- Clips: idle good once its constant head turn (30 deg left, 17 up) was taken out; cast good; the two-handed making good; the landing good: he is made in the
  crouch out of flakes and rises. HA1's landing (see above) is therefore SEEN and works (`gather(2.4)`), at 1920x1080 in the court.
- Mended on the way: brows were see-through (the near fade cut by the painting's alpha); hands were all seam (seams now to a plate's own measure).
- 05:35, c5 (v5, 1920): the open mouth showed a tan slab: the dark cup behind the teeth (part 45) had no swatch and was painted as skin. Given the bag's colour in
  `build_zip_v5_rig.py` (SW_UV); exported again. Feelings, grey, words, scatter and gather all read; the scarf falls whole and lies there.

## Mended in the last looks (23 Dec, morning)
- The mouth: (1) the dark cup behind the teeth painted as skin; (2) the living scales drawn on the mouth's inside, stretched into streaks: the face map's four corner
  swatches are now drawn plain (`cPlain` in `kit/cell-skin.ts`); (3) 173 slivers along the lip line were filed with the hair and stayed behind when he opened
  his mouth: given back to the face in `build_zip_v5.py` stage_mouth. Seen: `s/f6`, sheet 04.
- The scarf as a board: the same air on every point pulls a strip straight. Soft puffs now run down it and the body shelters the pin (`wave` in `kit/cloth-strip.ts`, both
  bodies). Off the card, over 11 s: mean bend 2.7 -> about 6 cm in a 1.3 m/s breeze on a 62 cm strip, its fall moving through 23..75 degrees where it was 53..60 (measured at wave 2.2; 2 is shipped).
- The landing: his left hand went 14 cm under the ground. `clips_v5.py` raises trunk and neck while he is low and bends the arm so the wrist stays 6 cm over the stone.

## Statuses
- CR3b-03, 04, 07, 08, 10: mended (above). G06: mended, seen in the Gate's own scene (`quality/zm1/07-gate-answer-v5.jpg`).
- Astra's Part C: (a) merging with the lamps: better with v5 (dark V of the back, scarf), but his pale legs still sit close to sunlit pale paving: still there in part.
  (b) edge glitter: fewer, quieter flakes; stills cannot prove shimmer: not judged. (c) one-piece suit: mended by v5; v4 as it was. (d) loss of volume and the flakes home: mended.
  (e) rigid strips: mended; crossing another's arm: still there (ZM1-D1).

## Defects (build b-4091d0ad73ec and after)
- ZM1-D1: the scarf does not avoid other people's arms (it knows only his own body). Not mended.
- ZM1-D2: the hair moves by 11 locks at front and crown; the back is one mass. By eye it reads as sculpted; left.
- ZM1-D3: pale legs on sunlit pale paving at the play camera (`quality/zm1/01-court-v4-left-v5-right.jpg`, top right). Left: a paint question, not a fault of the fit.
- ZM1-D4: on Low the face's scales are coarser and more visible than on High (`quality/zm1/08-tiers-medium-low-844.jpg`, last picture). Left.

## The five faults of HA1's landing (23 Dec, from the supervisor)
- HA1-D1, cause found and proven off the card (`_scratch_review/zm1/walk.mjs`, the real `kit/world-walk.ts`): not the close lens. Each frame his bones go back to
  rest (`poseBase`) and are walked once inside his update with the lids open (three's own `updateMatrixWorld`, which clears the "changed" flag); then the lids are
  set shut to the same turn as the frame before, and `walkWorld` sees no change and passes them over. So a lid (or an eye, a finger) held at ONE constant turn is drawn
  at rest from the second frame on: turn drawn per frame .866, 0, 0, 0, 0; mended .866 five times. Blinks always worked because they change every frame. Mend: `src/zip/zip-v3.ts`
  walks his bones once more, last thing in his update. The hole itself is in `src/kit/world-walk.ts` (MT1's): anyone else posed twice a frame can meet it.
- HA1-D2: not open plates and not dark beds: it is a neighbour's two colours (the child with the scarf comes near, his plates take up what she wears), painted plate by
  plate over his face, and a dark cloth in light plates reads as a hole. Mend in `src/kit/cell-skin.ts`: on a painted face it is now a soft tint, as light on a cheek; elsewhere
  a borrowed colour is never darker than half of what it lies on. Both bodies.
- HA1-R8 and R10: mended before the message came (landing clip and mouth, above); HA1's stills are from an older export (b-7ec04d31a572).
- HA1-R9: goes when v5 is the default.
- HA1-R4, my view (nothing changed): with reduced motion a clip is started but the cross-fade advances by 0, so the old pose stays. Cleanest: `ActOpts.still?: number` (0..1, the
  frame that stands for the clip: kneel 0, getting up 1, landing 1) in `zip-motion.ts`; with reduced motion `startAct` sets `a.time` to it, the cross-fade is finished at
  once, and a one-shot ends at once. Only finishing the cross-fade is not enough: a one-shot would then stand in its first frame for good.

## Last looks (23 Dec, 08:00 to 09:25; RTX, installed Chrome, High)
- f7 (v5, 1920, b-7f02de116fc7): mouth, faces, speech shapes, feelings, court, dark; the landing with the hand on the stone and the head clear: sheets 01 to 04, 06.
- Final build b-9ba464ff9f0c (adds the mends of HA1-D1 and D2). lid4 (film, zip=v4, 844): eyes shut at 55.6, `quality/zm1/09-film-v4-eyes-shut-55.6.jpg`. HA1-D1 mended, seen.
- film5 (film, zip=v5, 1920): `quality/zm1/10-film-arrival-v5.jpg`: no dark patches on his face 55.3 to 60.2 (D2), hand on the paving at 53.0 and 53.6 (R8), clean mouth 56.7 to 57.6 (R10).
- NOT SEEN: the default Zip at 57.6 to 60.2 after the D2 mend (nine runs ahead in the queue; withdrawn). Same shader lines as v5's face; his head was seen drawing right at 55.6.
  To look: `bash _scratch_review/zm1/films.sh` (its second line).
- Left: dark hollows at v5's collarbones and beside the neck are his own deep skin between plates, by design.
