# Say it into being: the utterance mechanic (4 Oct 2026)

**25 December 2026 · Historical: how saying things into being was first tried, in October.** The Warden never mocks and Zip's voice is not repaired in pieces; the play today is in [Play first](PLAY-FIRST.md) and [the whole game](THE-WHOLE-GAME.md).

Desmic's idea (4 Oct): Zip utters things into existence and uses them to get through the
world. It should be fun, funny when wrong, and keep players imagining. Each piece of the speech
engine they repair unlocks more of what Zip can say.

This doc covers:

- the designed version, built and playable as a test area;
- how it grows with the story;
- the live-generation experiment (opinion given 4 Oct: a lab spike first, not the shipped game).

## Why it fits this game

The game teaches how language models work, and a model's one ability is to *generate*. Saying a
bridge into a gap is the lesson made physical. The ways it goes wrong are the lessons too:

| What the player does | What happens | What it teaches |
| --- | --- | --- |
| "bridge" over a wide gap | the likeliest bridge appears: a short one | a vague prompt gets the most likely answer, not the one you meant |
| "bridge long" | the bridge is made the moment "bridge" is read; "long" comes too late | text is made in order, one word at a time (Stop 1) |
| stops at "long" | the engine finishes the phrase itself: a long… noodle | a model always continues; when you stop, it guesses |
| "long paper bridge" | it holds for exactly one step | every word in the prompt matters, not just the noun |
| four words into a three-word engine | only the first three are read | the context window (Stop 2) |
| later: "a ladder as tall as *that* wall" | the ladder is sized from the wall | attention: words refer to things in context |

## The designed version (built: `lab=utter`)

- **Words come from the world.** Zip carries words he has absorbed (the Echo verb). Speaking
  uses the same engine tray as waking the skiff: tap words, then **Speak ✦**. No typing, so it
  works on a phone.
- **A place states a need, not an answer**, for example "Cross the gap", 3.9 m. The kit
  (`src/kit/utter.ts`) reads the phrase in order:
  - size and material words wait for a thing;
  - the first thing named is made at once;
  - later words are too late;
  - with no thing named, the engine guesses one.

  The result is judged by function. Outcomes:
  - **works**;
  - **too short**;
  - **too weak**;
  - **wrong way**;
  - **wrong kind**;
  - **too dim**;
  - **nothing**.

  Several phrasings work, and each wrong one fails *visibly*: a short bridge tips into the
  sky, a paper bridge sags, a tiny lantern barely glows.
- **The thing weaves itself in.** A gold hologram grows from where Zip points, turns solid, then
  works or fails. A working span becomes walkable ground; a working light lights the place.
- **Proved before anyone plays.** `tools/uttercheck.mjs` (in `npm run check`) checks every place
  from its data:
  - it can be solved from the words it offers;
  - more than one thing works (a single answer is a quiz, not a toy);
  - there are at least two different ways to be wrong.

  It flagged the first draft's first gap: only "bridge" worked, so I added "long" (now a long
  plank works too). `tools/utterlab.mjs` plays the test area in the browser, checks the world
  shows what the kit decided, and walks across the bridges.
- **System, not one-off.** The kit names nothing from this game (kitcheck). A game supplies:
  - a lexicon (thing, size, material and facing words);
  - things, each with an archetype that gives its behaviour (span, light, prop) and a look;
  - the engine's guesses;
  - places;
  - lines.

  Any VibeLearn game can use it.

### The test area today

Three floating platforms off the map (`#painted&lab=utter` in the hosted game):

1. **The first gap.** Words: bridge, plank, tiny, long, rope, away.
2. **The wide gap.** Words: bridge, plank, long, paper, jelly, stone.
3. **A dark doorway.** Words: lantern, bridge, tiny, long.

Shapes are placeholders: wooden planks, a jelly bridge, a noodle, a bean, a paper plane. A
catalogue of authored Blender props comes later. The place label still reads "Inner courtyard"
(the lab has no place name yet).

## How it could join the story (proposal)

- **Where it's introduced:** after Stop 2, when the engine has "pieces" and "room". Zip's first
  utterance can be the skiff's missing gangplank, and the Warden mocks it ("You think you can
  *talk* things into being?").
