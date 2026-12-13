# Task P1-X: what blind run 50 stumbled on (words at the screen edge, the goal arrow, the flight's stars, the lab frame)

## Why
Blind run 50 (12 Dec log entry in `tools/AI-PLAYTEST.md`; student, 844x390, build b-a13746fa55c8, 154 actions, 7/10) is
the first tester past the Gate on the rebuilt stops. She stated the idea unprompted ("It guesses the next word based on
what it's read before... Like autocomplete on your phone"). Desmic's rule: no Stop 4 until the first 20 minutes score
8+. Runs 43-50 scored 7, 7, 7, 7, 7, 7, 6, 7. Her complaints, in the order they hurt:
1. **Words at the screen edge, held sideways.** "Words kept sliding off the side of the screen and I had to spin around
   a lot." At step 47: "the word keeps sliding off screen, this is annoying. following the rings instead". This is
   P1-W's own weak spot: at 844x390 the row of words that come to Zip stands flush with the far screen edge, small, far
   from Zip in the world and sometimes over townsfolk. It was put there because a full misfire callout (387 x 169 px)
   fits only the middle column at 390 px high and the word's "Catch" button blocked it (`TASK-P1W-NOTES.md`, the
   placer table). The fix passed the test and became a tester's first complaint.
2. **The goal arrow on the isle.** "ugh the goal arrow keeps flipping me around. back at the cliff again"; "The 'turn
   toward the goal' button sometimes pointed me at a cliff edge." This was when she most wanted to quit. The server
   counted 7 camera turns of 30 degrees or more caused by the goal arrow.
3. **The flight's stars.** "one star?? i thought i went through the rings. says the wind picked the words. confusing".
4. **The lab frame**, a complaint in three runs now (48, 49, 50), so by the three-run rule it is due: "Honestly kind of
   confusing. There's a 'sim lab' screen with people commenting on the robot like it's being tested, then suddenly
   you're in the town with loads of text flying around." Run 49: "There were lab people talking over a loading screen
   and I didn't know who they were."
5. Smaller: "got the bell word but no idea where to use it now"; after "rise... um" she was not sure whether to go and
   read signs; "there's a LOT of text everywhere, signs and speech bubbles and floating words all on top of each other".

Run 50's files: `/tmp/claude-0/ev/blind50/` (`playlog.jsonl`, `state.jsonl`, `report.md`, the screenshots by step).

Read first: `ENV4.md`, `TASK-P1W-NOTES.md`, `TASK-P1G-NOTES.md`, `tools/pathprobe.mjs`, `src/echo.ts`, `src/loud.ts`,
`src/kit/peal-bells.ts` (the callout placer and its log), `src/guide.ts` and `src/island.ts` (the goal arrow, "turn
toward the goal"), `src/kit/lane-flight.ts` and `src/worlds/blossom-isle.ts` (the flight and its stars), `src/title.ts`
and `src/story.ts` (the lab frame), `docs/DECISIONS-20261210.md` and the world bible sections on the lab frame.

## What to build, in order (finish and verify each before the next)

### 1. Held sideways, the words come back to Zip
- Measure first, at 844x390 on b-a13746fa55c8 along run 50's path with pathprobe: for each tappable word while it is on
  offer, its distance from Zip on screen (px), its drawn height (px), the share of samples where any part of it is off
  screen or under a UI box, and how many degrees the player had to turn to bring it on screen.
- Then make the words stand near Zip again in landscape: in the band beside or above him, whole on screen, at least as
  tall as at 393x760. Keep everything P1-W won: tappable words at least 56 px apart (0% under 56), tap target = drawn
  box + 12 px, the TAP prompt part of its word's target, skiff taps deterministic.
- The callout must still appear. Do it from the other side this time: let the misfire callout step aside (the compact
  form P1-W made, or a place over the top band), and move or shrink the word's "Catch" button so it does not hold the
  middle column. The check "[misfires] each new misfire is called out once" must pass 3 of 3 at both sizes, unchanged.
- A word on offer must never leave the screen while the player stands still: if it would, it comes back into view by
  itself.
- Report the same measures after. Look at the frames at both sizes.

### 2. The goal arrow neither flips nor points over a drop
- Reproduce from run 50's state log around steps 105-130 (Blossom Isle, reading the notes): record, per step, where the
  arrow pointed, what it was pointing at, and each change of target with its cause. Say in the notes what made it flip
  (my guess: the nearest unread board changes as she walks, and P1-W's lit board takes the arrow after a miss).
- Rules to build: the arrow keeps its target until that target is done or the player has walked at least 4 m nearer to
  another; it points along a walkable way, never straight at a target across a gap or off an edge (use the isle's walk
  data); "turn toward the goal" turns the view only when the player presses it, and never ends facing a drop within 3 m.
- Measure before and after on the same replay: changes of the arrow's target that were not the story moving on, and
  turns of 30 degrees or more caused by the arrow (7 in run 50).

### 3. The flight's stars say what earned and what lost each one
- Find what gave run 50 one star (state log around steps 94-103) and whether the line shown matched it.
- Each star's line at the end of the flight names its condition and the player's result in plain words (for example
  "Rings: 3 of 3" or "Chose the words yourself: no, the wind chose"). No new mechanics. A star that depends on a choice
  made before the flight says so before the flight, once.

### 4. The lab frame, first minute: one clear idea or nothing
- Do not redesign the story. Find every place the lab shows in the first three minutes (title, loading, cut-ins) and
  list what a new player sees and reads at each, with frames, at both sizes.
- Then the smallest change that makes it one clear idea: who these people are and what they are doing has to be
  readable in one line the first time they appear (the world bible and the v14 script say what that is), their lines
  never play over a loading screen or over the town's first seconds, and nothing from the lab overlaps another card.
  If the smallest honest fix is to hold the lab back until after the first word is caught, do that and say so.
- Zip's jokes stay, fewer and sharper. Keep the existing lines where they still fit; new or changed lines go through
  `tools/voice-lines.mjs` as `unvoiced: true`. Do not regenerate `public/voice/lines.json` wholesale: append only.
- Report before and after frames of the first minute and the list of lines moved, cut or added.

### 5. Only if 1-4 are done and verified
- "got the bell word but no idea where to use it": the objective for a caught word names the place in words a
  newcomer has seen, and the arrow points there.
- After "rise... um": the next objective says what to do (read more signs) in one line.

## Constraints
- Data over special cases: sizes, bands and thresholds are data beside the things they describe, not numbers in code.
- Keep each file's line endings (most sources are CRLF; check before saving, write bytes back as found). New text
  files CRLF.
- `npm run -s check` stays 18/18 with teachcheck 0 failing. Both flow tests stay at 0 failed: default 393x760 and
  `--viewport 844x390 --reading`. If a count changes, say why.
- Do not weaken or delete a check to pass it. New behaviour gets a new check in the flow test where it can be tested.
- Stars are unaffected by hints. No change to the rules of any stop.
- At most one game instance of yours at a time, under a lock file (`flock -n /tmp/claude-0/game.lock.1` or `.2`);
  `pgrep` first. The machine has 2 cores.
- If a constraint cannot be met, stop and report; do not work around it.

## Measure and report
- Before and after numbers for each part, from the same script on the same path, at 844x390 and 393x760.
- The frames you looked at, by path.
- The frozen build id and path of the build that passed everything.
- Plainly: what is not verified, what is weak, and what you would change next.
