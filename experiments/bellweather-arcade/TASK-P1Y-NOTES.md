# Task P1-Y notes: the note boards on Blossom Isle, the first minute's text, the Warden's scene

Brief: /tmp/claude-0/briefs/task-P1Y.md (env ENV4). Worktree /tmp/claude-0/wt-p1y (branch p1y, off main da661ca), scratch
/tmp/claude-0/P1Y. Before build b-a1d1281f8af4 frozen at /tmp/claude-0/ev/merge-x/out (not changed). Lock: game.lock.1.

## Done
- (05:30) read ENV4, brief, START-HERE, P1X notes, runs 49-51; island.ts, main.ts arrow/steer/lazy follow, pathprobe.
- run 51 steps 84-107 read from its playlog/state (see Part 1 findings below).

- (05:45) measuring tools written (uncommitted until part 1): tools/lib/isle-watch.mjs (shared measures, wired into
  tools/pathprobe.mjs) and tools/isleprobe.mjs (the plain player). Before build copied (unchanged) to /tmp/claude-0/P1Y/before/out
  (+ node_modules link). Runner /tmp/claude-0/P1Y/job.sh <label> <root> isle:<vp> pp51:<vp> pp49:<vp>, outputs P1Y/<label>/.
- (08:15) machine restarted at ~05:35 during pp51 844; re-queued m-before: isle both sizes (with stuckPushes added) + pp51 both.

- (08:30) coordinator, Desmic's direction (12 Dec morning): no new HUD (no note-mark row, no edge pips); say it in the world; part 2
  = measure only (list + counts + frames; /tmp/claude-0/P1Y/first-minute-text.md), change nothing; part 3 as written.
- part 1 coded (uncommitted): blossom-isle.ts BOARD_READ {secs .5}, BOARD_STOP {nearM 3, coneDeg 35, standM .95, easeM 1.2,
  holdS .6}, BOARD_LIGHT (a colour per board; read boards keep a small steady light; the Gate's arch has a lamp per board: dim
  unread, lit read, large+pulsing carried; "✓ read" glyph no longer shown). island.ts: read at 0.5 s or any press (pointerdown/
  keydown) with a board's text up; `left` set (a board walked away from unread is never the arrow's again); arrow board nearest
  along the walkable way (kit/nav findPath; opts.walkable from story.ts); g.setArrive spots; test hook __vlGateLamps. guide.ts:
  setArrive/arriveSpots only. main.ts: arriveAssist (ease to stop at the board, face it, hold .6 s while the same push is held;
  a release or a push another way walks on; release mid-approach keeps it armed) + a sideways/back push ends the arrow's ease
  (camLog 'arrow-held'). flowcheck isle: 4 new checks (Gate lamps & no HUD counter; press reads; walked-away board not pointed
  at; arrow + 1 s push stops at the board read).
- builds: a b-1fffa40add70 (with HUD marks+pips: dropped), b b-659845668b87, c b-b7541f3a3963 (/tmp/claude-0/P1Y/c/out).
- (08:40) chain1.sh: m-before2 (before, final probe script) then m-c (after): isle + pp51 at both sizes.

- (09:05) part 1 committed 0272396 (build c b-b7541f3a3963 = its code). Probes: tools/isleprobe.mjs (plain player + shaft cover),
  tools/lib/isle-watch.mjs in pathprobe. Part 2 probe tools/firstminute.mjs, part 3 probe tools/attackprobe.mjs (both new).
- part 3 coded (uncommitted): first-words-opening.ts ATTACK_ACTS (hold the shield during the trade: dome flares, the pause before
  the next line is cut, never a line; reach for Mira as the Eye lifts her: a 0.6 m lunge; from film time 9.0 "Call Mira" ends
  the film and he shouts static at once); trade 'quiet' wait 1.6 -> 1.0. story.ts: the acts on the action button; __vlAttack.flare.
  flowcheck meet: "Hold the shield" check. Build d b-584045811bda (/tmp/claude-0/P1Y/d/out).
- queue: chain2 (flowisle c 844+393; before atk idle/act; fm 844+393), chain3 (atk d idle/act).

## Next
- read flowisle c, atk before/after, fm; write first-minute-text.md; commit part 3 + part 2 tool; full flows on d (default and
  844 --reading); npm run -s check; report.

## Part 1 findings (before any change)
- run 51 step 91: her 3 s push from (-7.1,50.1) to (2.1,52.7) passed the tea-stall board 0.5 m off (reach 1.3) without the
  1.2 s read; step 92 she read the keeper's; step 94 "Turn toward the goal" turned the view 177 deg back to the tea stall.
