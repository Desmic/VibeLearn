# Progression: from trivial to engaging (design, 13 Nov 2026)

**25 December 2026 · Historical for the journey; the ladder stands.** The Warden's test (play) and his case (film) are two separate things in one visit, and Loom and Chime belong to the old game ([the story](THE-STORY.md)).

**19 December 2026.** The Warden is no longer only an exam at the end of each stop: each of his tests is also a case he argues about humanity ([the story as it stands](THE-STORY.md), sections 4 and 6). The ladder below stands.

**Desmic (13 Nov):** "consider progression in this, how great games progress from trivial to very engaging."
Why now: runs 34 and 35 both scored 7 and both said the doing is thin: "walking to a marker and tapping one
button"; "I mostly just tapped what seemed sensible… make the puzzles a bit harder so I actually have to think."
The lessons land; the play does not grow.

## What is wrong today (measured in the game, not guessed)

The skiff puzzle (`worlds/first-words-echo.ts`) has four words to find, three needed and one decoy that is
obviously wrong ("sink"), five slots, one accepted order, and every other cast says "um". There is one answer and
no way to be interestingly wrong. The Gate and the relay are picks from a short list. Every stop is at the same
difficulty: step one of a tutorial. Nothing learned at one stop is needed at the next.

## How great games do it (the patterns worth borrowing)

