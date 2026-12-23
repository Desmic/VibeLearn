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
   After it `PLAY_FLAPS` has no use: `MADE_MOVES.bird` beats the wings.
2. **AS1-D1, he floats over what he rides.** `prevRide` line: `const prevRide = new T.Vector3(), onIt = new T.Vector3();`
   In `tickRide`: `cap = Math.min(s0, s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15) / Math.max(.3, R.m.body.radius))`
   and `o.ride(seatOf(R.m.inner, onIt) ? onIt.clone() : new T.Vector3(p.x, p.y + R.seat, p.z), yaw);`
   `Seat` is in the dragon, the dog and the boat. He still stands on it; sitting is the riding task's.

## For the owner of dream/dream.ts (PL1, SB3)
**AS1-D2, a blue dragon comes out plum.** Import `lightOnly` beside `MAKERS`. In `recolour`:
`const c = m0.userData.keep || me.userData.keep ? null : colour ?? mat?.color; if (c && m.color) { m.color.lerp(new T.Color(c), .75); if (m.vertexColors) me.geometry = lightOnly(me.geometry); }`
(eyes, teeth, gold, motes and the flower's greens then keep their own colour too).

## Faults
- AS1-D1 (build b-71fdd0219176, 23 Dec 08:41, both sizes): "ride" on the dragon: it shrinks to 2 m and hangs under the picture's edge, he stands on air. `_scratch_review/as1/look1920/1/s-14*`, `s-15*`.
- AS1-D2 (same build, 08:47): "blue dragon" is plum. `_scratch_review/as1/look1920/3/s-05*`.
- AS1-D1 and AS1-D2 are mended in the build copy by the lines above (build b-a25d3ac2490a, 10:18 to 10:25, both sizes): he stands on the full-sized dragon; the blue one is blue.
- AS1-D3 (same build, both sizes): the ride's circle goes through the great tree, so for about a second the camera is inside its crown and a third of the picture is flat red.
  `_scratch_review/as1/last1920/2/s-02*`, `last844/2/s-02*`. The path is `loop` in `startRide` (city/play.ts).
- AS1-D4 (same build): "house" was put behind the standing people at 1920x1080 and out of the picture at 844x390; in the 08:47 run it stood well in front. Placing is city/play.ts.

## Numbers (from the files; the dragon is one model, so 66 draws each)
| thing | triangles | moving parts | draws | materials | KB |
|---|---|---|---|---|---|
| dragon | 9,523 | 22 | 66 | 7 | 249 |
| dog | 4,100 | 15 | 22 | 5 | 105 |
| cat | 2,806 | 16 | 19 | 4 | 78 |
| bird | 826 | 9 | 9 | 5 | 25 |
| fish | 1,585 | 8 | 11 | 5 | 39 |
| kite | 950 | 15 | 17 | 4 | 34 |
| tree | 6,552 | 7 | 8 | 3 | 138 |
| house | 3,152 | 1 | 6 | 6 | 67 |
| moon | 2,458 | 3 | 3 | 3 | 47 |
| star | 680 | 3 | 3 | 2 | 13 |
| boat | 2,348 | 3 | 8 | 6 | 53 |
| flower | 816 | 18 meshes | 18 | 18 | 0 (built in code) |

## Next
Nothing of AS1's is running. Waiting on others: the lines above in play.ts and dream.ts. If generations are to spare: `authoring/props/made/generator-requests.md`.
Last look: build copy `b-a25d3ac2490a`, logs `_scratch_review/as1/last844.txt`, `last1920.txt`; the first: `look844-first.txt`, `look1920-first.txt`.
npx tsc --noEmit on the checkout, 23 Dec 10:42: exit 0, no errors.
