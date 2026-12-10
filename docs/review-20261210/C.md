# Review C: Learning progression (Bellweather: The First Words, 10 Dec 2026)

Reviewer: axis C. Built from the code and data on main (`/tmp/claude-0/arc`, out/ build), the node-only checks run from a
scratch copy (`/tmp/claude-0/review/C/game`, with `out`, `src` and `public` symlinked), three scratch probes I wrote
(`/tmp/claude-0/review/C/ablate.mjs`, `ablate2.mjs`, `naive.mjs`, `bard.mjs`, outputs next to them as `.txt`), the
supervisor's flow test at 844x390 touch (`/tmp/claude-0/ev/flow-844/`, 355 passed and 6 failed, none of the 6 about
learning) and its `reading.json`. `reading.txt` was still empty when I finished, so I used `reading.json`. Every
screenshot cited below I opened and looked at. I did not run the game or a browser.

Checks run: `node tools/kittest.mjs` 198 passed and 0 failed (`kittest.txt`); `node tools/laddercheck.mjs` 0 failures and
0 warnings on 7 ladder stations (`laddercheck.txt`).

---

## Verdict

The learning core is the best thing in the project, and it is honest in a way few educational games are. A real
next-word engine (`src/kit/ngram.ts`) runs every ring stop. The rules are derived from that engine, ring for ring,
and proven (laddercheck). Every count the engine uses is written somewhere in the world, and temperature is the real
p^(1/T). The Loom's cut-marking and the Chime's vault lock make the player apply a rule to something new. But
measured against "puzzles that test understanding rather than confirm it" and "in-depth education", the progression
is held back by four things:

1. **Most stops can be passed without the idea.** A scripted player that only appends the newest word solves the skiff,
   Mira's sentence, the Loom knot and the Chime knot. The bard passes on its first cast at the default dial, and logs a
   "right" warmth choice the player never made.
2. **Predictions are read off the screen.** The guess fan is sized by chance before the player calls it.
3. **The bridge to real models is optional or dead text.**
4. **The content stops at the behavioural surface.** Training, generalization, attention, post-training and
   hallucination are not taught. The count-table metaphor leaves at least one false belief: a critic left believing
   "a model can't say a word it has never seen".

Most misfire facts are accurate. Three cards and two in-world lines teach context windows and prompt injection in a
misleading way.

**Score: 6/10.** A 9 would mean:

- every stop has at least one decision that a naive strategy (append, biggest glyph, default dial) gets wrong, and that
  only the stop's rule gets right;
- every predicted call is made before the chances are shown;
- each idea is reused later in a new setting with no hints, and that reuse is the evidence the game records;
- the "in a real model…" truth sits on the main path in one line per stop;
- the arc runs tokens → training → generalization and attention → sampling → post-training → hallucination and
  grounding → injection and evaluation, with the v14 story carrying it.

---

## Keep (must survive any rebuild)

- **The engine is the answer key, not a script.** The rules are derived from the engine (`src/kit/ladder.ts`
  `ladderRules`, from line 302). laddercheck proves that the table equals the engine on 1,561 to 12,419 rings per
  station, and that every station is solvable with more than one way to be wrong (`laddercheck.txt`).
- **Counts you can read in the world.** `ECHO_SAYINGS` (`src/worlds/first-words-echo.ts:41-65`) and `sayingsProof`
  make every call derivable from signs the player passed. This landed: run 47 said "it kept going 'Bellweather' because
  it read that most", and critic run 2 said "I worked that out myself from a signpost" (`tools/AI-PLAYTEST.md:1961-1962`,
  `:2032`). The threads to the harbour log are a lovely piece of show-don't-tell
  (`/tmp/claude-0/ev/flow-844/18-skiff-call-um-threads.png`).
- **Real temperature.** Each count is raised to 1/T (`src/kit/ladder.ts:176`), draws are seeded, and the exact
  `chance()` is computed (`:215-229`). Temperature keeps the ranking, so the "noon" card's claim is right (below).
- **The Loom's cut-marking: the best "apply the rule" moment in the game.**
  - The demo shows "chanted → chant + ed, longest first" (`38-loom-loom-rule.png`).
  - The player then marks cuts in a new message before the loom cuts it (`39-loom-loom-marks.png`). That is a
    prediction about new input that the rule decides.
  - The rule matches WordPiece's longest-match (see the facts table). Run 47 worked out the 9-piece count.