1. **One idea, four beats** (Nintendo's level structure, used across the 3D Mario games): introduce the idea where
   failing costs nothing; develop it; twist it so the first way of thinking stops working; end on a flourish that
   lets the player show off. Each level is one idea taken through all four.
2. **The test is the teacher** (Portal's chambers, The Witness's panel rows): a string of small problems where each
   one rules out a wrong belief the player could still hold. You cannot pass by copying the last answer.
3. **Few verbs, multiplied** (Breath of the Wild's Great Plateau): four tools that combine with each other and the
   world. Depth comes from combinations and from more than one solution, not from more rules.
4. **Knowledge is the key** (The Witness, Outer Wilds, Tunic): later doors open because of what the player now
   understands, and places passed in the first hour turn out to have had secrets all along.
5. **A required path and an optional summit**: the main path is generous; mastery lives in optional goals (shrines,
   star coins, par scores) that the player chooses to chase.
6. **Predict, then watch**: commitment before feedback makes even a small choice tense, and makes being wrong funny
   rather than punishing.

## What this project already found out (project docs, read 13 Nov)

The same complaint and several answers are already in our own records. They change the plan more than the outside
examples do.

- **Players never fail on purpose** (`docs/UTTER-DESIGN.md`, blind runs 5–7 agree: "On a bus I just want the thing to
  work"; dare signs read as warnings; some feared a restart). So "every wrong cast is a fun scene" is not enough: an
  untested tester will never see one. Interesting outcomes must lie **on the path of the obvious attempt**.
- **Forced failure is not a rule** (Desmic, 5 Oct, decision 6): a place may make the player fail only when story,
  progression or teaching needs it, argued for that one place. The n-gram engine was the answer: there the
  surprising result comes from what the engine has read, not from a script.
- **A right word within reach skips the lesson** (run 6); **an optional limit stays trivia** (run 9: "I never felt the
  three-word limit"); **every place needs one new idea** (run 7: the same phrase twice "didn't feel like a new puzzle");
  **the finale must need what the earlier places taught** (runs 9, 11, 12: "a lap of honour", "puzzles too easy").
- **A failure that hands over the fix** was "the best moment" of run 7, with "Wrong is free here" as "the nicest line
  in the game". Its limit: Zip named the missing word before the player worked it out.
- **Word order must matter in a way English grammar doesn't cover** (Desmic, decision 7). What worked: working
  memory (the first words said are the first forgotten) and the ring reopening with the last phrase still in it.
- **We already own the engine for this.** `kit/ngram.ts` (a real next-word engine: what it read decides what it can
  say, top three sayable, "let it finish"), `kit/utter.ts` (several phrasings work, each wrong one fails visibly) and
  their proofs (`uttercheck`: "a single answer is a quiz, not a toy", at least two ways to be wrong; `ngramcheck`:
  the lesson can't be skipped). Desmic, 4–5 Oct: "if it works well, it becomes the core mechanic", "introduced early".
  It scored 6–7 in its lab and sits unused on the main path, where the skiff still has one hand-written answer.
- **A learning track exists** (same doc): pairs → frequency → steering → feeding back → two words back → working
  memory → temperature → pieces. **A high ceiling was decided on 3 Oct** (`docs/PLAY-DESIGN-20261003.md`): stars
  with reasons that never gate progress (fewest words, no decoys, every ring), hidden words off the path, and a
  Warden's remix of each station on replay.
- **Policies already written but only followed by hand:** "first try can't fail, second can, third tricks you";
  the first-chapter curve "one obvious action → visible consequence → easy success → concept → variation →
  combination → transfer". `GENERATOR-IMPLEMENTATION-MAP` lists the gap: "no explicit difficulty or scaffolding-fade
  data; each puzzle encodes its own".

## The ladder: every stop climbs the same five rungs

| Rung | What the player does | Skiff stop, concretely |
|---|---|---|
| 1. Touch | Use the new power once, cannot fail, big payoff | The errand: take "lantern", say it, the lantern rises (built) |
| 2. The obvious try | The first thing anyone would do works **partly**, and what happens shows what is missing | "Skiff rise": it rises and hangs there, going nowhere. The engine's guesses fan out from "rise" with nothing strong. The missing word is not in reach yet: it is on the wind across the court. The miss points at it; Zip does not name it |
| 3. Twist | The rule the player has just formed breaks | The engine has read more than the player gave it: left to finish after "toward", its favourite is not Blossom Isle. The player steers by what goes in the ring. Then the cracked loop (exists): its own word must go back in |
| 4. Combine | The stop's last problem needs every idea so far, with no new hint | Stop 1's Gate: the ring, the loop and a planted note at once. From Stop 2 on: Echo + Ring + Splitter in one problem |
| 5. Master (optional) | A harder goal the player chooses; never gates progress | Stars with reasons (decided 3 Oct): fewest words; call the engine's word before casting; make it say a word that is not in your ring; the Warden's remix on replay |

Rules for all rungs:

- **Build, don't pick; test, don't confirm** (standing rule). The player loads the ring and casts.
- **The engine decides, from data.** Each stop's table is a small next-word engine (`kit/ngram.ts`), so a surprising
  cast is the engine being itself. A check proves, per place: it can be solved; more than one phrasing works; the
  obvious first try does not finish it; the lesson cannot be skipped; there are at least two ways to be wrong.
- **Words are placed by rung.** The fix for rung 2 is never in reach before the first cast.
- **Wrong is free, and said so once.** No star is lost for experimenting; first-try evidence is still recorded once.
- **Zip notices, the player solves.** After a miss Zip says what he saw ("It's up. It isn't going anywhere."), never
  the answer.
- **Difficulty becomes data**: each station lists its rungs, which words are in reach at each, and how many hints
  fade. This closes the gap named in the implementation map and lets a generator write the curve for the next game.

## Across the game: each stop multiplies the last

- **Stop 1 (ring, loop):** what you put in, in what order, decides what comes out; it reads its own words.
- **Gate/relay (context):** the same ring with someone else's words in it: the Warden plants one. Rung 3 is spotting
  that the machine cannot tell a lie from a note.
- **Stop 2 (pieces, room):** the ring now holds pieces, and has a limit: earlier sentences that worked no longer fit.
  The player must rewrite a sentence they already trust.
- **Stop 3 (warmth):** the same ring gives different roads on different casts; cold for a lock that needs the exact
  word, warm to find a road nobody has flown. This is where free exploring opens up.
- **Later stops** add memory, focus and truth the same way: each changes what an old sentence does.
- **The Warden** is the exam at the end of each act: his engine against yours, using every power so far.

## The engaging part: your sentence is your road, for real

From Stop 1's end, the ring can be opened anywhere there is a mooring. The engine's small table of what it knows
decides where a sentence leads: most sentences fizzle ("um"), some lead to side isles that hold stray sparks, lore,
or a new word that only exists there. A word found on a side isle opens a road from an earlier isle. This is the
"knowledge is the key" loop: the player explores by composing, and what they understand about the engine (order,
context, room, warmth) is what gets them further. It also gives walking a purpose: words are worth collecting
because they are places you might reach.

## The curve of a session

Trivial for the first three minutes (errand), a real choice by minute five (skiff, rung 2), the first "wait, why did
it say that?" by minute eight (rung 3), the first optional goal offered right after (rung 5), and a side road
discovered before Stop 2. Tension from the Warden every act; release in flights along the player's own sentence.

## Build order

1. **Skiff stop on the next-word engine, rungs 2 and 3** (first slice). Move the skiff's table onto `kit/ngram.ts`;
   place the words by rung; the partial outcomes ("rise" hangs, "sink" drops and bobs back) as short scenes; the
   fan of guesses visible before casting; a check like `ngramcheck` for the five proofs above. Rules stay data
   (`GameRulesSpec`) and must agree with the server's interpreter (`tools/rules-parity.mjs`).
2. Stars with reasons replace first-try-only stars at the skiff; "Wrong is free here" once.
3. The Gate as rung 4 (it must need the ring, the loop and the planted note together).
4. One side isle reachable by a sentence the main path never asks for (hidden words, 3 Oct plan).
5. The same ladder at Loom and Chime; the Warden's remix on replay.
Each step: checks, flow test, one blind run, scored on "did they have to think", "did they meet a surprise on the
main path" and "which ideas came out unprompted" (the table `tools/playtest/compare.mjs` already makes).

## Risks

- More words on a phone screen: keep the ring at five slots; rung 2 adds choices, not clutter.
- Learning evidence: "first try" still means first try; wrong-but-informative casts are recorded as experiments,
  not failures (needs a rules version bump and a note in `docs/SAVE-AND-EVIDENCE.md`).
- Run 9's warning: teaching order alone made the engine feel like a literal builder, the opposite of a language
  model. Likelihood (the fan of guesses, "let it finish") has to stay in the player's hands at every rung.
- Outside research on how great games pace this is being gathered (13 Nov) and will be folded in below.
- The engine's table must stay honest: every scene comes from a real probability in the table, never a scripted trick.
