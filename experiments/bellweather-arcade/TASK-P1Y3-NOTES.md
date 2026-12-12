# Task P1-Y3 notes: the view is the player's; the world shows the way; the Gate's front; the stale relay goal

Brief: supervisor's message 12 Dec 12:40. Worktree /tmp/claude-0/wt-p1y (branch p1y, main merged at 581258f), scratch
/tmp/claude-0/P1Y3, lock game.lock.1. Runs: /tmp/claude-0/run52, /tmp/claude-0/run53 (started '&title=0&beat=isle').
Do not touch: zip-rig.ts, zip/*, hud-world.ts, kit/air-letters.ts, the look of bubbles and cards. Nothing new on screen.

## Done
- (12:45) merged main; read run 53's play log (/tmp/claude-0/run53-steps.txt).
- part 4 first read: the arrow's 5 s pushes from the east side (6.6,51.5) carried her past the Gate's stone (0,47.7) to the west
  side (-6.5,46.8), then back east (7.9,48.1), then west again (-4.9,47.5): the walk help eases only 0.8 s at 2.2 m from the goal
  and then the same push runs on at full speed; the stop at a board (P1-Y) is only for boards.

- (13:20) tools: pathprobe (--start; per turn: step, Zip facing the lens, goal in frame; per arrow press: the next 2 m of the
  walkable way in frame (main.ts hook __vlWayAhead), Zip facing the lens; pushes with Zip facing the lens), isleprobe (actions from
  "all read, two notes" to "Talk to the Gate"), trailprobe (new: isle and court grids, 4 views, the way's first 3 m drawn on
  screen; frames day/dusk; `--extra '&trail=0'` = the letter thread before). Runner /tmp/claude-0/P1Y3/job.sh; pp52 cut at step 56
  (past it the replay waits on engine chips for 40 min).
- before (b-e1b394c7b72a = main + hooks): pp53 844: unasked turns 30+ outside shots/dialogue 0; arrow presses 7, way's next 2 m in
  frame 7/7, Zip facing the lens 0/7; arrow turns 111, 101, 111, 152, 154, 174 deg; overshoot reproduced (steps 19-22: 6.6,51.5 ->
  -6.5,46.8 -> 7.9,48.0). isle 844: plain player to the Gate 3 actions after all read (1 s pushes do not overshoot).
- run 52's "other" turns (server): shot-backs after say shots and Mira's game (camTurn.resume 0.87 rad = a fresh return), i.e.
  shots; step 45/51 arrow presses with the goal behind her.
- coded (build b b-b57311169f26): part 5 (relay.ts onReached; island: the call is made when Mira answers; flowcheck relay check);
  part 3 trail (kit/way-motes.ts one Points draw; worlds/first-words-way.ts WAY_SHOW; main tickMotes: full when still .8 s, 5 s after
  a new goal or a press, .12 walking toward the goal, .55 astray; replaces the letter thread; ?trail=0 the thread); part 2 the
  arrow faces the walkable way's next step always (was: only when the straight line crossed a drop); part 4 GATE_STOP (walk help
  eases Zip to a stop at the Gate's stone with two notes, holds 2.5 s); part 1 LAZY_P1Y3 (the follow turns at most 30 deg) and
  STEER_BACK (walk help never bends a push back toward the lens).

## Next
- part 0: replay tool = pathprobe (+ --start, turns record Zip-facing-lens and goal-in-frame after) on runs 52 and 53, both sizes.

## Measurements
### Part 0: every turn of 30+ deg without a drag in runs 52 and 53 (server's list; camLog of the step; frames; the replay on the
before build, 844x390: where it left Zip and the goal). Run 52's replay stops at step 56; steps not reproduced are where the
replay's path differs. (copy: /tmp/claude-0/P1Y3/turns-table.md)
| run | step | deg | cause (server; camLog of the step) | frames before / after | replay (before build): Zip facing lens, goal in frame |
|---|---|---|---|---|---|
| 52 | 2 | 166 | other; shot-back | run52/step-001.png / step-002.png | shot back to a new view 163: lens no, goal None |
| 52 | 6 | 34 | shot; - | run52/step-005.png / step-006.png | shot 78: lens no, goal None |
| 52 | 9 | 49 | other; - | run52/step-008.png / step-009.png | drag 76: lens no, goal True |
| 52 | 11 | 30 | other; - | run52/step-010.png / step-011.png | not reproduced |
| 52 | 14 | 57 | shot; - | run52/step-013.png / step-014.png | not reproduced |
| 52 | 15 | 52 | other; shot-back,goal | run52/step-014.png / step-015.png | not reproduced |
| 52 | 20 | 120 | shot; - | run52/step-019.png / step-020.png | not reproduced |
| 52 | 21 | 135 | other; shot-back,shot-back | run52/step-020.png / step-021.png | not reproduced |
| 52 | 24 | 179 | shot; - | run52/step-023.png / step-024.png | shot 159: lens yes, goal None; shot 163: lens no, goal None |
| 52 | 25 | 179 | shot; - | run52/step-024.png / step-025.png | shot 163: lens no, goal None |
| 52 | 38 | 86 | shot; - | run52/step-037.png / step-038.png | not reproduced |
| 52 | 39 | 47 | shot; - | run52/step-038.png / step-039.png | not reproduced |
| 52 | 40 | 83 | other; shot-back | run52/step-039.png / step-040.png | not reproduced |
| 52 | 45 | 156 | goal arrow; arrow,arrow-face | run52/step-044.png / step-045.png | drag 129: lens no, goal True |
| 52 | 48 | 92 | other; goal,nudge,shot-back | run52/step-047.png / step-048.png | shot back to the view before 70: lens no, goal False |
| 52 | 51 | 135 | goal arrow; arrow,arrow-face | run52/step-050.png / step-051.png | goal arrow 166: lens no, goal True |
| 52 | 84 | 44 | shot; - | run52/step-083.png / step-084.png | not reproduced |
| 52 | 86 | 31 | shot; - | run52/step-085.png / step-086.png | not reproduced |
| 52 | 87 | 45 | shot; - | run52/step-086.png / step-087.png | not reproduced |
| 52 | 89 | 60 | shot; - | run52/step-088.png / step-089.png | not reproduced |
| 53 | 5 | 30 | other; goal,nudge | run53/step-004.png / step-005.png | not reproduced |
| 53 | 7 | 111 | goal arrow; arrow,arrow-face | run53/step-006.png / step-007.png | goal arrow 111: lens no, goal True |
| 53 | 13 | 82 | goal arrow; arrow,arrow-face | run53/step-012.png / step-013.png | goal arrow 101: lens no, goal True |
| 53 | 15 | 113 | goal arrow; arrow,arrow-face | run53/step-014.png / step-015.png | goal arrow 111: lens no, goal True |
| 53 | 20 | 153 | goal arrow; goal,nudge,arrow,arrow-face | run53/step-019.png / step-020.png | goal arrow 150: lens no, goal True |
| 53 | 22 | 157 | glance; arrow,arrow-face | run53/step-021.png / step-022.png | goal arrow 158: lens no, goal True; goal arrow 174: lens no, goal True |
| 53 | 23 | 175 | goal arrow; arrow,arrow-face | run53/step-022.png / step-023.png | goal arrow 174: lens no, goal True |
| 53 | 38 | 51 | shot; - | run53/step-037.png / step-038.png | not reproduced |
| 53 | 39 | 49 | dialogue; shot-back | run53/step-038.png / step-039.png | not reproduced |
| 53 | 47 | 117 | goal arrow; arrow,arrow-face | run53/step-046.png / step-047.png | not reproduced |
Reading: no turn came from a new goal's glance, the whiskers, the room slip or the slow follow (camWhy glance/whisker/follow
unchanged across them in both runs). They are directed shots (say shots, the attack, Mira's game, the flight), the view coming back
after a shot (fresh when Zip was moved >3 m: "shot-back"), and the goal arrow (run 53: 6 presses, 111-175 deg, the goal behind
her each time after an overshoot). Run 53 step 5 (30 deg, server "other") is the walk after her tap on the satchel. Zip never ended
facing the lens after a turn in the replay; the goal was in frame after every arrow press. Run 53 frames step-020 (the Gate ahead
after a press) and step-024 (past the Gate at the hedge's west end, the arrow pointing back behind her).

### Parts 1-3, before -> after (before b-e1b394c7b72a = main + test hooks; after b b-b57311169f26 / c b-fa9e30df1b4f)
| measure | 844 before | 844 after | 393 before | 393 after |
|---|---|---|---|---|
| run 53 replay: unasked turns 30+ outside shots and dialogue | 0 | 0 (b) | not run (replay stalls at 393) | |
| run 52 replay (to step 56): same | 0 | 0 (c) | | |
| run 53 replay: pushes with Zip facing the lens (samples) | 147 / 2564 (steps 10, 28, 45, 47) | 55 / 2677 (b; steps 10, 28, 33, 45) | | |
| run 53 replay: arrow presses: way's next 2 m in frame / Zip facing lens | 7 of 7 / 1 | 4 of 7 full, 6 of 7 half+ / 0 (b; the path differs after step 14) | | |
| trail: share of grid views with the way's first 3 m drawn on screen, isle | .87 (letter thread) | 1.00 | .30 | 1.00 |
| same, town court | .78 | .97 | .22 | .78 |
| plain player (1 s pushes), actions from all read + two notes to "Talk to the Gate" | 3 | 3 | 3 | 2 |
Trail "before" is the same build with ?trail=0 (the letter thread; the before build has no drawn-marks hook). Frames (trail, c):
/tmp/claude-0/P1Y3/m-c/trail-844x390/00-setup-isle-day--4_51.png, 02-setup-isle-dusk--4_51.png, 03-setup-court-day-2_4.png,
04-setup-court-day--3_-2.png; 393: /tmp/claude-0/P1Y3/m-c/trail-393x760/*. Draws in the court (trailprobe's last view): 305 ->
263 at 844 (the motes are one draw; the letter thread was one too: the difference is the view).
isle flow (--only isle, c, 844): 39/0 with the two new checks (motes at his feet on screen when still: 7 of 17; arrow + 4 s push
stops 0.88 m from the stone, "Talk to the Gate" up).

### Final (f b-8ffd59b80c6a, /tmp/claude-0/P1Y3/f/out, source bd0b12d = main eae08a1+ merged)
- npm run -s check 18/18 (teachcheck 75, 0 failing); flow 844x390 --reading 420/0; flow 393x760 418/0 (+5/+4 new P1-Y3 checks:
  way shown when still, Gate stop, 30 deg cap, relay goal; views draws 390/340/373 under 400).
- part 4 cause: the arrow's walk help eased 0.8 s at 2.2 m from the goal and then the same push ran on past it at full speed, so a
  5 s push crossed the lawn past the Gate's stone and the next press turned her 150-175 deg back. Fix: GATE_STOP (stop at the
  stone with two notes) and STEER_ARRIVE (the walk help stops at any goal and holds while the same push is held).
  Long-push plain player (5 s pushes): before never reached the Gate in 60 actions (29 arrow turns >120 deg, 2-3 boards read) at
  both sizes; after: 844 all 6 read in 20 actions, Gate 2 actions after the second note; 393 5 read in 19, Gate 2 actions after.
  1 s pushes: unchanged (3 / 3 actions; 393 3 / 3).
- trail (f): isle 1.00 both sizes; court .97 (844) / .77 (393); with hud=world 1.00 / .97 at 844. Frames m-f/trail-*/.
- run 53 replay 844 on f: unasked turns 0; arrow presses 7, way's next 2 m in frame 7/7, Zip facing lens 0; arrow turns 118, 123,
  92, 147, 153, 165 (the replay's taps come where the tester pressed; her pushes are replayed as hers). Pushes with Zip's front to
  the lens 136/2569 (before 147/2564): not improved. 393 replay: stalls after step 45 (relay) in every build; not measured.

## Commits
