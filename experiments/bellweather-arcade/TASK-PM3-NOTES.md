# Task PM3 notes: the child as a real person, casting that does not repeat, ten more clips

Brief: `docs/briefs/task-PM3.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Checks as the brief says: `npx tsc --noEmit`, `bash tools/build.sh`, the game watched on the RTX, 844x390, High, muted.

## Read
Brief; ENVIRONMENT 20 Dec block; TASK-PM2-NOTES, TASK-AN2-NOTES; DIRECTING; build_meshy_person.py, real-people.ts,
town-people.ts, people-acting.ts, body-motion.ts, court-scene.ts, first-words-court-acting.ts, painted-life.ts,
film/cast.ts, first-words-film.ts, bake-ual.js, meshy-mixamo.json, clip-library.ts.

## Where the children are (seeds)
- 73: the kid at the outlook by the neighbours (story.ts MORNING_FOLK, root scaled .66 by story.ts: not mine)
- 115: the court child by the rider and the old woman (court acting, scale .64)
- 207: the film's child who ties the scarf (board 5, scale .64)
All three were the body kit's (TOWN_CAST.kit / no COURT_CAST entry).

## Part 1: the child (in progress)
- Measured the head on front Blender renders (0.3 m and 0.12 m across, 1000 px): eyes x -.0402/.0418, z 1.0083,
  half .0185 x .0097; brow 1.045; the painted smile: middle z .9618, at x ±.036 z .9668 (the line runs on to ±.048);
  chin .918. Source: 20,000 tris, 1.15 m, 66 joints, all four fingers.
- PEOPLE['child'] in build_meshy_person.py: 11,000 tris, slit (lips part).

## Next
Build child; game: CHILD cast (sizes .85-1.05, tints, pace); casting rules; ten clips; recordings; frame time.

## Progress (20 Dec, evening)
- Part 1 done: child.glb 13,507 tris, 644,584 B, 21 bones, 6 face shapes; face does blink (lid band), smile/beam, open
  (lens-shaped lip parting along the painted line, lipFlood + lipTaper), press, brows. In game: court child 115 (tint 10,
  .9), outlook kid 73 (tint 9, 1.05), film scarf child 207 (sheet's own colours), film crowd children 301/308/312.
  Pictures quality/pm3/faces (sheet.jpg, zoom.jpg). Weak: lid corners a little jagged; at game distance fine.
- Part 2 done: CASTING data + solver in town-people.ts; window.__vlCasting; probe tools/probes/pm3-cast.mjs:
  morning 12 views, 1 fault (wake view: rider + glass man's... second old man far = tuner at 41 m; counted) -> fixed by
  data? (see report). Film crowd solved with no faults.
- Part 3: anim-mira-d baked (meshy-mixamo.json: talk +TalkLeft, sit +ChairSitF SitAnswer SitClap WalkToSit LookBackSit,
  feel +BreatheShort Arise WakeLookUp ThoughtWalk); old clips byte-identical. Stage quality/pm3/stage, video
  quality/pm3/stage-video. Verdicts: ChairSitF, SitAnswer, SitClap, LookBackSit, TalkLeft, BreatheShort clean;
  ThoughtWalk clean (in place, driven along a path); WalkToSit usable with a fix (approach from 1.5 m straight behind
  the seat: needs open ground behind it); Arise usable only for someone on the ground (lying to standing in 1.8 s);
  WakeLookUp not for us (lies on the back throughout).
  Wired: court bench pair (court-scene.ts sitters: idles in turn, per-clip seated hips COURT_SIT.seatedHips; benchA
  sits with LookBackSit, then ChairSitF/SitClap; benchB SitAnswer/ChairSit/SitClap); stroller 2 walks with
  ThoughtWalk (FOLK_CAST walk). Zip board 5: Arise tried (`&made=arise`, film/cast.ts) -> lurches into the child;
  AN2's BreatheLook kept.
- Part 4 (before the six younger people): film video quality/pm3/video/film-844x390.webm, morning
  quality/pm3/video/morning-844x390.webm, Arise trial film-made-arise-844x390.webm.
  Time (nvidia-smi 293 MiB 0 % before each): morning 7.1/14.0/20.9 ms, GPU 7.76 (23 real skinned);
  board 4 20.8/27.8/41.6, GPU 11.52 (41 real skinned). PM2: 13.9/20.9/21.0 GPU 9.66; 20.8/27.8/41.8 GPU 12.06.
- Supervisor addition: six younger townspeople (twists, braid, topknot, cloud, seagreen, tails) to build and cast,
  then re-time with all eleven.

## The six younger townspeople (supervisor's addition, 20 Dec evening)
- build_meshy_person.py PEOPLE twists, braid, topknot, cloud, seagreen, tails (8.2k budget, lips part with lipFlood +
  lipTaper, lidRows 9, lidBand, lidNormals); faces measured on front renders 0.3 m across.
  twists 9,736 tris 573,660 B; braid 9,843 / 617,916; topknot 9,662 / 609,052; cloud 9,592 / 658,108;
  seagreen 10,049 / 611,036; tails 9,779 / 699,836; all 21 bones, 2 textures (1024 WebP), Meshy XMP carried.
  Faces: blink, smile, open (a dark lens between the lips; topknot under the moustache), press, brows. Close up the
  closed lid reads darker than the skin (lash band) — fine at game distance.
- real-people.ts: YoungWho / YOUNG_WHO, rigs registered. town-people.ts: CLOTH_HUES measured for the six; CASTING.perShot 2,
  crowd = six + weaver/gardener/baker (older cost 1.5x) + child; youngSizes .95-1.05; folk: chatA cloud, chatB topknot,
  view seagreen, canopy twists, reader braid 1.05, stroll1 braid t7 .95, stroll2 tails (ThoughtWalk), stroll3 twists t3 .95;
  unnamed seeds fall to the six (no old men). Court parts unchanged. Morning probe: 0 faults in 12 views (kiter once,
  tuner never). Film: a face 3x in the wide frames at 34.5 (cloud), 45 (baker, weaver, gardener), 51 (braid, tails, cloud).
- Licence (meshy.txt), budgets, people README updated.
- Seen: quality/pm3/video/film-eleven-844x390.webm, morning-eleven-844x390.webm; stills quality/pm3/film11, morning11,
  cast-morning (sheet-eleven.jpg). Morning walk frames 13.8/20.9/34.8.
- Time with all eleven (nvidia-smi 273-281 MiB 0 % before each; pm2-time.mjs, two runs each):
  morning 13.9/20.8/20.9 ms, GPU 8.42 and 8.27 (PM2 9.66; PM3 before the six 7.76); board 4 20.8/20.9/34.7 ms,
  GPU 11.45 and 11.61 (PM2 12.06; before the six 11.52). Within 1 ms of PM2: nothing cut.
- Done. Open: wide film frames of the whole town show a face 3 times; more models needed (see report).
