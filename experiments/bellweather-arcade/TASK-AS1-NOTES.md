# TASK AS1 notes: made things worth making

Model: claude-opus-5-6. Started 23 December 2026. Brief: docs/briefs/task-AS1.md.

## Done
Twelve things: dragon, dog, flower (built in code), cat, bird, fish, kite, tree, house, moon, star, boat. All listed in `src/worlds/first-words-made.ts`, all in `public/props/made/`
(numbers and origin in `PROVENANCE.json` there), evidence in `quality/as1/`.

## How it is built
- `authoring/props/made/made_kit.py`: clay (balls and limbs, voxel remesh, smoothed, cut into planes), tubes, blades, stretched skins, paint per plane, `motes`
  (Zip's own lights left on what he makes: his mark on every model), GLB export. The hue is the material's colour, light and dark are in the vertices.
  `keep` arrives in the game as `material.userData.keep`. A thing faces +x and stands on the ground; a flat thing shows its face to +z.
- One script a thing: `build_<thing>.py`. `run.sh <thing> <height> quick|views|figure|strip|none`; `all.sh` (scratch sheets), `strips.sh` (moving parts), `final.sh` (the evidence
  sheets), `provenance.py "<things>"` (copies into the game and writes the record). `sheet.py` reads the GLB back and renders it (Cycles, processor only).
- `src/kit/made-things.ts`: the flower (`MAKERS.bloom`) built full grown; `stirMade` (moves the named parts), `lightOnly` (a colour word on a painted model), `seatOf` (where it is sat on).
- Build copy: `bash tools/probes/as1-build.sh` (`as1-wire.py` puts the lines below into the copy only). Look: `tools/probes/as1-look.mjs` (words in groups, `;` opens the game afresh).

## For the owner of first-words-dream-words.ts (WK1)
Nothing: it spreads `MADE_LOOKS` and `MADE_THINGS` already. A word added to those two tables reaches the player.

## For the owner of city/play.ts (SP1, RD1)
1. **The parts move** (without this line every made animal is a statue). Import `stirMade, seatOf` from '../kit/made-things' and `MADE_MOVES` from '../worlds/first-words-made'. In `tickPlaces`,
   just before `if (flap && b.mode !== 'ground') wingsOf`:
   `stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed: b.speed, mode: b.mode, phase: b.phase });`
   In the same change the bird must come out of `PLAY_FLAPS` (`first-words-play.ts`: `= {}`): it runs after `stirMade` and would overwrite the bird's wings with the older, slower beat (AS1-R10;
   `as1-wire.py` does it in the copy). Until then the bird is the one animal that already moves in the checkout, by that old beat.
2. **AS1-D1, he floats over what he rides.** `prevRide` line: `const prevRide = new T.Vector3(), onIt = new T.Vector3();`
   In `tickRide`: `cap = Math.min(s0, s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15) / Math.max(.3, R.m.body.radius))`
   and `o.ride(seatOf(R.m.inner, onIt) ? onIt.clone() : new T.Vector3(p.x, p.y + R.seat, p.z), yaw);`
   `Seat` is in the dragon, the dog and the boat. He still stands on it; sitting is the riding task's.

