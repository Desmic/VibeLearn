# Task P1-H2 notes: the in-world interface in paint, first five minutes

Worker notes (restart-safe). Brief: /tmp/claude-0/briefs/task-P1H2.md. Lock: /tmp/claude-0/game.lock.3. Scratch: /tmp/claude-0/P1H2.
Branch p1h2 cut from main f0166ba.

## Done
- (20:20) started; read ENV4 + brief.
- Part 1 done (commits 2935f47 + next): line placed once and held (moves only if its speaker moves > max(70px, 16% W) on screen);
  stroke painted once per line into its own canvas (loaded round landing, wavering edge, wet rim, bristle shades, dry end where
  bristles part, no tail), revealed/dried by a gradient mask (no slices); words leave with the paint; rows .5 W wide (one stroke
  for most lines); goal thought outranks labels (talking excludes label-*); main.ts say:'b' only. Helper: /tmp/claude-0/P1H2/job.sh.

- Part 2 first pass (257c6ea, 4e9f26a): air-letters: choices (strokes under the line, rects in drawn), styles label/bells
  (display face Fraunces, brass on shadow ink; bells lit/hollow), pin (fixed screen place), touch (gold breathing glow), arrange()
  (placement without painting, every tick). hud-world: painted choices + real buttons laid unseen over them; act painted at its
  button (not absorb); toasts -> Zip thought or cut (data); sign inset text -> label at the sign; stars ribbon -> bells by Zip;
  count lamps by the skiff hook (goal "(n of 2)"); tap on Zip -> guide.point() (new one-line hook in guide.ts); walking hint ->
  thumb ghost on the stick; goal thought waits under callouts/cut-ins. CSS: card transparent w/ choices, acts opacity 0, no
  brackets/arrow/toast/sign-insets/control-hint. main.ts: mark('skiffHook') from story.debug.hookAt.
- hudmoments: moments word,game,attack,skiff(m1),misfire,isle(m2). r3 (b-d20fca69a64c) B 844 all six ran.
- flowcheck: HW flag from VL_EXTRA; saidNow(); o2 sampler reads world layer thoughts/says.
- Flow scripts: /tmp/claude-0/P1H2/flow.sh <name> <vp> <hw> [--reading]; logs /tmp/claude-0/P1H2/flow/.

- hw393a (b-871874fd0f0f): 335 passed 15 failed: thoughts in middle third (fixed: thoughtOffMid), go-on cards hidden so card()
  could not find their button (fixed: cards opacity 0, not visibility hidden), sign insets in the ring hidden (fixed: only world
  insets hidden), tap on Zip stole a walk tap (fixed: ground near his feet, yields to tap targets). Commits 95c36a2, 455fd43.

- hw393b (b-e3c7ba1113cb): 417 passed, 1 failed (meet: Zip's thought in the middle third). Fix a777a09 (mid weight 400, top/bottom
  band candidates at either edge); stars bells hold the floor. Build b-2822fa81d1c3.

- Flows on b-2822fa81d1c3: hw844a --reading 420/0; hw393c 418/0; def393 418/0; def844 --reading 420/0.
- 4df8a58: one speaker lettered at a time (hud-world only).

- b-d9f20d8146d2: npm run -s check 18/18; ev-final now/B moments 844+393 and first minute (now 844 80 samples >1 to read = 20 s,
  B 17 = 4.3 s; 393 now 76 = 19 s, B 14 = 3.5 s). B showed goal thought flickering between Zip's queued thoughts -> 221140a.
- FINAL build b-1e29c2712fa2: /tmp/claude-0/P1H2/final.sh (resumable): ev.sh final (B redo), hwf393, hwf844 --reading,
  deff393, deff844 --reading, npm check -> /tmp/claude-0/P1H2/final.done. Sheets: py/sheets.py -> /tmp/claude-0/P1H2/sheets.

- 27d9c93: held line re-placed when its speaker moves > max(36px, 5% W) (it covered two faces after a camera move).
  FINAL build is now b-d9547e0fba54; final.sh restarted (B moments/first minute redone, four flows, npm check).

- FINAL b-d9547e0fba54: hwf393 418/0; hwf844 --reading 420/0; first minute >1 to read: now 844 20.0 s, B 844 5.0 s; now 393
  19.0 s, B 393 4.5 s. Sheets /tmp/claude-0/P1H2/sheets (measures-844x390.md). Known: m1 B line crosses two bystanders' faces.

- FINAL defaults: deff393 418/0, deff844 --reading 420/0; npm run -s check 18/18. DONE: report sent.

## Next
- (none: report sent) rebuild sheets (844 + 393) from ev-final; report
- (old) hw844a --reading running (b-2822fa81d1c3); then hw393 again; default 393 + 844 --reading; npm run -s check; /tmp/claude-0/P1H2/ev.sh final -> fix failures; then hw 844 --reading; default 393 and 844 --reading; npm run -s check.
- evidence: six moments now vs B at 844 (+393 sheet), firstminute both modes, measures table.

## Measurements
- r2 (844x390, build b-ff16b3ce5ff7 vs frozen main): cover m1 now .133 -> B .093; m2 now .142 -> B .129; to read 3 -> 1;
  x-height 11 (measured), lowest contrast m1 7.46, m2 4.25 (P1-H1 B: 4.03/4.15). Strip: no slide between held frames.

## Commits
