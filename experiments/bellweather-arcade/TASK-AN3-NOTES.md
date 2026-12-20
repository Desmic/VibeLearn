# Task AN3 notes: the CMU library baked onto our people and placed

Brief: `docs/briefs/task-AN3.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Checks as the brief says: `npx tsc --noEmit`, `bash tools/build.sh`, the game watched on the RTX, 844x390, High, muted.

## Read
Brief; ENVIRONMENT 20 Dec block; TASK-AN1, AN2, PM3 notes; FREE-ACTING-FOOTAGE; bake-ual.js; meshy-mixamo.json;
target-17.json; clip-library.ts; body-motion.ts; stage-clips.ts; the CMU README and one BVH header.

## Findings before building
- CMU BVH (cgspeed): Hips root ~15.7 units high (y up), floor near 0; the rest (zero turns) has the legs splayed out
  (LeftUpLeg offset 2.1, -5.8); frame 1 turns them straight (the T-pose): frame 1, not the rest, is the reference.
- LeftHand's child LeftFingerBase sits at offset 0: the hand's direction comes from LeftHandIndex1.
- Each trial is its own file and performer (different proportions): reference, facing and hips scale per trial.
- 105_14 and 105_18 are byte-for-byte the size of 91_14 and 91_18 (the mirror's duplicates): not used.

## Part 1: map and baker (done)
- `tools/bonemaps/cmu.json` (Chest -> Spine1, Neck -> Neck1; clavicles have no target bone, so a shoulder raised in a
  shrug survives only as the arm's direction). Pieces as data: `outputs[].pieces[{ name, trial, from, to, loop, inPlace,
  anchorEnd, smooth, face, mirror, fps }]`; map-level `handSmooth` (2 frames each side), `decimals` (3), `trialFloor`.
- `tools/bake-ual.js` `bakePieces` (the old maps' path untouched): per trial reference = the T-pose frame; facing from the
  toes; hips scale = target hips-to-ankle (0.63) over the trial's (T-pose); the hips' height from the trial's floor (the
  median of the lower ankle over the take; `low` = its 5th percentile for tiptoe / box trials), so a flat foot lands on
  the target's ankle height whatever the capture's units; each piece turned to face front at its start (hips heading over
  its first 0.5 s) and anchored at rest x/z; inPlace (1 s running mean off); loop (the seam's difference spread over the
  piece, pose and hips); binomial smoothing; mirror; per-piece fps (15 for slow loops: half the size).
- Report per piece: ankle drop, the standing foot's median height vs the target ankle (all within -1.9..+2.7 cm except
  the sitters swinging their legs), hands to trunk (no hand within 0.13 m), travel, scale, floor.
- One walk first (141_19 on the stage, RTX): upright, facing the lens, feet on the paving, natural arm swing; the take
  walks to the lens, turns and walks away (quality/an3/stage-walk, video-walk/walk-frames.jpg).

## Part 2: every trial looked at (stick-figure sheets, 2 a second, `tools/probes/an3-trials.mjs` + `an3-sheet.py`,
`quality/an3/trials/<trial>.png`, each turned to the body's own heading: front view + profile)

| Trial | What it holds | Kept pieces (s) | File |
|---|---|---|---|
| 40_10 wait for bus | 51 s of waiting: shifting, hands on hips, a look at the watch | WaitIdle 6-11.5 loop, HandsOnHips 12.5-18.5 loop, CheckWatch 19-22.2, WaitShift 32-38.5 loop, WaitArms 39-47 loop | crowd (WaitShift other) |
| 141_20 Waiting | arms folded / shifting, 6 s | Waiting 0.4-6.2 loop | crowd |
| 80_44 laughing | hands to the belly, leaning: the best crowd laugh | LaughBelly 0.6-7.4 | crowd |
| 79_70 laughing | doubles over | LaughBig 0.6-5.8 | crowd |
| 13_14 laugh | small laughs, then arms thrown | LaughSmall 0.4-9, LaughThrow 9-12.4 | crowd / other |
| 14_17 laugh | wild, arms over the head, bending | LaughHard 0.2-3.4 (too big for most) | other |
| 79_69 very happy | arms flung out and up | JoyArms 0.6-5.4 (the cheer) | crowd |
| 143_25 Waving | both arms waving overhead | WaveBoth 2-5.3 | crowd |
| 18_08 / 19_08 conversation | A explains, B answers (one take) | ConvA, ConvB 0.3-17.2 loop, 15 fps | talk |
| 18_09 / 19_09 talk walking | 1.9 s walking side by side talking | ConvWalkA, ConvWalkB (whole) | talk |
| 141_21 Shrug | arms open: the clearest shrug | ShrugOpen 0.2-2.15 | talk |
| 111_25 / 113_16 Shrug | head and a little arm only | ShrugSmall 0.2-2.3 (113_16 not for us: head only) | talk |
| 141_18 Peek a Boo | hands to face, open | PeekABoo 0.2-3.1 | talk |
| 13_27 direct traffic, wave, point | gestures, a big overhead wave, a point | Gesture 0.4-5.6, WaveOverhead 14.8-18, PointFar 19.6-23.2 | other |
| 141_16 Wave Hello | one-hand hello | WaveHello 0.15-2.4 (Mira, B3) | story |
| 113_27 Wave | small wave by the face | WaveSmall 0.2-2.85 | story |
| 141_26 Curtsey | a playful curtsey | Curtsey 0.2-3.2 | story |
| 80_09 planting a flower | stoops to the ground, works, rises | StoopTend 4.6-12.2 (the old man, B2) | story |
| 79_27, 80_20 planting | mimed at table height, standing: not kneeling | not for us | - |
| 22_18 leans on high stool | standing, leaning forward on the hands | RailLean 1-4.4 loop | story |
| 23_18 (B of that take) | seated on the high stool, leaning forward | StoolLean 0.2-4.4 loop | story |
| 13_04 stepstool, chin in hand | sits, chin in hand, stands, sits... | StoolChin 4-8.5 loop, StoolChin2 33-39.5, StoolDown 1.4-4, StoolUp 8.4-10.6 | story / other |
| 13_05 stepstool, fidget | hands at the chin, fidget, stand | StoolFidget 6-10.6 loop | other |
| 14_29 stepstool, swing legs | the legs swing (a child's) | StoolSwing 3.4-6.6 loop | other |
| 14_30 ankle on knee, chin | seated, ankle on the other knee, hand to chin | StoolAnkleChin 17.4-21.2 loop | story |
| 114_05 Sitting in chair | seated, legs cross; stands; sits | ChairIdle 0.5-10.5 loop, ChairUp 12.5-15.6, ChairDown 16-19.2 | story / other |
| 13_10 reach, tiptoe | arms up on tiptoe | ReachUp 0.4-3.6 (the child at the scarf, B12) | story |
| 15_07 lean, tiptoe, reach | reaching about at chest height | ReachTiptoe 6.6-8.6 (weak) | other |
| 91_13 SadWalk | head down, slow | SadWalk 5.5-17 loop in place (Mira emptied, B6: no place yet) | other |
| 91_14 DepressedWalk | slumped | DepressedWalk 5-9.5 loop | other |
| 141_27 Mope | slumped walk 4.6 s | Mope 0.2-4.5 | other |
| 82_10 sad walk forward | 4.7 s | SadWalkFwd (whole) | other |
| 111_02, 113_02 Bow | deep theatrical bows with a flourish | BowDeep 0.3-3.45, BowLow 0.3-4.3 | other (Zip) |
| 142_16 Scared | startles back, cowers, a jump-start | Startle 1.8-5.6, StartleJump 42.4-45.2 | other (Zip) |
| 77_09 duck | crouches from something flying | Duck 1.4-4.2 | other (Zip) |
| 79_73 scared | hands to the chest, cringing | HandChest 0.8-6.6 (B10's loss: a base) | other (Zip) |
| 139_01 Looking Around | crouched, wary looking about | LookAround 0.8-6.4 | other (Zip) |
| 77_25 careful walk, search | | CarefulSearch 0.3-5.4 | other |
| 91_18 CarefulWalk LookingAround | | CarefulWalk 6-14 loop | other |
| 143_02, 127_05, 16_08 | run (jog) to a stop | RunStop, RunQuickStop, JogStop (whole) | other (Zip) |
| 111_06/07/08 Get up from floor | lying or kneeling, then up | GetUpKneel 8-11.6, GetUpSit 7.8-15.2, GetUpFloor 3.4-11.6 | other (Zip, B11) |
| 83_08 step forward and down | off a box | StepDown 0.3-3.7 (floor low) | other (B13) |
| 141_08 Step On Walk Down | | StepWalkDown (whole) | other |
| 69_06 walk and turn | plain walk | WalkPlain 6-14 loop | other |
| 141_19, 141_25 Walk | walks with turns | WalkTest (141_19, the first test); 141_25 not kept (the same) | other |
| 74_12 thinker | 2.5 s: stands, sits into the thinker | Thinker 0.2-2.45 (check) | other |
| 140_06 Idle | knees bent, leaning: reads as a guard | IdleGuard 3-9 (check) | other |
| 142_08 Happy | a bouncing step | HappyStep 6-12 (check) | other |
| 141_17 Sit on Stool | steps onto it on one leg; floor wrong | not for us | - |
| 143_18 Sit Down And Get Up | quick repeated squats | not for us (Meshy's sits are better) | - |
| 105_14, 105_18 | duplicates of 91_14, 91_18 | not used | - |

67 pieces from 55 trials (7 trials not for us or duplicates). Game files: cmu-crowd 595 KB (10), cmu-talk 370 KB (7),
cmu-story 426 KB (10) = 1.39 MB; cmu-other 2.29 MB (40, stage only).

## Stage, the 27 game pieces (RTX 3060 Laptop, ANGLE D3D11, 844x390, High; braid adult, Zip, the child)
Stills `quality/an3/stage/sheet-01..06.jpg`; true-speed recording with labels `quality/an3/video/an3-stage-844x390.webm`
(marks json beside it); frame grids `f-laugh.jpg`, `f-wave.jpg`, `f-conv.jpg`. No page errors.
- Read well on all three bodies: WaitIdle, HandsOnHips, CheckWatch (the wrist look), WaitArms, Waiting, LaughBelly,
  LaughBig (head thrown back), LaughSmall, JoyArms, WaveBoth, ConvA/ConvB (big explaining arms), WaveHello, StoopTend.
- RailLean (22_18) without a rail reads as a wide squat, hands on knees: NOT placed; it needs a rail at about hip height
  in front of the body (for OA1's rebuilt court: a rail ~0.95 m, the body 0.35 m back from it).
- Stool pieces sit at the capture's stool height (StoolChin hips 0.33, StoolAnkleChin 0.38, StoolLean 0.44, ChairIdle
  0.50); court-scene raises the body onto our bench by COURT_SIT.seatedHips (entries added).
- ConvWalkA/B are only 1.9 s (the trials are that short): used as the first steps of leaving, rebaked in place.

## Part 3: placed
- `real-people.ts`: `idle(name, opts)`: a person's own standing loop, on whenever they stand and nothing else is acted
  (a scene's play() goes over it and it comes back after; walking or a motion stops it; the emptied turn replaces it).
- The court's standing folk (`town-people.ts` FOLK_CAST idle, `painted-life.ts`): chatA ConvA + chatB ConvB (one
  recorded conversation, both halves, started together), view Waiting, canopy HandsOnHips, reader WaitIdle (from 40 %):
  no two neighbours alike. Stopped under the Warden's alarm, back after. Needs no rail or seat.
- Mira's greeting (B3): `PEOPLE_MESHY.greet` is now the recorded WaveHello (then TalkHands). The function for the story:
  `buildPaintedLife(...).miraWave()` (returns false if Mira is not the real one or is busy). The call from
  first-words-run.ts is left to the supervisor.
- The old man at his lilies (B2, court actor `glass`): KneelFix and the recorded StoopTend on alternate turns.
- Bench sitter `benchB`: StoolAnkleChin (ankle on knee, chin in hand) and StoolChin among the seated idles. Needs OA1's
  bench at [-4.0, 8.12] (court-scene finds the seat height by a ray; falls back to 0.46).
- Film (`film/cast.ts`): board 4 cheer is mixed (CheerHands, JoyArms, WaveBoth, LaughBelly by place); leaving: every
  other pair starts with ConvWalkA/B; board 5: the waiting town each in their own recorded stance (idle), and at the
  child's laugh some laugh with it (LaughSmall, LaughBelly, LaughBig).
- Licence: `public/kits/LICENSES/cmu-mocap.txt` and a README row. `tools/asset-budgets.json` not touched: assetcheck
  reads GLBs only; the game-loaded clip files are 1.39 MB (crowd 595 KB, talk 370 KB, story 426 KB).

## Zip's candidates (cmu-other, 40 pieces; stage only, not wired into src/zip/**)
Stills `quality/an3/stage-other/sheet-01..08.jpg`, recording `quality/an3/video-other/an3-stage-844x390.webm` (+ marks),
grids `f-startle.jpg`, `f-getup.jpg`. Strongest: BowDeep, BowLow, Startle, StartleJump, Duck, LookAround, GetUpFloor (a
continuous 7.5 s rise from lying), GetUpSit, GetUpKneel, RunStop/JogStop (they travel toward the lens: need in-place or a
root carry before use on Zip), ShrugOpen/ShrugSmall (no clavicles in our 17 bones: the shoulder raise is lost).

## Part 4: on the RTX (844x390, High, muted, ANGLE D3D11 RTX 3060 Laptop)
- Morning court: `quality/an3/morning/` + `quality/an3/video-morning/` (an2-morning): benchB goes SitAnswer ->
  StoolAnkleChin on the bench (seat found 0.51); glass man alternates KneelFix / StoopTend.
- Folk census (`tools/probes/an3-folk.mjs`, `quality/an3/folk*`): cloud ConvA, topknot ConvB, seagreen Waiting, twists
  HandsOnHips, braid WaitIdle all acting. The posed pictures put Zip in front of them: the pair is seen only at distance.
- Film boards 3-5: `quality/an3/film/` + `quality/an3/video-film/film-844x390.webm`, grids coarse.jpg, cheer.jpg.
  Board 4 frames 20.8/27.8/34.8 ms (PM3: 20.8/27.8/41.6).
- Morning time (pm2-time, same build, `cmu=0` switch leaves the folk idles out): with: frames 13.9/20.9/27.8 GPU 8.17
  (another job held 891 MiB at the start) and 13.8/20.8/20.9 GPU 8.77 (idle GPU); without: 7.0/14.0/20.9 GPU 8.05 and
  13.8/14.0/20.9 GPU 7.15. People update 0.8 vs 0.78 ms a frame. PM3's morning GPU 7.76 (brief: 8.4). The median
  frame flips between 7 and 14 ms run to run either way; p90 is 21 with the idles, 14 without: a cost to watch.
- Download added by game-loaded clip files: 1.39 MB (cmu-crowd 595 KB, cmu-talk 370 KB, cmu-story 426 KB);
  cmu-other (2.29 MB) is loaded by the stage only.

## Progress
- Done. Open: rail for RailLean; Zip's candidates to wire (ZC5 / supervisor); miraWave call in first-words-run.ts.
