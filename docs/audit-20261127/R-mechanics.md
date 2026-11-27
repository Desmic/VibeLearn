# Mechanics and learning progression: audit (27 Nov 2026)

## 1. Verdict
The core verb works: absorbing words, loading the ring, casting and watching a literal machine obey. Every tester in runs 40–45 explained next-word prediction, the loop, context and tokens in their own words without being asked. Three blind runs scored 7/10, and the scores have not moved. The play has not grown to match the lesson. Each stop after the skiff is a separate HTML console. None of them uses the engine or needs the power from the stop before. Two kinds of call recur:
- **Calls anyone gets right:** the answer is in the question.
- **Calls nobody can get right:** the answer depends on data the player never sees.

So the difficulty curve is flat and easy, with two unfair spikes. It is not "trivial to very engaging". The concepts taught stop at sampling. The depth an 18–25 audience wants (training, attention, embeddings, hallucination) is still only on paper.

## 2. Keep
- **The ladder kit** (`kit/ladder.ts`, `kit/ngram.ts`): outcomes from a real engine, with solvability proofs. The base for every stop.
- **Literal machines with funny misfires.** Testers experiment by choice: "But what does sink do? Gotta know" (run 44 step 55; run 41 step 53).
- **The Gate and the Warden's planted sign:** best remembered in runs 41, 43, 44 and 45.
- **The moon:** "That is when it clicked" (runs 43, 44, 45).
- **The Peal's rules** (never falls, never gates) and "Wrong is free here".

## 3. Problems, ranked by what a player feels

**P1. The engine's calls can't be read, so they feel random.**
- When the player is asked to call, every guess is drawn the same size with no chances shown (`engine-holo.ts:199-202`).
- The answer comes from a hidden corpus (`first-words-echo.ts:39-49`). None of those sentences appears anywhere in the world (I grepped `src/` for them).
- Results: runs 40 and 45 called "slowly" after "rise", and runs 40, 41 and 45 called "Blossom" after "toward". Run 45: "the Bellweather one felt random". Run 41: "Guessing game".
- These are Stop 1's main Peal source, so the Peal rewards luck there. No interview in runs 43–45 mentions it.

**P2. The Loom's count punishes the right idea.** Runs 41, 43, 44 and 45 all reasoned correctly ("Tavi is a name so it splits, enchanted is kinda rare") and all answered 8. The answer is 9. The rule (`stop2-loom.ts:110`) says words break apart but never says into how many pieces, so the "three pieces for enchanted" is arbitrary. All 4 testers lost the first-try star for understanding the idea.

**P3. Everything after the skiff gives away its answer.**
- Chime: the prompts say "opens only to the **exact** word" and "a line the crowd **hasn't heard**" (`chime.ts:166,177`): a pick from three with the answer named. Run 45: "needs the exact word, so cold".
- Loom build ("keep it all common words"), relay ("Surrender" is plainly the Warden's; run 44: "Same trick") and the Gate's new orders were solved first try in every run.

Run 45: "The puzzles were short and I mostly got them." Run 41: "pick one of 4 buttons" panels.

**P4. Stops don't build on each other, and powers aren't used.**
- The Loom and the Chime are DOM consoles (`loom.ts:24`, `chime.ts:24`). They don't use Zip's ring, the loop or context. The Gate and the relay are hand-written outcome tables (`first-words-rules.ts:68-77,179-186`), not the engine.
- The "splitter spool" and the "warmth dial" are given as gifts and never used again.
- Of the shift forms, story.ts uses chest, cage and wings (`story.ts:1202`); `signal` is never used.
- The plan "each stop multiplies the last" (`PROGRESSION-DESIGN` §"Across the game") is not built. Nor are rung 4 (combine) and rung 5 (master) anywhere except the skiff.

**P5. Most of what the hands do is tapping buttons.**
- Run 45: 89 taps (22 confirm or dialogue, 18 list choices, 6 "Turn toward the goal") and 61 s of held-forward walking. Run 43: 28 of 100 taps were confirmations. Run 44: "three Absorb buttons in a row, which felt like nothing."
- The flight is mostly holding forward: run 45, clock held, "I barely steered". Walking still has no verb (`MECHANICS-DIAGNOSIS` #1).

**P6. Stars and sparks.**
- The skiff's stars are still first-try stars (`first-words-echo.ts:116`), so they punish the experimenting the engine invites.
- The 10 sparks pull explorers in ("I want the rest of the sparks", run 44) but do nothing (`first-words-finds.ts`).

**P7. The concept stack is shallow for the audience.**
- Taught by play: prediction from counts, autoregression, context and injection, tokens and the window, sampling and temperature.
- Only in captions ("How real AI differs"): learned weights, scale.
- Not anywhere: training as learning from error, generalisation, long-range dependency (why attention exists), embeddings, data bias and poisoning, instruction tuning, system prompts versus user prompts, hallucination, retrieval and tools, reasoning by writing steps into the context.

## 4. Improvements (ranked by impact over effort)

**I1. Make every call readable from what's in the world** (fixes P1, and gives the Peal meaning). S–M, Opus.
- Write the corpus into Bellweather as the town's sayings (bell inscriptions, banners, a children's chant, the harbour log on the pilot stone), seen on the walk to the skiff.
- In the engine view, a long-press on a guess draws threads to the sayings that fed it ("read 6×"): after the call in Stop 1, before it from Stop 2.
- This also separates training (gold, written on the town) from context (teal, in the ring): diagnosis #4, still open.
- Data: `sayings[]` per corpus line in `first-words-echo.ts`, placed as props; a new `laddercheck` proof that each is placed before rung 3. Check: ≥2 of 3 blind runs call "Bellweather" right and say why.

**I2. The Loom: show the piece vocabulary, then make the cut on the rail** (fixes P2 and the plan in `CHOICE-PANELS`). M, Opus.
- The loom's spools show the pieces it knows. Any word not on a spool splits into spool pieces, longest first. That is how a real tokenizer's vocabulary works, and it makes the count derivable.
- The player taps the cuts letter by letter on the rail (≥44 px per letter). The loom then cuts, and both sets of cuts are shown together. This tests the idea, not a number.
- Add the vocabulary to `LoomContent`, and add a check that every split follows from the spools.

**I3. Put the Loom and the Chime on Zip's ring with the ladder, each needing the stop before** (fixes P3 and P4). L each, Opus, worker with `laddercheck` proofs.
- **Loom twist: the ring counts pieces, and the loop's own word costs room.** When the engine adds a word, the oldest piece falls off the left, the command forgets its subject and it does nothing. That is real context truncation (Desmic's decision 7: "the first words said are the first forgotten"). The player rewrites a sentence they already trust.
- **Chime: the lock needs "dusk", not the favourite.** Cold always says "noon"; hot is a gamble. Absorb "evening" so "dusk" becomes the favourite, then go cold: **temperature chooses within the spread; context shapes it.** The bard's crowd boos lines it has heard, shown in the world.
- Rung 4 at each stop: a Warden remix that needs every earlier power.