- **Each later stop adds a word class:**
  - **Stop 3, attention:** "that", "as tall as", words that point at things.
  - **Stop 4, sampling/temperature:** a "wild" word that makes the engine improvise. It's funnier
    and riskier, with stars for both.
  - **Later stops:** instructions ("a bridge that folds when I cross").
- **Stars stay honest:** a first-try working phrase counts once; funny failures are free to
  explore.
- **The Warden's remix** (already planned for replays) fits naturally: he corrupts a word in
  your phrase.

## The live-generation experiment (later; opinion given 4 Oct)

Goal: say a thing that isn't in the catalogue, and a model makes its look in seconds. It
appears with no loading screen (the hologram weave covers the wait).

1. **Contract stays the same.** The archetype gives behaviour and collision; the generator gives
   only the look. An unknown noun is mapped to the nearest archetype (by a small language model
   or a word list) before anything is generated.
2. **Pipeline:**
   - phrase → server;
   - safety and IP filter, and a style lock in the prompt;
   - hosted generator (2026: Tripo about 2 s low-poly; Meshy and Tripo 25–100 s;
     Hunyuan3D 3.x 2–6 min; SF3D about 0.5 s, colour only);
   - cut down to about 5–10K triangles, small textures, compression;
   - cache;
   - client: the hologram weave while waiting, then the painted material.
3. **Needs a server.** The game is a claude.ai artifact with no backend, and API keys never go
   to the client. Prototype it as a local lab first.
4. **Measure before deciding:** time to first look, cost per thing, how it looks next to the
   painted art, and frame rate on the F15.
5. **The catalogue grows:** every generated thing is cached and can be reviewed into the
   authored catalogue.

## Decisions (Desmic, 4 Oct 2026)

1. **If it works well, it becomes the core mechanic of the game.** So the test area's job is to
   find out whether it works well, with evidence, before it joins the story.
2. **Words come from the world first.** Typing comes in later levels, if all this works out.
3. **Funny failures are right**, *if executed well*: asking for a bridge and getting a long
   noodle should be funny to watch, not just to read.

4. **Show the engine's reading as a hologram (4 Oct, later).** The game's HUD can show the
   limits. It should be visually appealing and fun to touch, never a boring card. Other decisions
   wait until Desmic has played it.

### Decisions (Desmic, 5 Oct 2026, before playing)

5. **Core mechanic: mostly yes.** A few questions are still open (below).
6. **Forced failure is not a rule; as a rule it's a bad idea.** A place may make the player fail
   only when the story, the game's progression, or teaching the player how to play actually needs
   it, and that has to be argued for that one place. Wanting a mechanic to be seen is not enough.
   (Corrected 6 Oct: I first wrote this up as "expected wherever a mechanic is shown off" and
   built lab B round 4 on it. That round has been pulled back.)
7. **Word order is very important.** The blind runs showed English grammar already puts describing
   words first, so the current "too late" rule teaches nothing. Order has to matter in a way
   grammar doesn't cover.
8. **The 3-word limit should feel like working memory** for the speech engine, not an inventory
   cap. The vision is to teach how real AI and language models work.
9. **If it becomes the core mechanic, it's introduced early** in the game.
10. **Parked for now:**
    - **Typing.** When to bring it in depends on the whole game: story, levels, mechanics and the
      learning track.
    - **Live 3D generation.** Nail the core game first.
11. **Play-tests: one blind run per version for now.** The games will be built in levels; more
    later.
12. **Camera and movement fixes don't wait for a review.** Fix what's measured as broken.
13. **Still waiting on play:** whether to keep the engine's guess (a lone "long" makes a noodle).

## The word ring (built 4 Oct: `src/kit/word-ring.ts`)

Speaking no longer opens a card. Zip projects his engine as a hologram in the world, with a beam
from his chest:

- **Slots: the context window.** Three gold sockets in a shallow arc. The limit is on the ring
  itself ("2 / 3 words", then "3 / 3 words · full"). A fourth word bounces off the full ring
  ("Full. My engine holds 3 words.").
- **Words carried** float below as glowing chips. Tap one and it flies into the next slot; tap a
  slotted word to take it back out.
