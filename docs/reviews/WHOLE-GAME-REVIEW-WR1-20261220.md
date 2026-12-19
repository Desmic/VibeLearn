# Whole-game review WR1: fresh eyes on `docs/THE-WHOLE-GAME.md`

20 December 2026. Reviewer with no prior context, working from brief `docs/briefs/task-WR1.md`. Read-only; this file
is the only thing written.

**Read:** `docs/THE-WHOLE-GAME.md` (twice), `docs/THE-STORY.md`, `docs/PLAY-FIRST.md`, `docs/DIRECTING.md`,
`docs/DUEL-OF-WORDS.md`, `docs/OPENING-STORYBOARD.md`, and sections 3.4 to 4 of `docs/YEAR-4000.md` (people, the
layer, going places, making, what people do, what humanity is up against, what changes in level 1). Pictures 34, 40,
41, 49 and 50 in `experiments/bellweather-arcade/authoring/concepts/out/`, each looked at.
**Not read:** the rest of `YEAR-4000.md`, `WORLD-BIBLE.md`, `STORY-UNDERCURRENT.md`, `FIRST-LEVEL-STORY-PROPOSAL`,
`DECISIONS-20261210.md`, the briefs PF2 and SC1, picture 51, any code. The earlier reviews in `docs/reviews/` were
read only after sections 1 to 9 below were written (section 10).

Quotes are exact, with the page named. "Inference" marks what I conclude rather than what a page says.

---

## 1. Verdict

**The game I would want to play is in here, but it is buried under a plan that is fooling itself in three places.**
Saying things into being with a small, growing vocabulary, inside a world painted like picture 34, with a gentle
antagonist who is right too often, is a genuinely fresh premise, and the attention puzzle is the best single piece of
learning design in the pages. The story's subject (you cannot make someone good from the outside) is a real one and
rare in games.

Where the plan fools itself:

1. **"Every idea becomes a power, so playing well *is* understanding"** (THE-WHOLE-GAME §1). It does not. Most of
   the ten powers are ordinary game powers with an AI label: *Carry* is a bigger inventory, *Focus* is a pointer,
   *Shift* is a transmute spell, *Link* is a wiring tool, *Pause* is a preview. A player can use every one of them
   well while understanding nothing; the understanding lives only in the one puzzle per world, which is perhaps five
   minutes of a forty-five-to-sixty-minute world.
2. **"The story ... is not made to explain the other two. Where they happen to rhyme, nobody says so"** (§1). The
   case table (§4.3) does not let them *happen* to rhyme: from world 4 on, every case is built on that world's idea
   (people repeat / examples; trained to anything / training; comfortable belief / making things up; looking away /
   attention; us and them / meaning-map; people use people / agents). That is the opposite of Desmic's "two different
   things", and it makes every world an allegory of its mechanic, which is the definition of preachy.
