# Task P1-H1 notes: the in-world interface, first stage (three treatments of two moments)

Worker notes (restart-safe). Brief: /tmp/claude-0/briefs/task-P1H1.md. Lock: /tmp/claude-0/game.lock.3. Scratch: /tmp/claude-0/P1H1.

## Plan
1. Faces: four OFL faces from @fontsource, subset, vendored in public/fonts (licence recorded).
2. Moment script (M1 skiff first word on offer, M2 Blossom arrival) at 844x390 and 393x760, fixed clock: "now" frames.
3. `?hud=world&say=a|b|c` (+ `letters=page|canvas`): kit/air-letters.ts (drawing), hud-world.ts (glue), data in worlds/.
4. Zip's thought carries the goal; words offer themselves; no place chip; joystick fades; pause as a console mark.
5. Sheets, strips, measures; default flow tests once at the end; report and stop.

## Done
- Faces vendored: public/fonts (Alegreya 700, Kalam 700, Caveat Brush 400, Fraunces 600; subset woff2 16-24 KB; OFL, README).
- tools/hudmoments.mjs: M1 (skiff, pose -5.2,-10.1 then -4.0,-10.1 once the words landed: chatA greets "That Eye took Mira!")
  and M2 (beat=land, Mira's blossom lantern from 1.3 m), `&simlife=1` (new main.ts switch: simulate() ticks the townsfolk;
  without it they never greet in capture mode). --strip, --measure, --after (Zip's goal thought), ghost frame.
- Code: src/kit/air-letters.ts (drawing A light / B paint / C strung; page or canvas), src/hud-world.ts (glue),
  src/worlds/first-words-hud.ts (data). Hooks: guide.onScreen() getter; overlay.anchor(id); painted-life bubble data-who;
  echo ECHO_OFFER (offered word brightens, rings, leans); main.ts (hudWorld, simLife, placeSign, draw/tick); style.css .hud-world.
- Commit c724638 (first stage working).

- Faces sheet (/tmp/claude-0/P1H1/faces-all.jpg): picked A Fraunces, B Caveat Brush, C Fraunces (commit 92d9ec9).
- Main batch /tmp/claude-0/P1H1/run (now/a/b/c 844 with strips+after+measure; a-canvas; 393 now/a/b/c; ft2/ft3 frame-time
  repeats). Machine restarted 09:52 right after it finished. Found: canvas mode drew nothing (quad on layer 0; now on the late
  layer, untested), contrast sampler gave 1-2 points (rewritten: interior point + point just outside the stroke), C's M2 caught
  the Gate's greeting instead of Mira (script now waits for the floor), upright lines too narrow (maxWTall .68).
- a86d3ff canvas mode works (texture disposed on resize); 9a23eaa hudmoments in checks.json (kitcheck green).
- run2 partial (now/a/b 844 measured): contrast low for A (1.55/2.58) and C; next commit widens the dark edge (A, C).
- 10:25 restart #2: run2 killed; rerunning as run3 after the edge commit.
- run3 complete (cde4ebf build b-58f914f53d1e): sheets in /tmp/claude-0/P1H1/sheets. npm run -s check 18/18.
- flow tests: /tmp/claude-0/P1H1/flow.sh (resumable: def.done / w.done markers), logs in /tmp/claude-0/P1H1/flow.
- Flow tests, switch off, build b-58f914f53d1e: 393x760 408 passed 0 failed; 844x390 --reading 410 passed 0 failed.
- DONE: report sent; stop here (Desmic chooses a treatment).
## Next
- faces batch (/tmp/claude-0/P1H1/faces/<say>-<face>), then strips, 393x760, measures (page vs canvas), sheets.
- default flow tests once at the end (393x760 and 844x390 --reading) + npm run -s check.

## Measurements

## Commits
