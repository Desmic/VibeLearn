# Task AN2 notes: Meshy's acting clips on our people, mouths, the Warden's clips, people who sit

Brief: `docs/briefs/task-AN2.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Checks as the brief says: `npx tsc --noEmit` clean, `bash tools/build.sh`, the game watched on the RTX (installed
Chrome, ANGLE D3D11 on the RTX 3060 Laptop confirmed in every run), 844x390, High, muted, one window under the game lock.
No flow test, check suite, benchmark or play-test. Nothing generated or downloaded; no Meshy call.

## Read
Brief; ENVIRONMENT 20 Dec block; TASK-AN1-NOTES, TASK-LS1-NOTES (all); MESHY-SETUP sections 2 and 4; DIRECTING.

## Part 1: bake (done)
- `tools/bake-ual.js` (CRLF kept) grew: GLBs with embedded pictures load in Node (`self` and a texture stub that calls
  back); `moreSources` (more clip files on the same rig, a `*` allowed per folder name; a file not there is skipped);
  `reference: "rest"` (the file's nodes as saved are the reference; Meshy's Armature node is turned a quarter about X and
  `skeleton.pose()` stood the skeleton on its back: hips at z 0.88, "up" (0,0,1), hips scale 740); `clampEnd` (a
  one-shot's last frame is its own end: before, `setTime(duration)` on a looping action wrapped to frame 0, so
  StandToSit ended standing); `hipsLift`; `hipsAnchor: "start"` with per-output `anchorEnd` and `inPlace`.
- **The hips question from AN1 settled on real clips:** with the rest as reference the hips scale is 0.8411 (0.74 /
  0.88, Mira's rest hips) and standing clips put the hips at 0.70-0.72 with the ankles 1-2.4 cm under rest: a constant
  `hipsLift` 0.018 brings standing ankles to within 0.6 cm (TalkHands 0.006, Listen 0.001). AN1's "0.18 low" was the
  bind-pose problem above, not a scale one.
- Map `tools/bonemaps/meshy-mixamo.json`. Root travel: Chat and WaveBig began 0.3-0.4 m off the origin (anchored);
  CatchBreath walks 4 m forward and WalkScan 3.4 m (in place), SadTurn 0.3 m.
- Names (the Meshy library's own -> ours): a TalkHands, Listen, Shrug, CheerHands, ScratchHead, Dumbfounded,
  KneelStand, StandToSit, ChairSit, SadTurn; b TalkRight, Chat, Agree, Bow, WaveBig, Idle3, Idle6, BreatheLook,
  WalkLook, SitToStand; c CatchBreath, ChargeCast, MageCast, HappySway, HappyJump, InspectPickUp, TurnLeft, TurnRight,
  WalkScan, SlapReact. (Cheer and Wave renamed: Zip's and the people's procedural Wave/Cheer have those names.)
- Files: `meshy-talk.json` 787,212 B (8), `meshy-sit.json` 377,204 B (4), `meshy-feel.json` 697,538 B (6: CheerHands,
  SadTurn, CatchBreath, SlapReact, HappyJump, BreatheLook), `meshy-other.json` 1,350,871 B (12, stage only). All 30:
  3.21 MB. `people/clip-library.ts`: the four files, `useClipFiles(...)` loads where used; `allClips()` all files.
- Licence: `public/kits/LICENSES/meshy.txt` (the README row is proposed below: README is not mine).

## Part 2: the stage (done)
- `node tools/probes/an1-stage.mjs` (AN1's, `?stage=clips`), RTX, High, 844x390: 120 stills `quality/an2/stage/`
  (clip-<name>-0..3), sheets sheet-01..06 and zoom-1..5 (all looked at); true speed `quality/an2/video/an1-stage-844x390.webm`.
  Stage GPU median 12.4 ms, p90 22.3 ms; 0 page errors.
- All 30 retarget cleanly on Zip, Mira and the old man: upright, feet down, no hand through the body.
- Clean (for us): TalkHands, Listen, Shrug, TalkRight, Chat, Agree, WaveBig, StandToSit, ChairSit, SitToStand,
  KneelStand, CheerHands, SadTurn, CatchBreath (ends hands on knees), SlapReact (mild), HappyJump (big: scaled),
  BreatheLook (subtle), Idle3, Idle6, InspectPickUp. 20 of 30, the same on each body.
- Not for us: MageCast, ChargeCast (game combat casts), HappySway (a dance), ScratchHead and Dumbfounded (cartoon stock),
  WalkLook and WalkScan (in place the legs moonwalk), Bow (formal stock; the elder only, maybe). TurnLeft/TurnRight usable
  only with a root turn under them.
- Fault: Mira's skirt panels push out like boards in deep bends (ChairSit, KneelStand, InspectPickUp, a HappyJump frame):
  AN1's cloth (people/rigs/mira.ts); not fixed here.

## Part 3: mouths (done)
- LS1's hookup applied (tools/probes/ls1-hookup.mjs run on a copy, copied back with each file's line endings; originals
  in `_scratch_review/an2/before-ls1/`): face-rig, guide, main, townsfolk-rig, real-people, zip-v3, warden-figure, first-run.
- Probe `tools/probes/an2-mouths.mjs` (the stage with its own voice: `stageVoice=1`; `stageWho=figure` adds the Warden
  figure behind the row; `--whole 1` full frames). Muted on this PC: judged against the cue track's own timing (each
  picture labelled with the clip time and the cue). Sheets: `quality/an2/mouths*/sheet-*.jpg`.
- Mira: closures on the A cues read as lips together; D opens; rest (X) in the pauses and at the end. One lower tooth
  shows at a corner on the widest D (the model). Gain: PEOPLE_MOUTH open .78 (was more).
- Zip: shapes follow the cues; `press` at .7 and over opened a red gape: capped (ZIP_MOUTH press closed .5, range 0-.5).
  With delight the smile survives speech; at a closure the feeling's open mouth stayed open: zip-v3 now lets the feeling's
  'open' give way to a closure (lipK x (.6 + .4 x closed)). Not re-filmed after that change.
- Warden: his jaw follows the cues (open .32/.44 on E/B, .05 at X) but his porcelain mask has no lips and the jaw's
  turn is at most .09 rad: close up (mouths6) the mask reads as still; what shows is the head moving with Talk.

## Part 4: the Warden's clips (done)
- `src/warden-figure.ts`: a mixer on his loaded model; each frame the bones go back to rest, the clips are laid on, the
  authored acting turns over them (`Joint.endOver`); his arm turns kept at `armsOver` .45 under a clip. Talk (.7, pace .8)
  while he speaks; the spell (SpellEnter, then SpellIdle held; SpellExit when it ends) while he takes, from his acting's
  open >= `takeAt` .95 (the scene's 'take' only; at .85 the offer held a raised hand for half a minute and read as a claim).
  `WARDEN_CLIPS` in warden-figure.ts holds the numbers. Idle, HitChest, Push unused (AN1).
- The arm in the robe: the source (UAL1) holds its right arm 15-28 cm behind the back in Idle and every spell clip
  (`tools/probes/an2-src-hands.mjs` on the source; `an2-warden-arms.mjs` on his bones): the clip's own asymmetry, not the
  map. The map allows no fix, so those clips leave his right arm to the authored open hand (`ownRight`).
- Seen `run=warden` at true speed (`quality/an2/warden/`, video quality/an2/video): Talk shows as the head and shoulders
  moving with the words and both hands open at 'ask'; at the offer the raised hand (since moved to 'take' only).

## Part 5: the clips in the level (done)
- Sitting (court-scene.ts, data in first-words-court-acting.ts COURT_SIT and two new actors benchA/benchB on the bench
  under the breath wall): the seat's height from the place (a ray down onto what is built there: 0.51 m found), the body
  raised or lowered onto it as the hips go down, `carry` in body-motion.ts so a sit begun a step in front ends on the
  seat and standing up ends a step forward without the body jumping (DeadBlend.shift in kit/motion-layers.ts). benchA
  stands and sits as Zip passes; benchB sits and gets up; next pass the other way round. Seen from a fixed lens
  (`quality/an2/bench/`, an2-bench.mjs): the sit reads (bend, hands to thighs, seated on the ledge, feet down).
- Talking pairs (data): the rider tells on TalkHands then Chat (his wave laid at .55 over it); the old woman listens
  (Listen, loop) and nods him on (Agree); friendA listens while holding the breath, then Agree / Shrug on alternate turns;
  friendB answers with TalkRight after the laugh.
- Film board 4 (film/cast.ts): the crowd's cheer on CheerHands (paces varied, the authored CHEER at a third over it; the
  procedural wave removed); the turning away eased over 0.8 s while the first steps are taken (was a cut).
- Mira: `PEOPLE_MESHY.greet` (WaveBig then TalkHands) when the real Mira greets (painted-life.ts); the city level keeps
  her quiet (story.ts `quiet`), so it plays only where her greeting plays. Emptied: any real person whose colour goes
  (`emptyK` > .5) turns round on the spot once, SadTurn at .55, held (real-people.ts); the court lets that turn run under
  the Warden's gaze. Mira herself is never drained in the run (no soul cue) and has ~1 s between her give and the fall:
  no place for it on her yet (see below).
- Zip: start = HappyJump (.7 weight, pace 1.05) at the first made thing (express delight; HitHead too small); `spent` =
  CatchBreath at .7 when the Warden's scene ends ('after' in first-run.ts); `made` = BreatheLook at .8 in the film as he is
  built (56.2 s), then his eyes down to his hands (2.4 s later) until the hand-over. zip-v3 loads the feel file.
- Found and fixed: in the film at true speed an assist in main.ts move() nudged Zip every frame and the film put him back,
  so he jogged on the spot as he was made (and his first breath was cut at once). main.ts move() now does nothing while
  the film plays; the film holds him to the spot. Also a crash in my seat ray (Sprite.raycast needs the camera).

## Part 6: seen (done)
- All on the RTX (ANGLE D3D11, RTX 3060 Laptop), 844x390, High, muted, one window; nvidia-smi before: 293 MiB, 0 %.
  Recordings in `quality/an2/video/`: morning-844x390.webm, warden-scene-1 and -2, film-1-before-fixes, film-2,
  an1-stage. Stills: quality/an2/{morning,bench,warden,warden2,warden3,film,film2,filmzip,mouths*} (beside quality/an1).
- Frame time (the page's own frames): morning median 13.9 ms, p90 27.7, p99 34.8; Warden scene (run=warden, whole)
  median 20.9 ms, p90 34.7, p99 41.7 (first pass 20.7/27.7); film boards 4 and 5 median 20.8 ms, p95 27.8; board 5 has one
  1.6-1.8 s hitch in both film runs (not traced; boards 1-3 have 0.7-0.9 s ones too).
- What reads now: the crowd's cheer (both hands up, each at its own pace) and its turning away; the bench (one bends and
  sits on the ledge, hands to the thighs; the other stands up and steps out); the old woman listening on one hip and
  nodding; Zip's jump of joy at his first kite; Zip bent, hands toward his knees, after the Warden goes; Zip made and
  standing still, breathing, looking round (no longer jogging on the spot); the Warden's open hands and head with his
  words, one palm out while he takes.
- Still stiff: the Warden's mask does not speak (no lips; the jaw turn is invisible) and his right arm only has the
  authored pose; the rider's telling is busy where the authored wave and the clip add; Mira's skirt panels in bends;
  Mira has no emptied moment or greeting in the run; the friends' Agree/Shrug are small at game distance.

## Changes for files that are not mine
- `public/kits/LICENSES/README.md`: add a row for `meshy.txt` (Meshy Pro, customer-owned output, the animation library
  retargeted onto our rigged Mira; files public/characters/meshy-*.json).
- Mira emptied needs a moment in the story (first-words-run.ts / story.ts): between her 'give' and the 'fall' there is
  about 1 s; a SadTurn slowed needs 6-9 s, or a soul cue for her at the drain.

## Next (for whoever resumes)
- Order from the Meshy library (docs/research/meshy-motion-library-20261220.tsv): 33 Chair Sit Idle Male, 307 Sitting
  Answering Questions, 354 Sitting Clap, 60 Walk to Sit, 359 Look Back and Sit, 310 Talk with Left Hand Raised,
  47 Listening Gesture, 338 Short Breathe and Look Around, 3 Arise (Zip made), 271 Wake Up and Look Up.
- The film's board-5 hitch; the Warden's mouth (a lip seam on the mask, or none: a director's call).

## Probes (mine)
an2-src.mjs, an2-src-hands.mjs, an2-warden-arms.mjs, an2-run.sh (the lock), an2-mouths.mjs + an2-mouthsheet.py,
an2-scene.mjs (run=warden / film / morning at true speed), an2-morning.mjs, an2-bench.mjs, an2-filmzip.mjs, an2-filmlive.mjs.
