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
| triangles (23 Dec, morning) | 170,037 | 100,814 | 72,815 |
| triangles (follow-up, R4) | 170,037 | 100,814 | 52,489 (v4: 52,515) |
| textures | 5 at 2048 | 5 at 1024 | 5 at 1024 |
| MB, model and textures (morning) | 5.39 | 3.07 | 2.82 |
| MB, model and textures (follow-up) | 4.89 | 2.53 | 2.17 (v4: 1.54) |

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

## The follow-up of 23 Dec, midday (`_scratch_review/sup/followup-ZM1.txt`; worker: `claude-opus-5-6`)
What was changed, and where. Lines marked `(task ZM1, R<n>)`. What was seen is in the table at the end.
- R1 streaked lids: two causes: the game's own small plates, placed at rest, stretched up to 27 mm with the lid; and the paint under them. The skin from the lash to the
  crease now carries no plates (`LID` in `zip-v5.ts`: a kept-paint value over 1 means "no plates here at all" to `kit/cell-skin.ts`), and `maps_v5.py` paints it one colour, no bumps.
- R2: when the start's jump has just begun, the cast plays first and the jump follows it (`act5` in `zip-v3.ts`).
- R3: a picture or the model failing gives `loadZipV4`.
- R4: Low's scarf, eyes, ring, body and hair have fewer points; the skin behind the cheeks too; the plates' picture is a palette one; half-size pictures at a lower quality.
- D3: shins and feet are his deep skin, with one pearl leaf down each shin and a small one on the calf (`maps_v5.py`, "which points are raised, drawn").
- R13, R14: raised or closed is now a drawn field (each plate's own answer, the neck's line drawn, stray islets turned, then smoothed), and the shader's edge is about a pixel wide.
- R7/R10, the "stitches": cause found. The points the plates were found on stand 1.6 mm apart, and the distance to a border was measured to those points: a row of beads. It is now measured
  from how much of the skin round a texel belongs to its own plate: one line. Plates' own borders are smooth by the same means.
- R15 hands: every hand plate is laid anew, 15 mm at the wrist down to 10.5 mm at the finger ends (a first try at 10.5 to 7 still read as pebbles); seams light.
- R12: v5's own `resolve`. R5: a neighbour's colours lie on carved plates as a wash. R17: waves and glints fall less on closed plates. R11/D4: Low has High's fine face plates; when the
  screen is too small for them a faint pattern of larger ones stays on temples and jaw. R8: neck raised more while he is low.
- HA1-R4: `ActOpts.still` (0..1) is in `zip-motion.ts`. With reduced motion there is no cross-fade; a looped or held clip stands in the frame `still` says (left out: a loop's first, a held one's last);
  a clip acted once is over in the same frame. For HA1: `act('KneelIdle', { loop: true, still: 0 })`, `act('KneelUp', { still: 1 })`.
