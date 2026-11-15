# What building The First Words teaches the system (15 Nov 2026)

Desmic, 15 Nov: "what are we learning from building this game that we can apply to the system we are creating for
turning any concept, learning path, book, info etc. into a game (the actual real project)". This is the answer as
of today, drawn from blind runs 29–38, the progression and opening research, and the kit code that now exists.
`GENERATOR-IMPLEMENTATION-MAP.md` lists the pieces; this says what the pieces must do and why.

## 1. The unit the generator writes is a ladder, not a quiz

Every stop that worked has the same five rungs: touch, the obvious try works partly, a twist, a combination, an
optional mastery. Runs 33–35 (pick from three buttons) scored 6–7 and asked for harder puzzles; runs 36–38 (the
ladder at the skiff and in Mira's game) produced, unprompted, "it's basically a tiny version of how chatbots
predict words".

**For the system:** a concept goes in as (a) the rule the world obeys, (b) the wrong belief a newcomer holds, and
(c) one consequence that surprises them. The generator's job is to build a place where the obvious action exposes
(b) and the fix requires (c). `kit/ladder.ts` (`vibelearn.ladder.v1`) is that shape as data.

## 2. The outcome must come from a model of the concept, not from an answer key

The skiff's reactions come from a small next-word engine reading a corpus that is story data. Five outcomes exist
for 1,236 possible rings without anyone writing a case. That is what made wrong tries interesting.

**For the system:** each subject needs a small executable model (a simulator the player's input is run through):
an n-gram engine for language models, a circuit solver for electricity, a ledger for accounting. The generator
picks or writes the simulator, then authors the data it runs on. Where a subject has no simulator, it is not ready
to be a game of this kind yet.

## 3. Proofs before play-tests

`laddercheck` proves from data alone that a stop can be solved, has more than one solution, is not solved by the
obvious try, cannot skip its lesson, and has at least two different visible ways to be wrong. Blind run 37 then
found exactly the case the proof did not yet cover (the right word already in hand) and the proof was extended.

**For the system:** every generated stop passes these five properties, rules parity with the server, and a
soft-lock search before any model or person plays it. They are cheap and they catch what play-tests catch slowly.

## 4. What our records say players do (generator rules, not taste)

- Players do not fail on purpose. A surprise must sit on the obvious attempt.
- If the right answer is within reach, the lesson is skipped. What is in reach is set per rung.
- An optional limit stays trivia. The idea being taught must bite on the required path.
- A failure that hands over the fix is the best-remembered moment ("annoying but fair, and I got why").
- Prediction before the outcome is the cheapest strong evidence of understanding, and the most honest thing to
  reward (the Peal counts only that).
- Never explain what the player just saw; say "why" after the solve, briefly.

## 5. The opening is a template

The opening that worked (run 37: rule, friend and stake all recalled; run 36 on the old one: none) has a fixed
skeleton any subject can fill: wake into the world with the threat visible but unnamed → catch the subject's
"things" by moving → use the rule once and see others use it → a game with a friend that is the core idea in
miniature → the loss, where the player's one action is the core verb → try the verb and find it broken. First
input within five seconds; no narration; no "Next" cards.

## 6. Blind AI play-testers are the fast gate, with known limits

A persona, a screen, two commands, then neutral questions with no words the player has not seen. Ten runs found:
skipped lessons, a turn button that never turned, a shield nobody understood. They cannot judge feel, audio or
frame rate, and they are patient in ways people are not. **For the system:** one run per stop per change is the
default gate; a person on a real device is the release gate.

## 7. Awe has to be made of the lesson

The two unprompted "whoa"s were the engine's net appearing over the boat and flying through one's own sentence.
Both are the concept made large. Decoration scored nothing in interviews. **For the system:** each concept names
its "seen at scale" image up front (the spec field exists: the set piece), and the art budget goes there first.

## 8. One look, scaled down, and measured on the weakest target early

High is designed first; lower tiers remove amounts, never ideas. But the weak tier has to be measured, not
assumed: on 15 Nov the Low tier on an integrated laptop GPU spent 19 of 43 ms on the cloud sea, because of how it
was drawn, and nobody had looked since it was added. **For the system:** every set piece ships with its cost on a
reference weak GPU, and the build fails when a tier's budget is exceeded.

## 9. How the work itself should be run

- A written brief, a worker, a supervisor who looks at the evidence: about one feature a session.
- Workers keep a notes file as they go: three interruptions this week cost almost nothing because of it.
- Measure before and after with the same script; ship the script.
- Research is asked for with sources labelled, and folded into the design, not left as a report.

## 10. What is still not known

- Whether any of this holds for a subject that is not about language (the next game is the test).
- Difficulty: we have no data yet on how fast hints should fade.
- Real people. Every score here is from model play-testers.
- Audio, which no check can hear.