- **The speak orb** sits above and pulses when there is something to say. Tapping it makes the
  ring *read* its slots in order: a beam sweeps left to right. Then the words leave for the
  world, where the reading hangs over the place.
- **Controls:**
  - Phone: taps.
  - Laptop: number keys load words; Backspace takes the last one out; Enter, Space or E speak;
    Escape steps away.
  - Every piece carries a `data-action` tag for the tests.
- **Built as a kit piece, not a lab hack.** It's game-agnostic: pieces are pinned to a point in the
  world but laid out in screen pixels, so they're big and tappable and always fit a phone. The
  skiff's engine can move onto it next, giving one engine UI for the whole game.

## Is it working? AI play-tests of the test area (runs 1–4 directed, 4 Oct; run 5 blind, 5 Oct)

Each run used a fresh newcomer persona on a phone screen. It read the intent only after its own
account (`tools/playserver.mjs --intent utter`). The test area was changed between runs.

| Run | Finished | Stop and look | Keep playing | Fun / funny | Main finding |
| --- | --- | --- | --- | --- | --- |
| 1 | yes, 59 steps | yes | unsure | mildly; the jokes were only in the text, never something you could see | failures not readable; the camera swung away; "I never said how long" after "tiny" read as wrong; the language-model idea didn't reach the player |
| 2 | no, stuck at the doorway | yes | unsure | yes: the autocomplete jokes made the player laugh ("paper" became a plane, "jelly" a bean) | "rope bridge" made only a rope; couldn't find where to speak at the doorway; a snag at the end of a bridge |
| 3 | yes, 53 steps | yes | **yes** | **fun**; laughed at the jelly bridge working, the toy-sized "tiny bridge", the teeny lantern | "jelly stone" read as arbitrary; the late-word rule never came up; the camera disorients after a success; the lit doorway revealed nothing |

What changed between runs:

- **After run 1:**
  - The engine's reading floats over the place: words that shaped the thing in gold, words said
    too late in grey (they drop off), its own guess in brackets.
  - A dotted line shows how far the gap needs a thing to reach.
  - Each failure is played out: a short bridge tips into the sky, a noodle or paper bridge sags
    and flops, a bean bounces off, a plane loops away, a dim lantern flickers out.
  - The camera holds a side shot until the lines are said.
  - Lines depend on the cause ("I said tiny. It listened. Very literally.").
  - A stone lantern is dark.
  - You walk across before the next place asks anything.
  - Words are collected from signs and things in the world (Echo).
- **After run 2:**
  - Compounds work as in English: "rope bridge" is a bridge made of rope (`asMaterial` in the kit;
    "bridge rope" still makes the rope too late).
  - A gold ring shows where to stand to speak, and the speak area is wider.
  - Bridges carry on a metre onto the far side.
  - Successes get their own lines.
- **After run 3:**
  - "stone" is a thing as well as a material, so "jelly stone" makes a jelly stone.
  - Speak appears only once Zip carries a word.
  - After a success, the camera faces the way on.
  - The dark doorway hides a new gold word, "sky" (a teaser of the next power).
  - The goal no longer resets after the end.

**Run 4** (with the word ring): finished in 61 steps. Stop and look: **yes**; keep playing:
**yes**. "Gently fun"; "long bridge felt like a real aha". The speaking interface is "easy to use on
a phone… the 3-word cap is explained clearly". After it:

- A weak span now fails as weak even when it is also too short, so "paper bridge" pays off the
  sign's joke ("Paper. The sign did warn me.").
- Standing on the speak ring always offers Speak.
- Going back no longer shows "Walk across" again.
- The end shows a summary that gives reasons to replay: every place on the first phrase, funny
  failures found (x of 6), words used (x of 10).

**Run 5, blind (5 Oct).** Desmic pointed out that runs 1–4 were primed: my prompt told the
tester to try wrong phrases and asked whether failures were funny. Told nothing (see
`tools/AI-PLAYTEST.md`), a new tester typed the obvious phrase at every place, and all of them
worked first time.

- It saw **0 of 6 failures**, gave 6/10, and would play the next part.
- Of the eight ideas, three came through on their own:
  - saying makes things;
  - words come from the world;
  - only a few fit (shallow).
