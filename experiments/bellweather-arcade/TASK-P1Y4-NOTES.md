# Task P1-Y4 notes: Zip pinned in place (blind run 54), the glances, sideways swing, Catch picks

Brief: supervisor 12 Dec 20:00. Worktree /tmp/claude-0/wt-p1y (p1y, main merged c0d86c5), scratch /tmp/claude-0/P1Y4, lock 1.

## Part 1 (done; one check needs the supervisor's call)
- cause 1 (run 54, steps 31-44): P1-Y2's "Reach for Mira" lunge (1.0 m toward her) put Zip at (4.37,-11.4), past the outlook rail on
  unwalkable ground; every step from there is refused (probe: walkable false; 1 s pushes each way 0.00 m). Not STEER_ARRIVE, not
  GATE_STOP, not the pause menu. Fix: lunges (Reach, Push back) stop at the last walkable point (story.ts walkTo); a push on
  unwalkable ground walks Zip to the nearest walkable spot (main.ts move; hook __vlUnstuck).
- cause 2 (found by the new Gate check): two stops stacked: the arrow's walk help stopped Zip 1.3 m from the Gate's stone
  (STEER_ARRIVE) while the stone's own stop (GATE_STOP) stayed armed, so a fresh push was eased 0.42 m in and held. Fix: a stop let
  go in its last steps is done; the arrow's stop marks that place's own stop done.
- flow checks (new): outlook rail after the arrow, 4 ways; from the lunge's old landing, 4 ways; the Gate's stone after the hold,
  4 ways; breaker pass (spark beat grid, arrow at random, 3 s pushes >= 0.3 m unless a shot/freeze/card occurred during it).
- build b b-b7925938f949 (/tmp/claude-0/P1Y4/b/out, commit 7271aae): npm run -s check 18/18; flow 844 --reading 423 passed, 1
  failed: "at the outlook rail, after Turn toward the goal": [3.2, 0.25, 1.46, 2.37]: the 0.25 m is the back push straight into the
  rail (a wall). Changing this check's spot (1.5 m in from the rail) or excepting walls was refused by the session's auto mode as
  weakening a check: waiting on the supervisor.

## Part 2: run 54's turns (table: /tmp/claude-0/P1Y4/turns54.md)
| step | deg | server said | every act of the step | camLog | what turned it |
|---|---|---|---|---|---|
| 2 | 166 | other | tap:▶ Start training run | shot-back | directed shot or its return |
| 30 | 161 | shot | tap:Push back ✦ |  | directed shot or its return |
| 33 | 169 | other | tap:Call Mira ✦ | shot-back,goal,nudge | directed shot or its return |
| 34 | 174 | goal arrow | tap:Turn toward the goal | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
| 41 | 161 | other | tap:Recenter camera |  | pause menu Recenter / Return to arrival (asked) |
| 43 | 161 | glance | tap:Turn toward the goal move:forward | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
| 45 | 158 | glance | think: tap:Ⅱ tap:Return to arrival | reveal | pause menu Recenter / Return to arrival (asked) |
| 47 | 77 | other | wait: | goal,nudge,shot-back | directed shot or its return |
| 49 | 124 | goal arrow | think: tap:Turn toward the goal | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
| 53 | 61 | shot | tap:Open your engine |  | directed shot or its return |
| 57 | 52 | other | tap:Step away | shot-back | directed shot or its return |
| 59 | 35 | other | move:right |  | ? |
| 64 | 119 | glance | tap:Turn toward the goal move:forward | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
| 78 | 51 | dialogue | wait: | shot-back | directed shot or its return |
| 79 | 30 | dialogue | wait: |  | directed shot or its return |
| 80 | 37 | shot | tap:Board the skiff wait: |  | directed shot or its return |
| 82 | 32 | shot | move:left |  | directed shot or its return |
| 87 | 43 | shot | wait: |  | directed shot or its return |
| 91 | 134 | dialogue | wait: | shot-back | directed shot or its return |
| 98 | 53 | glance | tap:Turn toward the goal move:forward | arrow,arrow-face,goal,ease-skipped | "Turn toward the goal" pressed in the step (asked) |
| 103 | 101 | glance | tap:Turn toward the goal move:forward | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
| 105 | 128 | glance | tap:Turn toward the goal move:forward | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
| 113 | 178 | glance | tap:Turn toward the goal move:forward | arrow,arrow-face | "Turn toward the goal" pressed in the step (asked) |
Every "glance" in the spark beat and on the isle (steps 43, 45, 64, 98, 103, 105, 113) was a turn the player asked for, mislabelled:
the arrow's own turn was counted under camTurn.glance (main.ts glanceAtGoal's arrow branch), and the play server labelled a turn
"goal arrow" only when the step's LAST act was the arrow press (she pressed and then pushed). Step 45 was the pause menu's Return to
arrival; "other" 166/169/161 at steps 2, 33, 41 were the shot coming back and the menu's Recenter. Step 59 (35, move right at the
rail) was not reproduced: the new check measures 0.5-2.5 deg there. Fixes: main.ts counters camTurn.arrow and camTurn.menu;
playserver labels by every act of the step (goal arrow / menu). New flow check: spark-beat 3 s pushes turn the view at most 30 deg.
## Part 3
- "Catch grabbed sink when I wanted toward" (frames run54/step-061, -062): two words one over the other beside Zip; the pick
  (pickFacing) could flip between them under the thumb. Fix: echo.ts the word on offer holds against a rival for 0.6 s
  (OFFER_HOLD). Flow check: no flip within 0.6 s with two words beside Zip, turning a little. It passes on b too: it does NOT
  reproduce run 54's case; the fix is not proven.
- sideways swing on the isle: P1-Y3's 30 deg cap was in run 54's build; her isle turns over 30 were arrow presses. Not changed.
## Results on c b-9975beb56809 (/tmp/claude-0/P1Y4/c/out, bdd60ec)
- npm run -s check 18/18. flow 844 --reading 425 passed, 1 failed (the rail check, left as written).
- flow 393: 419 passed, 5 failed: the rail check; the spark-beat cap check at (-2,0) W+A: 179 deg = the push walked into the
  spark and its catch film (a directed shot, beat skiff, shot true: probe /tmp/claude-0/P1Y4/cap.mjs): the check's spot is wrong,
  not the camera; and 3 finds checks (west-plaza timeout 65 s) under load 4.7 (P1-H2 running): --only finds at 393 passes on b and
  c, 32/0.

## Next
- supervisor's calls: the rail check; the cap check's garden spot (it walks into the spark's catch film).
- after the supervisor's call on the rail check: flow 393, then part 2 (glance table, cap in the spark beat), part 3.
