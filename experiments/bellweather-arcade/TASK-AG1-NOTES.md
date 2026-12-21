# Task AG1 notes: the arranging game slice (pieces, the wheel, the trap and the seam)

Brief: `docs/briefs/task-AG1.md`. Worker: Opus, 21 Dec 2026, on the PC. No git changes.

## Decisions
- `src/kit/pieces.ts` already exists (the tokenizer's word pieces). The gathering kit is `src/kit/gather-pieces.ts`.
- The hold: press and hold Zip's chest ring (touch, mouse) or hold Space, 0.35 s. While a moment can be held the ring
  brightens and the hold captures; otherwise the hold opens the wheel. A tap on the ring is still the say line.
- Wheel: drag or mouse wheel turns it (Q/R on keys); tap a piece into the row (max 3), tap a row piece out; tap his chest
  (or Enter/Space) makes the row; a tap off the wheel closes it.
- Reading a row (play.ts `readRow`): the last thing is the head; things before it lend it their strong properties (x .85);
  moments add props and a motion (run, lift, ring, clap); size/number words are modifiers; a row with no thing acts on the
  last made.
- Trap (part 4, built in my own file, tested with `?ag1=trap`): the shell centred (0.3, 2.6) r 6.2, its foot a ring of solid
  boxes; the seam on its north side by the dark arch, Mira's page laid there. Opens to rings .5 / a running thing / 3+
  fliers / floats+tall. The scene hook in first-run.ts waits for the supervisor.

## Files
- new: src/kit/gather-pieces.ts, src/kit/piece-wheel.ts, src/worlds/first-words-pieces.ts, src/city/pieces-place.ts,
  src/city/trap-place.ts, tools/probes/ag1-run.sh, tools/probes/ag1-probe.mjs
- src/city/play.ts (LF!): 2 imports; a block before `const api` (readRow, makeRow, rowGhost, buildPiecesPlace, buildTrap,
  `?ag1=trap`, `?pieces=0`); `pieces, trap` on the api; `pieces.tick(dt); trap.tick(dt);` in tick.
- src/dream/dream.ts (CRLF): `canOpen` also false while `window.__vlWheel.busy`.
- WARNING: python on this PC writes CRLF in text mode: always newline=''.

## Done
- parts 1-3 code written, tsc clean. Run 1 (844x390, build b1): all six pictures gathered by looking; clapping and ringing
  captured by Space; running/raised missed because the run opens the say line at the start (fixed: the hold closes the line;
  Space only when the line is shut). Wheel did not open: the ringing bell kept a moment holdable (fixed: each moment once).
- part 4 hook: first-run.ts step 'after' calls play.trap.close() (supervisor freed the file 21 Dec). Trap puts Zip inside if
  he is outside. Probes: ag1-trap.mjs (?ag1=trap, AG1_WAY), ag1-flow.mjs (the real scene).
- part 5 voice: a painted microphone mark on the open wheel where the browser can listen; heard words pick pieces.

- run 2 (b2, 844): all 10 pieces gathered (6 pictures, 4 moments); wheel opened by a mouse hold on the chest; rows made:
  kite+running -> kite (alive .8), bell+kite -> "A bell kite" (a kite that rings), kite+bell -> "A kite bell", many+bird ->
  birds, raised+tree -> tree lifted (the Warden then came: the page had been caught). Trap ?ag1=trap: bell picture at the
  seam opened it ('sound'). Fixes after: first capture cost 358 ms (sRGB target compiled new programs) -> half-float target;
  the row moved above the wheel (it sat under Zip's legs); his row lines hushed while shut in; seam lips lit + motes.
- run 3 (b3) queued: frames before/after both sizes, morning probe both sizes, trap ways run/raised/bell, the real scene.

- run 3 (b3): frames before/after, morning both sizes, trap ways run/raised (844) and bell (1920): all three opened
  (how = run / lift / sound). The real scene (ag1-flow.mjs): the shell closes at the scene's 'after' step with Zip inside,
  "...It closed. Round all of us."; a bell picture at the seam opened it. Captures cost 6-33 ms except the bird's view
  (2.2-2.5 s) and the ringing bell (370-450 ms): new programs for that view. b4: compileAsync prewarm before a capture.

- b4: prewarm cut the bird capture 2475 -> 317 ms; ringing still 472 ms. Supervisor's veil in the `give` shot (t 39, 1920):
  fixed at the cause: pieces-place hides its whole root and runs nothing while __vlFilm.playing, run phase 'scene' or the
  host's .cutscene; the chest glow is capped (opacity .55, smaller and fainter as the lens nears the chest). give-on/t039 now
  matches give-off/t039. Seam moved to -0.8 rad (north-east, open ground, ag1-seam.mjs walk test); b5 re-runs the ways out.

- b5 (10:20-10:31): every run lost the WebGL context ("The graphics didn't come back"), with &pieces=0 too, and the
  known-good b4 build also failed at 10:30: the PC was out of commit memory (Go tool: VirtualAlloc errno 1455; free virtual
  memory ~530 MB, C: 239 MB free). Not a code fault; the new seam (-0.8) is therefore unseen, and the seam is back at the
  watched value (-PI/2+.12).

## Next
- when the PC has memory again: seam -0.8 with ag1-trap.mjs (bell/run/raised), give-on36 vs give-off36.

## Measurements
- ag1-frames.mjs, fixed view by the pool, 4 s, RTX High (rAF 144 Hz vsync: 6.9 ms median every case):
  844x390 main-thread task ms/frame: off 3.75 | on, wheel shut 3.74 | wheel open 3.72; pieces tick .072 / .048 ms.
  1920x1080: off 3.67 | on, wheel shut 4.13 (pieces tick .087 ms; the rest is run-to-run noise or the court's life).
  Wheel open at 1920 (morning probe): rAF 6.9/7.0/7.1, tick .086 ms.
- run 1, 844x390 RTX High, morning: frames median 6.9 / p90 7.0 / p99 7.1 ms (144 Hz, vsync bound); pieces tick 0.074 ms/frame
  wheel shut; one capture 10.3 ms main thread (192x192, MSAA 4).
