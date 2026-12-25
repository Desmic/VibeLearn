# F3: "The Engine's Ascent", the learning progression across Stops 1–7 (Fable brief)

**25 December 2026 · Historical; do not run it as written.** Its stops are the old game's; the path is [the whole game](../THE-WHOLE-GAME.md) section 3.

## Context
Bellweather teaches how language models work through play.
- **Read first:** `docs/VISION-2.0.md`, then `docs/audit-20261127/R-mechanics.md` (B1, B2, I3, I7) and `R-story.md`.
  Then `docs/PROGRESSION-DESIGN-20261113.md`, `docs/STOP6-TRUTH-LANTERN-DESIGN-20261122.md` and
  `docs/GAME-REDESIGN-ECHO.md`.
- **The engine kit:** `src/kit/ngram.ts` and `src/kit/ladder.ts`. It is a real n-gram engine with solvability proofs.
- **The current stops:**
  - Stop 1, the skiff: next-word calls, the loop, context.
  - Stop 2, the Loom: tokens.
  - Stop 3, the Chime: sampling and temperature.

## Desmic's direction
- "consider… how great games progress from trivial to very engaging".
- "a magical experience, majestic… also pass info in the process".
- Puzzles test understanding rather than confirm it. Show, don't tell. No forced failure as a rule.
- Teach real AI to an 18–25 audience who want real depth.
- Zip's capabilities, not his body, grow with what the player knows.

## The problem
- The concepts taught stop at sampling.
- The stops don't build on each other. The Loom and the Chime are separate consoles, and the gifts are never used
  again.
- Blind testers score 7/10 and say "the puzzles were short and I mostly got them".

## What to design
1. **The spine.** Zip's repairs upgrade the engine's architecture, visibly in the hologram, in the order language
   models were invented:
   - two words back (an n-gram, now);
   - pieces (tokens);
   - learning from reading (training on the town's sayings, then poisoning by the Warden's chant, then retraining;
     instruction tuning);
   - attention that looks anywhere back, and embeddings (near words stand in for missing ones: generalisation);
   - truth versus fabrication, retrieval and tools (Stop 6's lantern);
   - thinking aloud (intermediate words written into the ring).
2. **Old locks that open with new understanding** (Outer Wilds / Metroidvania). From minute five, a door in Bellweather
   needs a word six back. With n=3 it visibly fails; it opens on the return after attention. Find 3–5 such locks across
   the route, so the player feels why each upgrade mattered.
3. **Stops 4–7.** For each: the place, the verb, the rung ladder (trivial → combine → master), the Warden's remix that
   needs every earlier power, the misfires worth collecting, and the real-LLM fact on the back of each misfire card.
4. **What Stops 1–3 must plant now** so the later stops pay off: sayings, locks, gifts that stay in use.
5. **Pacing and difficulty.** A curve from trivial to very engaging, with no unfair spikes (calls that depend on data
   the player never saw) and no giveaways (the answer named in the prompt).

## Deliver
- `docs/ENGINES-ASCENT-DESIGN.md`, a design a team of Opus workers can build from. Each stop's data is in the shape of
  the existing kit types (`LadderSpec`, `NgramLabSpec`, ...), with a solvability argument for every rung.
- An ordered build plan.
- Code is optional. If you prototype, use a local branch and do not push.
