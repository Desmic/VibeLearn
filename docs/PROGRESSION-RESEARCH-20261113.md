# From trivial to engaging: what great games do, and what Bellweather should copy

Research date: 13 Nov 2026. Each claim is labelled **[Source]** (what a cited source says, checked by fetching the page unless marked *unverified*) or **[Inference]** (my reasoning for Bellweather). Numbers in brackets refer to the sources list at the end.

## 0. The three findings from our own records, checked against the sources

| Our finding | What the sources say | Verdict |
|---|---|---|
| (a) Testers never fail on purpose, so the interesting outcome must sit on the path of the obvious attempt | **[Source]** Blow deliberately places a tempting move that fails. In Braid's "Hunt" the most obvious kill order makes the puzzle unsolvable, and "Irreversible" catches players who rewind by habit [3]. Portal's testers rushed past what they hadn't noticed, so Valve forced a pause or made the missed idea the *only* way through: "made one puzzle solvable only by placing a portal mid-air" [4]. Outer Wilds makes failure (death) carry knowledge forward, so trying is never wasted [9]. | **Supported.** No source relies on players experimenting off the main path. They design the first, obvious try so that it fails *informatively* and nobody has to choose to fail. |
| (b) An optional limit stays trivia | **[Source]** Zachtronics optimization (cost, cycles, area) is optional, and the developers *deliberately give no in-game reward*, so only intrinsically motivated players optimize [6]. Histograms [7] give the metric social meaning. Celeste's optional layers exist so players "find the challenge level that's right for them" [10]. | **Partly contradicted.** Optional limits are not trivia in these games, but they serve as depth for a self-selecting minority, not as the main lesson. Our finding holds for the *lesson*: if a limit is the idea being taught (context length), it has to bite on the required path. |
| (c) A right word within reach skips the lesson | **[Source]** Valve: "We'll usually rework a level if playtesters discover a way to bypass chunks of the puzzle too easily" [4]. Teikari removed many alternative solutions from Baba Is You because they "trivialise" levels, but kept unintended ones that "convey the same lesson" [12]. Obra Dinn checks fates only in sets of three "to deter guesswork" [13]. | **Supported, with a nuance.** A shortcut is acceptable only if it still forces the target idea. Obra Dinn shows a second lever: you can leave correct answers within reach and make *confirmation* expensive. |

## 1. Puzzle and teaching structure

**[Source] Nintendo's four steps.** Introduce the mechanic safely, develop it under danger, twist it so it "changes how you think about it", then conclude. Hayashida compares this to kishōtenketsu in four-panel comics (via GMTK and a 2012 Gamasutra interview) [1]. Miyamoto wanted players to "gradually and naturally understand what they're doing… once the player realizes what they need to do, it becomes their game" [2].

**[Source] Portal.** "Portal is effectively an extended player training exercise." Each tool is introduced alone and then combined. Even so, Valve "still ended up introducing some concepts too quickly" and added two chambers. Kim Swift: "Overwhelmed players tend not to digest new information, so we simplified the puzzle to require only the double fling." Momentum was "the hardest concept to convey" and needed a dedicated visual cue [4].

**[Source] Jonathan Blow (Braid, The Witness).** "A puzzle is never just a puzzle. It's a communication of an idea from the designer to the player." Puzzles are discovered from the rules, not invented. Each puzzle is short with few red herrings, and he is "ruthlessly curatorial" about cutting overlapping puzzles. Sequences pair a simple puzzle with a fuller version nearby, and familiar layouts come back under new rules so players see consequences change [3].

**[Source] Patrick's Parabox (GDC 2024).** "The purpose of the puzzles is to showcase this cool system." Ideas come from "find an interaction and force it", from pairing mechanics and from noticing when "things almost happen". The level set is managed by inserting, deleting, reordering or making puzzles optional. Traynor ran about 15 full-game playtests and "did not reach diminishing returns." He admits he "traded off deeper understanding in favor of approachability" [5].

**[Source] Baba Is You.** "Every level would at least try to incorporate some new interaction or feature." The aim is a trick that feels "satisfying or devious", not general hardness [12].

