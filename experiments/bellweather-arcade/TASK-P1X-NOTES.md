# Task P1-X notes: words beside Zip held sideways, a goal arrow that holds, stars that say why, the lab frame

Brief: /tmp/claude-0/briefs/task-P1X.md (env ENV4). Worktree /tmp/claude-0/wt-p1x (branch p1x, off main bc68485), scratch
/tmp/claude-0/P1X. Before build b-a13746fa55c8 frozen at /tmp/claude-0/P1W/m/out (not changed).

## Measure
- tools/pathprobe.mjs on blind run 50's path (--notes 0-0 --last 132: the tester's own pushes on the isle), new measures:
  words (landed words on offer, 10 Hz: distance from Zip on screen, drawn height, off screen / under a UI box, turn to bring
  on screen, off while standing still) and arrow (each change of the arrow's target, earned = a goal text not seen before;
  each Turn-toward-the-goal tap: blocked / island edge within 3 m ahead). Runner: /tmp/claude-0/P1X/pp.sh <label> <root> <vp>.

## Done
- (01:50) probe extended; before runs at both sizes done (pp-before-844x390, pp-before-393x760).
- part 1 coded (echo.ts ROW_BESIDE: row beside Zip held sideways at his chest and depth, side with more room, words at least
  61 px tall; Catch button under its word: guide.setAction `below`, story.ts passes echo's). Build a b-30ba3ab135ca frozen at
  /tmp/claude-0/P1X/a/out (has part 2 code too: island.ts sticky aim + Gate goal latch, main.ts arrow turn, guide.ts setWay).
- run 50's arrow on the isle, reconstructed from its camLog ('arrow' way points) and goals (steps 105-133): see Part 2 below.

## Done (cont.)
- (02:00-02:35) build a: Catch button "under the word" was clamped back onto the word by the overlay's safe bottom and hid it,
  and the row's left side sat in the thumb stick's zone (skiff flow at 844: "absorbed rise" failed). Build b: the button is a
  small "Catch" on the word's top edge (guide.setAction `snug`); the row prefers a side clear of '.stick-zone'. b lifted the row
  into the speech-bubble band (words hidden under Mira's bubble, frame v-b/skiff-844/00): build c moves the row along past the
  stick's zone instead. c (b-e26b0420cd63): skiff 844 62/0 with the new beside-Zip checks, skiff 393 60/0; misfires 3/3 at
  844 --reading and 3/3 at 393 (33 callouts each, 0 refusals at 844 run 1). Halo under words beside Zip shrunk (.45) after c.
- part 2 also: island re-looks at the arrow's board twice a second (switches only at keepM 4 m); flowcheck isle: walk-across
  check (no change of board unless read or 4 m nearer, no back-and-forth) and rim check (Turn toward the goal from 8 rim spots
  never leaves a drop within 3 m ahead; main.ts test hook __vlDropAt).
- part 3 coded: star lines "Condition: result" (first-words-story.ts rows, FAN_STARS.steered/drones, story.ts fanStars vars);
  flowcheck flight check. No star in this build depends on a choice made before its flight (the warm sky's heat is flown
  through in flight): nothing to say before a flight.
- part 4 coded: title's monitor says who they are (LAB_WHO); LAB_START no longer plays over the loading glitch (cut); a cut-in
  holds hidden while a card is open, and ends if held 6 s (LAB_STATUS.holdMax). Scratch probe /tmp/claude-0/P1X/tools/labprobe.mjs.
- another worker (P1Z4) runs a game at the same time from ~02:27 (load 2.5-3.3): pathprobe c runs under that load.

## Next
- parts 1-4 done and verified on g; part 5 not started (time). See the report's proposals.

## Part 2: what made the arrow flip in run 50 (its camLog 'arrow' way points and goals, steps 105-133; boards in world xz:
mira (-4.8,54.9), poster (-3.4,50.6), warden (5.6,48.6), keeper (6.6,52.6), ferry (-6.6,47.4), gossip (1.0,51.9); Gate stone (0,47.7))
| step | Zip | goal | arrow points at | what happened |
|---|---|---|---|---|
| 105 | (-1.2,53.8) | Take the satchel | satchel (2.3,53.4) | tap: way (2.4,52.6) |
| 109-110 | (1.4,52.8)->(6.2,52.1) | Read the notes (5 left) | keeper | read gossip at the satchel; took keeper |
| 111-112 | (6.2,52.1) | 4 left | warden | tap: way (6.8,50.6); she pushed forward 1 s and walked PAST warden to (5.9,46.6) unread |
| 113-114 | (5.9,46.6) | 4 left | warden (behind her now) | tap: 154 deg turn back to the board she had passed |
| 115-116 | (4.2,53.7)->(5.3,47.6) | 4 -> 3 left | warden | tap: way (5.0,49.0); read warden |
| 117 | (-2.3,50.8) | 3 left -> "Take two notes to the Gate" -> 2 left | poster | the path past the Gate stone flipped the goal text (atGate), then back as she read poster |
| 121-124 | (-8,48.5) by the west edge | 2 left | ferry | tap: way (-6.0,48.2) |
| 125 | (-3.2,46.6) | "Take two notes to the Gate" | ferry, behind her | walked past ferry unread; at the Gate the text flipped again |
| 126 | (-8.1,48.2) | 2 left | ferry | tap: way (-7.0,48.2): turned her back to the west edge ("back at the cliff again") |
| 128-130 | (-6.1,46.6)->(-4.4,54.5) | 1 left -> Take two notes | mira | read ferry; tap: mira |
Cause: not the nearest board changing (the target changed only at a read: it was already nearest-at-each-read) and not the lit
board (no miss before the Gate). It was (1) her 1 s pushes carrying her past a board without the 1.2 s read, so the arrow (rightly
still on it) pointed back behind her: 150-180 deg turns; (2) "Take two notes to the Gate" <-> "Read the notes" flipping each time
the path took her past the Gate stone (a new goal text each time: nudges and glance logic); (3) the ferry's board stands 2.8 m in
from the west edge, so turns toward it from the east end facing the edge.
Fixes built: the arrow's board is held (keepM 4 m) and re-looked at twice a second; the Gate text holds until the satchel changes;
the turn faces along the walkable way when the straight line crosses a drop, and never ends with a drop within 3 m ahead
(safeYaw); the screen-edge arrow points along the same way (guide.setWay). Not built: a board passed in reach without the 1.2 s
read still pulls the arrow back (that is "the target is not done"): see Proposed in the report.

## Measurements
### Part 1, before (b-a13746fa55c8, pathprobe on run 50's path, words landed beside Zip in the skiff beat, 10 Hz samples)
- 844x390: distance from Zip median 458 px (max 10445: off behind); drawn height median 40 px (min 21); off screen 13.9%;
  under a UI box 61.5% (mostly the Catch button: context-act; also speech, goal line, stick, thought); off or under 71.2%;
  turn to bring on screen max 66 deg (median when off 2); off screen while standing still 38 of 828 still samples.
- 393x760: distance median 314 px; height median 61 px (min 45); off 15.5%; under UI 38.6%; off or under 49.8%; turn max
  32 deg; off while still 47 of 777.
- (the first 844 before run, with the same probe before its beat filter, read the same; the replay is not exactly repeatable:
  the same build gave different isle positions from step ~115 on: the arrow measures carry noise.)
### Part 2, before
- 844x390: arrow target changes 44 (14 unearned), on the isle 9 (0 unearned); turns of 30+ deg by the arrow 8 (isle 4); arrow
  taps leaving the view blocked within 3 m 11 (island edge within 3 m 5). (first run: isle 10 changes, 1 unearned; the
  unearned one: "Take two notes to the Gate" -> "Read the notes (3 of 6 left)", poster -> ferry, at (-3.7, 46.6).)
- 393x760: changes 44 (15 unearned), isle 9 (1 unearned); arrow turns 30+ 12 (isle 8); taps blocked within 3 m 11 (edge 2).

### Part 1, after (build d b-85edb598725f; words-sum.py over pathprobe's samples; "steady" = still and the view itself still)
| | 844 before (2 runs) | 844 d | 393 before | 393 d |
|---|---|---|---|---|
| distance from Zip, median px | 458 / 404 | 223 | 314 | 296 |
| drawn height, median px (min) | 40 (21) / 39 (25) | 69 (6) | 61 (45) | 57 (32) |
| off screen % | 13.9 / 26.7 | 15.6 | 15.5 | 18.1 |
| under a UI box % | 61.5 / 41.0 | 24.1 | 38.6 | 20.9 |
| off or under % | 71.2 / 63.8 | 37.0 | 49.8 | 35.2 |
| turn to bring on screen, max deg | 66 / 62 | 57 | 32 | 26 |
| off while still | 38/828, 42/207 | 18/469 | 47/777 | 44/521 |
| off while still and the view steady | 1/631, 6/88 | 2/359 | 6/708 | 19/466 |
The replay is noisy (the two before runs differ by 2x in off share). The words still go off screen mostly while the camera moves
(shots, turns): d's still-but-off samples are a directed shot (Zip himself off screen) and words easing to a new row place.
After d: landed words beside him follow their place at 8/s (ROW_BESIDE.settle; was 2.2) -> build e.
### Part 2, after (d): isle target changes 8 (0 unearned) at 844, 10 (3 unearned) at 393: the 3 were the timer's 4 m switches:
the timer was taken out (e). Arrow turns 30+ on the isle: 844 before 4 / 5, d 5; 393 before 8, d 8: unchanged, because they are
the "walked past the board unread" kind, which the rules keep (target not done). Scripted probe: /tmp/claude-0/P1X/tools/arrowprobe.mjs.
### Part 4, before (b-a13746fa55c8) / after (d), lab probe at both sizes (/tmp/claude-0/P1X/lab-*):
- title: before "a Bellweather simulation · run v15" (who are Pim and Gus: only their names in the chat); after the monitor says
  "Pim & Gus's AI lab · training v15 in a simulated town" (shortened after d to fit one line at 844).
- start: before Pim and Gus speak over the loading glitch for ~4.5 s ("Loading Bellweather. Words come true there." "Like our
  press releases."), the world at ~5 s; after: no lab lines, the console line only, the world at ~1.6 s, the goal by 3 s.
- a cut-in asked for with a card open: before it plays beside Mira's card (two voices at once; blind run 50 step 25); after it
  waits hidden while the card is open and plays when it closes (ends if held 6 s).

### After d (builds e, f)
- e: words beside Zip follow their place at 8/s; the arrow's timer re-look taken out; LAB_WHO shortened to one line at 844.
  skiff 844 on e failed once: "rise" drawn 58 px (its pulse dipped 6% under the 61 px floor) -> f: the pulse never takes a
  floored word under the floor. The held Gate text now keeps the count: "Take two notes to the Gate (3 of 6 unread)" (e hid
  the count once held).
- f = b-43dd709d26d4 (/tmp/claude-0/P1X/f/out): npm run -s check 18/18, teachcheck 75 tests 0 failing; skiff 844 62/0;
  misfires 844 14/0 (and 3/3 on e at 844, 1/1 at 393; 3/3 + 3/3 on c).
- arrowprobe (scripted, same on both builds; 844 and 393 identical): walk with one note past the Gate twice: board changes 3 -> 4
  (2 -> 2 without a read, both 4 m-nearer switches the rule allows), goal-text flips without a read 5 -> 1 (the one: first
  arrival at the Gate); "Turn toward the goal" from 8 rim spots facing out: 0 -> 0 end facing a drop; at the outlook with the
  skiff's words over the edge: 0 -> 0 (only 1 of 6 spots walkable in that beat: weak).
- pathprobe taps recomputed with a real drop test (tools/arrow-taps.py, town bounds + isle region): taps ending with a drop
  within 3 m ahead: 844 before 3 / 2, d 2 (both left are taps where the view never turned: goal 93 and 180 deg off; the
  turn did not run in either build); 393 0 / 0 / 0.

### Final build g = b-9289f65809e3, frozen at /tmp/claude-0/P1X/g/out (= HEAD's source)
- f's full default flow failed the new walk check once (the arrow left the warden's board in the step it was read while the
  goal's count in that sample had not dropped; the isle says the board was read). g adds the hook __vlIsleRead and the check
  asks it. g: npm run -s check 18/18 (teachcheck 75 tests, 0 failing); flow default 393x760 408/0 (v-g/flow-def; was 405/0 on
  P1-W's m: +3 new checks); flow 844x390 --reading 410/0 (v-g/flow-844; was 405/0: +5 new checks).
- part 1, 844x390 (words-sum.py; before = 2 runs of b-a13746fa55c8): distance from Zip median 458 / 404 -> 193 px; drawn height
  median 40 / 39 -> 70 px (393 upright: 61); off screen 13.9 / 26.7 -> 2.8 %; under a UI box 61.5 / 41.0 -> 22.2 %; off or
  under 71.2 / 63.8 -> 25.0 %; turn to bring on screen max 66 / 62 -> 14 deg; off screen while still 38/828, 42/207 -> 5/455;
  with the view steady too 1/631, 6/88 -> 0/363.
- part 1, 393x760 (upright: the row is as it was): distance 314 / 317 -> 297; height 61 / 62 -> 57; off 15.5 / 16.4 -> 20.4 %;
  under UI 38.6 / 38.6 -> 22.3 %; turn max 32 / 24 -> 25; off while still 47/777, 53/806 -> 47/504: within the replay's noise.
- part 2 (pathprobe, isle): target changes not the story moving on 844 0 / 0 -> 0, 393 1 / 0 -> 1 (the one after: warden ->
  ferry with ferry 6.5 m nearer, the rule's 4 m switch; before it came with a goal-text flip); arrow turns 30+ on the isle 844
  4 / 5 -> 3, 393 8 / 8 -> 7 (the rest: boards walked past unread, the arrow rightly pointing back); taps ending facing a drop
  within 3 m (arrow-taps.py): 844 3 / 2 -> 2 (both taps where the turn never ran, in every build), 393 0 / 0 -> 0.

## Commits
- 2e789b7 part 1; 1407f3c part 2; 841daab part 3; 591a180 part 4; c3b5b26 parts 1-2 follow-ups (each checked by tsc on its own
  staged tree).