- Order, vagueness and readable failures came out only as predictions when asked.
- The engine's guess was **misread** ("long" alone → "a puzzled comment and nothing built").
- The language-model link was **missed**.
- It read the paper sign as a warning to avoid ("pleased with myself for not falling for it").

What this means for the design (proposals; nothing changed yet):

- **Failure has to be on the main path, not a side quest.** The obvious first phrase should come
  out wrong in a way you can see, so the lesson is in what you do anyway. For example: the first
  gap is wide, "bridge" comes up short and tips into the sky, and "long" is lying right there.
- **A place where you hold only a describing word** ("long", before any thing word), so stopping
  early happens naturally and the engine's guess (a long… noodle) is met in play.
- **Say early that strange phrases are welcome**, and make the signs dares, not warnings.
- **Shorter walks between a word and where it's used**, distinct-looking platforms, and a place
  label that changes. Zip got stuck against a signpost twice.

### Variant B and two more blind runs (5 Oct)

Variant B (`#painted&lab=utter-b`) is a separate test area that puts failure on the main path.
Variant A, the one you review, is unchanged. The same blind brief and the same persona were used,
and each run had a fresh tester:

- **B1 (run 6):** the likeliest bridge is short (3 m) and "long" sits on a sign by the first gap.
  - The tester collected both words before speaking and said "long bridge" first time.
  - It never failed. Having the right word in reach is enough to skip the lesson.
- **B2 (run 7):** "long" isn't lying around.
  - The obvious "bridge" comes up short, and the miss hands over "long" (a new kit rule,
    `SiteSpec.teaches`: *a failure that gives the fix*).
  - The ring reopens with your last phrase still in it.
  - The paper sign dares you, and Zip says "Wrong is free here."
  - The platforms are bigger and named, and the end summary waits for a tap.

| | A (run 5) | B1 (run 6) | B2 (run 7) |
| --- | --- | --- | --- |
| saying makes a thing | unprompted | unprompted | unprompted |
| words come from the world | unprompted | unprompted | unprompted |
| only a few fit | unprompted (an inventory cap) | unprompted (cap) | unprompted (cap) |
| read in order, late words too late | when pointed at | probed | probed |
| a cut-short phrase gets the likeliest guess | **misread** | **misread** | **misread** |
| vague gets the likeliest thing | when pointed at | when pointed at | probed |
| failures show why | when pointed at | missed | **unprompted** |
| it's how a language model works | missed | missed | **probed**: "like autocomplete" |
| keep playing (0–10) / next part | 6 / yes | 6 / yes | 7 / yes |
| failures met | 0 of 6 | 0 of 6 | 1 of 6 |

`node tools/playtest/compare.mjs` makes this table. One run per variant is a lead, not a verdict.

What B2's one forced failure did:
- It became "the best moment": "Most games would have shown a red X there. This one gave me exactly
  what I'd asked for… and the character worked out why on its own."
- "Wrong is free here" was "the nicest line in the game. It took the pressure off."
- "The likeliest one" made them think of autocomplete, the first time the language-model link
  came out before the reveal.
- The limit: "the robot named the missing word before I'd figured it out myself… The game solved
  it for me."

What all three blind runs agree on, so these are probably real:

1. **Players never fail on purpose.** "On a bus I just want the thing to work."
   - Joke and dare signs read as warnings.
   - Some feared a cost: "I wasn't sure it wouldn't cost me something, like a restart."
   - Only failures on the main path get met.
2. **The engine's guess was misread every time.** "long" alone was predicted to make "nothing" or
   "Long… what?". To be learned, it has to happen to the player.
3. **Word order comes from English, not from the engine.** Everyone put describing words first
   because that's English, so "too late" was never met. As built, the order rule mostly agrees
   with grammar, so it can't teach anything. Making it visible needs a phrase people naturally say
   in the other order, or a different way to show reading in order (e.g. the thing starting to
   form at the first word).
4. **"Three at a time, for now" reads as an upgradeable inventory cap**, never as memory. No one
   hit the limit.
5. **Movement is the main friction every time:**
   - the camera swinging after each made thing;
   - overshooting a bridge entrance;
   - hunting for the speak spot.
