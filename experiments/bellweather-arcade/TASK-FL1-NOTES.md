# Task FL1 notes: the opening film (boards 1 to 5) and the lab's last shot

Brief: `docs/briefs/task-FL1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Build, don't test: tsc, build, watch on the RTX at 844x390, muted, one window (lock `_scratch_review/gamelock`).

## Read
- Brief; OPENING-STORYBOARD (draft 4: film hands over at board 6); DIRECTING; THE-STORY 0; FIRST-LEVEL-BUILD rows 0, 19-20;
  SC2 and SN1 notes; first-run.ts; main.ts camera/step/__arcade; story.ts shot/start/__vlLab.
- Pictures: sheets 50, 51; paintings 34, 39; quality/wd1/run-t005.

## Files (all new, mine)
- `src/opening-film.ts` runner: clock, lens (wraps `__vlMood.tick`, so the lens is set after the game's camera and before
  the sky, cloud sea and draw), board 1 text/black, iris + mist, dawn mood, hand-over blend into the game's own lens,
  input held, tap after 2.5 s skips to the hand-over. `window.__vlFilm` {play, skip, onDone, t, board, seek, lakeWall}.
- `src/worlds/first-words-film.ts` data: FILM (lab lines, sky, lake wall, cast, shots) and LAB_END (the last shot).
- `src/film/track.ts` (Catmull-Rom lens keys), `src/film/film-sound.ts` (synth room, key, sung sky, glass words, gather),
  `src/film/set-pieces.ts` (vine bridge, carriers, glass tower), `src/film/gathering.ts` (light into Zip, feet first, clip
  plane, ring late), `src/film/cast.ts` (boards 3-5 people and pieces, seekable).
- `src/kit/lake-wall.ts`: the lake bent up as a wall of water (one shader-bent sheet, far shore as 2 instanced meshes, rider
  sails, wakes in the sheet). Drawn at the far plane right after the sky (render order -5, no depth write), so all the
  world draws over it. ~4 draws, ~25k tris.
- `src/lab-scene.ts`: the lab's last shot: a closed dim room put at y 3200 (the game's world hidden for the shot), a monitor
  with the ring (own beads glow, borrowed ones lit from outside), two names (ZIP run 15, WARDEN run 14), the run's own two
  lines (FIRST_RUN.end.lab) in the lab's plain face. `?lab=1`, `window.__vlLab.play()`, `__vlLab.onDone`.
- Probes `tools/probes/fl1-look.mjs`, `tools/probes/fl1-film.mjs` (`--lab 1`, `--live`, `--at`, `--views`).

## Done
1. Runner, board 1, board 2 (+ lake wall), boards 3-5, hand-over, lab shot: built; tsc clean.
2. Stills on the RTX: quality/fl1/stills1..6, quality/fl1/lab1-2 (seeked, capture mode). True speed: quality/fl1/live1-2,
   lablive1-2, recordings quality/fl1/video*/ (webm, muted, 844x390, High).

## Seen (be hard): true speed, RTX 3060, High, 844x390, muted (quality/fl1/live2, video2/*.webm; lab: lablive2, video-lab2)
Film 59 s + 1.8 s hand-over; tap after 2.5 s skips to the hand-over. Lab shot 12.8 s.
- Board 1 (0-6.9 s): GUS/PIM/GUS in plain mono on black, room tone, key. Gets it: people judging what they made.
- Board 2 (6.9-19): point of light opens into mist, lens breaks the cloud surface, city floating, lake wall rising on the
  right with the far shore on top. Gets "a floating city in an impossible world". Stops it: the wall's shore reads as pink
  spray and its rider wakes as big white triangles; the light is the morning leaned warm, not a true dawn (no dawn mood).
- Board 3 (19-34): she stands on the rim, steps into the air with a glass note, the vine-and-light bridge grows under her
  and she walks out over the clouds; lens rises over the rim into the court, carriers with bread/flowers/fruit drift over
  people with empty hands. Gets "saying makes things" only half: no visible word or mouth at the step, the bridge reads as
  a path, and the carriers read as floating trays.
- Board 4 (34-44): he speaks, the glass tower grows, the crowd raises arms and walks on, the lens comes in on him. Weakest:
  his face is hidden behind the court's own kite prop and his tower; the cheer is small. Needs an open spot or the kite
  prop hidden. A cold viewer sees a glass plant, not a man left alone with what he made.
- Board 5 (44-59): the town round the pool, faces up at a ball of light (reads, the best shot), his legs built in a bright
  band, the ring lit, the crown last, the child in green ties the orange scarf, lens comes down behind him into the run.
  Gets "they made him from their light and welcomed him". Stops it: the light streams from water/trees/walls are thin.
- Lab: monitor in a dim room, ring of 16 beads (own gold, borrowed blue-rimmed), ZIP run 15 / WARDEN run 14, the two lines
  under it. Reads.
- Frame time (rAF, with the recorder on): board 4 median 20.8 ms, p95 27.8; board 5 median 13.9, p95 27.8; one-off
  stalls up to 1.7 s at the probe's screenshots (shaders are pre-compiled under board 1's black).

## Changes for files that are not mine
1. `src/story.ts` start(): the run starts under the film, so its clock (first line at 1.2 s, the far Warden at 50 s) runs
   during the film. Defer `run.start` until the film hands over: where story.start() starts the city run, wrap it as
   `const w = window as any; if (w.__vlFilm?.playing) w.__vlFilm.onDone = () => <run start>; else <run start>;`
   and start the film there instead of by `?film=1`: `w.__vlFilm?.play()` at the title's Start.
2. `src/story.ts:918` sets `window.__vlLab` to the lab cut-ins object. lab-scene.ts keeps it working (a setter keeps the
   old object and passes state/queue/flag/cue/play(id) through); no change needed, but the run's end (FIRST_RUN.end.lab
   text over black) should call `window.__vlLab.play()` instead, and wait for `__vlLab.onDone`.
3. `src/main.ts`: the film rides `__vlMood.tick`; a cleaner hook is one line before the draw:
   `(window as any).__vlFilm?.frame?.(elapsed)`; not needed to work.
4. To keep the lake wall in the level: in main.ts (city level build) `buildLakeWall(scene, FILM.lakeWall)` once and call
   `wall.tick(elapsed, { sunColor: mood.state.sunColor, haze: mood.state.mid })` each frame. The film already leaves it in
   the scene after the hand-over (`window.__vlLakeWall`), so in a film start it stays.
5. The game's fades run in main.ts render() after the film's lens is set (occluders.ts against Zip's spot; canopy.ts
   clearSight on the line to him; fadeZipNear from the game's own follow lens). The film marks every fader
   `userData.shotSubject` while it runs (occluders already honours it), and holds Zip's material opacity at 1 in board 5.
   Cleaner: in main.ts render(), skip `fadeOccluders` and the CANOPY focus while `window.__vlFilm?.playing`.
6. The run's play (`play` group: word labels over things, the fan) is visible under the film because the run is running:
   the film hides the group while it plays. Fixed properly by change 1.
7. The run starts Zip at F.start.zip; the film builds him there (FILM.cast.birth.at = [-1.2, 5.6], facing north). If the
   run's start spot moves, change `birth.at` with it.

## Mistake to report
At the very start I ran `mkdir gamelock && echo; npx tsc; bash tools/build.sh` with `;` so tsc and build ran although the
lock was held by PL4 (their build saw a TS5033 write clash). Since then every run goes through a lock-gated script.

## Round 2 (supervisor's review, 20 Dec; frames in quality/fl1/r2)
Story.ts now starts the film at Start and the run at `__vlFilm.onDone` (PL4); the film holds Zip at the birth spot
([-1.2, 5.6], facing north) the whole time, so the run's start finds him where he was made.
Done (all in my files):
1. Board 4: the real old man (`buildRealPerson('elder', clips, 111)`; clips loaded by the film from
   `/characters/zip-ual-clips.json`) on the open north terrace ([.6, -8.6]); a smaller tower (2.2 m) beside him to the
   lens's right; he speaks (`lit`), the crowd cheers (arms up, laugh) and walks off toward the court, his look follows them
   (`happy` → `warm`), then `far`, then `asking`, head tilted, eyes on the tower; lens closes to his face (eyesAt, fov 32).
2. Board 3: her mouth opens (`about`), the word "across" leaves it as a warm holo glyph with a glow and lands at the rim;
   the bridge grows from there. Carriers: no trays; bread, flowers, a bowl of fruit and a piano drift, held up by a soft
   light with trailing motes.
3. Lake wall: bigger (radius 950, foot further), dark blue at its foot (haze climbs with height), a land band at the top
   with a bright waterline, sunlit fields, groves of green trees with some pink, glints, thin short wakes.
4. Board 5: light in thin streams (9000 points along ~330 arcs from water, trees, walls, three breaths per person), the
   town dims (exposure x0.76) as it gives and comes back as he forms; a held shot of the faces looking up (46.2-49.6);
   `express('wonder')` at his opening eyes; the tie shot from his side at 1.3 m, the child's hands up at his neck.
5. Lab: ring larger on the screen, own beads solid gold, borrowed hollow dashed blue with italic dim words, 12 beads;
   the lens ends nearer the screen.
Seen on the RTX (844x390, High; quality/fl1/r2/s1-s3, live, live3; recordings r2/video3 (film, 74 s wall, true speed) and
r2/video-lab): no page errors. Frames: boards 2-5 median 20.8 ms, p95 28-35 ms; lab median 27.9, p95 48.7.
- Board 3: "across" reads in warm light as it lands at the rim (t 20.8); the mouth-open is too small to see at this lens.
- Board 4: the real elder's face carries the shot (43.6); the tower is beside and behind him but still a large mass at right.
- Board 5: the faces beat holds; the light still reads as sparse motes rather than streams, the dimming is subtle; the tie
  shot shows the child in front of Zip but not her hands at his neck, and Zip is caught in a mid-stride pose.
- Board 2: wall darker blue with a sunlit land band at the top, but white flecks over its face read as snow (not glints,
  not shore instances: source not found; the darker wall may reveal the game's own drifting motes).
- Lab: beads, words and names legible at 844x390; borrowed beads hollow, dashed, italic and dim.
Not verified: the last edit (board 4 keeps the balustrade when hiding signposts) is tsc-clean only.