**[Source] Knowledge-gated games.** In Outer Wilds, knowledge is "the only real thing of value." Its designers found "you can't expect someone to be curious about something specific" until players know their surroundings [9]. Obra Dinn's checks in sets of three make a right answer worth something only when the reasoning behind it is sound [13]. *Not verified this session:* Tunic, Stephen's Sausage Roll and The Witness's environmental puzzles. A 2024 MIT thesis shows Stephen's Sausage Roll is computationally hard [21], which proves only that a small rule set can be deep, not anything about teaching.

## 2. Systemic depth from few verbs

**[Source]** In Breath of the Wild's "multiplicative" design, "physics and chemistry allow for intuitive (and seemingly endless) solutions", for example fanning a bomb to propel it or felling a tree to bridge a gap (GDC 2017 coverage) [8]. In Tears of the Kingdom, Fujibayashi says "the more we weed out complexity upfront, the more versatility and freedom there is to provide options." Obstacles are "not dependent on one solution" [11]. *I could not verify the specifics of the Great Plateau in the fetched pages.*

**[Inference]** Bellweather's verbs (collect a word, place it in the ring, cast, read the fan, ride the road) already multiply. Placement × which words × what the engine does with its own output is a large space. The game currently pins that space down to a single blank.

## 3. Difficulty, flow and self-selection

**[Source]** Jenova Chen's thesis builds on Csikszentmihalyi's flow. It argues for *active* difficulty adjustment: choices embedded in gameplay that players make "often without consciously noticing", instead of the system guessing from incomplete data [14]. Celeste lets players "float around between loosely-defined difficulty levels… without judgement" through strawberries, B-sides and Assist Mode. Its developers still recommend a first run without assists [10].

**[Source, a disagreement]** Monument Valley's ease "quickly became its most widespread criticism." The studio refused to add difficulty ("We don't want people to get stuck and get frustrated") and chose "the original and surprising rather than the harder and harder" [15]. That is a legitimate counter-position. Our testers are asking for the opposite, so it does not fit our audience, but surprise is a second axis besides difficulty.

**[Weak evidence]** The "difficulty sawtooth" (hard puzzle, then easy breather, with the overall line rising) is widely repeated design folklore. I found no primary source for it, so treat it as a rule of thumb.

## 4. Making failure interesting

**[Source, learning science]**
- **Productive failure.** Sinha and Kapur's meta-analysis (Review of Educational Research, 2021) covers 53 studies and 166 comparisons and favours problem-solving *before* instruction. Conditions: the learner has enough prior knowledge to attempt the problem, the problem is intuitively graspable, and explanation follows that addresses *why the attempts fell short*. Effects are stronger for older learners [16]. Adults are a good fit.
- **Desirable difficulties** (Bjork, 1994). Effort through retrieval, spacing and interleaving improves long-term retention, but "the task must be able to be accomplished" [17].
- **Predict–Observe–Explain** (White and Gunstone). The learner commits to a prediction, observes, then reconciles the two [18].

**[Source, games]** Outer Wilds turns death into knowledge [9]. In Kerbal Space Program, a small pre/post study (n=11, no control group) found large gains in orbital-mechanics knowledge (d=1.65). A controlled phase found no difference from paper exercises, only higher motivation. **The evidence is weak** [19]. *Not verified:* the comedy of failure in Scribblenauts and Hitman. The design intent is widely discussed, but I fetched no primary source.

**[Inference]** Bellweather's engine is ideal for informative failure: a wrong context produces a *wrong but coherent sentence that becomes a real road*. Failure is then a visible result, not a red X. This follows Kapur's mechanism of explanation that addresses why the attempt fell short.

## 5. Educational games that work, and why

**[Source]** Habgood's thesis uses "intrinsic integration": the learning sits in the core mechanic, not the fantasy. Bruckman's "chocolate-covered broccoli" names the bolt-on alternative. In a study of the maths game Zombie Division, children who could switch between versions preferred the integrated one, and in the fourth study it produced significantly larger learning gains [20]. DragonBox reports that 92.9% of students who played 1.5 hours reached "mastery" across 4,192 students [22]. **Weak evidence:** this is vendor-reported with its own mastery definition. Zachtronics' open-ended puzzles plus histograms [6][7] produce optimization culture without rewards. Lakera's Gandalf, a public LLM game, adds one defence per level (A: none, B: system prompt, C1–C3: filters, D: all combined). More than a million players have submitted over 40 million prompts [23]. It is the strongest example of an LLM concept taught by escalating constraint layers.

