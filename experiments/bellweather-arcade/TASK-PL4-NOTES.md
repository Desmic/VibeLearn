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

## Round 2 (20 Dec, afternoon)

Brief: the coordinator's round-2 message (7 items) plus 3 added after PM1 (Mira's reverse shot, the dome's wash, a frame
time read at his arrival). Pictures quality/pl4/r2-*.

### Done in code (watch status in "Seen")
- 1 the shape over his mask: it was the court garden's stone (half-garden 'garden-stone', its grown arches seen from below)
  with its leaves and a lift envelope. Found by pl4-him4.mjs: each top-level part moved off the camera's layer in turn in a
  held frame, then the same inside half-garden (raycasts and .visible hides had found nothing: merged and instanced draws,
  and code that resets .visible). Fix (first-run.ts): during the 'low' and 'him' shots garden-stone and garden-leaf are
  hidden (upShot), the envelopes for the whole scene (trafficNames); back at 'after'.
- 2 seal: a flat pale face (a sphere cap pressed to .16 along its axis, facing +z, the way he comes), a raised rim torus,
  a back plate, one small faint red point and the dull red eye in front of the face; satin emissive .38 so it reads pale.
- 3 AV1 #4: letter-blocks `press(x,z)`: the block he steps up onto squashes and sinks a little and springs back (.55 s).
  The word got back from the page rises off it large (.46 m, dark backing), hangs 1.2 s where it can be read, then goes
  into him (his "got it" line waits 2.4 s for it). AV1 #5: a ridden thing eases down so its radius is at most ~1.15 m while
  he rides; on landing it lifts off 2.6 m to one side and away from the lens (flying ones 2.2 m up).
- 4 lean: eases off while he walks (speed > .6 m/s) and comes back after .7 s still (F.lean.walk/still): the joystick
  steers against the ordinary camera. Seal isle moved back to z -48.4 (scale .8) so its stump stands behind the seal;
  bridge 2 now to -42.6, the bridge on from -54.4, the Gate trigger at -55.2, the last way page at -55.6, bounds -66.
- 6 play.hush(on): story's tick sets it while a held lens is on (city level; not the lean): source word tags, their
  drifting copies, the '?' marks and the fan stand down, and come back after.
- 8 Mira's reverse: shots.reverse { rev: [.45, 1.45, .85] } from just behind Zip's shoulder to her face, at 'give'; 'fall'
  no longer cuts (the reverse holds while she steps out of the dome); a new step 'out' at 44.6 s cuts to 'goes'.
- 9 dome: the near shell (front faces) draws at .18 and its cell glow only toward the rim, so it no longer washes their
  faces; the glow stays behind and round them.

### Gate (item 7, not rebuilt)
Old dressing still showing on Blossom at the end: the green meadow ground and rock (the greybox's first two children), the
old trees (fade y1 3.2) and the box hedges (width 8), the arch art 'gate-arch' with its ivy and flowers, the arch's face
(island.ts gateGrp 'face' group at y 3.05, the robot face that speaks), the green glowing mote by the arch, and the
compass/landing disc. Cheapest change that makes it belong: do not go back to Blossom at all. The hard-light bridge past
the seal already leads on; end it at one of the city's own free isles (same palette, lit like the way) and make the Gate
there out of his ring's language: two of the pale discs on their rims as an arch, with the lab's two lines over it. That
is one new small group in first-run's toGate (reusing WARDEN_RING's colours) and a teleport target change, no new art.
If Blossom must stay: hide the face group and the mote too, and recolour the meadow material toward the city's paving.

### Added after PM1, FL1, ZC4 (coordinator)
- 8/9 above. 11 film: story.start() plays `__vlFilm` and starts the run in its onDone (`film=0` or `run=` skip it).
- 12 lab: after the Gate's answer and the black veil, `__vlLab.play()` (`lab=0` keeps the old text); `__vlRun.labDone`.
- 13 faces: through `window.__vlZipV3.express` (main.ts already puts v3 there; no main.ts change): joke at 'joke', null at
  'either'; the loss: 1.2 s into 'either' feel('sad') and a near face-on lens (1.25 m, 2.2 s, first-run faceShot); first
  making: play.onFirstMade -> delight .35 + the same near lens 2.2 s, null after 3 s; seal: effort .4 each exchange, null
  at its end; resolve .6 1.5 s after the seal opens.

