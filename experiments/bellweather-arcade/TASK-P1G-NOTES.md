# Task P1-G notes (one objective at a time, a first flight you can fly, getting around)

Brief: `/tmp/claude-0/briefs/task-P1G.md`. Worktree `/tmp/claude-0/wt-p1g` (branch p1g, off main 7c4b59b), scratch
`/tmp/claude-0/P1G`. Baseline build b-ec85a9759d55 frozen at `/tmp/claude-0/P1G/before/out`.

## Measure (part 1)
`tools/pathprobe.mjs <playlog> --root <build> --out <dir> --input touch --viewport 844x390`: replays blind run 48's actions
(the notes part by a fixed reader), records every game tick. Before: `/tmp/claude-0/P1G/m-before-844/`.

## Done (all committed on p1g; final build b-fcfee6ee3585 at /tmp/claude-0/P1G/final2/out)
- 1 `tools/pathprobe.mjs` (the measure; real-time replay through tools/lib/hands.mjs, notes by a fixed reader), listed in
  tools/checks.json.
- 2 star goals: no loud callouts; `guide.starGoals` chip under the pause button (loud data `goals`, `text.optional`),
  once the player has started on the machine (a station act) and the objective has stood 2.5 s; a flight's after the
  steering stretch (`flightReady`). The goal line stays for callouts, thoughts, barks and toasts (yields to speech and
  cut-ins only: `.voice-speech`). After the attack the objective "Call Mira" comes first; 'mario' and 'voice-gone' after.
- 3 steering stretch: kit `FlightPractice` (lane-flight.ts), data `BLOSSOM_PRACTICE`, BLOSSOM_LANE loop west (169 -> 247
  m; an east loop ran through the conservatory isle: looked at along the lane, /tmp/claude-0/P1G/lanecheck/sheet-*.png);
  a drag across the view banks while riding (main.ts).
- 4 steerHold: no more 4 s of dead forward after arriving by the arrow (eased 0.8 s, on the clock).
- 5 camera: teleport keeps the view when Zip only turns on the spot (<1.5 m); glance max 90 -> ~28 deg; nothing turns by
  itself within 2 s of a drag (glance, lazy follow); resume after a shot at most +-0.45 rad.
- 6 boards spread (reach 1.3 m each, data), "read" tick over a read board, unread first; camera log goal key keeps "#".
- 7 ring sign close-up folds to a chip after a cast; tap brings it back; a new twist shows its signs in full again.
- flowcheck: skiff goals check -> chip; boards from data; flight stretch check; sign chip check.

## Next (after the server restart, 11 Dec ~15:20 IST)
- merged main 5b07006 (new Zip, closer camera); new "before" = /tmp/claude-0/P1G/beforez/out (b-1a0a01d7225e).
- supervisor items: (a) flowcheck skiff taps held-clock and guarded, twist words order-free: done (14fd224);
  (b) word gap probe (tools/_p1g_wordgap.mjs, scratch, not committed) zip=old vs new at both sizes: /tmp/claude-0/P1G/wordgap2.
- running: flow5-def (final5), flow6-844 --reading (final6 b-2dee32ba732b), probes m-f6-844, m-f6-393, m-bz-393.

## Measurements (pathprobe, blind run 48's path; before = b-ec85a9759d55)
844x390 before (m-before-844b): objective 18 texts, 2.7/min, 29 changes, 17 without the story moving on (6 to a star
goal, 11 the same goal back after a blank), star goals in the objective's place 6; flight 17.4 s, 14.0 s under control;
dead forward 2 of 32; camera 12 turns by itself (shot 7, shot back to a new view 3, shot back to the view before 1,
glance 1), asked 6 (drag 3, arrow 3), flight 2; boards shared reach 16.1 m2, nearest 2.56 m; notes reader 14 actions.
393x760 before (m-before-393): objective 16 texts, 2.74/min, 23 changes, 13 unearned (6 star, 7 blank), star goals 6;
flight 17.4/14.0 s; dead 2 of 31; camera 11 by itself (shot 5, back-new 3, back-before 2, glance 1).
844x390 after3 (b-07f4e14d61f2): objective 13 texts, 1.44/min, 24 changes, 11 unearned (0 star, 11 blank), star 0;
flight 29.5 s, 26.0 s under control; dead 0 of 32; camera 11 (shot 7, back-new 1, back-before 2, glance 1 = an arrow tap
mislabelled, fixed in the probe since); boards shared 0 m2, nearest 4.18 m; notes 14 actions.
## Commits

## Measurements on 5b07006 (new Zip, closer camera), 844x390
Before = main 5b07006 (b-1a0a01d7225e, /tmp/claude-0/P1G/m-bz-844); after = p1g merged (b-2dee32ba732b, m-f6-844).
- objective's place (pathprobe --recount): 21 texts / 31 changes / 17 not the story moving on (7 star goals, 10 the same goal
  back after a blank), 3.35 texts a minute -> 20 / 23 / 3 (0 star goals, 3 blank), 2.17 a minute. Star goals in the
  objective's place 7 -> 0. At 393x760 after: 20 / 22 / 2, 2.47 a minute.
- first flight: 17.2 s long, 13.8 s under the stick -> 29.4 s, 26.0 s (both sizes).
- forward pushes of a second on open ground that moved Zip < 0.2 m: 1 of 32 -> 0 of 32 (393: 0 of 32).
- camera turns of 30+ deg by itself: 14 -> 12 (story shots 10 -> 8, back from a shot to a new view 3 -> 1, back to the
  view before 1 -> 2, glance 0 -> 1). Target (half) not met: most are directed story shots, kept.
- boards: shared reach 16.1 m2 -> 0, nearest standing spots 2.56 -> 4.12 m; reader 14 actions both (fixed reader).
- word gap (scratch /tmp/claude-0/P1G/_p1g_wordgap.mjs, final5): see report.

## Final state (11 Dec evening)
- merged main b647038 (79d94f8); final build b-d94ded0355c3 (/tmp/claude-0/P1G/final8/out). check 18/18 (teachcheck 75, 0 failing).
- flow default 400/0 (flowF-def); 844x390 --reading 399/1 (flowF-844): the skiff word-tap flake.
- supervisor item (a): NOT fixed. The twist words are order-free and "Skiff" goes by its button (both hold), but "sink" is
  still taken before "rise" at the outlook in about half the skiff-only runs at both sizes (844: 2 of 3, 393: 1 of 2 on the
  last flowcheck; main: 2 of 4). Tried: held clock (worse: the game takes a tap in its next frame), hit-sphere tap points
  (portrait: no point passed), sphere-size margin, canvas-only points. Cause not found.
- supervisor item (b): see the report (scratch probe /tmp/claude-0/P1G/_p1g_wordgap.mjs).