**I4. Stars with reasons and a "Misfires" journal** (fixes P6; planned 3 Oct, never built). S–M, Opus.
- First-try stars become goals the player chooses: fewest words, call the engine before it speaks, make it say a word that isn't in your ring.
- Each wrong-outcome class (sink, moon, Bellweather, East Falls cage, "surrender surrender", word salad) is a card to collect. The back carries the real-LLM fact at adult depth, so the 18–25 depth is opt-in.
- Sparks unlock rare words that open optional side roads (the "sentence is your road" plan, `PROGRESSION-DESIGN` §"The engaging part").
- Check: in blind runs, count distinct outcome classes per player (runs 41/44 found 2–3 today) and count misfires mentioned in interviews.

**I5. Fewer confirmation taps; actions at the machine.** S, Opus. Auto-advance one-line NPC exchanges with voice. Make the Gate's call by tapping the paths' signs in the world (`CHOICE-PANELS`). Check: confirmation taps per run, under 8 (today 22–28).

**I6. Anti-guessing for any call that must stay a choice.** S. Use Obra Dinn's batches: a call scores only when the whole set is right (for example, Stop 6's "seen or made up" over three fogs: a 1/8 chance by guessing). Apply it to the Peal source data in `first-words-peal.ts`.

**I7. Curriculum for Stops 4–7, specified now so that Stops 1–3 plant it.** M design, Fable for the cross-stop learning design, Opus to build.
- **Stop 4, Training:** echo stones (`NgramLabSpec.places.echo`, already in the kit) let the player choose what the engine reads. The Warden floods the town with his chant (poisoning and bias); the player retrains it. Second phase: townsfolk reward polite answers (instruction tuning).
- **Stop 5, Attention and embeddings:** beam thickness shows attention. Words sit as stars in the sky net, near similar words, and a near word can stand in for a missing one ("boat" for "skiff"): generalisation, which an n-gram can't do.
- **Stop 6, the Truth Lantern** (good design): replace the binary "seen or made up" with tracing each plank to its source, batched as in I6. Add one tool call ("[map]", answered by the ferryman) so retrieval and tools read as two ideas.
- **Thinking aloud** (late rung): the loop writes intermediate words into the ring to solve a two-step command one cast can't.

## 5. Bold ideas

**B1. "The Engine's Ascent": the progression of powers is the history of language models, and old locks open with new understanding** (Outer Wilds, Metroidvania). XL, Fable for design, Opus to build.
- Zip's repairs upgrade the engine's architecture, visibly in the hologram: two words back (n=3, now), then pieces (Stop 2), learning from reading (Stop 4), attention that looks anywhere back (Stop 5), then vectors.
- From minute five, Bellweather holds a door whose saying needs a word six back ("The bell Mira rang at the spring festival rings …"). With n=3 it visibly fails (the engine sees only "festival rings"); it opens on the return after the Focus lens.
- Each upgrade turns an old failure into a success, so the player feels why transformers mattered. The n-gram's honest limits become the puzzle.

**B2. Fly the fan: sampling by hand.** L, Opus. On each flight, every word of the sentence is a fork in the sky: the engine's guesses become wind gates sized and lit by probability. A bright gate is a smooth tailwind; a dim one is a crosswind with a side isle behind it; after Stop 3 the warmth dial widens them. The flight gets a real choice (it is "on rails" today), the player becomes the sampler, and "same prompt, different answer" is felt. The data exists: `kit/lane-flight.ts` words/others and `eng.fan()`.

## 6. Requests
1. The decide events (right or wrong, first try) from the learning records for runs 40–45, to confirm the first-try table I read from the testers' thoughts. In particular the skiff calls in run 43 (the steps 43 and 48 `tapAt`).
2. A still of the engine view at rung 3 ("…toward", asked to call) at 844×390 landscape. Is any corpus saying in view? (This tells I1 what to place.)
3. Game-clock seconds per segment (puzzle, walking, cutscene, flight) in run 45, to set a pacing target for I5.
4. The final Peal step reached in each of runs 41–45. The playlogs show only Zip's lines.
