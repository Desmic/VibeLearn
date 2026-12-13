# Task P1-G: one objective at a time, a first flight you can fly, and getting around (from blind run 48)

## Why
Blind run 48 (11 Dec, explorer, landscape 844x390, build b-ec85a9759d55; log: `tools/AI-PLAYTEST.md`, last section; the
run's files: `/tmp/claude-0/ev/blind48/run/` with `playlog.jsonl`, `trace.md`, `report.md` and every step's frame) scored
7/10, like the five blind runs before it. The idea now lands more completely than ever (the tester called the engine
"a tiny language model", said the signs are "what the engine has been reading", and spotted the Gate's planted note),
but the score does not move, and the tester's reasons are the same ones as in runs 43 and 44:
- **Objectives.** "After the voice got stolen the objectives kept flickering - Find 2 misfires at the Gate, Listen in on
  the Warden's channel, Find 2 misfires at the relay, Take the satchel - I wasn't sure which one was real."
  "objective banners flicker between conflicting goals".
- **Flying.** "That flight was over before I figured out I could steer. Wanted more of that." "I'd want clearer
  objectives and a proper go at the flying."
- **Getting around.** "the camera swung on its own a lot", "early on I pushed forward and the robot just stood there
  until I tried sideways", "I walked into a window once."
- **Blossom Isle's notes.** "boards close together, I kept landing on the same ferry board twice and had to hunt for
  Mira's page"; "the satchel/notes bit dragged a little".
- **Writing.** "festival board stays up while casting, captions pile up".
Desmic's rule (Vision 2.1): no Stop 4 until the first 20 minutes score 8+. This task is aimed at that number.

Read first: `ENV4.md`, `DECISIONS-20261210.md` (B3: no jump or glide yet; flying is the skiff), the blind run's trace,
`src/loud.ts` and `src/worlds/first-words-loud.ts` (star goals, the goals callout, `secs`), `src/guide.ts` (the goal
line, the arbiter of P1-V and P1-V2: `TASK-P1V-NOTES.md`, `TASK-P1V2-NOTES.md`), `src/flight.ts` and the flight data in
`src/worlds/`, `src/main.ts` around `steerAssist` (line ~633: `steerHold` returns no movement while forward is held,
which is probably "the robot just stood there") and the follow camera, `src/sign-inset.ts`, `src/island.ts` and
`src/worlds/blossom-isle.ts` (the six note boards), `tools/flowcheck.mjs` (its reading recorder and segments).

## What to build, in order (finish and verify each before the next)
1. **Measure first**, with one script you keep: from a scripted run of the same path as blind run 48 (title to the open
   Gate) at 844x390: how many different texts appear in the objective's place per minute and how often it changes without
   the player finishing anything; seconds of the first flight and seconds of it under the player's control; how many
   times a forward input moves Zip less than 0.2 m in a second on open ground; camera turns of 30 degrees or more without
   a drag, by cause; taps on a note board that was already read.
2. **One objective at a time.** The story's objective is the only thing in the objective's place and never alternates
   with star goals. Star goals (the "☆ Find 2 misfires at the Gate" kind) are shown only at their own stop, once, as
   what they are (optional stars: a different look and place from the objective, small, and after the objective is
   clear), never for a stop the player has not reached, and they stay findable in the pause menu or the stars banner.
   After the attack, the first thing on screen is the one objective. Show the before and after sequence of what occupies
   the objective's place along the run.
3. **A first flight you can fly.** The first flight to Blossom Isle is where the player learns steering: in its first
   seconds one clear prompt and a safe stretch to try it (drag or keys to bank; a ring of petals or lanterns to steer
   through that needs a real turn), then the existing drones and wind words; long enough that a new player steers for at
   least 20 s (today: measure it); the flight's star goals judged only after the steering beat. Do not add jump or glide
   on foot (decision B3). Keep the later flights' lengths unless the same problem shows.
4. **Forward always moves.** Find why a forward push can leave Zip standing (start with `steerHold` in `steerAssist`)
   and remove the dead input: any stick or key input moves him the same frame, with assist blending in rather than
   holding him. Zip does not walk into glass he cannot pass (the window in the trace: find it; give it a visible sill,
   frame or collision that reads, or steer him along it).
5. **The camera turns less on its own.** From your count: keep story shots that carry a beat; remove or soften turns of
   30 degrees or more that only re-aim (after a shot returns, come back to the player's last view, not a new one); never
   turn while the player is dragging or within 2 s of a drag. Target: half the unasked turns over the same run.
6. **The notes on Blossom Isle.** Space or re-arrange the six boards so each has its own standing spot (no two prompts
   within 1.5 m), mark a read board as read at a glance, never offer a read board first when an unread one is as near,
   and fix the objective line that read "Read the notes . Take up to two." (the count missing). The satchel step should
   take fewer actions than in the trace; count them before and after.
7. **The sign close-up steps back.** In the ring, the close-up of a sign shows when it first matters and when the
   player asks (tap the small sign chip to bring it back), not for the whole time; once the player has cast with it in
   view, it folds to a chip. Keep P1-V2's 13 px rule and its flow checks (change them where the behaviour changes).

## Constraints
- Worktree `/tmp/claude-0/wt-p1g` (branch `p1g`, off main 7c4b59b), scratch `/tmp/claude-0/P1G`.
- Running at the same time: P1-Z2 (Zip's body: `src/zip-rig.ts`, `src/zip.ts`, and a ZIP_FORM-based follow-camera
  helper plus camera constants in `main.ts`: keep your camera edits to behaviour, not those constants, and expect a
  merge) and P1-M (music: `src/kit/soundscape.ts`, sound hooks as one-liners in `main.ts`, `story.ts`, `kit/compile.ts`).
- Data over special cases: star-goal rules in the loud data, flight beats in the flight data, board spots in the isle
  data. Keep each file's line endings (most are CRLF).
- Never two game instances per lock (`flock -n /tmp/claude-0/game.lock.1` or `.2`; shared with other workers and the
  supervisor). Commit after each finished part: the server has restarted twice today.
- `npm run -s check` 18/18 (teachcheck 75 tests, 0 failing; a check may take up to 600 s); the flow test at the default
  size and at 844x390 `--reading` ends with no new failures (baseline 393/0 at both sizes on 57bbd1a; logs in
  `/tmp/claude-0/ev/merge-lv/`). Any new or changed spoken line goes into the voice lines list marked unvoiced.
- If a constraint cannot be met, stop and report; do not work around it.

## Report
Per file; commits; every number from part 1 before -> after; the objective-place sequence before and after; frames you
looked at for each part at 844x390 and 393x760; flow and check results; not verified (feel, a real phone); weak spots;
Proposed changes in their own section.
