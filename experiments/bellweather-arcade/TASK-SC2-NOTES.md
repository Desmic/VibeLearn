# Task SC2 notes: the first level's spine, and the Warden restaged to painting 41

Brief: `docs/briefs/task-SC2.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026. Tree at 27c2de3.
Build, don't test: tsc, build, watch on the RTX at 844x390, muted, one window (lock `_scratch_review/gamelock`).

## Read
- Brief; SC1 notes (all); PF2 notes; ENVIRONMENT 20 Dec block; DIRECTING; FIRST-LEVEL-BUILD; THE-WHOLE-GAME 3 and 4.3 row 1.
- Pictures: painting 41, the Warden crop, merge1 b-t19/b-t29, sc1 b-t12, sc1 a-woman-close2.

## Plan (the brief's order)
1. One run: city level starts at the hand-over (Zip at the pool, the say line open); the old meet/attack beats do not show;
   the Warden comes on page caught + next making, or at 4.5 min; scene; part 3 with control.
2. Warden figure rebuilt toward the crop.
3. Shots: low behind the crowd; faces from the front; Zip + Mira keep colour.
4. Zip's joke (line + act), "You do not know either.", Mira lets the dome fall and goes; 2-3 followers stay pale.
5. After: quiet; part 3; onCrossed -> the Gate "What are you after?" / "I'll let you know."; lab lines on dark.
6. Clear old labels/plates/toasts/goal lines from this run.

## Done (20 Dec)
- New story files: `src/first-run.ts` (the run's director: start at the pool with the line open, part 1, when the Warden
  comes, the scene's steps and shots, after, the Gate, the lab lines) and `src/worlds/first-words-run.ts` (its data:
  marks, timings, shots, glyph words, Gate and lab lines). Debug: `window.__vlRun` {phase, step, caught, come(), gate()}.
  URL: `run=warden` (he comes 2 s in), `run=gate` (straight to the Gate), `run=0` (old beats).
- `story.ts`: on the city level (not `play=old`, no `beat=`) the run replaces the old beats: beat 'run', no meeting, no
  old attack, no goal lines, no lab panel card; the old ship does not carry the court Warden. Old beats kept for `run=0`.
- `main.ts`: the play's dream is held (dt 0) during the scene, so her making stops half-formed; shots with `raw` skip
  `clearShotLens` and `seeSubject` (this is why SC1's low-shot offsets changed nothing: those two plus story `frame()`
  moved the lens off the crowd); `tickWardenScene` reads `story.runScene` (quiet, hush, after, gaze, follow; the drain's
  keep ellipse is the projected box of Zip + Mira + her dome).
- `warden-figure.ts` rebuilt toward painting 41 (H = 14 m, out over the lake at z 17.5): folded robe with a few red lines,
  hood open at the front, pale mask with closed eyes bowed aside, dark lens cluster with red glints behind, long arms
  with sleeves, big open hands palms up (4 fingers x 3 joints + thumb), ring of 3 disc bands (merged geometry). Acting:
  slow breath and sway, head bowed, hands open heavily (`act(open, bow)`).
- `court-scene.ts`: `gaze()` (all turn to him), `follow()` (glass and friendB walk after him and stay pale).
- Zip's joke: "Hang on. I had it a minute ago." (pats himself down, looks round his feet as for lost keys); silent.
- Mira: no hat on the city level (`painted-life.ts`); she raises her dome (fresnel hemisphere), refuses, lets it fall,
  walks to the rim and is gone in his light.
- Probe `sc1shot.mjs --scene run` (stills with `--steps`, recording with `--vsteps`), `--scene map` (walk grid).

## Next
- Faces: words lift as pale glyphs, but the faces themselves do not visibly ease or empty (needs face-material change).
- Warden: fingers do not read at distance (hands read as spoons); mask small in the hood; ring reads a little dartboard.
- The player's own whitened thing may stand in the 'goes' shot (it is placed in front of Zip by play.lose()).
- Play worker (not mine, `src/city/play.ts`): `lose()` whitens the newest thing with emissive letters that bloom into
  bright white blobs in the court after the scene; suggested: whiten to matte (`whiten` intensity ~0.3, no bloom).

- Gate and lab ending: built and watched (`run=gate`): white veil, Zip at the Blossom gate, "What are you after?" /
  "I'll let you know.", black, Gus and Pim's lines. The veil is driven by the run's clock (CSS transitions did not run in
  capture mode). The isle still carries old dressing (signboards with icons, lanterns): not cleared, outside the court.
- Not yet watched end to end: part 3 -> `onCrossed` -> Gate on a natural run (needs a player solving the third problem).

## Seen (RTX 3060, 844x390, High)
- Recording `quality/sc2/video/sc2-run-first-word-to-loss-844x390.webm` (112 s): first word "a big red kite" at the
  pool, the page loosed, the kite catches it ("It went and got it."), she starts "bir..." and he comes; the whole scene;
  after, the page at Zip's feet, "...I can't. There's nothing in me." Natural trigger, no forcing.
- After the scene the play's whitened things (`lose()`) glow as bright white blobs that bloom across the court
  (quality/sc2/after: hiding the play root removes them). Play worker's file; whiten matte instead.

- Pre-change: lab panel card, "Sunward approach" place name, goal "catch 'bloom'" on the city start. After: none of these;
  the say line opens at the pool; no page errors.
- Low shot now from behind the crowd looking up at him; him towering with the ring behind; 'goes' shot Zip and Mira
  under him. GPU frame time in the Warden's shots: median 13-19 ms, p90 14-27 ms (High, DPR 1).