- steps 95-100: the pushes went exactly as the view showed once it stood (right = south, left = north; measured from state.jsonl:
  within 10-17 deg). Replay (pp51 before, isle-watch): stick vs drawn view max 6.3 deg (844), a held push's bearing turned at most
  9.6 deg. So it was not the stick: it was the view. Step 94's "Turn toward the goal" swung the view 177 deg (to the tea stall she
  had passed in reach unread), mirroring left and right against the view she had walked in; then with the steady camera fixed,
  right and left are straight strafes, so "right" (6.4 m south toward the edge) and "left" (4.9 m back north) brought her back
  to the keeper's board twice (steps 95-100). Fix: no such swings (the arrow never returns to a board left in reach; Zip stops at
  the board so it is read), and a sideways/back push during the arrow's 0.75 s ease ends the ease where the view is.

## Measurements
### Part 1 before (b-a1d1281f8af4), isleprobe plain player, first runs (05:29 and 08:15; 40-action cap; noisy: run 2 at 844 read 5)
- 844x390: read 3 in 40 actions (0.75/10); arrow at a board left in reach 1 (mira); arrow turns >120 deg 5 of 6 taps; walk
  reversals 5; two notes held after 10 actions; count on screen 33/40; stick vs drawn view max 2.3 deg; stuck 18 pushes at
  the spring (-6.4,52.8), goal on screen so no "Turn toward the goal" offered (frame m-before/isle-844x390/06-setup-act-28.png).
- 393x760: read 3 in 40 (0.75/10); arrow at left board 1; arrow turns >120 13 of 17; walk reversals 12; two notes after 13;
  count on screen 32/40; stick vs view max 2.4 deg.

### Part 1 before (b-a1d1281f8af4) / after (c b-b7541f3a3963), same scripts (m-before2, m-c)
| measure | 844 before | 844 after | 393 before | 393 after |
|---|---|---|---|---|
| plain player: boards read / actions | 3/40 | 6/26 (all, arrow on Gate) | 3/40 | 6/23 (all) |
| read per 10 actions | 0.75 | 2.31 | 0.75 | 2.61 |
| arrow at an unread board left in reach | 1 | 0 | 0 | 0 |
| arrow turns >120 / walk reversals >120 | 6 / 5 | 3 / 3 | 13 / 13 | 2 / 2 |
| actions to two notes | 10 | 13 | 12 | 7 |
| stuck pushes (forward into the spring, no turn offered) | 19 | 0 | 0 | 0 |
| objective count on screen (goal text, unchanged HUD) | 33/40 | 17/26 | 33/40 | 15/23 |
| Gate lamps in view | 0/40 (none) | 10/26 | 0/40 | 4/23 |
| stick vs drawn view max deg | 2.8 | 2.1 | 2.4 | 3.1 |
| shaft cover (pairs on screen / goal arrow / neither) | 149/38/127 of 314 | 140/46/121 of 307 | 68/78/168 | 62/83/163 |
| run 51 replay (pp51): read / actions | 4/26 | 6/26 | 3/26 | (pending) |
| replay: arrow at unread board left in reach | 3 | 0 (3 at read boards to take a 2nd note) | 5 | |
| replay: arrow turns >120 / walk reversals | 2 / 9 | 4 / 7 | 4 / 8 | |
| replay: stick vs view max / push bearing turn max | 6.4 / 11.3 | 6.3 / 2.5 | 4.2 / 1.5 | |
Cover: no edge marks now (Desmic's no-new-HUD direction), so a board behind the view is seen only by the goal arrow for its own
board: the brief's "on screen or pointed to by an edge mark from anywhere" is NOT met (about 40% of board-view pairs at 844,
53% at 393). The cover pass also reads boards it poses at (counts differ by run).

### Part 2 (measure only, before build b-a1d1281f8af4; copy of /tmp/claude-0/P1Y/first-minute-text.md)
#### The first minute's text, before build b-a1d1281f8af4 (task P1-Y part 2: measured only, nothing changed)

