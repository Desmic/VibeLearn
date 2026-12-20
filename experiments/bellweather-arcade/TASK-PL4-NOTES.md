# Task PL4 notes: the play and the run made one, from the first word to the lab's two lines

Brief: `docs/briefs/task-PL4.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Build, don't test: tsc, build, watch on the RTX at 844x390, muted, one window (lock `_scratch_review/gamelock`,
released as `gamelock-done-<time>-pl4`). Another worker owns `src/warden-figure.ts`, `public/characters/**`.

## Read
- Brief, ENVIRONMENT (20 Dec), DIRECTING, FIRST-LEVEL-BUILD, THE-WHOLE-GAME 2.3-2.7 + row 1 of 3, SC2 and PF3 notes.
- Code: first-run.ts, first-words-run.ts, city/inward-place.ts, city/seal-place.ts, kit/inward-ring.ts, inward-rules.ts,
  worlds/first-words-inward.ts, city/play.ts (lose, sources, problems, fan, pf3 switches), kit/ngram.ts.

## Plan (the brief's order)
1. Order: onCrossed no longer goes to the Gate; the way leads to the pool, then the seal; seal won -> Gate -> lab.
   Mira's pages mark the way. Clear Blossom's signboards/lanterns on this run; Mira's morning lines at the pool.
2. White is matte (play.ts lose / letter-creature whiten).
3. Pool: foresight (lines hang faintly over speakers), ribbon cost, a two-line-order lock with a tempting line.
4. Camera leans in while the ring is open (main.ts hook); ghost size differs by rank.
5. Props: painted things / public models.
6. One natural run by probe, recorded at true speed; seal lost x3; step onto a shoved block.

## Done (code; tsc clean; looked at only where "Seen" says)
- Data: `worlds/first-words-inward.ts` INWARD_WAY now puts the landing, the pool and the seal on three city isles
  (`isles`, drawn by `city/city.ts` freeIsles with no trees/lanterns) joined by two city ribbon bridges (`bridges`, drawn by
  city.ts `bridges()`), and `beyondBridge` (drawn by inward-place once the seal opens). Sand slabs/platforms removed.
  Pool lines rewritten for foresight (solver `tools/probes/pl4-solve.mjs`: 2 / 3 / 3 moves; touch-everything 720/120/60 of 720).
- Order: `first-run.ts` onCrossed no longer goes to the Gate; play api `onSealOpen` -> the run goes to the Gate when he
  walks onto the way on (FIRST_RUN.end.onto) or `end.wait` s after. PLAY_LINES.end bark at the seal removed (the Gate asks).
  At the Gate `clearIsle()` hides Blossom's greybox children except the arch/top/rock, `left-lantern`, `finds`.
  Lab lines: outdoor bed cut (`quiet 1`, music hold 0).
- Mira's pages (PLAY_PAGES in first-words-play.ts; play.ts tickWayPages): a sheet lies where the way goes on once what
  stands before it is done; near it, it lifts and goes ahead.
- AV1 #2: play api `settle(away)` (made things come down, small, behind him and aside); first-run calls it at 'stop',
  and hides the craft/kites/kite lines (`traffic(false)`) for the scene, back at 'after'.
- White is matte: letter-creature whiten -> pale #a8adb8-ish, glow sprite fades out; play whitenObj no emissive.
- Readable: `first-run` `lean` shot (story.ts uses `run.shot ?? run.lean`) while the inward ring is open; ghosts by size
  (rank 0 much larger), dark backing, halo only round rank 0; known beads smaller and dimmer; say line kept shut while the ring is open.
- Foresight: each speaker's next line hangs faintly over it near the pool (gold words met, violet borrowed).
- Made things: `inward-place.ts madeOf` (frog = letter creature; lily = painted flower; boat = painted boat; heron = painted
  bird on legs; fisher = townsperson seated on painted stool with a rod; sleeper = townsperson on painted bench), via
  play `makers` and story's `o.person` exposed as `window.__vlPerson`. Reeds and door stay shapes.
- Seal: pale satin disc like the Warden's ring discs, pale bands for exchanges left, one faint red point, a wide pale
  whitening about it (no violet stone/eye).
- Sound: made things land with sfx.pop, not the success chime; `many` no fanfare.

## Next
- Watch on the RTX: way (pl4-way.mjs), scene with made things (pl4-scene.mjs), pool, seal, gate.
- Seal: two speakers' predictions on distinct arcs; changed last word held large before it sinks. Blocks after loss
  framing (AV1 #4), first kite broadside (AV1 #5). Mira's old morning lines at the pool. Natural run recorded.

- Seal: the word that ended an exchange is held large over it for ~3 s (hold/tickHeld).
- Old morning lines ('Words are up', 'Ha! Mine!', 'Three for me!') off on the city level (story.ts, `!cityLevel`).
- First thing that flies starts 2.2 m higher (against the sky); the town's line after it waits 1.8 s.
- After the loss, letters for a lacked word drop 2.1 m out and to the side away from Mira's page.
- Scene: `settleTick` driven by the run (the play is held at dt 0 during the scene); made things go 5 m to his sides, scale .32.

## Seen
- 10:47 RTX (w1, pf3=inward): three isles and two bridges read as one walk from the court; seal disc visible from the pool.
  Fisher seated on a stool with rod (townsperson), heron a blue painted bird on legs. Pages shown [0,1,2,4].
- 10:47 RTX (s1): settle did not run (play held at dt 0) -> fixed by settleTick; cloud/star still in the low shot then.
- 10:58 RTX (p1): lean works (camera low behind him, ribbon words big and readable, ghost 'frog' large). Previews tiny
  (fixed: .3 m, scaled by distance). Reeds near the lens in some leans. A wrong move (heron between boat and reed) poisons
  lock 3 as designed: 'night' brightest though unusable; dawn needs the fisher heard 3 times. Frame time at the pool
  (rAF, high, 844x390): median 6.90 ms, p95 7.10 ms. Seal: pale disc with pale bands, door, sleeper seated on painted bench.
- 10:58 RTX (s2): made things settled low but behind him = in front of the low lens (fixed: to his sides). A pink/purple
  translucent shape in front of the Warden's face in the 'him' shot (blossom canopy or his figure; not my file).
- 10:20 RTX (pl4-look0, pf3=inward, before the isles): the way after the gap was plain sand discs floating; primitives; say strip over the pool.
- 10:24 RTX (pl4-gate0, run=gate): old signboards, lanterns, robot face, purple view, compass disc at the Gate.
- 11:10 RTX (p2, pool + seal by probe): all three locks open by reading (lily->frog 2 moves; boat,reed->home 3; fisher,frog->dawn 3).
  A wrong move (heron between) costs: 'home' faded, and lock 3 needed the fisher 3 times. Seal: E1 lost once (took 'frog'),
  E1 won by the door, E2 'rest', E3 the door twice -> won; seal sank; the hard-light bridge on drawn; Zip walked onto it.
  Seal ghosts were tiny (now .7 m on an arc over the disc); held word now 1.05 m. Lean side 2.6 west (ship still in view at 1.4).
- 11:20 run1 (live): walkTo is cleared after simulate() -> Zip never moved. Probe now steers by w/a/s/d presses.
- 11:30 run2 (live, keys): scene clean of made things (low, give shots: nothing in front of him). Page never read (it is read
  by stepping onto it; probe now walks to `page.at`), so the dark held him; blocks fell toward the lens (fixed: away from camera).
- Coordinator (WD1): `W?.speak(s.sec)` on his lines; shots.him look y 6.6. Applied.
- 11:55 run4 (live, true speed, keys + taps): WHOLE RUN first word -> lab lines in 323 s. Play 0-38 s (kite, bigger, lantern,
  many, page loose, bird catches it), scene 42-99 s, control back, page read (stepping on it), dark+door+gap solved, crossed
  ~160 s, pool solved 218 s, seal won 282 s (E1 lost once), Gate 292 s (old boards/lanterns gone; its own face stays: it
  speaks), lab card 314 s, outdoor bed cut. Video: quality/pl4/video/page@c0695a...webm; stills quality/pl4/r1-*.png.
  Probe shortcuts that remain: inward.touch / sayGhost by API (a tap on the thing or ghost does the same) and some key walks
  near the pool rim did not arrive (camera-relative steering against the lean camera): touches were made from 2-4 m.
- Still seen: a translucent pink/purple shape over his mask in the 'him' shot (not the play's things: they are 5 m aside;
  the limits previews are now closed at 'stop'); diagnosing with tools/probes/pl4-him.mjs.
- 12:20 pl4-him (diagnosis): the shape over his mask is a wide flat translucent ellipse at his head height (pink/green
  inside). Nothing's origin lies within 1.6 m of the lens->mask line; hiding play / dream-made / court-scene by name between
  frames did not change the still (the hide may not take before the capture redraw). Open; next: hide by material in a
  live frame, or ask WD1 whether the new figure has a brim/halo.

## Next (open)
- The shape over his mask in the 'him' shot (above). Lean camera: the great ship is still in some pool/seal frames.
- Pool by walking: key-steering against the lean camera did not reach some speakers; the touches were made from 2-4 m.
- AV1 #4 rest (a block settling under his foot; the recovered word flying page->fan), #5 crossing readability (boat/kite).
- Reeds and door are still shapes; the seal's isle has a stump in the middle of the walk (the isle model's own).