- D1: not done (needs every person's arms given to the cloth each frame).

### What was seen (RTX, installed Chrome, muted; build b-14e8836312ab, then only `public/characters/zip-v5*` changed)
| row | status | where |
|---|---|---|
| R1 lids | mended, seen High, Medium, Low | sheets 04, 08 |
| R2 first making | mended, seen: cast at .18 s, jump at 3.5 s | probe `first` |
| R3 failed file | mended, seen: a missing picture and a missing glb each give v4 whole | probe `nopic`, `noglb` |
| R4 Low | mended in points: 52,489; 2.17 MB, still .63 MB over v4. Phone timing not done | Tiers |
| R5 neighbour's colours | seen in the court beside Mira: no torn patches. In the film with v5, 58.4 to 60.2: none | sheets 15, 10 |
| R6 Medium and Low files | seen. On the way: Low's shut lips lie on each other and the thinned head took the wrong lip's shape (dark strands in the open mouth): mended in `build_zip_v5_rig.py` (each point goes by its number) | sheet 08 |
| R7, R19 v4 before and after | seen: same body, colours, feelings; flakes fewer, scarf softer. High and Low | sheets 13, 14 |
| R8 landing | mended, seen: face clear of the scarf as he rises; low in the crouch he still looks at the ground | probe `acts` |
| R9, R10 stitches | mended, seen: whole grooves, a little wavy on the hair | sheets 11, 04 |
| R11, D4 Low | mended, seen | sheet 08 |
| R12 brave face | mended, seen: set, no frown | sheet 04 |
| R13 neck, R14 edges | mended, seen | sheets 11, 04 |
| R15 hands | mended, seen: plates step down from the forearm to the finger ends, seams light | sheet 11 |
| R17 joy | mended, seen: skin between the plates stays darker than the plates, the V reads | probe `feel` |
| R18 for Desmic | matched pairs, same build and camera | sheets 11, 12 |
| D1 | not mended | |
| D3 shins | mended below the knee, seen at 844x390 beside v4. The thighs are still pearl and still sit close to sunlit paving | sheet 12 |
| HA1-D2 on v4 | mended, seen at 57.6, 59.2, 60.2: no dark holes | sheet 17 |
| HA1-R4 | mended, seen by its numbers: with less motion his hips go .909 -> .48 in one frame for the kneel, stay, and are back at .909 one frame after `KneelUp` | probe `still` |

PH1-R14, Medium 844x390, v5, walk and run looked at frame by frame (the clock stepped, so not watched in real time; sheet 16): the dark shins and boots stand clear of the paving.
What does melt: the pearl thighs on sunlit stone, and the trailing foot when it comes to the bottom of the picture, which goes from deep blue to a soft pale grey. I read
that as the near blur or haze of the picture's lower edge, not his skin; cause not proven, nothing changed.

For HA1 (`src/kit/sash.ts`), v5 at rest, metres, from the running game: top of the shoulder 1.287 at x .05, 1.281 at .14, 1.274 at .17, 1.261 at .19 (v4: 1.275, 1.250, 1.230, 1.203);
half width .213 at height 1.20, .207 at 1.24, .194 at 1.26 (v4: .187, .162, .108); neck at 1.26 .063 across by .096 front to back, at 1.28 .056 by .080 (v4 .062 by .089, .071 by .073).

Probe faults found on the way: `tools/probes/lib/player.mjs` presses Shift once to wake the sound; when the film is already past its `skipAfter` that press skips the film
(two film runs lost). `zm1-look.mjs` set the reduced-motion box without its change event; it clicks it now.

### Sent later the same day (`_scratch_review/sup/inbox/ZM1.txt`)
- **MF2-R27, cause found.** Not a clock stopped at a bright moment: with less motion `zip-v3.ts` gave his living pattern a time step of 0, and the pattern (`src/kit/living-patterns.ts`) eases
  its look and the taken voice by the same step. So neither ever arrived and his chest kept the last feeling's light for good. Now `update(dt, still)`: only the lines' clock
  stands, a new look and a taken voice still come in. Both bodies. Seen: build b-032921b6fdd4, v5 at 1920x1080 and v4 at 844x390: grey the same with and without less motion, and the colour comes home the same (`quality/zm1/18-voice-taken-with-and-without-less-motion.jpg`).
- **HA1's kneel with less motion** (HA1's `settle()` with my `still`), in the film with v5: seen, 1920x1080 (`quality/zm1/21-film-less-motion-v5.jpg`): kneeling at 53.0 and 53.6, standing at 54.4, on his knees before the child at 58.4 to 60.2 while the scarf goes on; no pose of the wrong moment, eyes shut at 55.3 and open at 57.6. `gather()` begins no landing clip with less motion (he is made standing, then `settle()` puts the kneel): that is what `still: 1` would show, so there is nothing to set.
- **LW1-R19, the ride clips:** `authoring/characters/zip-v5/ride_clips.py` -> `public/characters/zip-ride-clips.json` (185 KB, fetched only when asked for: `useClipFiles('zipRide')`). Made by hand
  with leg and arm IK on v5's joints; they play on v4 too. SurfRide (low, wide, 3.2 s), SurfToes and SurfHeels (weight to his toes or heels), SurfTuck (in the air, the hand behind to
  the board's edge), all loops; SurfJoy (2.4 s, once: up, an arm flung high, a look back). Each twice: `L` left side ahead, `R` right side ahead. They stand in the body as LW1's `stance`
  (1 rad) turns it. Seen: v5, 1920x1080, on the ground from three sides (sheet 19) and on LW1's wall ride (sheet 20, stepped frames): low and wide, feet on the board, the lean reads both ways, the arm up in joy. In the air the board hides most of him.
  For LW1, in place of the `CrouchIdle` line of `src/city/wall-ride.ts` (`now` a string beside `crouch`; `joy` true for 2.4 s when you want the look back, with `lookAt(null)` meanwhile):
  `const lead = side > 0 ? 'L' : 'R', k = s.turning * side, want = !low ? '' : (joy ? 'SurfJoy' : s.off ? 'SurfTuck' : k > .35 ? 'SurfToes' : k < -.35 ? 'SurfHeels' : 'SurfRide') + lead;`
  `if (want !== now) { now = want; o.zip.act?.(want || null, { loop: !joy, hold: joy, blend: .35 }); }`
  and `useClipFiles('acting', 'zipRide')` in `src/city/wall-ride-try.ts`. A towed ride (`stance` 0) keeps `CrouchIdle`.