Tool: tools/firstminute.mjs (sampled 4x a second in the page from the first frame; a frame each second). Player: on the title,
Start after ~3 s; then only the one action button when offered and a card's last choice after 2 s (so after catching "bloom" this
player stands still: a walking player meets more lines; this is the floor, not the ceiling). Typing lab lines and the title's
blinking REC/console line are merged into one piece. Not seen by the tool: text drawn into the 3D world (sign faces, engine hologram).
Two speakers = text of two different speakers (cards, bubbles, Zip's thoughts, lab chat) up in the same sample.

#### 844x390

Start pressed at 4.8 s. Samples 214: more than one thing to read (3+ words) in 75 (18.8 s); two speakers' text at once in 0; at most 3 things to read at once. Frames: /tmp/claude-0/P1Y/m-before2/fm-844x390/*.png (one a second).

Player: 4.8s title: ▶ Start training run; 10.9s button: Catch “bloom”

| from s | to s | for s | what | who | text | up with it (3+ words) |
|---|---|---|---|---|---|---|
| 0.00 | 7.50 | 7.75 | brand |  | BELLWEATHER | title screen, lab chat (gus) |
| 0.00 | 66.50 | 66.75 | other:round |  | Ⅱ | title screen, lab chat (gus), control hint, bubble (Mira), objective, thought (Zip (thought)) |
| 0.00 | 7.27 | 7.52 | title screen |  | VIBELEARN // SIM-LAB THE FIRST WORDS Pim & Gus’s AI lab · training v15 in a simulated town ▶ Start training run Settings Sound: On Credits | lab chat (gus) |
| 0.00 | 5.26 | 5.51 | lab chat | gus | Gus: Is the training run going? | title screen |
| 8.75 | 12.33 | 3.83 | objective |  | Catch “bloom” | bubble (Mira), control hint |
| 8.75 | 22.50 | 14.00 | control hint |  | Hold and drag here to walk | bubble (Mira), objective, thought (Zip (thought)) |
| 9.98 | 11.25 | 1.52 | bubble | Baker | Baker Bread! | control hint |
| 10.51 | 11.25 | 0.99 | action button |  | Catch “bloom” | control hint |
| 12.16 | 15.50 | 3.59 | bubble | Mira | Mira Words are up, Zip! Say them where they belong! | control hint, objective |
| 12.50 | 12.50 | 0.25 | objective |  | Say “bloom” at the bare bed | control hint, bubble (Mira) |
| 16.12 | 20.56 | 4.69 | thought | Zip (thought) | Ooh. Words have a taste. That one's crunchy. | control hint, objective |
| 16.25 | 66.50 | 50.50 | objective |  | Say “bloom” at the bare bed | bubble (Mira), control hint, thought (Zip (thought)) |
| 21.00 | 25.25 | 4.50 | thought | Zip (thought) | Words. Hanging in the air. That's new. | objective, control hint |
| 26.50 | 30.12 | 3.87 | thought | Zip (thought) | Could I just… tap one and pull it in? | objective |
| 42.28 | 43.50 | 1.47 | bubble | Mira | Mira Ha! Mine! | objective |

Moments with more than one thing to read (runs): 0.0-0.0 s (up to 2); 0.6-0.6 s (up to 2); 1.4-1.9 s (up to 2); 2.8-3.5 s (up to 2); 5.2-5.3 s (up to 2); 12.2-15.5 s (up to 3); 16.1-19.5 s (up to 3); 20.3-25.2 s (up to 3); 26.5-29.5 s (up to 2); 30.1-30.1 s (up to 2); 42.3-42.5 s (up to 2); 43.2-43.2 s (up to 2)

#### 393x760

Start pressed at 3.4 s. Samples 258: more than one thing to read (3+ words) in 82 (20.5 s); two speakers' text at once in 0; at most 3 things to read at once. Frames: /tmp/claude-0/P1Y/m-before2/fm-393x760/*.png (one a second).

Player: 3.4s title: ▶ Start training run; 8.6s button: Catch “bloom”

| from s | to s | for s | what | who | text | up with it (3+ words) |
|---|---|---|---|---|---|---|
| 0.00 | 5.75 | 6.00 | brand |  | BELLWEATHER | title screen (Zip), lab chat (gus) |
| 0.00 | 65.25 | 65.50 | other:round |  | Ⅱ | title screen (Zip), lab chat (gus), control hint, objective, thought (Zip (thought)), bubble (Mira) |
| 0.00 | 5.54 | 5.79 | title screen | Zip | VIBELEARN // SIM-LAB THE FIRST WORDS Pim & Gus’s AI lab · training v15 in a simulated town ▶ Start training run Settings Sound: On Credits | lab chat (gus) |
| 0.00 | 3.58 | 3.83 | lab chat | gus | Gus: Is the training run going? | title screen (Zip) |
| 6.75 | 8.00 | 1.50 | objective |  | Catch “bloom” | control hint |
| 6.75 | 20.75 | 14.25 | control hint |  | Hold and drag here to walk | objective, thought (Zip (thought)), bubble (Mira) |
| 7.75 | 9.37 | 1.87 | bubble | Baker | Baker Bread! | control hint |
| 8.81 | 8.81 | 0.25 | action button |  | Catch “bloom” | control hint |
| 10.01 | 10.25 | 0.49 | objective |  | Say “bloom” at the bare bed | control hint, thought (Zip (thought)), bubble (Mira) |
| 10.01 | 10.01 | 0.25 | thought | Zip (thought) | Ooh. Words have a taste. That one's crunchy. | objective, control hint |
| 10.25 | 13.75 | 3.75 | bubble | Mira | Mira Words are up, Zip! Say them where they belong! | objective, control hint |
| 14.00 | 39.60 | 25.85 | objective |  | Say “bloom” at the bare bed | control hint, thought (Zip (thought)), bubble (Mira) |
| 14.00 | 18.00 | 4.25 | thought | Zip (thought) | Ooh. Words have a taste. That one's crunchy. | objective, control hint |
| 18.76 | 22.75 | 4.24 | thought | Zip (thought) | Words. Hanging in the air. That's new. | objective, control hint |
| 23.25 | 27.25 | 4.25 | thought | Zip (thought) | Could I just… tap one and pull it in? | objective |
| 39.60 | 40.75 | 1.40 | bubble | Mira | Mira Ha! Mine! | objective |
| 41.25 | 65.25 | 24.25 | objective |  | Say “bloom” at the bare bed |  |

Moments with more than one thing to read (runs): 0.0-0.0 s (up to 2); 1.2-3.6 s (up to 2); 10.0-27.2 s (up to 3); 39.6-39.6 s (up to 2)


#### Notes on reading these lists
- Frame names count seconds from the probe's own clock (the node side); the table's times count from the page's first sample: frames
  run about 1-2 s behind the table (e.g. 844 frame t10 shows Mira's "Words are up" which the table has from 12.2 s).
- Floating words drawn in 3D (the morning's catchable words, e.g. "bell" over the garden, frame 844 t14) are NOT in the tables
  (debug.wordsAt carries only the engine's beat words): add them by eye from the frames.
- The pause button "Ⅱ" is listed as other:round (always up). "Hold and drag here to walk" is the control hint, up ~14 s.
- Looked at: 844 frames t10, t14 (Mira's line with the control hint and the objective; Zip's thought, the objective, the hint and
  a floating word, three to read at once).

### Part 3 (attackprobe, 844x390; from the attack beat's start to control back; software GL: slower than a phone)
| | before idle | before act | after (e) idle | after (e) act |
|---|---|---|---|---|
| scene length s | 50.5 | 42.7 | 48.1 | 35.6 |
| longest stretch with nothing asked s | 33.0 | 34.4 | 7.0 | 9.9 |
| stretches > 4 s | 0-7.8 (ship arrives); 17-50 (trade + film) | 0-7.9; 8.3-42.7 | 1-7.5 (ship arrives); 17-24 (the Warden's "A good shield" line: no button over his bubble); 38-43 (film after the trade) | 0.5-7.9; 9.5-16.8 (his line); 24.6-34.5 (after "Reach": take, Hush, the bolt) |
| asked | Cast; Call Mira (after the film) | | Cast, Hold the shield, Reach for Mira, Call Mira | |
Build d hid the Warden's "A good shield" line (the Hold button stood where his bubble goes and it waited unseen): fixed in e (the
acts wait while he speaks; checked: the line shows, frame m-e/atk-act/05-setup-t10.png). f: Call Mira also waits while he speaks
(m-e/atk-act/15-setup-t34.png had it over "Hush.").
- final build f b-052f1ace4f4b (/tmp/claude-0/P1Y/f/out, = ae55465 source): attack idle length 48.6 s, longest 7.3 s (ship arrives
  0.8-8.1; his "good shield" line 17.9-24.7; after the trade 38.7-44.9); act 39.4 s, longest 11.2 s (24.6-38.5 after Reach:
  his two lines and the bolt, Call now waits for "Hush." to end). npm run -s check on f: 18/18, teachcheck 75 tests 0 failing.
- full flows on f: default 393x760 413 passed 0 failed; 844x390 --reading 414 passed 1 failed: [views] looking-back 403 draws
  (budget < 400): the Gate's 12 lamp objects stood visible in the town. g (cadf8f7, b-7147825087e1, /tmp/claude-0/P1Y/g/out): one
  instanced mesh, hidden until the isle is in play: --only views on g vs before (same run alone): looking-back 394/389, isle-gate
  348/350, isle-relay 387/389 (run noise about 5); --only views,isle on g 844: 41/0.
- (09:52) machine restarted during the full 844 --reading flow on g: re-queued (m-g flowr 844, flow 393).
- FINAL g b-7147825087e1 (/tmp/claude-0/P1Y/g/out, source cadf8f7): flow 844x390 --reading 415 passed 0 failed (m-g/flowr-844x390);
  flow default 393x760 413 passed 0 failed (m-g/flow-393x760); npm run -s check 18/18, teachcheck 75 tests 0 failing (10:40).
  Flow counts vs main (before x: 844 reading 410, default 408 per P1-X notes): +5 new checks (4 isle P1-Y, 1 attack hold).
- Done. Next: report.

## Commits
- ae55465 part 3 + part 2 tool + checks.json listing.
- cadf8f7 the Gate's lamps instanced and hidden off the isle (draw budget).
- 0272396 part 1.
