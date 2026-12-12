# Task P1-Y2 notes: the attack acts that show, the first catch, the camera at the floor, presses after a cast

Brief: the supervisor's message of 12 Dec 11:05 (in the P1-Y session). Worktree /tmp/claude-0/wt-p1y (branch p1y, main merged in
at 13ef8e3 = fast-forward), scratch /tmp/claude-0/P1Y2. Lock game.lock.1. Run 52 files /tmp/claude-0/run52.
Rules: no new HUD; no edits to zip-rig.ts, zip/*; no restyling of bubbles, cards or the action button (P1-H1 owns in-world speech).

## Done
- (11:00) merged main; read run 52 (steps 1-10, 26-60) and frames 4, 6, 33, 37, 53.
- step 53 floor view: state.jsonl has pitch 0.2 (inside the drag limits -0.13..0.6) but the lens 0.9 m from Zip at y 2.36 (usually
  ~2.7 m, y 1.65) and the view ~59 deg down: the lens pulled in close AND lifted (cause to confirm by reproduction).

- (11:20) tools: pressprobe.mjs (+ pressdiff.py: pixels changed 0.2 s after a press minus the same without), floorprobe.mjs,
  castprobe.mjs (all new). Before build = merged main b-3c49d8940e09 (/tmp/claude-0/P1Y2/before/out). Runner P1Y2/job.sh (waits
  for lock 1; the supervisor held it 11:00-).
- coded, uncommitted (build a /tmp/claude-0/P1Y2/a/out):
  part 1: "Hold the shield" -> "Push back ✦" (a tap: Zip shoves in and back 0.35 m, the dome swells 20% and flares, a wave of its
  light breaks out to 2.8 m, the beam flickers, sparks at the dome's crown and at Zip); "Reach for Mira" lunges 1.0 m with a stream
  of 46 motes from Zip to her hand (ATTACK_ACTS in first-words-opening.ts); flowcheck meet: Push back check (was Hold).
  part 2: FIRST_CATCH (first word flies 2.2x, 1.1 s, 36 motes; echo.ts `first`), SAY_HOLD (the say shot holds until the thing
  has landed and made.busy is false, +1.2 s, max 6 s; kit/made-things busy getter).
  part 3: main.ts FOLLOW_VIEW.downMax .75 rad: past it the aim rises (camState.clamped counts); flowcheck skiff: her walk check.
  part 4: engine-holo.ts: presses on words/Clear while it reads out a cast are kept (ringed, style.css .queued) and done when ready.
- line endings: P1-Y's flowcheck attack block had 4 LF lines in the CRLF file (now merged on main): fixed here.

- (11:40) causes: shield act: the label said "Hold", a press only raised the dome's emissive (+1.7 pts); now "Push back ✦" (tap).
  floor: the drawn view was never limited, only the drag's pitch value (0.2 throughout); a wall behind Zip pulled the lens in to
  0.85 m above his head and the look at his pivot went 56-58 deg down. Fix: main.ts FOLLOW_VIEW.downMax .6 (the aim rises).
  greyed buttons: engine-holo disabled every word and Clear while reading out (~2-3 s); now kept and played.
  arrow 156/135 deg (steps 45, 51): the turn faced the goal itself (face = goal yaw, no way point); in both the one goal lay behind
  her (she had walked to the Courier 14 sign; then into the garden past the outlook). Nothing passed was pointed back at: the isle
  rule (never return to a board left in reach) is about choosing among several targets and does not apply to a single goal.
- commits 7080253 (WIP), 3c7928f. final build d b-04d22a1b1e03 /tmp/claude-0/P1Y2/d/out; flows queued (m-d).

- FINAL e b-5fb41b955df0 (/tmp/claude-0/P1Y2/e/out; source 6d87761, b02e676 adds only checks.json): flow 844x390 --reading 416/0,
  flow 393x760 414/0 (m-e); npm run -s check 17/18 with kitcheck failing on the unlisted probes -> listed (b02e676), kitcheck 0
  failures; teachcheck 75 tests 0 failing. Flow counts +1 each vs main (the court view check); the Push back check replaced Hold.

## Next
- report.
- part 1 before measure (tools/pressprobe.mjs: pixels changed 200 ms after a press vs the frame before, minus the same without a
  press), then the act redesign.

## Measurements (before = merged main b-3c49d8940e09; after = c b-0594eb329c61 / final d b-04d22a1b1e03; software GL)
Pixels changed 0.2 s after a press minus the same 0.2 s before without one (tools/pressprobe.mjs + pressdiff.py; masks: the
button, speech, goal line, prompts, control hint), percentage points:
| press | 844 before | 844 after (c) | 393 before | 393 after (c) |
|---|---|---|---|---|
| Cast "shield" | +21.7 | +20.3 | +20.0 | +16.9 |
| Hold the shield -> Push back | +1.7 | +16.1 (b +22.4) | +0.2 | +36.6 (b +35.1) |
| Reach for Mira | +7.3 | +4.8 (b +7.2) | +4.1 | -3.7 (b +13.1; the grab shot's own motion is large) |
| Call Mira | +64.4 | +64.0 | +71.0 | +62.2 |
| first catch | -1.7 | +0.9 (glow at Zip, mostly under the masked button/hint: frame) | +3.6 | +10.0 |
| first say | +35.9 | +36.2 | +38.3 | +38.5 |
Bed in frame while it blooms (0.1 s samples for 6 s after the say): 844 60/60 before and after; 393 15/60 both: the bed is in the
say shot for its whole bloom (the flowers are up by ~1.2 s, the shot holds 1.8 s), then the view returns behind Zip and the bed
leaves the frame. Run 52 step 6 (bare bed in the frame): the play server holds the game clock between steps, so her screenshot
was taken ~0.6 s into the say, before the flowers came up; at step 7 they are there (frame run52/step-007.png).
Longest stretch with nothing asked (attackprobe 844): before idle 6.9 s / after b idle 7.2, act 10.3 (unchanged: the acts were
already offered; what changed is that a press now shows).
Presses while the engine reads out a cast (castprobe 844, 3 casts, Clear + a word each): before 6 of 6 did nothing (buttons
disabled); after 6 of 6 kept and done when it was ready.
View down at the outlook's court (floorprobe 844: her walk, then a 1 m grid four ways, 138 views): before max 57.9 deg (2 views
over 40: (4,-3) and (4,-6), lens 0.85 m from Zip at 2.2-2.3 m, a wall behind him); after (c, limit .6 rad) max 34.4, 0 over 40.

## Commits
