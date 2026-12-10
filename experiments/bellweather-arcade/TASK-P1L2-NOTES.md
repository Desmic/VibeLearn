# Task P1-L2 notes: the Gate and the relay on the ring; lazy rules; the bard's word; layout at 393x760

Brief: the supervisor's follow-up message (11 Dec) to task P1-L. Worktree `/tmp/claude-0/wt-p1l2`, branch `p1l2` (from
main f2b84b2). Scratch: `/tmp/claude-0/P1L2`.

## Baseline (main f2b84b2, 11 Dec)
- build ok; teachcheck 69 tests, 7 failing, all known (`base/teachcheck.txt`); laddercheck 0 failures.
- Rules at load (node, 3 runs, `scripts/time-rules.mjs`): first-words-echo 206/252/224 ms (160 KB); stop2-loom
  193/223/207 ms; stop3-chime 1189/1192/1020 ms (lock 650 KB, knot 315 KB, bard 70 KB).

## Plan (supervisor's order)
1. Gate and relay as ladder machines (context; sequence/context); off the expected list.
2. Lazy rule tables (per machine on first open, or per cast); "The" back on the lock plate; load and per-cast time.
3. The bard gets a word choice; call order shuffled per visit.
4. 393x760: the great bell's ring off the left edge, Cold off the words, "locked" readable.

## Done
- Part 1 (committed; full flow at both sizes queued on `build-a`): kit `engine.context` / `prompt` / `whole`, `place.outcome`, `predict '*'`,
  `preamble`; GATE_LADDER (six notes, sure .6, prompt "gate take the") + RELAY_LADDER (log, n 4, sure .5) with their
  extra steps (`withSteps`); stations' content.ladder; island.ts and relay.ts on the new actions; two boards (ferry,
  gossip); misfire cards/plays, Peal hooks, flowcheck isle/relay; laddercheck finds stations in lists.
  Node: teachcheck 74 tests, 4 failing, all known (3 entries taken off); laddercheck 0; pealcheck 0; check 18/18.

  Flow `--only isle,relay,misfires` on build-a (`ev/flow-a-isle`): 39 passed; 2 failures from the frozen build missing
  node_modules (linked since); frames 00-07 looked at.
- Gate/relay rules at load (node): first-words-rules 18-27 ms (GATE 29 KB, RELAY 15 KB).

- Full flow default on build-a (part 1, before the merge): 383 passed, 0 failed (`ev/flow-a-default`). Probe shots
  `ev/shot-393`, `ev/shot-844` (Gate calls, two new boards, relay console) looked at.
- Supervisor addition (11 Dec): Gate dialogue cut (part 1b, 54f8ada); main (P1-V) merged (ebaace6), check 18/18.
- Part 2 (uncommitted until the browser timing): kit lazyRules (game-rules.ts) + lazy station engine (station.ts) +
  lazyLadderRules; every ladder rules spec lazy; "The" back on the lock plate (target "The evening bell rings at");
  engine: fixed casts remembered, no-context fast path; rulecheck: a capped exploration's unexplored states are not
  softlocks (the lock with The has >200k states). Node load 25/261/194/1259 ms -> 1/1/3/1 ms (first-words-rules, echo,
  loom, chime); first use of the lock 1.2-1.4 s make + 30-57 ms engine (1570 KB); a cast 0.05 ms rules, 0.4-0.7 ms act.
  Browser before (build-a): stations made at 4.0-7.0 s, longest task 1.2-2.3 s; a lock cast 0.9 ms.

- Part 2 committed (c78f713) after browser timing (`ev/time-after`) and the chime segment with "The" (75/0,
  `ev/flow-c-chime`).
- Part 3 (8446b75): bard word choice + call row per visit. The "Paper" design failed the flow's evidence check (casts
  without the word counted as forced by the kit's judgementKind); fixed in 09929a9 with "sleeping" after "the".
  The naive caller now plays 8 shuffled visits; the Gate's call row is fixed data (content.calls).
- Part 4 (de6f082): upright framing fits the whole ring, centred; dial a row under the ring (upright) / column left of
  the ring's width (sideways); "locked" tag .15. Chime 393/844 shots looked at (`ev/flow-e-chime-*`, Paper design).
- Merged main at fe7ae1d (bf9d267); check 18/18; final build `build-g`.

- Final runs on build-g (bf9d267): flow default 388 passed, 0 failed (`ev/flow-g-default`); 844x390 --reading 388/0
  (`ev/flow-g-844`). Reading, Blossom Isle (beat isle) blocking words 362 (P1-V h-844) -> 276; Gate's own cards
  186 -> 102 on a path with one more Gate cast; relay console 117 -> 114 with one more send; stars 59 -> 60.
- The "locked" tag at 393 was hidden behind Oriel standing in front: moved beside the slot, drawn on top, height .2.
  Chime segment 76/0 at 393 (`ev/flow-i-chime-393`, tag .2) and 76/0 at 393 and 844 (`ev/flow-h-chime-*`, tag .15).

## Next
- Report to the supervisor.

## Commits
- b66a2d6 part 1 · ebaace6 merge P1-V · 54f8ada part 1b (Gate says less) · c78f713 part 2 · 8446b75 part 3 ·
  09929a9 part 3 fix · de6f082 part 4 · bf9d267 merge fe7ae1d · (next) part 4 fix: locked tag