3. **"A hundred words are thousands of things"** (§2.2) with "a clever one the designer did not think of should work
   because the properties say so" (§2.3). Two bullets stand in for the hardest system in the whole plan: an
   open-English reader plus a property physics plus a grammar of seven word kinds (including *conditions*: "when,
   until, unless", which is programming). None of it is designed on these pages; the duel page it points to still
   lists the reader, the judge, their hosting and their cost as open decisions.

The story as tabled would be remembered for its first world and its last line, and not for the eight in between,
because those eight are the same beat (see §4).

---

## 2. The play (section 2)

### 2.1 Is the loop fun for ten hours?

The first four minutes will be (PLAY-FIRST, "Part 1: everything": bigger, many, ride it). After that the fantasy is
taken away for good: from the Warden on, Zip can only say what he has met, and the page's own promise for the next
nine hours is that the vocabulary grows back a world at a time. That is an hour-by-hour trickle of nouns and one
power per world. Inference: the long middle feels like a word-collecting game with a sentence-typing tax.

**Two owner statements pull against each other here, and the plan has not said which wins:** the duel page quotes
Desmic, 12 December, "think Harry Potter but with words and no limit"; PLAY-FIRST quotes Desmic, 20 December, "it only
produces what he knows so far and what is in his context". The first four minutes honour the first; the other
ninety-five per cent of the game honours the second. A sentence is needed on when, if ever, "no limit" comes back
(inference: it should, late, as the payoff of the whole path, and the page should say so).

### 2.2 The weakest step of the loop

**Step 3, "Say things into being ... on open problems", at the level of the hands.** Everything rests on composing
sentences, and the input for composing is not designed:

- "With few words he taps them on his ribbon. With many he speaks (the microphone on phones) or types (keyboard)"
  (§2.2). By world 3 he has many. On a phone held landscape at 844x390, PLAY-FIRST's own risk list says "Typing on a
  phone held sideways covers the picture. The microphone is untested." The audience is early twenties on phones,
  often in public, where speaking aloud is not an option. So for most of the game the main verb is either a
  keyboard covering a painted world or a ribbon of hundreds of tappable beads. Neither is designed.
- Every action costs a composed sentence. A Zelda verb is one button; this is five to fifteen taps or keystrokes. The
  plan has no answer for repetition (saying "bridge" for the fortieth time). Inference: needs recall, favourites, or
  re-saying a past sentence with one change.

### 2.3 Named but not designed

| Named on the page | What is missing |
| --- | --- |
| "A made thing is a card of properties, read from the words" | Who reads the words (a finite matcher, a hosted model, a judge?). DUEL-OF-WORDS still lists "Spending on a hosted reader and judge" as Desmic's open decision. |
| "The world asks each thing simple questions ... and answers from the card" | What the questions are, how two things interact, what happens on a tie. |
| Seven kinds of word arriving over the game | Any grammar. "Joiners", "doings", "pointers" and especially "conditions (when, until, unless)" need a parser and rules for what a conditional made thing does over time. |
| "Cost ... rising faster than size, so clever beats big" | Numbers, and how a player sees the cost before paying it. |
| Open problems with "at least three answers" | How the player learns why an answer failed. They never see the property card; "never a refusal" without legible feedback becomes "it didn't work and I don't know why". |
| "The town's contests" | Who runs them, where, what the reward is beyond "loud ranks". |
| The duel | What losing is. "Never a dead end" and "Never won by knocking him down" say what it is not. There is no fail state, no consequence, and no reason to try hard. |
| Words across worlds | Whether world 1's words still work in world 4, and if so, whether hundreds of nouns crowd the ribbon. |
| "Later powers let him choose what to keep" | Which power; none in the §3 table does this except *Carry*'s "move one bead back to the front", which is not keeping. |

### 2.4 Where the player will be bored, stuck or confused

- **Confused:** four different rules for a word Zip lacks, on two pages. THE-WHOLE-GAME §2.2: "in the powerful
  opening it arrives as a creature of its own letters and still works; after the loss it falls as loose letters".
  PLAY-FIRST (20 Dec table): "Neither, and he is calm: He reaches for the nearest thing he knows" and "Neither, and
  he is wild: He makes it up". A player who types a word he lacks in world 3 cannot predict which of the four will
  happen.
- **Confused:** threads mean five things (see §5). The player will try to use the ones that are story.
- **Stuck:** loose letters "a toy to kick, never a thing" is a refusal in all but name, contradicting "Never a
  refusal, never a dead end" in the same section. It is fine for the first twenty seconds after the loss; it is a
  wall if it is the rule for any unmet word for the rest of the game.
- **Bored:** the shape of a world never varies (arrive, meet, make, look inward, use, Warden, duel, breather). Ten
  times. Inference: by world 4 the player knows the Warden is coming at minute 40.

---

## 3. The path (section 3)

For each idea: the puzzle (is it a hand-puzzle that honestly shows the idea?), the power (worth having, and really
that idea?), and anything taught wrongly.

| # | Puzzle | Power | Wrong or misleading? |
| --- | --- | --- | --- |
| 1 Next word; knows vs context | Weak as a puzzle: "the player feeds him a saying and watches the ghosts change" is a toy, not a puzzle. Nothing to solve. | *Ghosts* is good and is the idea. *Borrow* is good. | "Ghosts rise brighter for what he has heard more often" — heard in context or learned? This blurs the exact distinction the idea is about. Keep frequency (learned) and recency (context) visibly separate. |
| 2 Context window | Good: re-order and shorten until it fits is a real hand-puzzle and honest. | *Carry*: "a longer ribbon" is a stat upgrade, not a power. "Move one bead back to the front" is closer to an idea (restating what matters) and should be the power. | The ribbon is counted in beads, and beads are tokens, which is world 3. The unit is used two worlds before it is shown. |
| 3 Tokens | A real puzzle, but it teaches morphemes, not tokens: "pieces he already owns snap together into words he has never met ('light' and 'house')". | *Pieces* is strong. | **Wrong.** Model tokens are not units of meaning, and a model does not understand "lighthouse" by composing the meaning of "light" and "house". The honest point is the other one in the row: long and rare words cost more pieces. Also "Beads now buy strength and scale" contradicts §2.2, where bigger already costs more from world 1. |
| 4 Learning from examples | Good puzzle, honest (few-shot; "he follows the nearer one" is a fair recency effect). | *Like* is worth having and is the idea. | None serious. This is the second-best row. |
| 5 Learning by small steps | A ball rolling downhill is gradient descent, and it is a good visual, but nudging a ball is not a puzzle; there is one answer and the slope gives it. | *Practise*: "something borrowed or shown becomes his own by doing it a few times". | **Wrong, and the most harmful misconception in the plan.** A deployed model does not learn from being used. Training is done before, by others, on vast data. This power teaches the very thing the public most often gets wrong. It also contradicts PLAY-FIRST: "A borrowed word does not become his by using it; he has to meet the thing itself." The page's own disclaimer ("A real model does not lose what it learned, and does not learn a word from one meeting") does not cover this. |
| 6 Chance; making things up | Dial: a toy, not a puzzle. "Spot the flicker" is a spot-the-difference, fine. | *Wild* is fun. *Doubt*: "he can see which things, his or anyone's, are made up". | **Wrong twice.** (a) Putting the dial and making things up in one idea teaches that confabulation comes from high temperature; a calm model makes things up just as confidently. PLAY-FIRST's "Neither, and he is wild: He makes it up" builds that error into the rules. (b) No model can see which of its outputs are made up. A power that does is a fiction that teaches false trust. Honest version: *Doubt* shows which things have a thread to something he actually met (grounding), and says nothing about the rest. |
| 7 Attention | **The best puzzle in the plan**: a hand-puzzle, three escalating cases, and the idea is what the hands move. | *Focus* is useful, but "draw a thread from his word to anything he can see" is pointing (deixis), not attention. The puzzle is attention; the power is a cursor. | Mild: the player sets the weights by hand; a model computes them. Fine for a puzzle if the duel version shows the Warden's weights being computed, not chosen. |
| 8 Meaning as nearness | Good: a path through neighbours is a hand-puzzle and honest. | *Shift* is strong and is the idea. | It sits after attention. Attention operates on these meanings; for a novice, nearness should come first. Also the "nearest thing he knows" fallback (PLAY-FIRST) is this idea, used silently from world 1. |
| 9 Tools and agents | Wiring "who hands what to whom" is a generic logic puzzle; it shows a pipeline, not a language model calling a tool and reading the result back into its context. | Two powers in one world (*Link*, *Chorus*). Strong, and expensive. | Misses the key idea: a tool's result comes back as words in the context. Show that and the puzzle becomes honest. |
| 10 Thought before words | Not a puzzle as written ("the engine shows something"). | *Pause* is a preview, which players will want in world 1 and will resent getting in world 10. | **Wrong, and it collides with the story.** A model's "thinking" is more words, generated and then hidden. Showing it as "something under the beads" teaches that there is a pre-verbal mind, and it turns THE-STORY's Stream ("thought beneath words", whose reality for real models "is still an open question") into a mechanic, which DIRECTING forbids for the story. Show the silent sentence *as beads*, in a dimmer colour. Keep the Stream as story only. |

**Weak worlds:** 5 (no puzzle, a harmful power), 9 (generic puzzle, two powers), 10 (no puzzle, a power that
conflicts with the story). **Two that should merge:** 2 and 3. The ribbon is made of beads; tokens and the context
window are one picture ("pieces on a ring of fixed length"), and both are already half-shown in world 1's first
minutes ("Each piece of a word is a bead"). **In the wrong place:** 8 should come before 7; 5 belongs on the maths
side path (where §3 already puts "the slope that tells the ball which way to roll"), not the main road, which also
answers Desmic's open question 6.1. **Order for a novice:** next word and context (1) → pieces on the ribbon (2+3) →
examples (4) → chance (6) → nearness (8) → attention (7) → tools (9) → thinking in words (10); training as an
optional side path.

**Learning for a person who knows nothing:** names are said only in the lab, and the lab "never explain[s] what the
player saw" (§4.2.5; DIRECTING rule 8). PLAY-FIRST quotes Desmic: "They slowly learn what does each term means".
These two pull against each other: if Pim and Gus say "context window" but may not connect it to what the player just
did, a player who knows nothing will never map the word to the ribbon. Smallest fix: let the lab's monitor show the
picture from the puzzle beside the term (a screen in the story "may show text", PLAY-FIRST). That is naming, not
interpreting.

---

## 4. The story (section 4)

### 4.1 Does the arc hold over ten worlds?

No. It is a list, not an arc. Every row of §4.3 has the same three cells: the Warden shows a vice of humanity; Zip
cannot fix it; "what stays with him" is that the vice is in him too (2: "He has drawn lines too"; 3: "He wanted every
word"; 4: "The likeliest thing is what he says too"; 5: "He was trained"; 6: "He makes things up"; 8: "The Warden is
near him on that map"; 9: "The first time he is afraid of himself"). Nine times the same discovery. The escalation is
only in the size of the vice, not in anything between the characters.

What the arc lacks, between world 1 and the ending:

- **The other half of the thesis.** THE-STORY §0 is "you cannot really change a person unless you change yourself",
  and the makers hoped "in seeing the truth through empathy and compassion, Zip would be able to align himself".
  The table shows Zip finding the dark in himself nine times and *never once* shows him finding anything else: no
  row in which seeing truly changes what he does. Without that half, the story says the Warden's thing ("humanity is
  built on greed, conflict") and only the ending can contradict it. Inference: players will read it as the Warden
  being right.
- **A turn in the relationship.** The Warden "never raises his voice", is "sincere, gentle and tired", his cases are
  "true", Zip "never refutes one", and "No word, thing or duel makes the Warden other than he is". So nothing can
  happen to him. A character to whom nothing can happen is not interesting ten times. He needs moments that are not
  cases: a time he helps Zip; a time he is hurt; a time he shows his own arrival; a time Zip nearly takes his
  offer.
- **A fall.** Zip never does harm. World 9 ("He could use them the same way") is the first place he is tempted, and
  it is too late and only "could". A hero who finds the dark in himself should act on it once, with the player's
  hands, and see it.
- **Mira.** She leaves in world 1 and is then "with the Warden through all of it", present only as "Her pages, one in
  each world". The warmest character is absent for nine-tenths of the game. Inference: the player stops caring
  about the chase by world 3.
- **The stake.** The player hears it in the first six seconds (OPENING-STORYBOARD board 1: "So this one beats him at
  everything. Or we don't keep it."); THE-STORY [6] says he is the arrival before Zip. So world 10's "You are what I
  was" is not a reveal to the player. The only new information at the end is for Zip.

### 4.2 Is "Zip answers with a joke" enough for a hero?

Not as a rule, and the page does not keep it as a rule. §4.2 step 3 says "Zip's answer is a joke"; the table then
abandons it in world 3 ("Tries to give"), 4 ("Breaks the pattern once"), 7 ("Looks. That is all he can do"), 9 and
10. The table is right and the rule is wrong. A joke in front of "Harm handed down" or "The suffering is in plain
sight" reads as flippant to an adult audience. Desmic's own words are about the first case ("Zip answers it
humorously", PLAY-FIRST) and the line in the sand ("the Zip's response to that is humorous", THE-STORY §8). Keep the
joke as Zip's first instinct, and let the story be that the joke stops working.

### 4.3 Preachy?

Yes, in structure if not in lines. Each world is designed as the illustration of a vice: "A school, or a parade
ground", "A bright street with one dark doorway", "A works where everyone has one job". The vice names in the table
("People look away", "Us and them", "People use people") read as sermon headings, and the places are built to
illustrate them. Worse, the plan engineers player guilt: "In world 3 the player will have hoarded beads before the
Warden speaks of greed; nobody points at it" and "He wanted every word. So did the player." Collecting words is the
core loop the game asks for; implicating the player for doing it is a gotcha, and it contradicts THE-STORY §0: "The
player is never told this, scored on it or made to perform it."

### 4.4 Do the cases escalate or repeat?

They repeat. World 3 ("Greed with nothing left to need") is the year-4000 premise of world 1 restated (YEAR-4000
§4.2 "The shadow with no excuse"). Worlds 2 and 8 are both borders and us-and-them. Worlds 4 and 5 are both
"people are conditioned". Inference: merge 2 with 8, 4 with 5, and drop 3 or move greed to the Bellweather return.

### 4.5 Does the story deliver its subject without stating it?

Half. "Cannot change another" is delivered nine times. "Change yourself" is never dramatised (see 4.1). And the only
vehicle for Zip's inner change is "a look, a change in his patterns of light" (§4.2.4). Picture 49, Zip's model
reference, shows no patterns at all, only a chest ring; at gameplay distance on an 844x390 screen his face is a few
pixels. The film's lead actor has no readable instrument in play.

---

## 5. The three threads together

The page claims the play and the learning are one thing and the story sits beside them. Neither half holds.

- **Play and learning are not one thing** (see §1.1): powers are usable without the idea.
- **Story and play are not separate**, in four places:
  1. **The case table rhymes every world with its mechanic** (§1.2 above), and "What Zip does" *uses* the power in
     worlds 6, 8 and 9 ("Walks the long way from one word to the other, in front of both towns"; "Has small Zips
     now"). Is that played or filmed? If played, the story is a mechanic. If filmed, the player watches their own
     power performed for them.
  2. **THE-STORY [14]** says "The Warden's test and the Warden's case are one encounter", staged "with that place's
     limit". That fuses them by rule, against Desmic's "two different things" of the same day.
  3. **Threads mean five things.** Zip's empathy (OPENING-STORYBOARD board 7: "Thin threads of light run from his
     ring to her"); the Warden's pull (board 7: "The threads of everyone in the court lean toward it"; picture 41
     draws threads from the crowd's chests to the Warden's hands); a made thing hanging from its bead (PLAY-FIRST:
     "hangs from its bead by a thread of light"); "What it looked at" (PLAY-FIRST: "threads flash from the words to
     whatever nearby shaped it"); and the *Focus* power. Two are story and three are mechanics, in one visual. Players
     will try to pull the empathy threads. Give the story its own visual language.
  4. **The camera and word-gathering share a trigger.** DIRECTING: "When the player slows near a person, the camera
     comes in and down to their eye-line ... walking on releases it." THE-WHOLE-GAME §2.1: words are met by hearing
     "them from people". The player stops near people to gather words, and the film camera swoops in every time.
     One of them needs a different trigger.
- **They fight for the same minutes.** A forty-five-to-sixty-minute world holds: arriving and looking, meeting words,
  three to five open problems (PLAY-FIRST), the inward puzzle, using the power, contests, close-ups of the people
  "who act", the Warden's spectacle and case, a duel, a breather, Pim and Gus, and Mira's page. That does not fit.
  The seam players will feel most: **the Warden's scene, which may end with "the Warden is right" and Zip "unsure",
  is followed at once by a duel the player wins** (§2.1 step 6; §2.4). Winning dissipates the weight; being right
  is undercut by losing a fight. Second seam: the lab's jokes naming "the context window" straight after "Harm
  handed down".

---

## 6. Scope

**Much more expensive than it looks:**

1. **The making system** (reader, property cards, property physics, seven word kinds, "conditions"). This is a
   Scribblenauts-scale engine; the page gives it four bullets. Every new power must work with every thing and every
   earlier power ("the best answers use three at once"), so testing grows with the square of the powers.
2. **Ten places to the bar of picture 34.** OPENING-STORYBOARD calls the lake wall alone "the costliest single piece".
   Each later world is "its own look, light and sky" with new models for its catalogue.
3. **Acting.** "Every person the player can stand near ... has one authored performance" with face rigs, per world.
4. **Ten Warden spectacles and ten duels**, each with its own temper.
5. **Ten bespoke puzzle mini-games** inside the engine view, each a separate interaction design.
6. **Input:** voice recognition, typing and tapping all at once, on phones.

"Then world 2, to prove that a second world costs a fraction of the first" (§5). Inference: the shared parts (the
making engine) are the cheap fraction; the per-world parts (place art, catalogue models, acting, a puzzle, a power,
a spectacle) are most of the cost and do not shrink.

**If only three worlds were made:** (1) Bellweather: next word, knows vs context, with pieces and the ribbon folded in;
case "What is it for?". (2) The line in the sand: attention (Desmic's own example) with the meaning-map; case "us and
them" (merging worlds 2 and 8). (3) Bellweather again: chance and making things up, then thinking in words; case
"You are what I was". The story stands, and better: question, the dark in humanity, the dark in himself, the choice.
It also uses both of the only two cases that are Desmic's. What is lost is mostly Claude's middle.

---

## 7. Contradictions

**Between this page and the three it stands on:**

1. **Practise** (THE-WHOLE-GAME world 5: "something borrowed ... becomes his own by doing it a few times") against
   PLAY-FIRST: "A borrowed word does not become his by using it; he has to meet the thing itself."
2. **Separate threads** (§1: the story "is not made to explain the other two") against THE-STORY [14]: "The Warden's
   test and the Warden's case are one encounter", and against §4.3 itself.
3. **Order of ideas.** PLAY-FIRST "How the game grows": 5 wild, 6 attention, 7 nearness, 8 tools. THE-WHOLE-GAME: 5
   small steps, 6 chance, 7 attention, 8 nearness, 9 tools, 10 thought. PLAY-FIRST's older "After the first level"
   table (Blossom: "More like that"; Loom: link; Chime: wildness) is a third order on the same page and still stands
   unmarked.
4. **Unknown words** (§2.2: letter-creature, then loose letters) against PLAY-FIRST's calm/wild table (nearest thing;
   made up).
5. **THE-STORY [24]**: the unlikely word is "the one that changes a person", against THE-STORY §0: what a person is
   "cannot be changed from outside by anyone". The plan inherits this.
6. **Duel by force.** §2.4 states as settled "It is never won by knocking him down"; §6 item 5 lists it as Desmic's to
   decide; DUEL-OF-WORDS still asks "Damage: a plain health bar with extra for clever answers?".
7. **"No limit"** (Desmic, DUEL-OF-WORDS) against "only ... what he knows so far and what is in his context" (Desmic,
   PLAY-FIRST). Both are his; the plan does not say how they meet.
8. **"They slowly learn what does each term means"** (Desmic, PLAY-FIRST) against "never explain what the player saw"
   (DIRECTING rule 8, Claude's). The second is the cautious rule; it should give way.
9. **The duel page is out of date for this plan**: its line-in-the-sand duel is written for "the courier's small core"
   and "the outer swarm", and it calls the Warden "the previous courier"; THE-STORY says nobody is a courier and Zip
   is a human-proportioned body.
10. **Pictures 40 and 41 show the old Zip** (rabbit ears). Acknowledged in THE-STORY §11. Picture 41 also shows a
   Warden whose hood is a cluster of red lenses behind a serene mask, towering over the crowd: it reads as menacing
   and godlike, not "gentle and tired". Colour does leave under him, as DIRECTING asks; the red lenses do not belong.

**Inside THE-WHOLE-GAME:**

11. §4.2 step 3 "Zip's answer is a joke" against the table's rows 3, 4, 7, 9.
12. §1 "Where they happen to rhyme" against §4.3, where every world from 4 on is built to rhyme, and against the note
   "In world 3 the player will have hoarded beads" (an engineered rhyme).
13. §2.2 "Bigger and stronger cost more" from the start, against world 3 "Beads now buy strength and scale".
14. §2.2 "Never a refusal, never a dead end" against "falls as loose letters until he has met the thing".
15. §3 "The order and number of worlds are open" against a table, a case list and a power list built tightly on ten.

---

## 8. The ten most serious flaws, in order, with the smallest fix

1. **Playing well is not understanding.** Most powers work without the idea. *Fix:* give each power one rule that
   only works if the player holds the idea (e.g. *Focus* draws threads whose weights must add to one, so thickening
   one thins the others; *Carry* lets him restate one bead at the front at a cost).
2. **The core input is undesigned for the main platform.** Composing sentences on a landscape phone for ten hours.
   *Fix:* design the ribbon as the main input for the whole game (tap and drag beads into sentences, re-say past
   sentences with one change), with voice and typing as extras; prototype it before world 2.
3. **The making system is a bullet list, not a design.** *Fix:* write one page that fixes the reader (finite matcher
   or model), the property list, the four or five questions the world asks, and how a failed answer shows *why* it
   failed; cap the word kinds for the first three worlds at things, qualities, size and joiners.
4. **Two lessons teach the opposite of the truth** (*Practise*: models learn from use; *Doubt*/*Wild*: confabulation
   is visible and comes from temperature). *Fix:* move training to the maths side path; split chance from making
   things up; make *Doubt* show only what is grounded in something met.
5. **The story is the same beat nine times, with only the negative half of the thesis.** *Fix:* give the middle three
   turns that are not cases: Zip acts on his own dark once (a fall); the Warden helps or is hurt once; one world in
   which seeing a person truly changes what Zip does (the positive half).
6. **Story and mechanics are fused against Desmic's "two different things".** *Fix:* rewrite the case table so no case
   is chosen for its world's idea, drop the "player hoarded beads" note and "So did the player", and strike or
   rewrite THE-STORY [14].
7. **The duel undercuts the Warden's scene.** A won fight follows "the Warden is right". *Fix:* separate them in
   time (the duel comes first, or in a different place), or make some duels about getting through while losing the
   argument, so the scene's weight survives.
8. **Mira is absent for nine worlds.** *Fix:* bring her on screen once in the middle (a meeting, through a portal or
   inside the Warden's world), with something at stake between her and Zip.
9. **Threads mean five things; the film camera and word-gathering share a trigger.** *Fix:* give story moments
   (empathy, the Warden's pull) their own visual language, not threads; trigger the close-up camera by stillness
   after a word has been gathered, or only near people with no words to give.
10. **Order and redundancy of the path.** *Fix:* merge worlds 2 and 3, put nearness before attention, make "thought
   before words" show beads (and keep the Stream out of the mechanic); merge cases 2/8 and 4/5. That gives seven or
   eight worlds, which is cheaper and holds the story better.

---

## 9. Praise (short)

- The attention puzzle (world 7): a true hand-puzzle in which the idea is what the hands move.
- "All his powers, then none" as the shape of the first level: a wound the player feels in their own hands.
- The Warden as sincere, gentle, tired, and sometimes right; "Under the Warden colour leaves; it does not turn dark
  and spiked" (DIRECTING).
- OPENING-STORYBOARD board 4 and picture 50's lower-left panel: the man who stops cheering at his own glass flowers
  tells the whole premise without a word.
- Picture 34 sets a beautiful, specific bar.

---

## 10. What earlier reviewers saw that this plan still has not answered

Added after sections 1 to 9 were written, having then read `GAMEPLAY-REVIEW-GR1-20261220.md`,
`CONSISTENCY-REVIEW-CR1-20261220.md` and `IDEAS-REVIEW-FRESH-EYES-20261220.md` (the older JSON and September reviews
were not read).

**Still unanswered by THE-WHOLE-GAME:**

- **Input on a sideways phone** (GR1 weakness 2; Ideas risk 2). GR1 proposed word tiles tapped onto the ribbon as
  the main input. The plan still says "With many he speaks ... or types". Three reviews now agree on this.
- **The making physics** (GR1 weakness 1). The plan has adopted the duel's thing card *by name* ("This is the duel
  page's system, used for all making") but has not designed it, and the duel page still lists the reader as open.
- **A fixed shape per place becomes a treadmill** (GR1: "Run strictly, that is a tutorial treadmill"). The plan's §2.1
  and §4.2 now fix the same seven-step and five-step shape for all ten worlds.
- **Priming** (GR1's best idea: arranging the world so the word you want becomes likely). Not on the path; the
  ghosts are world 1's and then never deepen.
- **"What does the town visibly lose if the Warden wins?" and "What counts as surpassing, and does the player cause
  it?"** (Ideas review). Neither is answered. The town's voices are taken and handed back in the same beat
  (PLAY-FIRST Part 2: "So the people of the court can speak again"), and the anomaly flags of THE-STORY [18] do not
  appear in the plan at all.
- **Zip's help and the Warden's harm look the same on screen** (Ideas review 3). THE-STORY §11 answers it in prose
  ("Zip's kindness leaves a person more themselves, the Warden's leaves them less"); no picture or scene sheet shows
  the difference, and my §5 adds that both are drawn as threads.
- **Preachy** (Ideas review: the line in the sand "is a familiar parable"). The plan has since added eight more
  cases of the same kind.
- **"The unexpected word ... changes a person"** (CR1 F15 raised truth against the likeliest word). THE-STORY §11
  answers the unread-voice half, but [24]'s "the one that changes a person" still contradicts §0.
- **The duel page is stale** (CR1 F14: "The Warden is the previous courier", "the courier's small core"). Still so,
  and the plan points all its making at that page.
- **The film spends the first word** (GR1). PLAY-FIRST's PF2 section answers it ("The opening film hands over at
  Zip's first word"), but OPENING-STORYBOARD board 6 still has his first word inside the film. One of the two pages
  must change.

**Where I part from an earlier reviewer:** GR1 says picture 49 is "a base mesh sheet" and not a gameplay risk. I agree
for gameplay; I flag it for the story, because the plan makes "a change in his patterns of light" the main way Zip's
inner change is shown, and nothing yet shows those patterns readable at play distance.
