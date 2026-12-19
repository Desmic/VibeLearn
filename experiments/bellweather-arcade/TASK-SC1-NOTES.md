# Task SC1 notes: the court as two directed scenes (the morning; he comes)

Brief: `docs/briefs/task-SC1.md`. Worker: Opus, on Desmic's PC, 20 Dec 2026. Tree at a8183e8 (clean src at start).

## Read
- Brief; DIRECTING.md; THE-STORY sections 0-4 (section 4 whole); OPENING-STORYBOARD (all, boards 4 and 7);
  ENVIRONMENT.md 20 Dec block; TASK-WC1, GC1, ZC1 notes; paintings 39, 40, 41; sheets 50, 51.
- Code read: painted-life.ts, townsfolk-rig.ts, kit/face-rig.ts, kit/body-extras.ts, worlds/bellweather-folk.ts,
  first-words-pursuits.ts, first-words-opening.ts, kit/soundscape.ts, portal/hall.ts (buildWardenFigure),
  portal/warden-portal.ts, story.ts (attack film, case steps, shot()), main.ts camera (cameraUpdateInner),
  kit/finish.ts, painted.ts (post stack), zip/zip-motion.ts, worlds/zip-v3-feelings.ts, dream.ts (cityDelivery).

## Plan (scene A first, then B)
A1 kit/close-in.ts (camera comes in when Zip stops near a person) + kit/lens-focus.ts (soften away from focus;
   later the drain from the edges) + main.ts blend after the follow camera.
A2 kit/acting.ts (performance player) + worlds/first-words-court-acting.ts (five performances, data) +
   src/court-scene.ts (the actors, the glass flowers, ticks) + townsfolk-rig hooks (pose layer, head scale, soul).
A3 Zip acts: head + chest turn, patterns from the actor's cues, calm quieter, scarf settles.
A4 per-person sound (soundscape focus) .
A5 kindness: dream cityDelivery passes the made object; the near actor takes it.
B  Warden figure from hall.ts in place of the ship on the city level, ring, open hands, threads, glyph white,
   colour from the edges, camera, sound going quiet.

## Coordinator, mid-task (20 Dec)
- One game window on the PC, shared with the word-play worker (wt-play): `mkdir _scratch_review/gamelock` before
  opening any browser, release by `mv` to `gamelock-done-<time>`, hold at most ~3 min.
- Scene B: the other worker supplies one function (freeze and whiten what the player is making, take Zip's words,
  leave Mira's page at his feet). Stage one clear moment where it is called and name the place here.
- Story shape (docs/PLAY-FIRST.md, 20 Dec): the Warden interrupts the player's own making, asks his question, Zip
  answers with a joke, then he takes the town's voices and with them Zip's words, and Mira is gone with him.

## 20 Dec steer (supervisor, after a fresh-eyes review; DIRECTING.md "Each has its own look", rule 2; THE-WHOLE-GAME.md 1, 4.3 row 1)
1. No thread lines in the story's scenes (fine bright lines and beads belong to the play). What Zip feels of a person
   shows on his own body (their pattern rising in his patterns, ring colour and pulse, scarf) and in the scene's light
   and sound leaning with it.
2. The Warden takes words as pale glyphs lifting off people, colour leaving, things going quiet. Not threads. The
   crowd's colour may lean toward him a little, as grass leans.
3. The close-up comes only when the player STOPS AND STAYS by a person (~1 s of stillness), never on slowing or
   walking past (the other worker's play catches words in passing).
4. After the Warden leaves, two or three people who went with his offer by choice stay pale, at ease, making nothing,
   away from the middle, visible afterwards. Zip's feeling must read at play distance at 844x390: ring colour and
   pulse, pattern across the whole body, scarf.
Unchanged: the Warden is painting 41's figure (pale, calm, exhausted; never black, spired or purple).

## Done
- Scene A: kit/acting.ts (performance player), kit/close-in.ts (film comes in on a stop that stays ~1 s; lens on their
  face side, chosen once per approach by clearance; the subject never fades: occluders' shotSubject), kit/lens-focus.ts
  (soften round a face; drain from the edges with a keep) in painted.ts before the finish; kit/soundscape.ts `person`
  (hum / breath / work, the court's ambience and music narrowing) and `quiet` (birds, chimes, water, wind, music, then
  one held note); townsfolk-rig: acting hook over the clips, every bone kept by poseBase, head 1.12, `soul(white, drain)`
  per-person shader state (glyph/seam white; colour gone); face-rig addFeelings. Data: worlds/first-words-court-acting.ts
  (six actors: glass-flower man, two friends, rider back from the wall of water, child, old woman); pursuits seeds
  111-116. src/court-scene.ts builds and ticks them, Zip turns head and chest, patterns answer the actor's cue, scarf
  settles (his breeze drops). Kindness: main.ts cityDelivery hands the made thing to court.offer: nearest person looks,
  laughs, keeps a copy in their hands. Calm patterns quieter (zip-v3-feelings calm).
- Scene B: src/warden-figure.ts (painting 41 figure in code, ring of discs with red points), story.ts on the city level:
  no ship/eye/beam/face, he stands out over the sea; glyphs lift off people to his hands (no streams); low shot behind
  the crowd looking up (ATTACK_CASE.shot.low, id 20), the faces shot brought in; painted-life folk' signs go white as they
  still; main.ts tickWardenScene: quiet, court hush, edge drain keeping Zip+Mira, after: glass + friendB stay pale.
- The other worker's call point: story.ts tradeDo('drain') on the city level calls `window.__vlWardenTakesWords?.()` once.
- play-local.cmd: city level is the default start (`old` arg: the old court).
- Probe: tools/probes/sc1shot.mjs (--scene a|b, --kind <actor> --story 1 for kindness, --video dir).

## Next
- Pictures to quality/sc1 (844x390 and 1920x1080), recordings, final report.
- Not done: Zip's joke answer (needs a new voiced line and the play worker's interrupt); Mira stepping across Zip is the
  existing shot; hands open/close (no finger bones).

## Seen (RTX 3060, ANGLE D3D11, High, muted; pictures and recordings in quality/sc1/)
- A: six actors placed and acting; close-in fires on a stop for all six (friendA's stop picks friendB); background soft,
  face kept. GPU ms 844x390: wide 10.3 median, close 3.1; 1920x1080: wide 14.8, close 12.6. Short of the picture:
  faces small and toy-like at the close, Zip's back fills a third of the frame; hands do not open (no finger bones);
  the kindness keep-in-hands was not seen in a picture this round.
- B: pale figure with the disc ring and red points out over the sea, arms open, glyph words lifting toward him, the
  court greyed from the edges with Mira's dome and Zip keeping colour; Mira greys too (keep ellipse too small). GPU ms
  844x390: wide 13.1, close 19.8; 1920x1080: wide 9.1, close 18.8. Short of 41: figure reads as a plain white cone with
  a ball head (no robe folds, no face read at this distance); the "low behind the crowd" shot did not change on screen
  after the new offsets (frame() keeps the old offsets or Zip blocks; not traced); the faces shot is now in on the crowd
  by the rail but on their backs and sides.
