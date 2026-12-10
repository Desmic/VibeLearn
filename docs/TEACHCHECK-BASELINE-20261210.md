# Teachcheck baseline, 10 Dec 2026: which stops teach their rule today

Task P0-B (branch `p0b`). Source of the idea: review C, "A cheap automatic check that a stop teaches its rule", and its
findings 1, 2 and 5; review B finding 1. This page is the work list for rebuilding the stops: every gap below is in the
game's data as a dated, explained `expected` entry (`experiments/bellweather-arcade/src/worlds/teachcheck-expected.ts`),
and the check fails the moment a new gap appears or a listed one is fixed without being taken off the list.

Measured on the build of `main` (camera K5 + K5b + task W) with this branch's tools; node only, no game run.

```text
cd experiments/bellweather-arcade && bash tools/build.sh
node tools/teachcheck.mjs                                      # the game: 67 tests on 9 stations, ~36 s
node tools/teachcheck.mjs --game fixtures/night-market/game.mjs  # the fixture: 5 tests on 1 station, ~1 s
node tools/teachcheck.mjs --only chime-bard                    # one station
```

Result today: the game, 21 of 67 tests fail, all 21 known; the fixture, 3 of 5 fail, all known. Both exit 0.

## What the tests mean

Everything comes from the game's own data: the manifest's stations, each station's `teaches` tags, its ladder (the
next-word engine's data) when it has one, and its rules.

- **`teaches:<idea>` (rule-off ablation).** The idea is switched off in the station's engine and the station's solution
  is played again. The idea is *taught* only if every winning line stops winning as well as it did, or the naive first
  try (the ladder's `obvious` ring, at the dial's starting notch) starts working as well as a winning line did. If any
  winning line still wins, the player can pass without the idea. How each idea is switched off is the game's data
  (`ideas`), from switches the engine knows:

  | Idea (tag) | Switch | What changes |
  |---|---|---|
  | sequence | loop | the engine adds nothing but the end of the sentence |
  | context | context, plant | it reads one word back instead of n-1; the pinned word is ignored (both must matter) |
  | pieces | pieces | every word is one piece |
  | room | room | no room limit, nothing falls off the ring |
  | sampling | odds | every word it read after a context is equally likely, ties not broken |
  | temperature | dial | every notch at the dial's starting warmth |

  A station with no engine (its rules are a hand-written outcome table) cannot have an idea switched off, so it cannot
  show that it teaches one: that test fails as such.
- **`naive:<player>`.** Four scripted players who never reason, playing the station's real rules (the actions the game
  sends). *Solves* means reaching the goal with no answer judged wrong. None of the first three may solve it; random
  play may solve it at most 5% of 1,000 seeded runs. Players without a ring (written tables) only have first and
  random.
  - **appender:** the obvious try, then each newest word added at the end (the oldest free word off when full).
  - **glyph:** the obvious try, then before each cast the biggest word of the engine's fan that it can load.
  - **first:** the words on offer in the order they came, as many as fit (no ring: the first action on offer that
    leads somewhere new).
  - **random:** a random line of the words in hand and a random notch, up to 12 casts (no ring: random actions, 60).
  None of them turns a dial or makes a call (calls are optional).
- **`default:<decision>`.** Over every reachable state of the rules: no right judgement may be *forced* (no other
  answer on offer, and no other value of anything the player can set, is judged otherwise) or rest on a setting the
  player never changed (its starting value wins and another would not). The test is `judgementKind` in
  `src/kit/station.ts`, the same one the station now uses at play to keep such moves out of the learning record.

## Baseline: which tests fail today, per station

| Station | Fails today | Passes |
|---|---|---|
| wake-skiff | naive:appender, naive:glyph | teaches:sequence; first; random 0.0%; both defaults |
| blossom-gate | teaches:context (no engine) | first; random 0.6%; all 4 defaults |
| relay-contact | teaches:context, teaches:sequence (no engine) | first; random 1.0%; both defaults |
| loom-fit | teaches:pieces, teaches:room (no engine); naive:random 24.3% | first; default |
| loom-ring | teaches:pieces, teaches:room | teaches:sequence; all four players (random 0.1%); default |
| skiff-knot | teaches:pieces, teaches:context; naive:appender, naive:first | teaches:room, teaches:sequence; glyph; random 1.2%; default |
| chime-lock | none | sampling, temperature, context; all four players (random 0.3%); default |
| chime-bard | teaches:temperature; naive:appender, glyph, first; default:warmth-for-fresh | teaches:sampling; random 3.9% |
| chime-knot | teaches:context (the plant), teaches:pieces | sampling, temperature, room; all four players (random 0.9%); default |
| fair-shares (fixture) | teaches:equal-parts (no engine); naive:first; naive:random 19.9% | both defaults |

Not tested: Mira's sentence in the opening (it has ladder rules but is not a station in the manifest: it judges
nothing).

## Why, in plain words (the work list)