*Not verified:* Human Resource Machine and 7 Billion Humans (optional size and speed targets per level, from my knowledge) and while True: learn().

## 6. The first ten minutes

**[Source]** Miyamoto wanted learning through the first action rather than instruction [2]. Portal's first chambers each carry one idea and pause the player where the idea is [4]. Outer Wilds holds new information until players know their surroundings [9].
**[Weak evidence]** I found no well-sourced metric for "minutes to first real decision". Rules of thumb such as "first meaningful choice within 60 seconds" are folklore.
**[Inference]** In our ten-minute stop, the first *real* decision (where the obvious attempt can be wrong) should come by minute 3 or 4, not as the stop's finale.

## 7. Short sessions with depth

**[Source]** Parabox keeps puzzles "bite-sized" while the system is deep, and uses optional levels to manage length [5]. Monument Valley chose surprise over challenge and was criticised for it [15]. Opus Magnum gives a short solve and then an open-ended optimization tail [6][7]. *Mini Metro was not verified.*

---

## What Bellweather should copy (all inference, grounded in the sources above)

1. **Make the obvious first cast wrong, and wrong in an interesting way** (Blow [3], Portal [4]). In each Stop's key puzzle, the word that looks sensible produces a coherent but wrong road, such as a road that loops back or one that leads to the Warden. The player learns without ever choosing to fail, which fits finding (a).
2. **Predict, then cast.** Before the guesses fan opens, the player taps which word they expect on top. Show the real fan, then let them ride the result (POE [18], Kapur [16]). Chime Isle does this already. Make it a standard step and log the prediction as learning evidence.
3. **Use four steps per Stop.** Introduce safely, develop under a limit, twist (the rule breaks), then conclude by combining it with the previous Stop [1].
4. **Remove reach, not difficulty** (finding c, Valve [4], Teikari [12]). The obvious right word is not in the world, or costs a slot you need. Rewards for reasoning can also be delayed Obra Dinn-style: the bridge only stabilises after two linked casts are both right [13].
5. **The lesson's constraint must bite on the required path** (finding b). The context-limit Stop's main puzzle needs six words' worth of meaning in five slots, so the player must decide what to drop.
6. **Allow several valid rings with different roads** (BotW/TotK [8][11]). Two different contexts both reach the island but build different roads: one scenic, one through a gust that needs a later word. The outcome differs, not just the score.
7. **Keep optional par goals, but give them social meaning** (Zachtronics [6][7]): fewest words, highest probability path, a road with no repeats. Show a histogram of other testers' rings at the end of a Stop. It must never gate progress.
8. **Combine mechanics late** (Portal [4], Parabox [5]). Stop 3's temperature puzzle reuses Stop 2's planted text: at high temperature the planted word wins more often.
9. **Hide difficulty in choices** (Chen [14], Celeste [10]). Side islands with harder variants, such as "make it say X with only 3 slots", give optional challenge without a menu.
10. **Cut puzzles that only confirm** (Blow's curation [3]). If a puzzle cannot be failed by the obvious attempt, delete it or turn it into a set piece for awe.

### Escalating puzzle patterns for the word ring
- **P1, the tempting word.** Two words in reach. The sensible one gives a fluent wrong road (for example "home" leads back to Bellweather) and the odd one is right. Teaches that the engine follows probability, not intention.
- **P2, the loop.** A road that feeds itself: the output word re-enters the ring and the road circles. The player must place a word that breaks the cycle. Teaches autoregression.
- **P3, the scarce slot.** Six useful words and five slots. One combination works, and dropping the "obvious" adjective is the key. Teaches context limits.
- **P4, the planted word.** An NPC's overheard word is already in the ring and steers every cast. Find and evict it, or exploit it. Teaches injection, in Gandalf's spirit [23].
- **P5, the broken rule.** Same island, same words, but now order matters (or the ring forgets the oldest word). The previous solution fails. This is the twist step [1].
- **P6, two goals, one ring.** One context must produce a road that touches two islands. Teaches that context shapes the whole continuation.
- **P7, the dial and the gamble.** At low temperature you always get the safe dead end, and at high temperature you sometimes get the bridge. The player sets both the ring and the dial.
- **P8, par.** An optional "three words or fewer" target and a histogram.

### Anti-patterns
- One right answer plus an obviously wrong decoy, which is today's design and testers' main complaint.
- Explaining the idea before the attempt (productive-failure research says instruct *after* [16]).
- Optional limits standing in for the core lesson (finding b).
- Introducing two new ideas in one puzzle [4].
- Showing the answer card: a failed cast should be read from the road, not from text.
- Difficulty made of grind or obscurity rather than insight [3][12].

### Where sources disagree or evidence is weak
- On whether to raise difficulty at all, Monument Valley [15] and Parabox [5] traded depth for approachability. Our testers ask for more.
- Alternative solutions: Teikari cut many of them [12], while BotW and TotK celebrate them [8][11]. The test is whether the alternative still teaches the target idea.
- Learning evidence for DragonBox [22] and Kerbal [19] is weak. Habgood [20] and Sinha and Kapur [16] are stronger.
- The difficulty sawtooth and onboarding timing metrics have no primary sources.

## Sources
1. Nintendo Life on GMTK and Hayashida's four steps: https://www.nintendolife.com/news/2015/03/video_nintendos_four_step_stage_design_is_why_you_love_super_mario_games_so_much
2. Game Developer, Miyamoto on World 1-1: https://www.gamedeveloper.com/design/how-miyamoto-built-i-super-mario-bros-i-legendary-world-1-1
3. GMTK, "How Jonathan Blow Designs a Puzzle" (transcript): https://amara.org/subtitles/LaGKzzSXnuQl/en-gb/1/download/How%20Jonathan%20Blow%20Designs%20a%20Puzzle%20%20Game%20Makers%20Toolkit.en-gb.txt
4. Portal developer commentary: https://theportalwiki.com/wiki/Portal_developer_commentary
5. Traynor, "System Centric Puzzle Design in Patrick's Parabox", GDC 2024 slides: https://media.gdcvault.com/gdc2024/Slides/GDC+slide+presentations/Traynor_Patrick_SystemCentricPuzzle.pdf
6. Road to the IGF, Opus Magnum: https://gamedeveloper.com/business/road-to-the-igf-zachtronics-i-opus-magnum-i-
7. Zachtronics (histograms): https://en.wikipedia.org/wiki/Zachtronics
8. Engadget, BotW GDC 2017: https://www.engadget.com/2017/03/12/breath-of-the-wild-gdc-talk/
9. Game Developer, Outer Wilds: https://www.gamedeveloper.com/design/live-die-repeat-how-i-outer-wilds-i-piques-curiosity-in-an-ambivalent-solar-system
10. Vice, Celeste Assist Mode: https://www.vice.com/en/article/celeste-difficulty-assist-mode
11. Zelda Dungeon, TotK multiplicative gameplay: https://www.zeldadungeon.net/tears-of-the-kingdom-developers-discuss-new-abilities-and-multiplicative-gameplay/
12. Red Bull, Arvi Teikari interview: https://www.redbull.com/ng-en/baba-is-you-interview
13. Return of the Obra Dinn: https://en.wikipedia.org/wiki/Return_of_the_Obra_Dinn
14. Jenova Chen, Flow in Games (abstract): https://jenovachen.info/abstract
15. Kill Screen, Monument Valley's ease: https://killscreen.com/forgotten-shores
16. Phys.org on Sinha and Kapur (2021): https://phys.org/news/2021-09-productively-wiser.html
17. Desirable difficulty: https://en.wikipedia.org/wiki/Desirable_difficulty
18. Predict, Observe, Explain (NZCER): https://arbs.nzcer.org.nz/node/7187
19. KSP orbital mechanics study (Würzburg, 2018): https://downloads.hci.informatik.uni-wuerzburg.de/2018-vsgames-ksp-preprint.pdf
20. Habgood (2007) thesis: https://eprints.nottingham.ac.uk/10385/1/Habgood_2007_Final.pdf
21. MIT thesis on Stephen's Sausage Roll hardness: https://dspace.mit.edu/handle/1721.1/156825
22. DragonBox Algebra Challenge: https://dragonbox.com/about/algebra-challenge
23. Gandalf the Red (arXiv): https://arxiv.org/html/2501.07927v1
