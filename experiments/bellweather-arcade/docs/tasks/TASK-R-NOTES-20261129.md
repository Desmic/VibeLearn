# Task R: the stops build on each other (branch `ring`) — done, see the final report

Brief: /tmp/claude-0/briefs/task-R.md. Scratch: /tmp/claude-0/R/.

## Done (commits a56ca94, 279f152, a38a181 (merge main), 701dc9c, 936f8fa, 96ae356, 6af4236)
- Kit (src/kit/ladder.ts, data): `room` (ring counts pieces; the engine's words and END take room; oldest piece
  falls off; `grammar.forgot`), `engine.warmth` (seeded dial: cold greedy, warm/hot draw; `per` asks; dial calls
  judged on the choice, never a lucky draw), `pinned` (the Warden's words, pushed out by the engine's own words),
  `toward` lists, `grammar.lead`, line weights; proofs roomProof / warmthProof (+ rung-4 combine); ladderRoute.
- Stations: loom-ring (Stop 2 rung 3), skiff-knot (Stop 2 rung 4), chime-lock + chime-bard (Stop 3 rung 3),
  chime-knot (Stop 3 rung 4); old consoles behind ?loom=console / ?chime=console. Isle sayings as signs.
- kit/station.ts: `stars.joins`, `firstTryAll` (one banner a stop; the dial calls scored as one set, I6).
- Decoys unsigned (blind critic): the Gate's planted note is plain paper "Unsigned note"; the relay's jam note
  has no "Warden:". The relay's "Surrender." is unchanged.
- Peal fed by the ring stations at Stop 3.

## Verified
- tsc clean; npm run check: 4 ✗ (baseline); kittest 0; laddercheck 0 failures.
- Flowcheck at 844x390: loom,chime 98/1 (c-fc844; the one fail was a test expectation, fixed in 96ae356);
  chime 56/0 (d-fc844, build 6af4236). isle,relay,chime,warm at 844x390 (b-fc844): isle/relay/warm all pass.
- Full portrait flowcheck on the merged build a38a181 (b-fcP): 299 passed / 5 failed, all 5 the test bugs fixed
  after it (banner-row selector; bard read after the great bell opened). Not re-run in full since.

## Measurements (same scripts before and after)
- Guessing (guess.mjs): before loom 1 of 2, chime 3 of 3 decisions guessable ≥ 0.2; after loom-ring 0.004,
  skiff-knot 0.017, chime-lock 0, chime-bard 0.011, chime-knot 0 (loom-fit's cut step unchanged, 0.256 by the
  rules' 4 kinds of marks).
- Taps (stops.mjs, Stops 2–3 from to-loom): before confirm 1, skips 13, list picks 4 (3 tiles + 1 of 4 answers),
  moves 15; after confirm 0, skips 9, list picks 0, moves 33 (words onto the ring and casts). Dial taps are not
  counted by the recorder (a pinned element, not a console).