**Wake the skiff.** It teaches the loop, and the loop is real: with an engine that adds only the sentence's end, it never
says "Isle" and nothing wakes the skiff. But a player who just adds each new word at the end wins in 4 casts with only
the designed misses ("Skiff rise" hangs, "…toward" heads home, "…Blossom" is left unfinished, "…Isle" wakes it). So does
a player who puts on the biggest word of the fan each time ("toward", then "Blossom", then "Isle"). The judged step,
"what should the engine read next", is a real choice by the rules (wrong rings exist), but the obvious move is right.
Separately (not part of the check): at the call after "toward" the fan's biggest word is the right call on 16 of the 16
rings the player may be asked about (a scratch script, not kept: for each ring that may be called, is the fan's top
word the engine's `says`?), which is review C finding 2 in numbers.

**The Gate and the relay.** Hand-written outcome tables, not the engine: no idea can be switched off, so neither can show
that context (or, at the relay, the loop) decides anything. They do pass the naive players (first-option needs 2 wrong
answers at the Gate and never finishes the relay; random play 0.6% and 1.0%) and every right answer is a choice. Review C
finding 1 asks to rebuild both on the ring.

**The Word Loom (cut-marking).** A strong moment (review C keeps it), but its judge is a written table: the right marks
are fixed in its rules, not derived from the spools, so the split rule cannot be switched off. It also claims "room",
which its rules no longer contain (the call moved to Zip's ring). Four ways to mark, one right: random play is right
24% of the time.

**Freeing Tavi on the ring.** The loop is needed (with an engine that only ends the sentence, "Loom free Tavi" itself
would work). The room is not: with no room limit, 5 of its 9 winning lines still win ("Loom free Tavi now", "Loom free
the weaver") and the first try still fails, as "unfinished" instead of "forgot". The room only changes which failure
plays (review C finding 1). Pieces likewise: with every word one piece, 5 of the 9 lines still win. No naive player solves
it (random 0.1%). The fix the player finds is "end on a word the engine stops after".

**The Warden's knot (skiff).** Room and loop are needed: without the room "Sink" is still heard and the skiff sinks.
Context is not: reading one word back, or ignoring the pinned "Sink", its one winning line still wins and the first try
still fails. Pieces mean nothing here (every word is one piece already). And the climb is the obvious line plus the one
new word: the appender and the first-option player both win at the second cast ("Sink Skiff rise toward" sinks; add
"Chime"). Review B: 1 of 65 rings wins, and it is that one.

**The bell vault lock.** The one stop that passes everything: reading 3 words back or fewer (not 5), with uniform odds, or with a
dial that does nothing, its two winning lines ("The evening bell rings at", cold) stop being sure; no naive player opens it
(random 0.3%), and every right answer was a choice (the dial had to be turned to cold).

**The bard.** Sampling is needed (with the counts ignored its line wins 25% instead of 43%), temperature is not: its one
winning line wins at the dial's starting notch, warm, as often with the dial doing nothing. Every naive player wins on
the first cast of the line it is given, and the right answer rests on the dial left where the station put it. Review C's
`bard.txt` showed the same: "warm for the bard" is logged with no dial turn. Since part 2 of this task such a move is no
longer logged as evidence (below), but the stop still lets it win.

**The Warden's last word (great bell).** Temperature, sampling and room are needed, and so is context length (it breaks
at 3 words back). The pinned "Nevermore" is not: with it ignored, all 4 winning lines still win, and the obvious try
"Nevermore The evening bell rings" already wins cold (review C finding 1: "the plant changes nothing the player does").
"Nevermore" being two pieces changes nothing either. The naive players need wrong answers here only because they leave
the dial at warm; a player who keeps the cold notch from the lock wins with the obvious try at once.

**Fixture (Night Market, fair shares).** No engine, so its idea cannot be switched off. Trying each cut in turn ends on
sixths, which is right, and random play solves it 20% of the time: two small multiple choices.

## Honest evidence (part 2 of the task)

`src/kit/station.ts` now (a) marks help when a ladder hint shows (`helpedWith()`, one hook line in `src/engine-holo.ts`),
so what is solved after it is logged `assisted: true`; and (b) asks `judgementKind` at every judgement: a forced move, or
a right answer resting on a setting the player never changed, is still returned to the game (`judged`, with
`evidence: false` and why: the game reacts as before) but is not logged as a decision. On today's stations only the
bard is affected: its first right cast at the starting dial is not evidence, so "Cold for the lock, warm for the bard:
both first try" is earned only by a player who has turned the bard's dial.

## Compared with review C's prototype

Agrees: the skiff, Mira's sentence (prototype only), the skiff knot and the bard fall to naive players; the loom ring's
room is not needed; the great bell's plant changes nothing; the lock's context is needed; the skiff knot's room is
needed. Differs: the prototype counted "unfinished" as a win at cracked loops and used flat counts (each line read once)
for frequency; this check follows the made word through the crack and uses uniform odds with no tie-breaking. The
prototype's appender at cold won the great bell in one cast; this check's players never turn the dial, so the great bell
is caught by the plant ablation instead.

## Not covered

- Calls read off the fan (review C finding 2) are measured above by hand, not tested: no naive player makes calls.
- Transfer and delayed items (review C finding 3) and the misleading context lessons (finding 4) are content, not
  something an ablation can see.
- Whether real players do what the scripted players do: only play-tests say.