## For the owner of dream/dream.ts (PL1, SB3)
**AS1-D2, a blue dragon comes out plum.** Import `lightOnly` beside `MAKERS`. In `recolour`:
`const c = m0.userData.keep || me.userData.keep ? null : colour ?? mat?.color; if (c && m.color) { m.color.lerp(new T.Color(c), .75); if (m.vertexColors) me.geometry = lightOnly(me.geometry); }`
(eyes, teeth, gold, motes and the flower's greens then keep their own colour too).
**AS1-D5, a thing's own light keeps its old colour.** In `recolour`, straight after `me.geometry = lightOnly(me.geometry);` and inside the same braces:
`if (m.emissive) { const e = Math.max(m.emissive.r, m.emissive.g, m.emissive.b); if (e > 0) m.emissive.lerp(new T.Color(c).multiplyScalar(e), .85); }`

## Faults
- AS1-D1 (build b-71fdd0219176, 23 Dec 08:41, both sizes): "ride" on the dragon: it shrinks to 2 m and hangs under the picture's edge, he stands on air. `_scratch_review/as1/look1920/1/s-14*`, `s-15*`.
- AS1-D2 (same build, 08:47): "blue dragon" is plum. `_scratch_review/as1/look1920/3/s-05*`.
- AS1-D1 and AS1-D2 are mended in the build copy by the lines above (build b-a25d3ac2490a, 10:18 to 10:25, both sizes): he stands on the full-sized dragon; the blue one is blue.
- AS1-D1 is only half mended by those lines: the full-sized dragon still runs off the bottom of the picture (AS1-R8, the riding task's framing).
- AS1-D3 (same build, both sizes): the ride's circle goes through the great tree, so for about a second the camera is inside its crown and a third of the picture is flat red.
  `_scratch_review/as1/last1920/2/s-02*`, `last844/2/s-02*`. The path is `loop` in `startRide` (city/play.ts).
- AS1-D4 (same build): "house" was put behind the standing people at 1920x1080 and out of the picture at 844x390; in the 08:47 run it stood well in front. Placing is city/play.ts.
- AS1-D5 (found by reading, 23 Dec 13:50): a colour word changes a thing's paint and not the light it gives, so a "blue star" goes on shining gold. Line above; so far only in the build copy (`as1-wire.py`), where the blue star shines blue at both sizes (15:25).

## Second round, 23 December from 12:10: the review's mends (`_scratch_review/sup/followup-AS1.txt`)
- House (AS1-R17): rebuilt hollow (`carve` in made_kit.py cuts the room and its openings out of the walls): shelf, table, picture, lamp; a teal door standing open; brushwork on roof and walls (`strokes`);
  no lip at its foot; 2.7 m tall (was 1.9). Bird (R19): .65 m, sky-blue body, near-white wings tipped with gold. Kite (R18): stronger paint, light of its own .22. Tree (R23): 210 leaf cards a shelf, eight reds.
  Star (R24): a bright heart past 1, so the game's glow takes it up, and a round of light (`halo`, a see-through disc behind it). Moon (R24): no ring, the same round of light. Both: a few fallen motes, no string of beads.
  Dragon (R26): violet along the spine and .085 of violet light in the shade. Cat (R27): flat brow, six tail pieces (MADE_MOVES.cat too). Generator request (R11) corrected; the house's request withdrawn.
- `authoring/props/made/batch.sh "house:2.7:figure star:2.45:views" <log> [nobuild]`: several things in one Blender, much quicker than run.sh on a full machine; both wait while two background Blenders run.
- The build copy has a switch for before and after: `&made=old` (models and sizes the review saw, kept in `_scratch_review/as1/old`), `&made=code` (the house of parts). In as1-look.mjs a group can carry it: `made=old|house@3`.
- First look, 14:20 to 14:28, build b-c2e166122adb/b-475d557ab276, both sizes: the first camera shows the house's OTHER long side, so its door was hidden and its room dark; the moon was washed out; the bird's wings read blue, not pale; the dragon a shade too violet.
  Mended after it: a door and a window on both long sides, the room's walls bright (`Lit`), the rock a little lighter; the moon's own light .3 to .1 and darker seas; the wings a material of their own (`WingFeather`) with light in it; the dragon's violet light .085 to .028; the kite's light .22 to .3.

## Third round, 23 December from 20:00 (`_scratch_review/sup/followup-AS1F.txt`; Desmic: "Boat: rework")
- **Boat.** Three grey outlines (`quality/as1/boat-outlines.jpg`): A a hood curling back from the prow, B two wings running on out of the rim, C one upright petal. **B is the one**: the prow and the two wings are one line, so it is a boat
  and a flying thing at one look; A reads as a snail or a sunshade and hides a rider's view; C is still a sail on a boat. No mast, no cloth, a forked stern, red outside, pale gold within, the line of light under the keel kept.
- **Boat's numbers (third round):** replaced by the fourth round's, below.
- **House's size (for WL1, QM1):** 3.90 long, 2.82 wide with both doors folded back on the walls, 3.6 tall. The doors do not swing: they stand open, flat on the wall toward the back. Each door opening is 1.99 high and .71 wide (he is counted 1.9), one on each long side, opposite each other.
- AS1-R33, R34, R32, R41 (house), R42 (moon), R18 (kite), R35 and R39 (bird), R37 (marks), QM1-R12 (the dog's sit: rump on the ground, hind legs folded) are mended in the files.
- **AS1-D5 is landed by QM2** (dream.ts, `multiplyScalar(own)`): my own line is not needed; `as1-wire.py` skips it.
- Zip's small lights (`motes`) are taken off boat, house, kite and bird: the one mark of a made thing is MW1's. They are still in dragon, dog, cat, fish, tree and star, which were not rebuilt this round: MW1 says whether they go (one line a script). The moon's falling dust is its own, now gold.
- `made=old` in the build copy now shows the second round's boat, house, moon, kite and bird (`_scratch_review/as1/old3`). `as1-look.mjs` has `near:<round>/<up>/<far>/<name>`: the last thing from close by, by a camera of the probe's own.

- **After the split of play.ts (SP1):** `tools/probes/as1-wire-split.py`, picked by `as1-build.sh` when `src/run/run-ctx.ts` exists (the folder alone is there before the split too). All of AS1's lines in others' files have landed, so it only looks that each is in its new place
  (play.ts, play-rides.ts, first-words-play-making.ts, dream.ts) and adds made=old to my own file; nothing is written unless every place was found. Checked with `--check` against `day-27a6779/committed-new`, 22:18: every place found.
- Blender now goes through `tools/lib/heavy-gate.mjs` in `batch.sh` and `run.sh`.
- Scripts of this round in `_scratch_review/as1`: `go1.sh` (boat and bird built), `go2.sh` (into the game, the build copy, one look run a size: stills `r4-844`, `r4-1920`, logs `r4-*.txt`, ends with GO2 OVER in `go2.txt`).

### For MW1
- **Where on the boat:** the outside of each wing, a third of the way up: one calm patch about .5 m across with no brush strokes and one even red. Empties `MarkL`, `MarkR` sit in its middle (children of `WingL`, `WingR`, so the mark moves with the wing).
  The hull's flank is the second place. The empties have no turn of their own: outward is sideways, a little up.
- **Size and weight:** 4.24 by 3.33 by 2.4 m (fourth round). I would call it light for its size, .35 of 1: a hull that floats a hand above the ground.
- **Its arrival:** none of its own. If it lands on water it should not thud: the keel's light touches first and it settles with one slow dip, bow last.
- Calm places on the others: house, the wall above the front window; kite, the red pane; bird, the breast; moon, none (its dark seas are its face).

### JN1's ten (`quality/jn1/ten.jpg`): the two that most need a hand
**The oak** (smooth green balls beside the court's painted leaves; the tree's leaf shelves from `build_tree.py` can be reused) and **the sheep** (a plain white blob seen from close; it stands nearest the lens). Not started.

## Fourth round, 24 December from 03:03 (model claude-opus-5-6): the boat mended and carried on
- **AS1-D6 (found in quality/as1/boat-old-and-new-*.jpg, build b-d4d45228c520):** the hull's faces were wound inward, so the game left out its red outside and showed the pale inside through it. Blender draws both sides and hid it.
  Mended in `build_boat.py`; `sheet.py` now leaves out back faces as the game does. House, moon, bird (four sides and from above) and kite looked at again that way: nothing missing.
- **The wings:** splayed, thin, see-through (`fade`), ribs and small veins. The left stands higher (tip 2.4 m) and the right lies wider (1.84 m, 1.8 m out), as one side of a town fold curls, so from the side they are two shapes. The prow ends in a small gold curl.
- **Boat's numbers (for RD1, LW1, MW1):** 4.24 long, 3.33 wide over the wing tips (the hull 1.45), 2.4 tall. `Seat` (-.12, 0, .45) and `Stand` (-.95, 0, .45) are where they were; `MarkL` (.63, .84, 1.23), `MarkR` (.46, -.94, 1.04). Forward, left, up; metres.
- `_scratch_review/as1/go5.sh`: builds, one look ticket for both sizes (`looks5.sh`), sheets `quality/as1/boat-now-*.jpg` and `made-now-*.jpg`; ends with GO5 OVER in `go5.txt`.

## Numbers (from the files; the dragon is one model, so 66 draws each)
| thing | triangles | moving parts | draws | materials | KB |
|---|---|---|---|---|---|
| dragon | 9,523 | 22 | 66 | 7 | 249 |
| dog | 4,100 | 15 | 22 | 5 | 105 |
| cat | 3,046 | 18 | 21 | 4 | 85 |
| bird (third round) | 854 | 8 | 10 | 5 | 27 |
| fish | 1,585 | 8 | 11 | 5 | 39 |
| kite (third round) | 902 | 15 | 16 | 3 | 33 |
| tree | 6,902 | 7 | 8 | 3 | 159 |
| house (third round) | 7,940 | 1 | 8 | 8 | 158 |
| moon | 2,084 | 3 | 3 | 3 | 41 |
| star | 900 | 4 | 5 | 4 | 20 |
| boat (fourth round) | 3,350 | 3 | 12 | 7 | 85 |
| flower | 816 | 18 meshes | 18 | 18 | 0 (built in code) |

## Next
- JN1's oak is PT1's now (the town's foliage kit). The sheep is AS1's if `TASK-JN1-NOTES.md` gets a "For AS1"; there was none at midnight.
- `as1-wire-split.py --check` against the checkout's own `src` after the split (24 Dec, just after midnight): every place found, nothing written.
- The queued look runs hold build b-d4d45228c520, made before the split and before v5 became the default: their stills show the v4 body.
- Third round looked at (build b-d4d45228c520, v4 body): `boat-old-and-new-*.jpg`, `third-round-*.jpg`. In `before-after-dragon-cat.jpg` the cat and the red kite are from b-475d557ab276.
- Second round done, 23 December 16:00. Last look 15:25, build b-bce0063a600f, RTX, both sizes (stills `_scratch_review/as1/r3-844`, `r3-1920`; the "before" ones in `r2-*/5`, `r2-*/2`, `r2-*/3`, build b-475d557ab276 or b-c2e166122adb).
- Sheets: `quality/as1/house-new-and-code.jpg` (the house of parts, the reviewed one, the one now, both sizes), `before-after-1920.jpg`, `before-after-844.jpg` (bird, kite, tree, star, moon; last row blue star and dragon), `before-after-dragon-cat.jpg`, `phone-844x390.jpg`.
- Seen in those: the house at 844x390 is nearer the camera than its height allows, its foot and doorstep are under the picture's edge (placing is city/play.ts). The kite's gain is small. The moon's round of light hardly shows by day. A red kite is a dull brick red against the light.
- The look at the things moving in the checkout waits for the supervisor's word (QM1's wiring).
- `npx tsc --noEmit` on the checkout, 13:42: exit 0 (no TypeScript of mine changed after it).
