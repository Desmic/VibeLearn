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
