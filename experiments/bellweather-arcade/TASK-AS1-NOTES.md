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

## Numbers (from the files; the dragon is one model, so 66 draws each)
| thing | triangles | moving parts | draws | materials | KB |
|---|---|---|---|---|---|
| dragon | 9,523 | 22 | 66 | 7 | 249 |
| dog | 4,100 | 15 | 22 | 5 | 105 |
| cat | 3,046 | 18 | 21 | 4 | 85 |
| bird | 826 | 9 | 9 | 6 | 25 |
| fish | 1,585 | 8 | 11 | 5 | 39 |
| kite | 950 | 15 | 17 | 4 | 34 |
| tree | 6,902 | 7 | 8 | 3 | 159 |
| house | 6,143 | 1 | 8 | 8 | 128 |
| moon | 2,084 | 3 | 3 | 3 | 41 |
| star | 900 | 4 | 5 | 4 | 20 |
| boat | 2,348 | 3 | 8 | 6 | 53 |
| flower | 816 | 18 meshes | 18 | 18 | 0 (built in code) |

## Next
- Second round done, 23 December 16:00. Last look 15:25, build b-bce0063a600f, RTX, both sizes (stills `_scratch_review/as1/r3-844`, `r3-1920`; the "before" ones in `r2-*/5`, `r2-*/2`, `r2-*/3`, build b-475d557ab276 or b-c2e166122adb).
- Sheets: `quality/as1/house-new-and-code.jpg` (the house of parts, the reviewed one, the one now, both sizes), `before-after-1920.jpg`, `before-after-844.jpg` (bird, kite, tree, star, moon; last row blue star and dragon), `before-after-dragon-cat.jpg`, `phone-844x390.jpg`.
- Seen in those: the house at 844x390 is nearer the camera than its height allows, its foot and doorstep are under the picture's edge (placing is city/play.ts). The kite's gain is small. The moon's round of light hardly shows by day. A red kite is a dull brick red against the light.
- The look at the things moving in the checkout waits for the supervisor's word (QM1's wiring).
- `npx tsc --noEmit` on the checkout, 13:42: exit 0 (no TypeScript of mine changed after it).