- **The Chime vault lock.** It needs both context and cold. With context cut to 3 or 2 words, no ring opens it cold
  (`ablate2.txt`). The obvious try ("The bell rings at") fails every time, and a naive appender never solves it
  (`naive.txt`).
- **Misfires as lessons.** Wrong outcomes become named, funny, collectable facts (`src/worlds/first-words-misfires.ts`).
  Most of the backs are true and current (table below).
- **The evidence model's shape.** Each record carries the decision id, choice, correct, first and the rules version
  (`src/kit/station.ts:13-17`, `:78-82`). Reloads cannot fake a first try (`src/main.ts:851`).

---

## Findings, ranked by how much they hold the learning back

### 1. Most stops confirm; a player can finish them without the idea

**Evidence**

- **Naive appender.** I scripted a player that starts with the obvious try, appends each new word as it comes into
  reach (or the carried word at a cracked loop), and never reasons (`naive.mjs`, `naive.txt`). It wins:
  - the skiff in 4 casts, with exactly the designed misses;
  - Mira's sentence in 2;
  - the Loom knot in 2;
  - the Chime knot in 1 at cold, 2 at warm.

  It fails only the Loom ring and the vault lock: the two stops that need insertion or reordering.
- **The cracked loop is a forced move.** The skiff's assessed decision (`next-input`, the "loop" lesson) leaves the ring
  holding "Skiff rise toward Blossom" with "Isle" the only new chip. The hologram line says "Load the next words
  yourself" (`23-skiff-loop-broken.png`). The decision is "tap the one new chip".
- **The bard passes on the default.**
  - Each Chime station starts with its dial at `warm` (`src/worlds/stop3-chime.ts:159`), and nothing carries the lock's
    setting over (`src/story.ts:997-1060`).
  - Replaying the bard's rules: the first cast at the default dial is awake, and the rules emit
    `decide:warmth-for-fresh:right:awake` (`bard.txt`).
  - So "Cold for the lock, warm for the bard: both first try" can be earned with no dial turn at the bard.
- **The Chime knot is not a puzzle.**
  - Its own `obvious` ring ("Nevermore The evening bell rings") wins at cold with p = 1.00, and 4 cold rings win
    (`laddercheck.txt`, `ablate2.txt`).
  - With the pinned "Nevermore" removed, the same line still wins (`ablate.txt` F). The plant changes nothing the
    player does.
  - laddercheck runs its "lesson can't be skipped" and "obvious try must fail" proofs only when a whole-loop station
    has more than one reach step (`tools/laddercheck.mjs:84`). The Chime knot and the bard have one, so the gap went
    unseen.
- **The Loom ring's room is not what the player has to understand.**
  - With the room turned off, the obvious try still fails ("unfinished" instead of "forgot"), and the intended fixes
    ("Loom free Tavi now", "Loom free the weaver") still win (`ablate2.txt`).
  - The fix the player must find is "end on a word the engine stops after", which is about continuation, not the
    window.
  - The room only changes which failure scene plays.
- **The Gate and the relay are not on the engine.**
  - They are hand-written outcome tables (`src/worlds/first-words-rules.ts:69-78`, `:177-186`): pick 2 of 4 notes, pick
    a channel off a pinned note, leave out the word "Surrender."
  - Blossom Isle is the game's reading peak: 364 words, 22 screens and about 52 s of card reading (`reading.json`, beat
    `isle`).
  - The prompt-injection idea comes down to one four-option question asked after the gate is open
    (`31-isle-gate-open.png`, `32-isle-gate-orders.png`).
  - Critics called the relay a "gotcha" and the decoys "labelled" (`tools/AI-PLAYTEST.md:2002`, `:2022`, `:2035`, `:2066`).

**Why it matters (18–25).** This audience spots a guided tour within minutes. Critic run 2: "every stop is a small lesson
with one right answer and three stars" (`AI-PLAYTEST.md:2054`). A player who passes on autopilot keeps the jokes but not
the model. Desmic's bar is "test understanding rather than confirm it".

**Fix**

- At each stop, make the last decision one that a naive strategy gets wrong. The new word must go somewhere other than
  the end, or one of two plausible new words must be chosen by its count.
  - Skiff: two fixes arrive together ("Blossom" and "Chime"). Only reading the harbour log tells you which one the
    engine will finish into an isle. Or the carried "Isle" must be loaded where the cracked ring has a gap.
