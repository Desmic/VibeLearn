# Task AN5 notes: the people act the story (22 Mixamo clips, the second Quaternius library)

Brief: `docs/briefs/task-AN5.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 21 Dec 2026.
Checks as the brief says: `npx tsc --noEmit`, `bash tools/build.sh`, the game watched on the RTX, High, muted, at 844x390
and 1920x1080. Astra (AV2: sound) and MT1 (main.ts, finish, late-pass, quality, the city's drawing) work in the same tree.

## Read
Brief; ENVIRONMENT 20 Dec block; TASK-AN3, AN4 notes; DIRECTING; THE-STORY (Loss row); bake-ual.js; bonemaps; clip-library,
body-motion, repertoire, real-people, painted-life, court-scene, first-run, first-words-run (steps and shots),
first-words-court-acting, people-acting, stage-clips.

## Part 1: bake (done)
- bake-ual.js (whole-file path): `nameByFile` (Mixamo calls every clip "mixamo.com": the file's name is the clip's), `cuts`
  (a part of a clip as a clip of its own, loop seams spread as the pieces' path does), `decimals`.
- Mixamo FBX: all but Terrified are skinless on one 65-bone skeleton whose node rest is the T pose (arm dir (1,0,0)); Terrified
  (121 bones, skinned) plays on it by bone name. Map `tools/bonemaps/mixamo-story.json` (reference rest, clampEnd, hipsAnchor
  start, 3 decimals). Report: no hand nearer the trunk than 0.18 m; ankle drops <= 5.4 cm (the sits and kneels).
- Cuts: Terrified 0.3-3.3 (the drop into a cower), TerrifiedHold 3.3-7.7 loop, Cower 10-13.3 (an arm over the head);
  BackAway = Walk Backwards 0-2.6 s (0.85 m back of its 1.26 m); SitTalkM = Sitting Talking 22.7-36 loop (45 s whole).
- Hips: KneelDown ends .32, KneelIdle is another kneel (.38, both knees, upright): not continuous. StandToSitM/SitToStandM
  travel .36 m (anchorEnd / start as meshy-sit).
- UAL2 `tools/bonemaps/ual2.json` (UAL1's map, the GLB's bone names are the same): Watering, PlantSeed, Harvest, RailIdle,
  RailCall, FoldArms, YesNod, NoShake. Left out: Walk_Carry_Loop, LayToIdle, Consume, OverhandThrow (nothing in the court
  carries, lies down, eats or throws).
- Files: public/characters/mixamo-story.json 1,334,379 B (24 clips), ual2-life.json 278,417 B (8 clips).
- Stick sheets (scratch): _scratch_review/an5/bake1/sheets*.

## Part 1: the stage (844x390 done, b1 build; RTX confirmed, 0 page errors, 32 pieces, none missing)
- Sheets quality/an5/stage-844/sheet-01..08.jpg (Mira, Zip, the old man; the elder's robe and Mira's skirt are the cloth test);
  zoom quality/an5/zoom-mira-1.png (Mira in KneelDown/KneelIdle/KneelUp/Terrified/Cower/TerrifiedHold).
- Read well: ReactLook, NervousLook, ShadeEyes, ReachOut, KneelDown, KneelUp, Crying, SadIdle, WaveM, ShrugM, NodYes,
  HeadShake, StandToSitM, SitToStandM, AskHands, Terrified, TerrifiedHold, Cower, BackAway (travels back ~0.85 m),
  SitTalkM (seated in air on the stage: needs a seat), PlantSeed, Harvest, RailIdle/RailCall (lean on a rail: need one),
  FoldArms, YesNod, NoShake. Kneels: Mira's skirt holds (no leg through it at .63/.9); the elder's robe too.
- Weak: KneelIdle is a different, upright kneel from where KneelDown ends (hips .38 vs .32): a visible pop if chained.
  Watering has no can (the hand is empty). PointFwd's point is low and short.
- Dropped (to drop in the rebake): LookFar (a lean with a hand on the head at .37/.63 that reads as pain, not looking far),
  Rejected (a deep bow, nothing in the story calls for it).

## Part 2: the arrival (written, being watched)
- src/people/arrival.ts: ARRIVING (one shared), fearCast(source, list). Roles are data: first-words-court-acting.ts ARRIVAL.
- court-scene.ts (shared): import; fearCast('court') after the sitters; sitTick returns early (after the height) while
  `fear`; the gaze turn and the play(null) skip one acted. painted-life.ts: start on the alarm's rise (the wave of the two
  nearest is skipped then), tick, stop when it falls (idles restored only for those released); no turn for those acted;
  loads mixamoStory + ual2Life on the city level only.
- Probe tools/probes/an5-scene.mjs (an2-scene + the arrival's cast in each row).

## Part 2 watched (b2 build, 844x390, RTX, 0 page errors): quality/an5/warden-844/t*.png, sheets quality/an5/sheet-arrival-844-a/b.jpg
- The arrival's cast log per still (log.json `fear`): everyone with a part starts between 1.8 and 3 s of the scene, nearest
  first; the child runs to the old woman and stands at her side in HandChest while she drops into Terrified and holds it;
  friendA backs off; benchB gets up (SitToStandM) and stares; the rail people cower; strollers turn, one cowers.
- At `take` the court's own emptied turn (SadTurn, AN2) plays on those without a hold: kept (it is the story's moment).
- After `fall` the followers walk out (let go: ARRIVING.letGo); at `after` the rest go back; benchB sits again.
- The recording (VL_VIDEO) only caught the load and the first seconds before the scene (read to 21.5 s): the stills are the evidence.

## Part 3: Mira
- The kneel does not fit the staging: her hands hold the dome from `dome` (25.6) to `fall` (41.8), and the `refuse` shot
  (35.4) frames her standing face at 1.32 m; KneelDown takes 2.8 s and KneelUp 2.8 s, so from `drain` (31.6) she could not
  be down and up again before it. Kept to the brief's fallback: her offer at the rim is now Mixamo's Reaching Out
  (people-acting.ts PEOPLE_CLIP_MOTIONS.offer: held at 0.6 of it, the coded open palms at 0.3 over it). Seen at t046/t050.
- Crying, SadIdle, KneelDown/Idle/Up are baked but not used.

## Part 4: everyday (data: first-words-court-acting.ts; repertoire.ts Piece.carry)
- gardener + Watering (no can), PlantSeed, Harvest; rail + RailIdle, RailCall; seat (floorB): up (SitToStandM, carried),
  ShadeEyes and PointFwd at the bells, down (StandToSitM, carried); floor (floorA): the CMU get-up removed (stays down);
  the pair: HeadShake in the listening, ShrugM in a telling; painted-life: a walker passing one standing (PASS_WAVE, 2.3 m)
  and both wave (WaveM over what they do, 1.4 s), then that walker not for 16-30 s (`root.userData.waves` counts).

## Rebake 2 (06:13): LookFar and Rejected dropped: mixamo-story.json 22 clips, 1,161,623 B (old one kept at
  _scratch_review/an5/mixamo-story-24clips.json). With ual2-life.json 278,417 B: 1,440,040 B added.

## Watching the morning (b2, both sizes: quality/an5/morning-*; sheets quality/an5/morning-844-*.jpg)
- Found: the seated one (floorB, 'topknot') drifted ~1.1 m off the seat over a few up-and-downs (sat behind it in air): the
  repertoire held a once-piece at its end, so body-motion's end-of-clip carry never ran; only the start carry did.
  Fixed: repertoire.ts `hold: !p.carry` (the end carry runs, the next piece follows at once), and painted-life's seatTick
  eases a settled sitter back to their place (2 %/frame). b3, 40 s + 40 s: topknot stays at -5.9,0.9 (log in
  _scratch_review/an5/batch2.log); 1920 stills quality/an5/tree-1920.jpg. (Their getting up was not drawn in that window.)
- Gardener seen Watering and PlantSeed (log); the rail pair seen in RailLean (the UAL2 rail clips not caught in a still).
- A stroller's path ('braid') passes through the seated man's knees at the tree (before AN5: the path is TOWN_FOLK's).

## Timing (an4-time.mjs via pf2look --live 1, 844x390, film=0, RTX, same script, fresh browser each)
- b1 (before: the clip files exist, nothing uses them): people 1.04 ms/frame (22 updates), frames median 13.9 p90 20.9,
  GPU 5.35 ms median.
- b3 (final): people 0.98 ms/frame (19.8 updates), frames median 13.9 p90 20.8, GPU 6.32 ms median. The GPU difference
  is not AN5's: b3 also carries MT1's drawing work built from the shared tree between the two builds.

## Stage at 1920x1080 (b3, RTX, 0 page errors): quality/an5/stage-1920/sheet-01..05.jpg (sheet-04 looked at closely; it
  matches the 844 sheets).

## Done. Report given to the supervisor. Open: Mira's kneel (needs a restaged refuse shot), the unused baked clips
  (KneelDown/Idle/Up, Crying, SadIdle, NodYes, AskHands, FoldArms, YesNod, NoShake: ~0.5 MB could be dropped), a can for
  the waterer, the passing wave not caught in a still.

# Second pass (21 Dec, from the supervisor): the `give` shot, the emptied faces, Mira's mouth, the rare moments seen

## The band on Mira's head: found
- Probe tools/probes/an5-band.mjs (b3, 1920, t 39.2): the lens 0.54 m from her head; her parts are two meshes only (body,
  eyes: opaque, FrontSide); hiding the run's dome removes the band (quality/an5/r2/band-sheet.jpg).
- Cause: the dome (first-words-run.ts stage.dome, r 1.45, centred between Zip and Mira) stood only ~1.35 m high where she
  stands, so its shell passed through her head: its translucent rim lay across her brow, tilting with her head. Seen from
  inside (the old reverse) and from outside (any lens; framing tries in quality/an5/r2/frame-1920-sheet.jpg).
- Fix: r 2.0 (clears her crown by ~.2 m). Also the shell fades where it passes within ~.9 m of the lens (first-run.ts).
  The film's close-ups have no dome, so this cannot appear there.

## The reverse shot
- Was rev [.3, 1.4, -.7]: `back` -.7 put the lens between them. placeShot's `side` now points to the Warden's side; a
  shot may carry `lens` (vertical degrees; the game's own put back on the next shot without one and at the scene's end).
- Six framings tried live at 1920 (an5-frame.mjs); chosen rev [1.2, 1.35, 1.2], at 1.36, lens 26 (two others ran into the
  pink planter in the foreground).

## The emptied faces
- 'eased' (face-rig: smile .4) is set by court-scene while white; but real-people's own emptied face (smile 0) wins while
  emptied. What read as welcome was the body: the arrival's held fear clips (TerrifiedHold's open palms, the child's
  HandChest) were kept through `take`, since the emptied turn (SadTurn) only replaced their own repertoire's clip.
- Fix (real-people.ts): one held by the arrival goes into the emptied turn too; floor sitters (userData.fearFloor, set in
  arrival.ts) stay sitting.

## Mira's mouth: not fixed (a remodel)
- The opening is the `open` shape key: the jaw turns down about a hinge below the lips' line (build_person.py `face`), so
  the gap has two straight edges; the cavity is a flattened ball coloured from one corner of the eye texture (.11,.035,.045).
  Rounding it means reworking the shape key in Blender and re-exporting mira.glb; a warmer inside means repainting that
  corner of the eye texture. Left for a modelling task.

## Hooks for probes
- RealPerson.nextIs(clip): the repertoire's next piece now. window.__vlLife {person(key), wave()} (painted-life):
  `wave` makes every stroller's next wave due; root.userData.lastWave holds the pair.
- an5-scene.mjs --step 1 (with &simlife=1): the clock held and stepped by simulate() to each still's time.

## Second pass: seen (build b5, RTX, High, muted, 0 page errors in every run)
- The give shot before and after: quality/an5/r2/give-before-after-1920.jpg, give-before-after-844.jpg. The 35-45 s strip
  at .5 s, 1920 (stepped clock): quality/an5/r2/strip-1920-35-45.jpg; 844 key stills: strip-844-sheet.jpg. No band in the
  `mira` shot (35.5-38) or the reverse; her place is left empty in frame from 42.5; the people behind her hang emptied.
- The morning (life-844-*.jpg, life-1920-sheet.jpg): floorB stands, sits back down, stays on the seat (root -5.93, .86
  seated; .5 m forward while standing, by the carry); rail2's RailCall (arms up) and RailIdle; passing waves (one by the
  bench, one at the rail). BackAway: chatA put by the stream and by the east rim backed ~1.1 m, feet on the floor (root y
  .13 throughout), into nothing; but the chat's own turning overrode the facing set, so both walks went west, not toward
  the water or the rail. Only friendA is given BackAway in the game (checked in the first pass).
- Timing (an4-time, 844, film=0, same script, fresh browser): b3 people 1.18 ms/frame (22.8 updates), frames median 13.9
  p90 20.9, GPU 5.58; b5 people 0.84 ms/frame (18.5 updates), median 13.9 p90 14.0, GPU 8.85. The GPU rise is not the
  people's: b5 is built from the shared tree with MT1's drawing work in it (the morning has no dome).