## v5 is the body everybody sees (Desmic, 23 Dec: "Zip: v5"; the supervisor's message of about 18:50)
### 1. The switch: NOT in the checkout; it goes in with the landing
`python _scratch_review/zm1/default-v5.py <game folder>` changes two lines and nothing else (it stops if either is not found once):
- `src/main.ts:263`: `ZIP_PICK==='v5'?loadZipV5(gfx.tier):loadZipV4(undefined,gfx.tier==='low')` becomes `ZIP_PICK==='v4'?loadZipV4(undefined,gfx.tier==='low'):loadZipV5(gfx.tier)`
- `src/stage-clips.ts:79`: `q.get('zip') === 'v5' ? loadZipV5() : loadZipV4()` becomes `q.get('zip') === 'v4' ? loadZipV4() : loadZipV5()`
After it: no `zip=` or `zip=v5` is v5, `zip=v4` today's body, `zip=v3|code|old|sculpt|hero` as before, and a file that fails still gives v4.

### 2. What was open on v5
- **Pale thighs** (mine, `maps_v5.py`): the thighs are his deep skin now, with one long pearl leaf down the outside of the front and a thin one behind. Seen on the RTX at both sizes (`quality/zm1/22`, `25`): dark on sunlit stone, standing, walking and running.
- **The back of the hair** (mine, ZM1-D2; `build_zip_v5_rig.py`, `zip-v3.ts` `locksApart`): 20 locks for 11, the short hair behind let go sooner, and each lock its own stiffness, damping and share of the wind. v4's hair is as it was. First tuning seen on the RTX (`quality/zm1/23`): the locks part, but after a stop about half of them sat at their limit (.75), so they still leaned together. Tuned again (stiffer, more damped, a limit of its own for each lock). THE SECOND TUNING IS NOT SEEN YET.
- **Skin as millions of nanobots** (mine, `kit/cell-skin.ts`, only carved bodies, High and Medium): the fine cells double in size with distance, so they are seen as cells near and at talking
  distance; they differ more in tone and tilt; a plate's edge and the border of pearl and deep are rows of single cells, not a cut; here and there one lights and goes out, more where his slow front passes. Low has none of it. Seen on the RTX (`quality/zm1/22`, `23`, `25`): close up the cells read as cells. The big diamond plates on his back still read as scales from behind; they are in the painted maps (`maps_v5.py`), so that is open, mine or ZP1's.
- **The scarf through other people's arms** (mine, ZM1-D1; `kit/cloth-strip.ts`, `zip-senses.ts`, `zip-body.ts`): the tails keep out of the arms, hands and trunks of the two people nearest, both bodies. Their bones are only read. Proven only by calculation (`_scratch_review/zm1/limb.mjs`, a tail against a swinging arm and a trunk): deepest 14.9 cm and 25.8% of points inside before, 0.0 and 0% after. The RTX run beside a person never brought the scarf into them, before or after (0 inside both ways), so the game itself has not shown the mend.

### 3. Cost
No timing done. High 170,037 triangles, Medium 100,814, Low 52,489; 80 bones where there were 62. The build for the supervisor's quiet card: `_scratch_review/zm1/game-a/out`, b-83e68e9285cf, with four compiled files patched by hand afterwards (the switch, the feeling colours, the `zipLeap` line, the second hair tuning). A fresh build after the switch lands is the cleaner one to time.