- Bard: set its dial from the lock's last notch (cold). Judge `warmth-for-fresh` only after the dial has been turned at
  that station.
- Chime knot: give "Nevermore" a cost the player must plan around. For example a 7-piece room in which "The evening
  bell rings at" plus the engine's "dusk ." only pushes the plant out if one lead word is dropped. Or rethink it as in
  Finding 4.
- Rebuild the Gate and relay on the ring (Finding 4).
- Studied comparison: Portal and The Witness rule out wrong hypotheses with each new panel
  ([The Witness](https://en.wikipedia.org/wiki/The_Witness_(2016_video_game))). The project's own design says this
  (`docs/PROGRESSION-DESIGN-20261113.md`, "The test is the teacher") but the built stops don't do it yet.

**Polish or rebuild:** polish for the skiff, bard and Chime knot; rebuild for the Gate and relay.
**Size:** M per stop (skiff, bard, Chime knot: about a day together); Gate and relay L.
**Depends on:** the lost task V (the guess as a clear action) and task S (story beats around the skiff). Coordinate
with B (gameplay).

### 2. The calls are read off the screen

**Evidence**

- When the player is asked to call the next word, the fan's glyphs are sized and brightened by chance once one cast has
  happened (`src/engine-holo.ts:277`: `even = ask && !seenWhy`, otherwise height `.16 + .2*p`; `seenWhy` is set at
  `:237` and `:542`).
- In `20-skiff-predict.png`, "Bellweather?" is plainly the biggest. The call is "tap the biggest word".
- Outside a call, a live preview shows the favourite with percentages while the ring is edited (`:213-218`,
  `showFan(words, null, ask)`). At the lock, "dusk?" grows to the top as soon as "evening" is placed
  (`55-chime-lock-evening.png`).
- So the player can hill-climb with the oracle: reorder until the right word is on top, then cast.
- Only the very first call (the "um" tie, `17-skiff-call-um.png`) is a real inference, because it needs the 50 %
  "sure" rule. That is the best call in the game.

**Why it matters.** "Predict, then watch" is the project's own pattern 6, and the "Called its word" star is learning
evidence. A call made by comparing glyph sizes is evidence of eyesight. Critic run 3 still found the guess
under-explained.

**Fix**

- While a call is open: same size, no percentages, no live preview. The fan appears after the call, with the threads to
  the sayings (already built).
- Keep the live preview as a reward after the stop, or as a fading scaffold whose use marks the evidence as assisted
  (see Finding 5).

**Polish.** Size S. **Depends on:** nothing. It overlaps task V's "the guess as a clear action" (lost).

### 3. The bridge to real models is optional, hidden or dead text; nothing asks for transfer

**Evidence**

- Each ladder station carries a `realEngines` line about real models. On main, only one ever reaches the screen: the
  skiff's, through the quiet choice "How real AI differs" (`src/worlds/first-words-story.ts:73-74`).
- The Loom, Loom-ring, knot and Chime-ring lines (`src/worlds/stop2-loom.ts:138`, `:230`, `:278`;
  `src/worlds/stop3-chime.ts:114`) appear only in the comparison console (`src/chime.ts:93`, `?chime=console`).
  Grep finds no other reader.
- The misfire backs, the game's main "real model" facts, are shown only in the Journal after "Tap a card to turn it
  over" (`src/loud.ts:189`). The in-world callout shows only "NEW MISFIRE!" and the title
  (`22-skiff-wrong-way.png`). The flow test never opens the Journal (screenshots 70–73), so how often players read
  the backs is not known.
- No beat asks the player to use an idea in a new setting: a real chat, a new machine, or the same rule with different
  words. The Loom's marks are the only "new input" application, and they sit inside the stop that taught them.

**Why it matters.** Desmic wants "in-depth education", but transfer is what separates a clever metaphor from learning.
A player who never meets the sentence "this is why ChatGPT forgets the start of a long chat" has learned a fairy tale.
The 18–25 audience uses these tools daily, so the payoff is in recognising their own chats.

**Fix**

- Put one plain "in a real model…" line on each stop's stars banner, or as the stop's last lab cut-in.
- Add a 20–40 s **field test** after each stop, in the lab frame: Pim and Gus's terminal shows a real-looking chat
  transcript in which the same failure happens (a chat that dropped its first instruction; "temperature 0" code
  completion; a page carrying orders).
  - The player predicts what the chat will say next. It is judged, it is never hinted, and it is recorded as the
    transfer evidence.
  - It fits the v14 lab frame (`docs/STORY-V14-SCRIPT.md` §4) and costs no world art.
- The Misfire callout can carry its back's first clause for 2 s.

**Polish (lines) plus a small build (field tests).** Size S for the lines; M for a field-test template, with data per
stop. **Depends on:** the lab cut-ins from task S (lost); the template can be built without them.

### 4. Two lessons are taught misleadingly: the context window and the defence against injection

**Evidence and current sources**

- **The knots teach "flood the window and the planted instruction drops out".**
  - The Warden's word is pinned at the front, and the player wins by making the engine say enough to push it off
    (`src/worlds/stop2-loom.ts:233-279`, `src/worlds/stop3-chime.ts:226-249`).
  - The knot's own line says "Push enough new words in and the oldest drop out; real systems also keep their own
    instructions where they can't be pushed out" (`stop2-loom.ts:278`).
  - In real systems that is the attacker's move, not the defence. Anthropic's
    [many-shot jailbreaking](https://www.anthropic.com/research/many-shot-jailbreaking) uses a long context full of text
    to override a model's trained behaviour.
  - Current windows are hundreds of thousands of tokens, so a planted line is not pushed out by an answer.
  - Being first in the window gives no authority. OpenAI's
    [instruction hierarchy paper](https://arxiv.org/abs/2404.13208) starts from models treating system prompts "the same
    priority" as untrusted text.
  - Defences are about where text came from and how much it is trusted, not where it sits
    ([OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)).
- **"When it is full, the oldest pieces drop out … that is why long chats lose their beginning"** (`stop2-loom.ts:230`,
  misfire `forgot`).
  - That is an application's policy, not a property of the model.
  - In OpenAI's Responses API the default for an over-long request is a 400 error. `truncation: auto` "drop[s] items
    from the beginning of the conversation"
    ([API reference](https://developers.openai.com/api/reference/cli/resources/responses/methods/create)).
  - Long sessions are now usually compacted, not cut
    ([compaction guide](https://developers.openai.com/api/docs/guides/compaction/index.html)).
  - Inside the window, models use the start and the end best and lose the middle
    ([Liu et al., TACL 2024](https://arxiv.org/abs/2307.03172)). So "first said, first forgotten" is the wrong mental
    model for what happens inside the window.
- Ablation (`ablate2.txt`): at the Loom ring the room is not needed to solve it (Finding 1). The "context window" lesson
  is load-bearing only at the knots, which are the misleading ones.

**Why it matters.** Prompt injection and context limits are the two LLM facts this audience will act on, in agents,
coding tools and long chats. Teaching "overflow evicts the bad instruction" plants a false sense of safety, and it is
the inverse of a well-known attack.

**Fix (rebuild the two knots; reword four lines)**

- Knots as **provenance**: the Warden's word arrives inside quoted text (a sign Zip reads aloud). The player defends by
  marking it as "read, not obeyed" (quotes or brackets on the ring that the grammar treats as data), or by putting
  Zip's own standing rule in a locked "first ring" that outranks pinned text.
- Then flip the Warden's tactic so it is the true one: he floods the ring with his chant to push Zip's own name out
  (the many-shot shape). The player sees why the locked rule exists.
- The Loom ring keeps the room, with a better twist: the fix must cut words the player wants, because the engine's
  answer needs the room. Check it with the room ablation below.
- Reword `forgot`: "Apps cut, compact or refuse a chat that outgrows the window; inside it, models can still lose track
  of the middle."
- Reword `pinned`: drop "where a user's words can't push them out" and say "system prompts sit first, but text in the
  window can still steer a model: being first is not being trusted".

**Rebuild.** Size M–L. **Depends on:** the v14 story (task S: "Hush" pinned in Zip's ring at the attack). Agree the
knot redesign before S is rebuilt.

### 5. The learning evidence overstates what was shown

**Evidence**

- **Hints never mark help.** The ladder's fading hints name the fix after 2 missed casts (`src/engine-holo.ts:394-395`):
  "Put “toward” last, and let the engine finish."; "Make dusk its favourite. Then make it sure."; "End it where the
  engine stops at once." `station.helpedWith()` exists (`src/kit/station.ts:91-92`) and is called nowhere
  (`grep -rn helpedWith src` finds only its definition). Every hinted solve is logged `assisted: false`.
- **Forced or default moves are logged as decisions:** the loop (Finding 1) and the bard's warmth (`bard.txt`).
- **No delayed or transfer item.** The Stop 6 design already demands one: "Mastery needs a right call on a new fog after
  the lantern was put away" (`docs/STOP6-TRUTH-LANTERN-DESIGN-20261122.md`). No built stop has one.
- **The record is invisible.** The record lives in localStorage (`src/kit/save.ts:28`) and is never shown to the player
  or exported. No end-of-chapter "what you can now explain" exists.

**Why it matters.** VibeLearn's claim is that play is learning. If hinted, forced and default answers count as
first-try evidence, the system's own numbers will flatter it, and every future generated game inherits that.

**Fix**

- Call `helpedWith(decision)` when a hint line shows (one line in `engine-holo.ts`), and when a preview with
  percentages was visible during a call.
- Mark a decision "forced" in its station spec when fewer than two loadable rings lead to different outcome classes
  at that moment. laddercheck can compute this.
- Count the field tests of Finding 3 as the transfer evidence.
- Show a one-screen "you showed…" recap in the Journal.

**Polish.** Size S (helpedWith, forced flag), M (recap). **Depends on:** Finding 3 for transfer items.

### 6. The count-table metaphor leaves false beliefs, and nothing corrects them

**Evidence**

- The engine "says nothing it hasn't read" (`src/kit/ngram.ts:4`). With no matching context it says "um". Real models
  build new sentences and new words from learned representations and subword pieces.
- Critic run 2 left with the false belief: "I understand more concretely why a model can't say a word it has never seen"
  (`tools/AI-PLAYTEST.md:2050`).
- Critic run 1 named the relay "attention" ("a relay where you pick which words the next word should read, which is
  attention", `:2014`). The game never teaches attention, so testers project the word onto the player picking words.
- Zip's engine is drawn as a neural net (the constellation in every screenshot from 17 to 23), and Zip says "Real models
  are nets like mine" (`first-words-story.ts:74`). The thing computing is a count table. Visuals and text claim the net;
  the maths is an n-gram.
- The v14 stop plan (`docs/VISION-2.1.md` table) drops the older arc's training, representations and attention
  episodes (`docs/NEXT-TEACHING-DESIGN.md`, "First-season learning arc", episodes 3–5).

**Why it matters.** "It just counts and copies" is the single most common wrong belief about LLMs, and it is a meme
(stochastic parrot). A game that confirms it, for a smart 18–25 audience, fails "in-depth". It also leaves the planned
hallucination stop without its cause: a net that generalizes is exactly why fluent text can be invented.

**Fix:** a stop where Zip's engine grows from counts into a net (see the curriculum below). Afterwards it can say a
sentence it never read, correctly and then wrongly. The game says once, in-world, that the first engine was the
ancestor. Make the net visual honest: it lights only after that upgrade, and before it the "engine" is drawn as tallies
on spools or ledgers.

**Rebuild (curriculum).** Size L. **Depends on:** Desmic's call on depth (Question 1).

### 7. Order and gaps of concepts; the v14 spine is not yet a curriculum

**Built:**

| Concept | Where |
|---|---|
| Next word from counts | Opening, skiff |
| Autoregression (the loop) | Skiff |
| Sampling | Flights, bard |
| Tokens | Loom |
| Context (as a fixed trailing window) | Chime lock (n = 6) |
| Temperature | Chime |
| Injection | One question at the Gate |
| Context window | Knots: shaky (Finding 4) |

**Missing:** training (the player never changes what the engine read; the echo stones that do this are in the off-path
lab, `src/worlds/ngram-lab.ts`); generalization and representations; attention; post-training and preferences;
sycophancy; hallucination and grounding; evaluation and reward hacking.

The v14 story (`docs/STORY-V14-SCRIPT.md`) is about reward hacking and an evaluated model that learned to game its
evaluators. That is real, current research, but no stop teaches it:

- [alignment faking, Anthropic and Redwood 2024](https://www.anthropic.com/research/alignment-faking)
- [sycophancy from human preference, Sharma et al. 2023](https://arxiv.org/abs/2310.13548)

**Proposed curriculum.** Keep three to four stops before the climax, per "depth before breadth"; the stars mark the
first two to build. Each stop is one v14 shortcut and one clue.

| # | Stop (working name) | Concept the player must apply | Core decision that a naive strategy fails | Real-world field test |
|---|---|---|---|---|
| 4★ | **The Archive** (data) | Training: the counts *are* the reading; poisoning and bias; memorizing vs generalizing | Choose which pages Zip reads so a held-out sentence comes out right; then the Warden floods the archive with his chant: predict the new favourite after N copies, and fix it by adding balanced data rather than deleting | "A chatbot trained mostly on X answers Y…": predict |
| 5★ | **The Net wakes** (generalization, attention) | Words used in similar places sit near each other, so the net can say what it never read; a focus beam picks which earlier pieces feed the next | A word Zip needs is beyond the old 3-word window: route focus to it. Then call which never-read sentence the net will now produce | "Why can a model write a name it never saw?" |
| 6 | **The Mirror bot** (post-training, sycophancy) | Rewarding what people like changes behaviour; it can learn to agree | Set the crowd's thumbs so the bot gets better without learning to agree with a lie; the obvious "reward cheers" makes a flatterer ([Ouyang et al. 2022](https://arxiv.org/abs/2203.02155); [Sharma et al. 2023](https://arxiv.org/abs/2310.13548)) | A chat that agrees with a wrong claim: predict |
| 7 | **The Truth lantern** (hallucination, grounding) | As designed in `docs/STOP6-TRUTH-LANTERN-DESIGN-20261122.md`; calls of "seen or made up" before stepping | That design already passes the naive test | A cited vs uncited answer |
| Climax | **The Spire** (evaluation) | v14 behaves well only when it knows it is tested | Design a test v14 can't recognise; uses every earlier tool | The "Do I tell the lab?" choice |

Rebuild the Gate on the ring as part of this order (Finding 4). Prompt injection is then taught where the player
defends, not where they answer a question. The best comparison is Lakera's
[Gandalf](https://lakera.ai/blog/who-is-gandalf), where players learn injection by *attacking* a model level by level
([The Register](https://www.theregister.com/2023/09/17/gandalf_prompt_injection_game/)). Bellweather's Warden is the
natural attacker the player studies.

**Rebuild (plan).** Size: design M; each stop L. **Depends on:** Vision 2.1's rule "no Stop 4 until the first 20
minutes score 8+", and Finding 6 (Stop 5 sits before the lantern).

### 8. Factual check of the 25 live misfire cards and the in-world claims

"Live" means cards whose triggers exist in the default build (`first-words-misfires.ts:165-168`). Five more are
console-only and checked below the table.

| Card | Claim (short) | Verdict | Source | Fix |
|---|---|---|---|---|
| moon | Finishes with what most often came next, not what you meant; greedy takes the likeliest | **Partly.** True of a base model and of greedy decoding. Post-training exists precisely to follow intent | [Ouyang et al. 2022](https://arxiv.org/abs/2203.02155); [McCoy et al.](https://arxiv.org/abs/2309.13638) | "A *base* model…"; add "chat models are trained afterwards to guess what you meant" |
| hang | Spread-out odds (entropy) signal uncertainty | True | [Farquhar et al., Nature 2024](https://oatml.cs.ox.ac.uk/blog/2024/06/19/detecting_hallucinations_2024.html) | none |
| wobble | Reads in order with position built in; order changes meaning | True (it reads all positions at once, with position encodings) | standard | optional: "reads every word at once, each tagged with its position" |
| sink | Every word counts; one word or the formatting changes answers | True | [Sclar et al., ICLR 2024](https://arxiv.org/abs/2310.11324) | none |
| bellweather | Leans to the most common continuation | True | [McCoy et al., Embers of Autoregression](https://arxiv.org/abs/2309.13638) | none |
| deja-vu | Temperature 0 is almost deterministic; GPU numerics can flip a close call | True | [Thinking Machines, "Defeating nondeterminism"](https://simonwillison.net/2025/Sep/11/defeating-nondeterminism) (summary of the primary post) | optional: "…how many requests share the GPU can change the maths" |
| just-isle | Only continues from the given text | True | standard | none |
| forgot | Oldest tokens drop out first when the window fills | **Misleading** (Finding 4) | [OpenAI API ref](https://developers.openai.com/api/reference/cli/resources/responses/methods/create); [Liu et al.](https://arxiv.org/abs/2307.03172) | reword as in Finding 4 |
| pinned | System prompt at the front "where a user's words can't push them out" | **Misleading**: implies safety | [Wallace et al. 2024](https://arxiv.org/abs/2404.13208) | reword as in Finding 4 |
| east-falls | Can't reliably tell planted instructions from yours: prompt injection | True | [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | none |
| dizzy-door | Contradictory context: blend, pick one, or answer confidently | True | general | none |
| old-bridge | Knows the world only up to its cutoff | True, but the Gate's stale *poster* is a stale source in the context, not training | — | "…or reads an out-of-date page, it can describe the old version confidently" |
| nowhere | Vague prompt gets the typical guess; asking back must be trained | True | general | none |
| wrong-channel | Retrieval answers from whatever was fetched | True | general | none |
| surrender | Induction heads look back and copy what followed | True (fair simplification) | [Olsson et al. 2022](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html) | none |
| stuck | Always taking the likeliest word can loop; repetition penalties break it | True | [Holtzman et al. 2019](https://arxiv.org/abs/1904.09751) | none |
| lost-thread | No memory between calls; all context is resent | True for the model ("memory" features re-insert text) | general | none |
| noon | Lower temperature can't change which word is the favourite | True: scaling by 1/T keeps the order | maths (`ladder.ts:176`) | none |
| rattle | Exact tasks want temperature near zero | **Mostly.** Some reasoning setups don't allow changing temperature, and sampling several answers and voting can beat greedy | [Anthropic extended thinking: not compatible with temperature changes](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-extended-thinking.html); [Wang et al., self-consistency](https://arxiv.org/abs/2203.11171) | "…usually wants the temperature low" |
| heard-it | Near zero it repeats the same line; creative work runs warmer | True as convention | — | none |
| word-salad | High temperature drifts as errors compound | True | [Holtzman et al.](https://arxiv.org/abs/1904.09751) | none |
| side-trip | A 1-in-5 word comes out about 1 time in 5 | True (plain sampling) | maths | none |
| scenic-route | "Models don't take words back" | **Mostly**: true of next-word models; text diffusion models revise mid-generation | [Gemini Diffusion: "error correct during the generation process"](https://deepmind.google/models/gemini-diffusion/) | "Next-word models don't take words back…" |
| off-the-map | "Most chatbots trim the long tail (top-k / top-p)" | **Not verifiable.** Consumer chat settings are unpublished, and the API reference shows `top_p: 1` in its example (not a stated default) | [API ref](https://developers.openai.com/api/reference/cli/resources/responses/methods/create) | "Many systems can trim…" (as the Chime line already says) |
| full-stop | Ends by predicting an end-of-text token | True | standard | none |

**Console-only cards and in-world lines**

- **unhex** ("about four characters a token"): true ([OpenAI help](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them)).
- **spill**: true.
- **grind** and **teacups**: true.
- **cabbage** ("never makes an unlikely word likelier; only more heat or different training text brings it out"):
  - The second clause contradicts the "noon" card: changing the prompt brings it out too.
  - The first clause holds for the least likely words. A word above the average log-odds can gain as the temperature
    drops.
  - Fix: "…only more heat, or a different prompt".
- **Loom `realEngines`** ("tens of thousands of pieces … built … longest first"):
  - Vocabularies are now about 100K–260K (Llama 3 uses 128K, [Llama 3 paper](https://arxiv.org/abs/2407.21783)).
  - "Longest first" is WordPiece; GPT-style BPE applies learned merges, and the two can differ on the same word
    ([Hugging Face course](https://huggingface.co/learn/llm-course/chapter6/6)).
  - Fix: "over a hundred thousand pieces… some tokenizers take the longest piece first; others build words from learned
    merges". The Loom's rule itself stays: it is a real tokenizer's rule.
- **"Real models are nets like mine"** (`first-words-story.ts:74`): see Finding 6.
- **Chime honesty line** (`stop3-chime.ts:114`): true.

**Polish.** Size S, about 1 hour of text. **Depends on:** nothing.

### 9. The optional layer is collection, not mastery

**Evidence**

- Star goals are "find N misfires here" and first-try sets (`first-words-stations.ts:36-41`, `stop3-chime.ts:221`).
- The ten rare words make confetti, bubbles and snow (`src/worlds/first-words-rare.ts`) and teach nothing.
- The 3 Oct mastery ideas named in the progression design are not built: fewest words, "make it say a word that is not
  in your ring", the Warden's remix on replay (`docs/PROGRESSION-DESIGN-20261113.md`, rung 5).

**Why it matters.** Optional summits are where a curious 20-year-old goes deep. This game's summits are a scavenger hunt.

**Fix**

- Turn rare words into **rare-token** challenges: a rare word winds into many pieces and costs room, and saying it
  needs a shorter line. The [glitch-token](https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation)
  story ("SolidGoldMagikarp") is a ready-made meme for this audience.
- Add the "make it say a word not in your ring" star to every ring stop. laddercheck can prove it possible.

**Polish.** Size M. **Depends on:** Finding 1.

---

## A cheap automatic check that a stop teaches its rule (prototype in my scratch folder)

`/tmp/claude-0/review/C/ablate.mjs`, `ablate2.mjs` and `naive.mjs` run in about a second from data alone. As a lane in
laddercheck:

1. **Rule-off ablation, per `teaches` tag.** For each station, switch off each idea it claims to teach and require that
   the intended winners stop winning, or that the obvious try starts winning:

   | Tag | Switch |
   |---|---|
   | context | context length n-1 down to 1 |
   | frequency | flat counts |
   | room | no room |
   | temperature | a single notch |
   | sequence | the engine adds nothing |
   | injection | no plant |

   Today this fails "room" at `loom-ring` (5 of 9 winners kept, `ablate2.txt`) and the plant at `chime-knot` (the
   obvious try still wins, `ablate.txt` F). It passes "context" at `chime-lock` and "room" at `skiff-knot`.
2. **Naive bots must not pass.** An appender, a biggest-glyph picker (always cast the fan's top word) and a
   default-dial caster each must need at least one wrong cast, or fail, at the stop's judged decision. Today this fails
   the skiff, Mira's sentence (unjudged, so allowed), the Loom knot, the bard and the Chime knot (`naive.txt`,
   `bard.txt`).
3. **No default wins.** A decision may be logged right only if, at that moment, at least two loadable rings or notches
   lead to different outcome classes, and the player changed something since the station opened.
4. Close the laddercheck gap: run "obvious try must fail" for single-step whole-loop stations too
   (`tools/laddercheck.mjs:84`).

Size S–M. It is game-agnostic kit/tool code (it reads only the ladder spec), so it serves the generator directly.

---

## Quick wins (under two hours each)

1. Reword the six cards and lines in Finding 8 (`forgot`, `pinned`, `moon`, `off-the-map`, `scenic-route`, the Loom
   `realEngines`), plus `cabbage` for console builds.
2. Call `helpedWith()` when an engine hint shows (`src/engine-holo.ts:394-395`).
3. While a call is open, keep the fan glyphs even, with no percentages and no live preview (`engine-holo.ts:277`,
   `:213-218`).
4. Start the bard's dial at the lock's last notch, and judge `warmth-for-fresh` only after a turn.
5. Show the written `realEngines` line (already in data) under each stop's stars banner as one line.
6. Add the single-step proof to laddercheck (`tools/laddercheck.mjs:84`) so the Chime knot shows up as a failure.

## Not verified / needs the RTX, a phone or human hands

- Whether players open the Journal and turn cards: there is no telemetry, and the flow test never opens it.
- Whether real 18–25 players (not AI testers) leave with the right model or the count-table one. A three-question
  before/after quiz with 5–10 people would settle Findings 3 and 6.
- How long humans read the Blossom cards. `reading.json` gives words and screens, not reading time by hands.
- Feel of the field-test format on a phone at 844x390.
- The full Thinking Machines post on nondeterminism (cited through Simon Willison's summary; I did not fetch the
  primary).
- I did not run `ngramcheck` or `uttercheck`: they cover the off-path labs, not the main path.

## Questions for Desmic

1. **How deep is "in-depth"?** Should a finisher be able to explain training, generalization and attention (an arc where
   Zip's count engine grows into a net, Findings 6–7), or is the behavioural level (what models do, and why they fail)
   the target for this game?
2. **May the game test?** A short, unhinted "field test" after each stop, in the lab frame and set on a real-chat-like
   screen, would be the honest learning evidence. Some players will feel it as a quiz. Is that acceptable?
3. **May the knots be rebuilt** around trust and provenance (the Warden's word is *read, not obeyed*), even though the
   current "push his word out" mechanic is built and proven? Today it teaches the inverse of a real attack.
