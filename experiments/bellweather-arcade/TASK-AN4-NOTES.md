# Task AN4 notes: the court's people live a morning

Brief: `docs/briefs/task-AN4.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026 (late evening).
Checks as the brief says: `npx tsc --noEmit`, `bash tools/build.sh`, the game watched on the RTX, 844x390, High, muted.
ZC5 and OA1 active in the same tree: their files not touched.

## Read
Brief; ENVIRONMENT 20 Dec block; TASK-AN3, PM3, AN2, OA1 notes; DIRECTING; painting 39; meshy-life stage sheets;
clip-library, real-people, body-motion, motion-layers, town-people, people-acting, painted-life, court-scene,
first-words-court-acting, bellweather-folk (read only), first-words-city OA_* (read only), court-garden stream (read only).

## Facts
- The tree compiled clean at the start (tsc, no output).
- meshy-life.json clip hips (y, m; standing .72-.76): SitFloor .114 throughout (already seated cross-legged on the ground:
  a floor idle, not a sit-down); PullPlant .43-.39 (crouched throughout); Doze .43 (seated); ClapSit .45 -> .74 -> .45
  (seated, stands to clap, sits); SitLeanBack .45 (seated); MirrorView, TalkPassion, TalkHip, Drink standing;
  ExcitedWalk .65-.94 (hops in place). All 17 tracks at 30 fps, no root travel.
- OA1's rail lean is in the data: OA_RAIL.lean at [8.5, .13, .4], yaw pi/2 (a +z front turned to +x: a person (front -z)
  faces the water with rotation.y -pi/2), length 4.2 m; the rail at x 8.95, top .95.
- The stream (court-garden, GC1): path (3.72, 6.95) ... (-6.5, 3.05), stepping stones at (.95, 3.92), (1.3, 4.58),
  (-.75, 3.86), (-.45, 4.46): these are where Zip's walks cross it. The great tree at (-7, -4.1) on the west dais
  (x -9.25..-2.05, z -6.1..-1.69, h .3); the stall at (-3.55, -3.85) on it; benches at (-5.35, 5.72) and (-8.25, 1.25)
  (optional) and the breath bench (benchA/B, z 8.12).

## Built (first pass, before watching)
- `people/repertoire.ts` (new): pieces (clip or a rest on the standing clip), once or looped, hold and pace ranges, weights;
  the next drawn never the same twice running; a loop starts anywhere in itself.
- `real-people.ts` idle(name | Piece[]): the repertoire played while they stand; a held last frame breathes more (.55).
- Data `first-words-court-acting.ts`: REPERTOIRES (gardener, stall, floor, rail, view, canopy), MORNING_LIFE (floorA/B under
  the tree on the ground, the gardener at the dais's west end, one at the stall, a second at the rail), CHAT_PHASES (the
  outlook pair: the recorded conversation / A tells with passion, B listens and nods / B tells hand on hip, A listens),
  PASSING_LOOK; rider TalkHands/TalkPassion/slower by turn, Chat/TalkHip after the still; friendB TalkRight/TalkHip; the
  child hops (ExcitedWalk) on every other turn's wait; benchA dozes (Doze), benchB leans back (SitLeanBack); COURT_SIT clap.
- `town-people.ts` FOLK_CAST: rep, at/face overrides (the reader to the rail at (8.6, 1.15) facing the water), the new five
  cast (floorA seagreen t11, floorB topknot t12, bed gardener t0, stall tails t3, rail2 twists t6); placedLevel counts them.
- `painted-life.ts`: places MORNING_LIFE (no lines), the pair director, passing looks (Zip or a walker near takes the eyes
  1.4-3.2 s, then 3-7 s rest), resting looks on and off; floor sitters stay seated and unturned under the Warden.
- `court-scene.ts`: seated idles drawn at random with varied holds; ClapSit for one sitting within 7 m of a made thing.

## Measurements
### Frame time, before (an4-time.mjs, morning view, build of 21:5x with others' work in it; nvidia-smi 281 MiB 0 % each run)
| run | cmu idles | median / p90 / p99 ms | frames >15 ms | people ms/frame | GPU median ms |
|---|---|---|---|---|---|
| 1 | on  | 13.8 / 20.7 / 20.9 | 10.7 % | .80 | 6.35 |
| 1 | off | 13.8 / 20.8 / 20.9 | 16.6 % | 1.05 | 7.15 |
| 2 | on  | 13.8 / 20.8 / 20.9 | 13.7 % | .83 | 7.20 |
| 2 | off | 13.9 / 20.9 / 27.7 | 33.7 % | 1.03 | 7.08 |
| 3 | on  | 13.9 / 20.8 / 21.0 | 24.0 % | .91 | 6.46 |
| 3 | off | 7.0 / 14.0 / 20.9 | 5.3 % | .69 | 7.53 |
- The recorded idles are not the cause: with and without read the same (two of three "off" runs as slow as "on"); the third
  "off" run fell in the laptop's fast state (7 / 14), as AN3's one did. The p90 snaps between 14 and 21 (144 Hz steps).
- Where the time goes (CPU profile, 6 s, inclusive): the main thread is ~90 % busy; render ~70 % of it (the N8AO pass
  ~50 %: the scene drawn again for AO; setProgram, uniform uploads), scene updateMatrixWorld ~15 %, the real people's
  update ~6 % (~0.9 ms a frame), foot locks ~3 %, court-scene ~4 %. GPU 6.4-7.5 ms. The morning is CPU-bound on draw
  submission: frames cross the 13.9 ms step when the main thread runs long. So: take time off the people's CPU work.
- Changes for it: people past 18 m 15 Hz, unseen or past 30 m 6 Hz (were 20 Hz / 10 Hz past 12 / 18 m); the foot lock only
  within 10 m and no matrix walk when off (motion-layers.ts).

## Seen (RTX 3060 Laptop, ANGLE D3D11, 844x390, High, muted)
- look1 (`quality/an4/look1`): the new five did nothing (their repertoire was read from FOLK_CAST, not MORNING_LIFE: fixed);
  casting faults: tint 11 on seagreen and 6 on twists leave painting 34 (now 9 and 5: no faults in look2).
- look2 (`quality/an4/look2`, video `quality/an4/video2`, fixed lenses, Zip parked): every repertoire runs and changes
  (gardener KneelFix > PullPlant > StoopTend > HandsOnHips > rest; stall Drink > TalkHip > Waiting; rail RailLean >
  WaitArms > Waiting; pair ConvA/B > A Agree, B TalkHands/TalkHip; benchB SitLeanBack > StoolChin > StoolAnkleChin; rider
  TalkPassion / TalkHands on different turns). The floor pair sit cross-legged under the tree facing each other. The
  rail lean reads: leaning over the parapet, forearms on it, looking at the water. The gardener at the dais's west end was
  lost in the tree's roots and shade: moved to its east end by the stall (-1.62, -3.0) facing it; rail2 off the bush (z -.05),
  the reader to z 1.65 (a pair 1.7 m apart).
- Added: a shrug lifts the shoulders (PEOPLE_SHRUG: the upper arms' joints raised 4.5 cm over the clip's window).
- look3 (`quality/an4/look3`, video `quality/an4/video3`, 45 s at bed, rail, tree; a walk past the tree): the gardener at the
  bed by the stall reads (kneel, pull a plant, stand hands on hips, stoop) and changes every few seconds; the two at the rail
  lean and look out, then stand arms folded; the floor pair stay seated. The walk-past keys did not move Zip far enough to
  test passing looks (not verified).

## Measurements after (same an4-time.mjs probe, 3 runs, 22:46-22:51, build by others at 22:4x)
| run | median | p90 | p99 | over15 | people ms | GPU ms |
|---|---|---|---|---|---|---|
| after1 | 13.9 | 20.9 | 27.8 | 37.5 % | 1.25 | 8.26 |
| after2 | 13.9 | 20.8 | 20.9 | 15.2 % | 0.86 | 7.83 |
| after3 | 13.8 | 14.0 | 20.9 | 5.1 % | 0.76 | 7.26 |
Not clean: 28 real people now (23 before), and OA1's lake shader failed to compile in all three runs
(`lake-wall.ts` uses vViewPosition in a MeshBasic fragment: "'vViewPosition' : undeclared identifier"), so one object was
not drawn. People cost per frame stayed about the same with five more people (LOD). The slow tenth is still the laptop
flipping between 7 and 14 ms states, CPU bound (main thread 94-98 % busy); not brought back.

## Next
- A/B the people LOD on one build (a URL switch) when no one else rebuilds; watch passing looks with a real walk.
- Spots for the supervisor: stepping stones are where Zip's walks cross (no sitter there); a seat under the tree.
- Not done: eyelids (in GLBs, not mine), the film's wide-frame faces (FILM_CROWD), Mira's skirt on bends; shrug lift built, not watched.

# Second pass (supervisor, after f0508ad)
## Built
- body-motion `over(name)`: a second clip's upper body (chest .55, neck .35, arms and hands whole) laid over what plays, eased
  in and out (its own mixer, sampled after the clip under it); a clip can also play backwards (`back`, from its end).
- repertoire: `over`, `back`, and postures (`at`/`to`): the floor sitters sit (SitFloor), talk with their hands seated (+TalkHands,
  +TalkPassion), stretch (+ReachUp), now and then get up (CMU GetUpSit), stand a while, and sit down again (GetUpSit backwards).
  cmu-other now loaded in the morning (painted-life).
- rail: the lean held, the lean at another pace (weight shifted), a point up at the town from the lean (+PointFar), a slow push
  off to arms folded (blend 1.8-2.4 s); no plain Waiting.
- the pair: the listener stands still (the standing clip), slow nods (Agree), Listen; the listener turns to the teller (.85, the
  teller .4) and back in the recorded talk; a beat of both still (1.2-2 s) between turns.
- doze: one dozing on the bench wakes when Zip comes within 4.2 m: Doze to ChairSit in .3 s with the recorded startle's upper body
  over it, eyes on Zip 3.2 s, a start on the face; then sits on (no getting up at once). `__vlCourtScene.sitIdle(id, clip)` for probes.
- ClapSit no longer needs someone near enough to take the made thing.
- passing looks: Zip's speed from his movement (not only the stick's), so a carried or set Zip is looked at too.
- `plod=0`: the people's level of detail as before AN4.
- NaN fix: the gaze springs (head, chest) and the cloth spring now step at most 1/30 s. The first pass let a far or unseen person
  be moved with a step up to .2 s; the explicit spring went unstable and their bones went NaN (they vanished: seen at about 220 s
  into a run, the kite group by the stream, twists, the weaver).
- lids (authoring/characters/people/build_meshy_person.py; all twelve rebuilt with Blender 5.2): every face gets PM3's lid band,
  nine rows and lid normals; the lid's ends come to a point; the lid's one point of the maps is chosen where the colour is the
  cheek's, does not vary nearby and the normal map is flat. Before: weaver/baker (older five) a grey mosaic disc; child, cloud,
  topknot pale or grey discs.
## Measurements: the people's level of detail, on and off (plod=0), one build, alternating, an4-time.mjs (morning, RTX, High)
GPU before each: 281 MiB, 0 %.
| run | median | p90 | p99 | over15 | people ms/frame | GPU ms |
|---|---|---|---|---|---|---|
| on1 | 13.9 | 20.8 | 21.0 | 20.2 % | 0.96 | 7.27 |
| off1 | 13.9 | 20.9 | 21.0 | 27.7 % | 1.17 | 8.24 |
| on2 | 13.9 | 20.9 | 27.7 | 34.0 % | 1.08 | 6.89 |
| off2 | 20.8 | 20.9 | 27.9 | 55.4 % | 1.89 | 8.20 |
| on3 | 7.0 | 14.0 | 20.9 | 4.6 % | 0.63 | 8.45 |
| off3 | 13.9 | 20.8 | 21.0 | 20.0 % | 1.11 | 7.31 |
People: 0.89 ms on against 1.39 off (paired gaps .21, .81, .48): it earns about 0.5 ms. Slowest tenth: 20.8-20.9 both ways in
two pairs, 14.0 against 20.8 in the third; frames over 15 ms fewer with it on in all three pairs (20/34/5 % against 28/55/20 %).
## Lids, found and fixed (second and third rebuild)
- Cause 1 (the main one): the lid's triangles were wound facing into the head, so from the front the lid was a back face; the
  people's material is two-sided and turned its normal inward: unlit, washed by the rim light: a pale or grey disc.
  Now wound outward (closed-shape normal -y, out of the face).
- Cause 2: folded shut, the lid's rows all lay on one line; zero-area triangles got no normal. The rows now sit .05 mm apart.
- Cause 3: the lid's one point of paint came from the cheek below the eye (the brightest skin: Meshy baked light into the paint).
  It is now the face's skin round the eye nearest the ring's median colour, where the paint and the normal map are flat.
- Older five (weaver, baker, gardener, tuner, kiter): PM3's lid band and normals were off for them; now on for all.
- Strip: quality/an4/r2/lids-strip.jpg (before | after, open, half, shut; five people; weaver's "before" lens caught her hair).
  After: a skin lid with the lash line along its edge on all five; the child's right lid is a touch dark and warm.
- Sizes: every GLB within +0.44 % of before. Backups of the old files: _scratch_review/an4/lids-before/.
## NaN check after the fix
an4-nan.mjs, 110 checks a few seconds apart (about 5 min), Zip far away: 110 of 110 with no NaN bone (before: from check 69 on).
## ClapSit
In the city level, PF2's play takes what Zip says (dream.ts: `if (play) { play.say(text); return; }`), so cityDelivery and
court.offer are never reached: no thing made by saying reaches the court, so nobody claps. Checked with `&play=old`.
With `&play=old` the court is offered both things (kite, lantern; offer() returns true, the bench sitter 4.6 m away), but the
frames (quality/an4/r2/make-old) are blurred by depth of field at that lens and do not show the clap clearly: ClapSit not seen.
## Next
- ClapSit in the city level needs PF2's play to call the court's offer when a thing is made (src/city/play.ts: not mine).
- The bells: no ring event to hang a look-up on. The child does not travel, so it never runs past the dozer.
- The child's right lid a touch dark; the lid's lash line could be thinner on the baker.

# Third pass (supervisor, after 5215c25)
- The stone seat round the great tree (OA_BENCH, OA1's): floorB (topknot) sits on it at (-5.92, .88), facing out from the trunk
  (face -2.93 in MORNING_LIFE's convention: .21 faced the trunk), repertoire `seat`; floorA (seagreen) on the ground at its east
  end (-4.65, 1.15), out of the roots, turned to them. painted-life raises the seated one onto the seat as the court's sitters
  are (the clip's own hip height; never more than 2 cm under the paving). The seat is low (.45 m): ChairIdle and ChairSitF have
  the hips too high for it (the feet went 10-16 cm under the paving: first r3 run), so the seat's clips are StoolAnkleChin,
  ChairSit (+TalkHands), StoolLean.
- The floor get-up: CMU's GetUpSit starts leaning far back on the hands (hips 54 degrees back) and shuffles 4 s before rising.
  Now played from 54 % (sitting up, ~20 degrees) at pace 1.05-1.2; sat down into only as far (`span`, a played part of a
  once-clip: repertoire.ts; `till` in body-motion's PlayOpts).
- The child's lids: each eye had picked its own skin point; the left took a redder, brighter one. One point for both now
  (the second eye keeps the first's unless clearly worse); all twelve rebuilt. Strip: quality/an4/r3/lids-strip.jpg.
## Third pass, watched (RTX, High, 844x390, muted)
- Seat (look2, 150 s, video2): topknot on the stone seat (chin on a hand, talking hands, a lean on the knees), feet on the paving
  (root .110-.131, the paving .13); seagreen on the ground beside, talking with hands, stretching. No get-up came in 150 s.
- Get-up forced (getup, video-getup): rises in about 1.5 s from cross-legged (hand down, knee up, crouch, up), no lying back;
  sits down in about 1.5 s. After sitting she faces away until SitFloor blends back.
- Child: ExcitedWalk seen on screen (look2 child-14..17): hopping in place, feet off the ground, at the stream's edge.
- cmu-other is warm: Zip's react('startle') at the moment the run is ready gives StartleJump at once (painted-life loads the
  file at boot). Nothing to change.
- The getup run's page had a shader error from OA1's uniforms (uOaFoG redefinition): their work in progress in out/, not mine.