6. **Every place needs one new idea.** In B the wide gap took the same phrase again ("didn't feel
   like a new puzzle").

### Working memory and word order (B, round 3: 6 Oct, after Desmic's decisions 7 and 8)

The ring is now the engine's **working memory**:

- **A fourth word pushes the oldest one out.** The ring no longer refuses it. The pushed-out word
  falls away struck through, and Zip says "“long” slipped out. My memory holds 3 words." This is
  `SiteSpec.memory: 'recent'` in the kit and `open(..., { forget: true })` in the ring.
- **The ring warns before it happens.** When full, the oldest slot dims and the counter says "the
  next one pushes out “long”".
- **The engine reads what's left.** Forgotten words come first in the hanging reading, dim, and
  drop off. Zip says "I forgot “very”. Only three words fit in my head."

This is how a language model's context window behaves: the oldest text drops out first. So
order matters in a way grammar doesn't cover: **the words you say first are the first
forgotten**. The wide gap now needs three words ("very long bridge"). "long bridge" again comes up
short, so the place asks something new. A tempting fourth word ("very long stone bridge") makes
it forget "very" and fall short. `uttercheck` proves each place has such a lesson, and kittest
covers the kit rule. Zip's opening line is now "My engine holds three words at a time. For now."

### Blind run 9: B with working memory (6 Oct)

| | A (5) | B1 (6) | B2 (7) | B3 (9) |
| --- | --- | --- | --- | --- |
| make | ●●● unprompted | ●●● unprompted | ●●● unprompted | ●●● unprompted |
| source | ●●● unprompted | ●●● unprompted | ●●● unprompted | ●●● unprompted |
| room | ●●● unprompted | ●●● unprompted | ●●● unprompted | ●●● unprompted |
| order | ●○○ when pointed at | ●●○ probed | ●●○ probed | ●●● unprompted |
| guess | ✗ misread | ✗ misread | ✗ misread | ✗ misread |
| vague | ●○○ when pointed at | ●○○ when pointed at | ●●○ probed | ●●○ probed |
| why | ●○○ when pointed at | ✗ missed | ●●● unprompted | ●●● unprompted |
| model | ✗ missed | ✗ missed | ●●○ probed | ✗ misread |
| understood on their own (score) | 25 / 40 | 23 / 40 | 33 / 40 | 31 / 40 |
| keep playing (0–10) | 6 | 6 | 7 | 7 |
| next part | yes | yes | yes | yes |
| steps, stopped by choice | 42, yes | 40, yes | 33, yes | 52, yes |
| failures met | 0 of 6 | 0 of 6 | 1 of 6 | 1 of 6 |
| build | b-95a50d842d0c | b-573eaeec9473 | b-7a341ac57f3d | b-793482d3a19f |

What changed, and what didn't:

- **Word order now comes out unprompted.** The ring reopened with "bridge" still in it, the
  tester added "long" ("bridge long"), and it was too late. "That was the clever moment for me."
  Its own model: "less like a reader and more like a builder following orders as they're called
  out… It did exactly what I said, just not what I meant."
- **Working memory never bit.** The tester never built a fourth word ("I never felt the
  three-word limit"). A limit that's optional stays trivia.
- **The engine's guess was misread for the fourth time out of four.** "I'd bet on a fizzle and a
  joke, not a free bridge." The tester even considered the right answer and rejected it, because
  "the game seemed to take me so literally".
- **Learning order made the engine feel *less* like a language model.** A literal, word-by-word
  builder is the opposite of "makes what's most likely". The language-model idea lives in the
  guessing, and so far no one has met the guessing in play.
- **The finale is a lap of honour:** "find the right noun and say it". Their suggestion: make
  the last place need what the first two taught.
- **Wayfinding is still the main friction.** Moving the lantern word away from the speak spot
  (so Speak wouldn't cover Absorb) made it harder to find.

Proposals after run 9. Items 1 and 2 were built as "round 4" on a misreading of decision 6 and
pulled back the same day; the n-gram engine (below) is the better answer to the same problem,
because there the failures come from the data, not from forcing:

1. **A place that forces the guess.** For example, the only word in reach is "long", and the
   engine has to finish it (a long… noodle). Then the player gets the thing word that fixes it.
2. **A place that forces forgetting.** For example, the ring opens holding three words someone
   else said, and the player has to choose what to push out.
3. **Show likelihood, not just literal building.** For example, the reading hologram shows the
   engine's top three guesses as it finishes a phrase.
4. **Make the doorway need what was learned** (e.g. "bright lantern").

Still open:

- **The language-model framing doesn't reach players.** All three read the 3-word limit as a menu
  cap, not a context window. This is the main design problem left. Options:
  - an engine hologram that shows the reading (like the skiff's);
  - one line from Zip when the cap bites ("only three fit in my head");
  - let the story carry it.
- **The late-word rule** only comes up if a player puts a describing word after the thing. That's
  rare in English. Maybe a later place where order matters.
- **Moving around** small platforms with the follow camera is the least fun part. This is a
  general camera task; the real mechanic will live in the full-size world.

## The next-word engine (built 6 Oct: `lab=ngram`)

**Why.** Desmic's direction (6 Oct): "we are essentially starting with a 2 or 3 gram model; teach
the basics through levels, like how word frequency affects the words produced; then producing a
useful word makes an object, to advance or gain a power". This also answers run 9's main
finding: building word by word made the engine feel like a literal builder, which is the
opposite of a language model. Here, likelihood is the mechanic itself: what Zip can say is
whatever his engine predicts, and the prediction comes from what it has read.

**How it plays.**

- Every sign Zip absorbs is **read into his engine**. Zip says what it learned ("Read it. My
  engine learned “long bridge” ×3").
- At a place, Zip **picks only the first word**, from the words he has absorbed.
- After that, the ring shows **what the engine suggests next**, as a ranked column:
  - each suggestion has a bar and a count ("bridge ▮▮▮▮ ×4");
  - a word whose count has grown since it was last shown says so ("+3");
  - only the **top three** can be said. Rarer words are shown dimmed. Tap one and Zip explains:
    "“bridge” after “long”? Read it once. “way”, 3 times. It says the likely ones."
- **Let it finish** adds the engine's favourite word, one at a time, until a thing is named.
  This is how a language model generates text.
- The phrase then goes to `kit/utter.ts`, as before, and makes a thing (or nothing) in its own
  funny way. The two kits stack: the engine decides what *can* be said, utter decides what it
  *makes*.

**The three places**, one idea each:

| Place | What the engine does there | Wrong things it will happily say |
| --- | --- | --- |
| The first gap | offers what it read after a word ("stone" → bridge, steps) | "stone steps" (one stone, "steps sold separately"), "rope burns" |
| The wide gap | no sign says what it needs (since 9 Oct). The builders' song says "long rope", the coil "rope bridge"; the engine joins pairs from anywhere, so "long rope bridge" is sayable though nobody wrote it. A test, not a copy (Desmic: puzzles that test, not confirm) | "long way", "long ago" (it made… the past), "long noodle" (flops), "long rope" (tied to nothing) |
| The dark doorway | after "paper" its favourite is "plane"; left to finish it says "paper plane". Its likeliest word isn't always the one you need: you steer | "paper plane", "paper cut" (in mid-air, somehow, ow) |

The engine arrives with some reading already (a few phrasebook lines). That is why it leans
toward "long way" and "paper plane", which makes this a small version of pre-training. The
first place teaches by doing (it works first time); the second and third need their lesson.

**Proofs.**

- `tools/ngramcheck.mjs` (in `npm run check`) proves each place is solvable in **every** reading
  order. Order matters because ties go to the pair read first. It also proves the wide gap and
  the doorway **can't** be solved without their key reading, so neither lesson can be skipped,
  and it lists the wrong things the engine will say.
- `tools/ngramlab.mjs` plays the lab in a browser and checks 20 things.
- `kittest` covers the engine itself: clauses, ranking, ties, frequency, finishing, and n = 3
  with fallback.

**The learning track this starts** (my proposal; Desmic will refine it after playing):

1. **Pairs:** the next word comes from what it read. Built here.
2. **Frequency:** more reading makes a phrase likelier. Built here.
3. **Steering:** its favourite isn't always right. Built here.
4. **Feeding back:** what Zip says is read back in, so a habit grows.
5. **Two words back:** an engine upgrade to n = 3, which `kit/ngram.ts` already supports. "long
   way" and "long bridge" stop competing once the engine can see "the long…" vs "build a long…".
6. **Working memory:** the context window, from round 3.
7. **Temperature:** let it pick a less likely word on purpose.
8. **Word pieces.**

Engine upgrades are the learning track. Things Zip makes that fit into him (a lantern for a
headlamp) could be the world's power-ups. A story hook: the Warden poisons what the engine reads.

**Blind run 10** (6 Oct, the first build):

- **Unprompted:** make, reads, next, frequency, steer, and the model itself ("basically
  autocomplete… it never says so outright, which I liked").
- **Missed:** `more`, because a tap from across the gap read the song early, so no lesson was
  needed.
- **Felt it:** clever. **Unclear:** funny, because no failure happened.
- **Fixed after the run:** tap reach, no tapping during the speak shot, and the reading line.
  Details are in `tools/AI-PLAYTEST.md`.

**Blind runs 11 and 12** (later the same day; table in `tools/AI-PLAYTEST.md`): `more` went
from missed, to weak, to **unprompted** once Zip said out loud when reading changed a favourite
("Now 'bridge' beats 'way' after 'long'"). Both rated it 6/10 and would play on.

What held them back:

- the camera, which turned out to be the speak shots, not walking;
- the puzzles were too easy;
- wrong phrases that made nothing were invisible;
- the top-three cutoff was never met, because both read every sign before speaking.

What changed:

- **The doorway now needs both of its signs.** With only the note read, "lantern" is too rare to
  say. This makes the finale combine the first two lessons.
- A phrase that makes nothing now shows itself and falls into the sky.
- The ring has two-tone bars and a real "too rare to say" line.
- There's a word-first goal, and calmer camera work.

**The fourth place: the lighthouse (9 Oct, step 4 of the learning track, "feeding back").**
Testers kept calling the lab "find the sign, say the obvious pair", and none had ever let the
engine finish. The lighthouse fixes both:

- **It lights only for a phrase the engine finishes by itself.** A phrase Zip picks by hand
  there is only an echo ("Only an echo. The lighthouse answers my engine, not me").
- **Left to itself after "paper", the engine says "paper plane".**
- **An echo stone at the speaking spot reads what Zip says by hand back into the engine, twice.**
  So the player says "paper lantern" by hand ("The echo stone heard me, though: 'paper lantern':
  5 now"), and then lets the engine finish.
- **The idea it teaches:** what a model hears shapes what it says; a habit is made by repetition.
- **This is a place's rule, not a forced failure.** It teaches a control ("let it finish") that
  no tester had found on their own.
- **Only hand-said phrases echo.** The first build echoed the engine's own phrases too. Then
  every finish pushed its favourite further ahead, so a player alternating the two could never
  catch up.
- **Proof:** `ngramcheck` proves that letting it finish fails at first, and works after at most
  one phrase said by hand, in every reading order. `ngramlab` (25 checks) plays the whole
  sequence.

**After runs 15 and 16 (9 Oct):**

- The speak shot pulls back along the player's own view (up, a little to one side, until Zip and
  what he made are both in view), instead of cutting to a fixed side shot. The turn back is made only
  when the view is far off the way on. Measured per phrase in `ngramlab`: 50–97° before, 7–25° after.
- Ties are shown, not explained (Desmic: "for a game the rule is show not tell"): words read equally
  often sit side by side on one row of the ranking.
- The ring's status reads "Ready to speak · or add what comes after “paper”": a part-filled ring can
  be spoken ("2 / 3 words" read as not ready).
- The ring's buttons hold still once it is open ("tapped paper, got long").
- Zip says the link at the end: "That's how chat AIs write, by the way. One likely next word at a
  time." / "Same trick as my engine. Mine read six signs. Theirs read half the internet."
  (`lines.link`, `lines.link2`; any lab can have them.)

**Not yet tried:**

- feeding back;
- n = 3 in play;
- a place where the player has to write or choose the text the engine reads, rather than just
  absorb it.

## Open questions for Desmic

1. When it joins the story: after Stop 2 (proposal above), or as Stop 1's power, before the skiff?
2. The context-window framing: show the engine's reading as a hologram (like the skiff), or keep it
   light and let Zip say it once?
