# Task O2: the opening's payoffs land at once, and every say spot can be found

Brief: /tmp/claude-0/briefs/task-O2.md. Worktree /tmp/claude-0/wt-opening, branch `opening`.

## Status
- [x] code 1. payoff at once: kit/payoff.ts (flash, ground ring, petals, streaks; data per spot in SAY_SPOTS `payoff`);
      made-things `sayAt` takes `fly` (0.18 s in the air, was 0.9) and plays the payoff where the word lands; the bloom
      opens at once (stagger .045 s, was .11); the kite leaps (ease-out 1.2 s, was smootherstep 1.6); the lantern is on
      its hook 0.2 s after the tap (was 1.95) and flares there; the say shot frames Zip and the place side by side
- [x] code 2. markers: kit/say-marker.ts (ground ring via kit/spot-ring, wind ribbons, a glint; data `marker`), shown
      while the word is in hand and not yet said; wayWord: "Say “w” at <place>" spells the place (bed, outlook, hook)
- [x] code 3. thoughts: kit/overlay.ts `avoid` (kept-out boxes: beside the point, else above/below/top); guide.ts keeps
      Zip's thoughts out of the middle third and off the goal marker; in his engine, right of the ring when there is room;
      bubble smaller (190 px max, 12.5 px type; the Warden's unchanged)
- [x] code 4. Mira: her game is offered with "Skiff, fly to…" held over her (sentence.open) and the button reads
      "Finish “Skiff, fly to…”"; it is not offered under any other line of hers
- [x] code 5. first word: "bloom" rises at (-2.9, 3.4), to Zip's left (was -1.6, 2.6, straight ahead behind his head)
- [x] code 6. waits cut (all in the morning; the shield hold untouched): say shot 2.6→1.8 s (bloom, kite); word flight
      0.9→0.18 s (bloom, kite); lantern film .45+1.5+1.1 = 3.05 → .06+.14+1.5 = 1.7 s; coil film 3.6→3.0 s; Mira's
      lines to the attack: first line .6→.3 s after the skiff points, rumble 1.6→.7 s after her last line
- [x] flow checks added (tools/flowcheck.mjs): way words for the say goals; first word beside Zip; payoff ≤ 0.5 s and in
      the shot (each say); marker lit + thread ending at the spot spelling its place; hook glints; Mira's offer; thoughts
      out of the middle third (opening, skiff); the morning holds the player < 15 s in all
- Bugs I made and fixed: two `//` comments put mid-line swallowed code (the bloom's sway phase: NaN flowers, a1 frames;
  miraEngine/chime/folk/bell-bot ticks: Mira's game stalled after the first cast and no petal splash, a2/a3, fc1)

## Measuring
- Scripts: `Omeasure.mjs` (task O's, unchanged) and `O2probe.mjs` (this task: payoff timing per say, finding the spots,
  thought bubbles vs the middle third, Mira's offer, the first word vs Zip's head, frozen seconds). Same scripts before
  and after. Before = baseline build copied to /tmp/claude-0/O2/out-before (`--root`). Logs in /tmp/claude-0/O2/.
- O2probe, 844x390 touch, game seconds. BEFORE = probe-before.log / probe-before2.log; AFTER = probe-a4.log / probe-a5.log
  | measure | before | after |
  |---|---|---|
  | first visible change at the place after Say: bloom / kite / lantern | 0.9 / 0.9 / 2.0 s (nothing at +0.3 s) | 0.2 / 0.2 / 0.2 s (a burst at +0.3 s each) |
  | each say holds the player still: bloom / kite / lantern | 2.75 / 2.75 / 3.25 s (8.75) | 2.0 / 2.0 / 1.75 s (5.75) |
  | marker at the say spot once the word is caught | none | bed ring / wind ribbons + ring / hook glint |
  | way thread spells, and ends at the spot | nothing; ends at the stand spot | bed / outlook / hook; ends at the stand spot |
  | Zip's thought samples overlapping the middle third | 22 of 33 (opening + skiff) | 0 of 14-16 |
  | thought at the skiff, on foot / engine view | in the middle / in the middle | beside him / top-left |
  | thought bubble max size | 250x60 px | 190x65 px |
  | Mira's game button and what's over her | "Finish her sentence" under "And you blink. The bell-ringer bot has never once blinked." | "Finish “Skiff, fly to…”" under "Our game! I start, you finish. “Skiff, fly to…”" |
  | first floating word vs Zip's head | 19 px, inside his head box | 78 px, to his left |
  | attack starts (probe player) | 49.6 s | 51.4 s (her game is offered 3 s later: the button waits for her "blink" line to end; the robot player says "lantern" seconds after the kite) |
- (final probe on the merged build, probe-final.log, matches the AFTER column exactly)
- Omeasure (same script; the two Omeasure fixes below only touch its walking/looping, not its measures):
  | | before (om-before) | after (om-after) |
  |---|---|---|
  | title leave (real time) | 5.5 s | 5.6 s |
  | first made thing from Start / taps | 11.5 s / 3 | 11.1 s / 3 |
  | lantern hung | 24.5 s | 21.9 s |
  | no goal after the lantern | 1.3 s | 1.2 s |
  | shield prompt on screen (film holds) | 9.4 s | 9.2 s |
  | attack / spark | 52.3 / 83.0 s | 54.4 / 85.2 s |
  The attack comes ~2 s later: her game is now offered only once her own "blink" line has ended (item 4), and the robot
  player says "lantern" seconds after the kite, so it waits on that line. A human walking the outlook rarely will.
- Morning hold after the wake (flowcheck, debug waitedBy; fc4): say shots 3.5 s + lantern 1.65 s + coil 3.0 s = 8.1 s.
  Before (same parts, by the code): say 2 x (0.9 fly + 2.6 shot) ... measured hold per say 2.75/2.75/3.25 s + coil 3.6 s.
- Flow test: fcfinal (full, merged build, --input touch): 246 passed / 0 failed / 0 warnings. fc4 (title,meet; final
  build after the breakdown rounding fix): 42/0. Static checks: exactly the 4 baseline ✗; kittest 0 failures.
- Merged main (perf P, task F, voice, CSS) at a380966: one conflict in main.ts (__vlWay; kept main's sayings and my
  `word`), lines.json regenerated from main's (LF now) plus Mira "Skiff, fly to…".
- Omeasure fixes (test player only): a button still up after its press, or a goal word with no ground within 1.6 m,
  stopped the clock and the loop ran out (the 2-minute sheet run stalled at 29 s); it now says where it ran out.
- Merged main again (K2 camera) at cd49d1e: no conflicts. After it: static checks 4 baseline ✗, kittest 0, flowcheck
  way,title,meet,skiff (fc5) 91 passed / 0 failed. The full flowcheck (fcfinal, 246/0) ran before the K2 merge.
- Contact sheet, 844x390, first 2 minutes every 5 s plus made moments (after the K2 merge, all 37 frames looked at):
  /tmp/claude-0/O2/sheet-after5/sheet.png

## Voice lines
- New: Mira "Skiff, fly to…" (sentence.open; held over her while her game is on offer). Regenerate the manifest.