### 4. Asked for by name
- **IM1**: `authoring/characters/zip-v5/idle_clips.py` -> `public/characters/zip-idle-clips.json`, on demand by `useClipFiles('zipIdle')` (`src/people/clip-library.ts`). Made by hand, no recording. Call `__vlZipV3.act(name, opts)`:
  `IdleNod` 6.4 s once (sinks, the head goes at 2.9 s, catches himself with both arms at 3.3 s, looks left then right to see who saw); `IdleHands` 5.2 s once (lifts, turns and compares his hands; from behind the elbows
  come out and the head bows); `IdleStatue` 7 s once (noble pose on one leg, an arm to the sky, holds to about 2.8 s, wobbles, gives it up at 5.8 s); `IdleSit` 2 s once, with `{ hold: true }` or `{ then: 'IdleSitLoop', thenOpts: { loop: true } }`; `IdleSitLoop` 4.8 s; `IdleSitUp` 1.6 s once. Seen as stills on the RTX, front and back (`quality/zm1/24`); not watched as motion in the game.
- **AF1**: the expression `gape` (`zip-expressions.ts`): `__vlZipV3.express('gape', .3)`; the mouth as wide as its shape goes, and it holds while he is mute. Seen on the RTX, free and mute (`quality/zm1/24`).
- **ZP1** (after the landing, by its brief ZP1's to make): the second weaker look, the hurt stance and walk, `MountSit`. `idle_clips.py` is the tool for poses: numbers for hips, feet, hands and head, leg and arm IK, a stick-figure sheet.
- **JG1**: taken and made, `authoring/characters/zip-v5/leap_clips.py` -> `public/characters/zip-leap-clips.json`, on demand by `useClipFiles('zipLeap')`: `LeapUp` .5 s once (hold it), `LeapGlide` 2.4 s loop with
  `LeapGlideL` and `LeapGlideR` for the lean, `LeapFall` 1.2 s loop, `LeapLand` .8 s once, `LeapLandRun` .45 s once (ends in the middle of a stride, right knee forward). His hips keep their own place: the game moves the body. Other lengths:
  `speed` in the options, or the numbers in the script. Also there: `V5Landing` (from a great height), `JumpStart/Loop/Land`, `HappyJump`. Seen as stills on the RTX, front and back (`quality/zm1/24`), played on the spot; not in a real jump. `LeapGlideR` was not photographed.
- **FT1**, the walk's start, stop and run (`Sprint`): passed to ZP1. It is one change in `src/zip/zip-motion.ts`, FT1's page is not written yet, and `src/zip/` goes to ZP1 the moment this lands.
- **LW1**: the lines are above under LW1-R19.
- **HA1**: nothing to set for the landing (above).

### 5. Asked on the evening of 23 Dec
- **"Pale and see-through in talks"** (`quality/ct1/talker-morning-1920x1080.jpg`): it is today's body (v4: the dark one-piece suit), not CT1's copy. In the five staged pictures he is teal four times and gold once, and those are my own
  feeling colours (curiosity or surprise, joy), which repaint the whole of him; compare sheet 03. The people beside him are not pale, so it is not the lens. That is read from the pictures, not measured. For "see-through": in surprise
  his skin also let plates go (`gap` .22) and the rest was near white. Mended in `src/worlds/zip-hero-look.ts`, both bodies: surprise `gap` .08, its deep and curiosity's deep darker, both mixed in less. v5 keeps a dark
  shell under the pearl, so he stays solid there. Not looked at again in CT1's own talk.
- **Line 85 of `src/kit/cell-skin.ts`**: the supervisor's backticks were right and the GLSL is what was meant, with and without the cell term. The note added in the line's comment held an empty `${}` inside the template, so the type check still failed
  (`cell-skin.ts(85,239) TS1109`); the words were changed. Type check exit 0 after that.

## 24 December, after midnight: the mends after v5 became the default
**In my copy only (`_scratch_review/zm1/game-a/src`), type check exit 0. To land: `python _scratch_review/zm1/mend-v5.py experiments/bellweather-arcade` (`--check` first; it writes nothing unless every place is found once).** It changes `src/zip/zip-v3.ts` (one number), `src/zip/zip-motion.ts`, `src/kit/cell-skin.ts`, `src/zip/zip-v5.ts`. Nothing of this has been seen in the game or on the RTX.
- **FT1-D1, his feet at a jog.** Cause as FT1 found it: `stride: .22` opened his legs until they no longer reached down. v4 has the same fault (3.9 cm). Mended: `stride: 0` for both bodies, and his hips are raised by just what a sole would go under the ground
  (between a walk and a jog the two clips together sank him 8 cm). `node tools/probes/zm1-gait.mjs <source folder>`, bones only, steady pace, low model:

  | v5 at | lowest sole, before | after | a foot within 3 cm of the ground, before | after |
  |---|---|---|---|---|
  | 1.5 m/s | -3.6 cm | -2.0 | all the time | all the time |
  | 2.2 | -8.0 | -2.7 | 91% | 96% |
  | 3.15 | +4.6 | -1.9 | never | 35% |
  | 4.8 | +4.5 | -2.0 | never | 37% |

  Tried and dropped: the opened stride kept and his hips lowered to match (he touched, but ran 10 cm lower, in a crouch); a stride of .08 (touches only 10% of the time).
  Not taken from FT1's patch: `Sprint` above the jog, the one clock, the earlier plant. They belong together and can only be judged moving (letting go in the middle of the stick is worse with them). The patch still fits over my change. Until then the run at 4.8 is the jog clip played fast, and planted feet still slide.
  Open: his hips go up and down 25 cm in the jog clip (71 to 96 cm), before and after. Look at it in the joined run.
- **The back plates as scales.** On his back the carved plates now give way to the fine cells (`cellForm.x` on carved bodies; `figure` in `zip-v5.ts` says where). Before and after, drawn in software on a plain ground: `quality/zm1/26`. The arms and the outer hips keep their plates. No picture file changed.
- **The thin pale ring is not his.** It is the word wheel's chest ring (`src/kit/piece-wheel.ts` `chestRing`), which lights for a moment when his chest is held. `src/city/pieces-place.ts` line 44 puts it .85 m up, at v5's hips; his own ring is at 1.18 (measured). Read from the code, the colour and the height, not proven by switching it off;
  what lit it in my run I did not find, and my probe holds the clock, so it stayed. For the owner of that file: `const chest = () => o.zip().clone().setY(o.zip().y + 1.18);` (the wheel, the hold on his chest and the microphone mark all move up with it, so look at the wheel at 844x390).
- **The grey `gape` still** (`quality/zm1/24`, last picture) is meant: the probe takes his voice first (`voice(true)`), and he goes grey without it. The one above it is the same mouth with his voice.
- **`zip=v4` beside v5:** seen on the RTX at 844x390 (`quality/zm1/27`, v4 above, v5 below; b-83e68e9285cf with the switch patched in): `zip=v4` shows the old body. In the v4 run the say line was open over the picture, in the v5 run not, so compare the bodies, not the light. I stopped `r8` (second hair tuning; it is in the shots below) and an old ride probe of mine.

### Shots for the joined run (both sizes: 844x390 with touch, 1920x1080 with keys)
Address: the first level's own with `film=0&music=0&voices=0&quality=high`. Wait until the court is dressed. FT1's shots 1 to 5 are the same moves: one set of pictures serves both. Film at 30 pictures a second if it can be had.
1. **Walk**, Shift and W, 2 s: three stills .2 s apart, the middle one from his right (3 m off, .5 m up). Is a sole under the stone?
2. **Jog**, W, stills at .1, .2, .3 s; at 844x390 the stick half way: three stills .15 s apart, one from the side.
3. **Run**, W held 1.5 s: six stills .08 s apart from the side. Does a foot touch in each half of the cycle? Do his hips bounce too much?
4. **Stop** from the run: stills at 0, .1, .2, .35, .6 s from behind, 1 m from his head: the hair's locks apart, not leaning together at their limit.
5. **Turn**: at the run W and D for 1 s, then S; stills at .1, .2, .3, .45 s.
6. **The ring**: press and hold on his chest .3 s, one still at .2 s in the play camera; then a still with nothing pressed. Where does the pale ring lie, and is it gone after?
7. **The back**: from straight behind at 1.1, 2.4 and 4.2 m in the sun, once in the shade, and one still in the play camera. Cells, not scales; still bright enough to read against the stone.
8. `zip=v4`, one still in the play camera and one at 2.3 m, to set beside the same two of v5.