### Seen
- 16:50 r2-run1 (RTX, live, keys, film not yet wired): 'him' shot clean, his mask whole (r2-04). Frame time at his arrival
  with Mira loaded: median 6.9 ms, p90 7.0, p99 7.1 (235 frames; PM1 read 17/27.6). Seal reads as a flat pale disc with
  rim and red point, facing him (r2-33). Dome no longer washes faces from outside (r2-08..10). Mira's reverse from 2.5 m
  was too far: moved in (rev [.3,1.4,-.7]). Pool: the probe's straight-line walking cannot go through the water; touches
  made from the rim. The great red-sailed ship fills the right of the seal frames and the left of the pool lean.
- 17:40 r2-run2 (film in front, recorded quality/pl4/video-r2): film 78 s, hand-over frames a/b 0.3 s apart identical in
  framing: no jump seen (r2b-10..12). First making's near face shot works (r2b-13, Zip face-on). Reverse now close on
  Mira's face, eyes toward Zip, but the lens sat inside the dome and its shell washed half the frame cyan (fixed: shell at
  .12 while the lens is inside). The probe got stuck on the pool's far rim (straight-line walking), so the seal, Gate and
  lab were not reached in this run; block step-up not achieved by the probe; the page's word not caught on the stills.
- 14:19 r2-run3 (RTX 3060 ANGLE D3D11, 844x390, High, muted, live, keys + taps; recorded
  quality/pl4/video-r2c/page@b5c829...webm; stills quality/pl4/r2c-*): THE WHOLE LEVEL, film to lab shot, 444 s.
  Film 63 s (probe waited it out), hand-over frames a/b/c: no jump. First making: near face-on lens on Zip (r2c-13).
  Scene: 'him' clean (mask whole); frame time at his arrival median 6.9 / p90 7.0 / p99 7.1 ms. Reverse on Mira: her face
  large, eyes to Zip, no dome wash (r2c-21/22); 'fall' leaves the empty bed in frame. Page: the word 'kite' rises and hangs
  over the page, readable but small at play distance (r2c-30/31). Crossing by stepping stones: Zip readable. Pool solved by
  walking round the rim with keys (no stuck walks; the lean eases off while he walks). Seal lost on purpose (3 threats):
  set back on the bridge, 'frog' and 'boat' lying violet on the way, walked over, both back in his words (r2c-47..50);
  then won (E1 door, E2 rest, E3 door twice), sank, the way on, Gate (old meadow and arch face), the Gate's question and
  Zip's answer, then the lab shot: the monitor with his ring and the two names, Gus and Pim's lines (r2c-57..64).
- Not watched: the block giving under his foot (the probe never got him up onto a block), a boat or kite ride crossing
  (this run crossed by stones), Zip's named faces close (only the first-making framing was seen, at body scale).
- The great red 'ship' is the flight school's wind catchers (city/flight-school.ts, 'Flight school', Painting 34's
  building), not a kite: kit:kite hiding did nothing (r2k-*). Now the school is put off the camera's layer while his ring
  is open; watching (r2s-*).
- 15:05 r2s (pool+seal probe, RTX): the flight school is out of every pool and seal frame (r2s-a..u) and back once the
  seal has opened (r2s-v/w).

## Next (open after round 2)
- The block giving under his foot is built (letter-blocks press) but not watched: the probe never stepped him onto one.
- A boat/kite ride crossing (size cap while riding, lift aside on landing) is built but not watched.
- Zip's named faces: wired, but only the first making's near lens was seen, and at body scale (the face itself not read).
- The lying words after a lost seal are small (.3 m violet); the page's word is readable but small at play distance.
- The seal isle's dirt top still shows a dark jagged prop near the way on; the Gate is still the old meadow (see Gate).
- main.ts got no zipExpress option: my files call window.__vlZipV3.express directly.
