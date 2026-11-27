# Task B2 notes: fly the fan (worktree /tmp/claude-0/wt-fly, branch fly)

## Done (code, committed)
- kit `src/kit/fan-gates.ts` (pure): fanEngine (ngram fan, top `gates`, chances among them), fanStep (one-guess
  words are said by the wind, no fork), layFork (radius .8 + 3p, order turns fork to fork, fits ±8 m), warm (T),
  fanPaths (proof: every path ends by `forks`, every odd word has a detour), fanVerdict (stars). kittest covers it.
- kit `src/kit/lane-flight.ts` fan mode: forks of gates (gold/wide when likely, violet/narrow when not, word + %),
  hands off the tailwind takes the likeliest (greedy), steering picks; tailwind = boost + lift + ribbon; odd =
  crosswind shake + boing + detour bulge (9 m) past a side isle with its sign, Zip's quip; sentence written in the
  sky (gold words + threads) and in the goal line; heatGates (warmth fork); lean (shot.roll); drones armed only
  DRONE_FAIR = 3 s after their drone came into view (warn 46 m); result.spots/fair/picks/said.
- data `src/worlds/first-words-flight.ts`: BLOSSOM_FAN (2 gates), LOOM_FAN (3), CHIME_FAN (4), hopLane (wide S,
  ~140 m), WARM_SKY + loopLane (after Stop 3), FAN_STARS.
- story (flight beats only): fly/flyLoom/flyChime use the fans; stars `flight` (landed, read the fan, not spotted
  or no fair drone), `hop` (landed, read the fan, narrow gate), `warm`; after Stop 3 (once the demo end played):
  "Fly the sky again" at the Chime mooring = loop round Chime Isle, first fork the warmth dial (Warm/Cold/Hot).
  Hook `__vlWarmSky.moor`.
- main.ts: one line, the shot's roll.
- tools: flightprobe (all flights, ways, choice share, decisions, spotted, secs, spots), games/first-words.mjs
  flyFan + speedrun hop stars, flowcheck (proofs, fan checks, fairness, stars, `warm` segment).

## Measurements
- Baseline (frozen build /tmp/claude-0/fly-out-base, `node tools/flightprobe.mjs --input touch`): /tmp/claude-0/fly-base
  choice on screen 0% and 0 decisions on every flight and way. Seconds: blossom 15-17 (hands off 17), loom 8-9,
  chime 9-10. Spotted: blossom 1x for every way but dodges (0); hops have no drones. Sheet (844x390):
  /tmp/claude-0/fly-base-sheet, /tmp/claude-0/fly-scratch/base-sheet.png (looked at: single rings on one line).
- First look a2 (/tmp/claude-0/fly-a2, 844x390, steered/odd): choice 70/26% blossom, 67/36% loom, 66/53% chime;
  found: said words filled the lens, quips came a fork late, early-ended sentences left empty sky, 4-gate labels
  overlapped, the end gate read "·". All fixed since (commits after 161db38).

- flowcheck segments flight,loom,chime,warm on build a4: /tmp/claude-0/fly-fc4 (70 pass, 1 fail: the width-order
  check treated equal chances as an error; check fixed in 7655214).
- Final: frozen build /tmp/claude-0/fly-out-a5 (commit 7655214): jobE (flightprobe after -> /tmp/claude-0/fly-after,
  sheet -> fly-after-sheet, warm sky at 844x390 -> fly-warm844), jobF (full flowcheck -> fly-flow-full). Queued.

- Restarts killed jobs F-H. After the a5 probe: hands off caught gates it drifted across, drones spotted 2-3x
  (warned of all at once where the lane curls). Fixed (e04dbef): hold only a steered-for gate, drones hang between
  forks, warn along the lane, one spot per drone.
- Merged main (F ending, K2 camera) at 0ee87d3: main.ts conflict resolved by keeping K2's shot line plus the roll.
- Final job on frozen build /tmp/claude-0/fly-out-a7 (0ee87d3): /tmp/claude-0/fly-scratch/jobZ.sh -> fly-after7,
  fly-flow7 (full flowcheck), fly-after7-sheet, fly-warm7. Progress in /tmp/claude-0/fly-z.log.

## Final results (frozen build /tmp/claude-0/fly-out-a7 = 0ee87d3, merged with main a68bdbb)
- flightprobe portrait (393x760, same script as baseline) /tmp/claude-0/fly-after7: choice on screen 27-39% blossom,
  40-50% hops (baseline 0%); decisions 5 per flight every way (baseline 0); seconds blossom 15-22 (was 15-17),
  loom 14-22 (was 8-9), chime 16-18 (was 9-10); spotted blossom: hands off 2, full speed 0, in bursts 0, arrow 0,
  steered 1, odd 1, dodges 0 (baseline 1,1,1,1,1,1,0); every spot had >= 3.3 s in view and >= 4.4 s control.
- landscape 844x390 (steered/odd) /tmp/claude-0/fly-after7-sheet: choice 66-70% on every flight.
- full flowcheck /tmp/claude-0/fly-flow7: 254 passed, 0 failed, 0 warnings. npm run check: the 4 baseline ✗ only.
- after a7: 2228925 labels stay folded once their fork is flown (look run /tmp/claude-0/fly-a8-sheet).

## Open for the supervisor
- feel on the RTX (gate sizes, label size at 844x390, lean roll, ribbon); Warden's "Nobody finishes the rings" line
  still fires on the third likely gate; hop lanes swing 30 m out (check for scenery clipping on the real GPU).
- the warm sky (after Stop 3) is a new flight beat in story.ts (flyWarm + one action line in the chime dispatcher).
