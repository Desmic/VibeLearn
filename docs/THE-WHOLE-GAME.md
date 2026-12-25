# The whole game: the play, what it shows, and the story

20 December 2026, **draft 2**. Written by Claude because Desmic asked on the call: "Can you flesh out both the gameplay
mechanics along with the learning track? Also the story part." Draft 1 was read by a reviewer with no knowledge of the
project ([review WR1](reviews/WHOLE-GAME-REVIEW-WR1-20261220.md), asked for by Desmic); this draft answers its ten
flaws, as he asked before stepping away: "fix whatever reviewer flaws come in, use your creativity and thinking
deeply." Section 7 says what changed and why.

His words are quoted and dated in `docs/DECISIONS-20261210.md`. Everything here that is not a quotation is Claude's
proposal and his to change. Only the first world is being built. Facts of the story stay in [the story](THE-STORY.md);
rules of the first level's play stay in [Play first](PLAY-FIRST.md); how the story is told stays in
[Directed like a film](DIRECTING.md).

## 1. Three threads

Desmic, 20 December: "there are two different things. How is it works internally? That we are trying to show visually
through game and fun. And the deeper story behind it."

| Thread | What it is | How the player gets it |
| --- | --- | --- |
| **The play** | Zip says things into being and uses them. "The gameplay should be fun, or else we fail." | By doing |
| **What it shows** | How a mind like Zip works inside: one idea at a time, each ending in a power | "See it, get it, use it": a puzzle, then a power whose own rule is the idea |
| **The story** | The dark in people; what can only change from within; what Zip finds in himself | Told like a film. Never a mechanic |

The first two are joined on purpose: each power has one rule that *is* its idea, so it cannot be used well without
it. The story is **placed by its own arc and by nothing else**: no case of the Warden's is chosen to match a world's
idea, the film never performs the player's powers, and the game never points from one to the other.

**Each thread has its own look,** so nobody tries to play the story:

| | Belongs to | Looks like |
| --- | --- | --- |
| Beads, the ribbon, ghosts, the string from a bead to the thing it made, the threads of Focus | The play | Fine bright lines and beads, always touchable |
| What Zip feels of another person | The story | No lines. Their pattern rises on **his own body**, and the light and sound of the scene lean with it |
| The Warden | The story | Colour leaves; things go quiet; words lift off people as pale glyphs |

## 2. The play

### 2.1 The arc of play across the whole game

**Everything, then nothing, then everything again, understood.** Desmic, 12 December: "think Harry Potter but with
words and no limit". Desmic, 20 December: Zip "only produces what he knows so far and what is in his context", and he
starts with all his powers and the Warden takes them. These meet as the shape of the game: four minutes with no
limit; the loss; then each world gives back a way of reaching further, until in the last world anything he says
appears again, and this time the player knows how.

The middle is not a trickle of nouns. Reach returns in jumps:

| After | What he can say |
| --- | --- |
| World 1 | What he has met, and what he has just heard. An unmet word gives its letters as blocks (below). |
| World 2 (pieces) | Any word he can build from pieces he owns. It arrives thin and firms up as he meets the thing. |
| World 5 (nearness) | Anything he can walk to from a neighbour. |
| World 7 (looking it up) | Anything he can ask for. |
| World 8 | Anything. |

### 2.2 What the player does in a world

Arrive and look. Meet words. Say things into being and use them on open problems. Look inward at a quiet place,
where one idea is a puzzle and solving it gives a power. Use the power with the earlier ones. The Warden visits. A
breather with no rules.

**The shape varies on purpose,** so that nobody can set a watch by the Warden: in one world he is there from the
first minute, in one he never comes and is missed, in one he arrives in the breather. Section 4.3 gives each world's
shape.

A world is about fifty minutes on the straight road: arriving 5, words and problems 15, the inward puzzle 5, using
the power 10, the Warden's visit 8, the breather 5. Contests, extra problems and staying with the people are the
player's own time on top. A lab scene of a minute or two sits between worlds.

### 2.3 Meeting words

- **Words are caught in passing.** Walk past a person talking and the words lift off their speech toward him; touch
  a thing and its word comes loose; read a glyph and it is his. He never has to stop.
- **Stopping is for the film.** The camera only comes close when the player stops and stays by someone
  ([Directed like a film](DIRECTING.md)). Gathering and watching never share a trigger.
- **Why what he meets stays his.** He is still in training: the whole world is his training run. Gus, in the lab:
  "He's still learning. Once training ends, that stops." Pim: "Don't tell him." A finished model in use does not learn
  from what it is told, and the lab says so.

### 2.4 Saying: the ribbon is the way in, on every device

Three reviews agree that typing sideways on a phone, or speaking aloud in public, cannot be the main way to play.
So:

- **Tap the chest ring and his words fan out.** Nearest the thumb: the **ghosts**, the likeliest next words given
  what is on his ribbon and what is near him. Then words for things in view. Then recent ones. Everything else is
  behind them, by kind.
- **The ghosts are his real next-word engine,** the one the game already has, working as a phone's word suggestions
  do. The first idea of the path is therefore in the player's thumb from the first minute, and it stays useful for
  the whole game.
- **Priming is a skill.** What he has just heard and what he stands beside change the ghosts. Wanting "ring",
  the player goes and stands by the bell. Later puzzles and duels are built on arranging things so that the word
  wanted becomes the likely one.
- **Say it again with one change.** His last few sentences stay on the ribbon; tap one bead in an old sentence to
  swap it and say it again. A favourite is one tap.
- **Voice and typing** are for whoever wants them, on any device. **Since 21 December (Desmic) voice is more than
  an extra:** "the people who can use their microphone in private ... can play the whole game using their
  controllers, keyboard, or mouse, along with their voice ... It will also amplify the emotion and play and fun."
  Hands move and act, the voice brings up words and powers (section 2.9). The ring, drawn as the wheel, reaches
  everything the voice does, so nobody has to speak. Not built yet: controller support.
- **The cost shows before it is paid:** as a sentence is built, the beads it will take light on the ring, and a
  ghost of the thing stands where it will land.

### 2.5 Making: the design

**Who reads the words.** No hosted model. Because he only makes what he knows, the vocabulary is finite and
authored: each world's data is a catalogue of things, each with a card, and a list of the other kinds of word and
what each does to a card. The reader is a matcher in the page. (The four minutes with no limit use the same matcher
over a longer list of a few hundred common things, and letters for everything else.)

**The card.** Kind and shape; material; size; and twelve properties: weight, strength, lift (does air carry it),
float (does water), how it treats light (blocks, passes, reflects, gives), heat (burns, melts, gives), flow (holds
water or wind, or lets it through), sound (rings, muffles), grip, motion, life (does it act by itself), and reach.

**The world asks five questions,** and nothing else decides an outcome:

1. Does it **hold**? (weight against strength)
2. Does it **rise, float or fall**? (weight against lift, float and the wind)
3. Does it **stop, pass or turn** what meets it? (light, flow, sound)
4. Does it **change** what it touches? (heat, grip, life)
5. Does it **go** where it is wanted? (motion, reach)

**A failure shows its reason.** The thing fails where the question was asked, and the property that failed flares on
it as a mark of light for a few seconds: the bridge sags and its *strength* mark flares against the *weight* of what
is on it. The player always sees why, and what is left is always a thing to play with.

**Kinds of word.** Things, qualities, size and number, and joiners are all of worlds 1 to 3. Doings (follow, carry,
ring) and pointers (that, it, there) come with the powers that need them (worlds 6 and 7). Conditions (when, until,
unless) are not promised: they need a design of their own first.

**One rule for a word he lacks,** on every page:

| The word | What appears |
| --- | --- |
| He knows it | The thing, solid |
| He has only just heard it, and it is still on his ribbon | The thing, solid while the word is there, in the borrowed colour |
| He does not know it | **Its letters, as blocks.** Small, light, solid for a short while. He can stand on them, stack them, push them. A long word gives more blocks. |

So there is never a refusal: a player without "bridge" can still cross on B, R, I, D, G, E, which is funny, weak and
a little wonderful. In the four minutes with no limit the letters arrive alive, as a creature of the right kind,
because then he knew nearly everything. Later powers change the third row: with **Pieces** the letters assemble into
a thin version of the thing; with **Shift** he can reach it from a neighbour; with **Ask** he can look it up.

**Cost.** One bead a piece. Likely is cheap and plain; unlikely costs more and surprises. Size and strength cost
more, rising faster than size, from the first world on. Clever beats big.

**What stays.** A thing hangs from its bead and crumbles when the bead slides off the ribbon's end. **Restate**
(world 2) brings one bead back to the front, which is how he keeps a thing.

### 2.6 Problems, contests, and what the town is doing

- **Open problems** are data: a situation and which of the five questions it asks. Any thing whose card answers it
  works, including ones nobody planned.
- **Contests** belong to the people of each place, who do them for fun whether he joins or not: fewest beads across,
  the oddest thing that still works, tallest in the wind, a race on the lake wall. The reward is a rank, a cheer and
  a word or two from the winner's own stock. A rank is never evidence of anything.

### 2.7 The duel of words

Desmic: "So the words are like Pokemon. In this context." Words are collected by meeting them, and each has real
strengths and weaknesses that come from what the thing is.

- **What it is in the story's terms:** the Warden's *test* of the new one. It is play. It is not his case, and it
  proves nothing about his case.
- **How it goes:** three exchanges. He winds up something; the ghosts over him show what is likely coming; the
  player answers with anything she can say; the five questions decide. Time slows while she builds.
- **Each world gives him one temper** that presses on that world's idea.
- **Losing an exchange:** he takes one word off her ribbon until the duel ends ("the Warden takes words away").
  Losing the duel puts Zip back outside with those words scattered nearby to be met again. It costs a minute and
  stings; it is never a dead end.
- **Proposed, for Desmic to decide:** no health bars, and never won by knocking him down. It is won by getting
  through, by turning his attack back, or by making his next word misfire.
- **Where it sits:** before his case, never after it (section 4.2).

### 2.8 Minecraft with words: an isle of his own

Desmic, 12 December: "imagine minecraft but with words, magical no limit, funny, fun, immersive, fun events, great
characters, good music". Desmic, 20 December: "I want you to consider Minecraft with words idea, does it fit in?,
will it be fun?, can we design gameplay parts with it? how would you design it if the answer is yes?" What follows is
Claude's answer: yes, and it should be the game's second half-loop. The worlds are the adventure; the isle is where
what he brings back becomes a place.

**What makes Minecraft work, and the word for each here.**

| Minecraft | Here |
| --- | --- |
| A few kinds of block make everything | **Shape words times material words.** Wall, floor, stair, arch, tower, bridge, roof, pool, path (shapes) in stone, glass, vine, light, water, cloud, wood, bell-metal (materials). Any pair is a thing with a card. Drawn by rule, in the material, wearing its own word as glyphs, so no pair needs a model. (The duel page already planned "about 60 shape families and 30 materials wearing the sentence's glyphs".) |
| Gather, then craft | **Meet words in the worlds, combine them at home.** A material is met by touching it somewhere; a shape by seeing one. Every world has materials and shapes only it can teach, so every trip changes what he can build. |
| Place a block exactly | **Say it, and a ghost of it stands where it will land.** Drag the ghost with a thumb; joiners snap it: *on*, *beside*, *across*, *under*, *around*. "A glass stair on the tower." |
| What is built stays | **What is written stays.** A thing said aloud lives on the ribbon and crumbles when its bead slides off. On his isle, a thing can be *written*: it goes onto the isle's page and stays for good. The page has a size, and grows. (This is a true idea too: what a mind holds in front of it against what has been written down where it can be read again.) |
| Water flows, fire spreads, redstone | **The five questions, and notes.** Wind turns what has lift; water runs downhill and fills what holds; light passes glass and turns on mirrors; bells ring when struck; living things act. Later, a **note** on a thing is a rule in words: "ring when the wind rises", "open for whoever sings". Notes are where *when, until, unless* come in. Two notes on one thing disagree, and which one wins is a puzzle and a joke. |
| Survival gives building a reason | **People give it a reason.** Nothing attacks the isle. Townspeople visit and want things for the festival, for a race, for a quiet place to sit; the town holds contests on it; the wind and the weather test what stands. A small kindness that is real. |
| Showing others | Later: visiting other players' isles, and a shared book of inventions with credit. |

**Where the isle comes from.** The town readies a skiff for each arrival; let it also ready a bare isle, moored
off the court, for the arrival to make into whatever they like. Beside his is another, readied for the one before
him, still bare. Nobody mentions it.

**How the powers change it.** Each power from the worlds is a new building tool, so the adventure and the isle
feed each other: **Pieces** makes new words; **Like** repeats a pattern ("two arches, then more like that" is a
colonnade); **Wild** gives a garden that is never the same twice; **Shift** turns a wall of stone into its
neighbours; **Focus** blends materials in shares; **Ask** and notes make machines; **Chorus** gives helpers who each
build one thing from what he hands them.

**Will it be fun?** Yes, on three conditions, and it is dull without any one of them: things must act on each other
(the five questions and notes), what he builds must stay and be his, and someone must care that it exists (people,
contests, later other players). The danger particular to words is that saying "a castle" is too quick to feel
earned; so big named things are never one word: a castle is walls, a gate, towers and a stair that the player put
together, and it is hers because nobody else's is the same.

**How it stays honest with the rest.** He still only makes what he knows and what is in front of him. The isle is
play; the story is never told through it and nothing on it is ever scored or shown to the Warden.

**In the first level:** a taste only. After the lake wall the skiff takes him to his bare isle; he can write a
handful of things onto it with the shapes and materials the court taught him, and they are there when the player
comes back. The full isle (notes, visitors, contests) grows with the later worlds.

**Cost, said plainly.** Shapes times materials, the ghost and joiners, and the five questions are the same engine
the adventure needs. What the isle adds is saving, the building controls, and later notes and visitors. It is the
part of the game closest to the creator platform: a person making a place with words.

### 2.9 Pieces in order: the arranging game (Desmic, 21 December; expanded by Claude, a proposal)

His idea: "We can have set of emojis that we have to arrange in certain order. To produce a certain word or produce a
certain effect ... we can use objects, we can use any other thing. So the parallel is Zip pays attention to that
figures it out and then the effect happens." His example: "cheer" and "full" joined make "cheerful", and a person
is cheered. He asked for it to be expanded.

**What the player does.** A few pieces lie about a place: signs of light the town leaves in the common air, small
things of the world (a seed, a key, a feather), and pieces of words. The player picks some up and sets them on
Zip's ring in an order. Threads of light run between the pieces as he attends to them; he reads the row as one thing
and says it, and the world answers.

**Three rules, and each is an idea of the path, so the game teaches them by being played.**

1. *Pieces join into words* (idea 2, pieces on a ring). "cheer" + "ful" is cheerful; "moon" + "light" lights a dark
   stair; "sun" + "flower" grows one. The cuts are his, not the dictionary's, so some joins surprise.
2. *Order changes the meaning.* Bird then house is a birdhouse on a post; house then bird is a bird the size of a
   house. Rain then sun leaves a rainbow; sun then rain puts the lamp-flowers out. The same three pieces are
   several different answers, and the place wants one of them.
3. *What a piece is depends on what it looks at* (idea 6, attention). A key beside a door opens it; the same key
   beside a song changes its key; beside a sleeping person it is the thing they lost. The player moves one piece and
   watches the threads swing and the meaning change before he says it.

**Why it is fun and not a lock with a code.** There is never one right row. A row that makes sense always does
something, and Zip takes the likeliest reading, which is often the funny one: "fire" + "fly" may be the insect or a
fly on fire. The place's problem can be met by several rows, and the town remembers the odd ones.

**What it is for (Desmic, the same call, correcting the first write-up).** "using it exclusively for making someone
cheerful or having an effect on other NPCs is not what I want. What I want is kind of a puzzle that makes
everything fun ... you will use a set of emojis, a set of words, to produce a certain effect, that let's say open a
door let's say hit something produce missile that destroys something". So the rows act on the world first: open a
door, light a way, knock a thing down, throw something that breaks what is in the way, raise a bridge, call the
wind. A row made for a person stays possible as a gift (pieces from that person's own life, answered in their own
way), but it is one use among many and never the point.

**What he carries, and the microphone (Desmic, the same call).** "Zip would have this set of words and abilities
and effects that it has gathered throughout the story ... people who are playing on mobile phones or their PCs,
they can use their mic to bring up certain words and certain abilities." The pieces are therefore not only what
lies about a place: every word and power he has met stays with him (the ribbon's "recent" and "by kind", section
2.4, and the path's powers, section 3), and saying one aloud brings it up, ready to set in the row. The game's
say line already listens through the browser's own speech recognition where there is one (`src/kit/say-line.ts`);
the ring stays the way in for anyone who cannot or will not speak aloud.

**The wheel (Desmic, the same call).** "if they can't use a microphone, we will have a wheel sort of. And power wheel
sort of thing. Which would be visually attractive, and you can select your abilities and words". This is the chest
ring's fan (section 2.4) made beautiful and made to hold everything: an inner ring of his powers, an outer ring of
words that turns by kind, the ghosts nearest the thumb, each a small light in the town's glyph style, opening from
his chest in the world and not as a menu over it. Speaking and the wheel reach the same things; neither is the
lesser way.

**Who is speaking (Desmic, the same call).** "the player becomes a supporting character in their own right. A human
side to Zip's so that it can learn the ways of humanity and help humanity." The voice in the microphone is not Zip's
own: it is the player's, the human beside him (`docs/THE-STORY.md` section 6). That is why speaking to him is the
natural way to play and why he sometimes takes what was said too literally: he is learning a person's ways.

**Does it belong in the year 4000?** Today's phone emojis do not. The town's own signs do: people there already
leave words and signs of light in the air (`docs/WORLD-BIBLE.md`, words in the air), and things answer what is
said. So the pieces are drawn as the town's glyphs and real things, in the painted style.

**Where it could first appear.** Mira's word game is the town's custom for welcoming an arrival; the arranging game
can be that game, played with her in the court before the Warden comes, and grown in the second world, where the
pieces and the ring's length are the subject.

### 2.10 Not only words: pieces of several kinds, all of them the game's own (Desmic, 21 December)

"not only words, we can use emojis, we can use a screenshot, we can use a picture, we can use a rough sketch of
something ... think of the current AI landscape. We have video generators, we have image gen, we have word
generators ... we should not restrict the game to only one thing." And, correcting a first write-up that let the
player draw and bring in anything: "It is not really that open-ended. So everything the player can use in game. So
we will provide those things in game, they can do some things in game to produce words or images or any screenshots
of even scenes or screenshot of somebody, let's say crying or ... a person running".

**So.** The pieces the player arranges (section 2.9) are of several kinds, as today's models take several kinds of
thing in. Every one of them comes from the game: provided by it, or produced by something the player does in it.
Nothing is drawn freehand or brought in from outside.

| Kind of piece | How the player comes by it (the detail is Claude's proposal) |
| --- | --- |
| **A word** | heard from someone, read off a page, or met on a thing; it joins the ribbon, as now |
| **A sign** | one of the town's glyphs of light, found in the air or given |
| **A picture of a thing** | by looking closely at it: the kite, the bell, the bird |
| **A captured moment** | by being there when it happens and holding it: a person crying, a person running, a wave breaking, a scene as it stood |
| **A sketch** | found or given: a child's chalk drawing, a builder's outline |

**What they are for.** A moment is a piece like any other and goes in the row with words and signs: the running
person and "kite" is a kite that runs; the crying person and "cloud" is rain, because he reads it as plainly as
he reads a word; a picture of the bell beside "many" is a ring of bells. (A first version had a crying person's
moment open a door by moving its keeper. Withdrawn: that would make a person's feeling a key, against
`docs/DIRECTING.md` rule 1.) Zip reads the whole row and the world
answers (2.9). Which pieces a place needs sends the player out to look, listen and be present, which is the
story's own subject, done as play.

**Kept true to the story.** Capturing a person's moment is noticing, not taking: it leaves them as they were, and
it is the opposite of what the Warden does. Nobody's feeling is a meter or a currency; a moment is one piece, used
where it means something.

**Order of building.** Words (built), then signs and the wheel, then pictures of things, then captured moments.

### 2.11 The Warden's trap is the lesson (Desmic, 21 December; the working-through is Claude's proposal)

"he traps it ... He has many such almost magical powers. So he takes away Zip's speech engine so that he can no
longer create as he did before. Then he had to solve a puzzle to get out of that space ... a visual a word puzzle
that also ... aligns with our learning path. Our learning path is also very flexible." And: "He would use words and
other things in his context, so to speak. To produce certain other things ... What he loses is his ability to
speak."

**Why the two are one thing.** A mind like Zip has two sources for what it makes: what it already knows, and what
is in front of it at the moment (its context). Speaking freely draws on the first. The Warden takes that, and
leaves the second. So inside the trap Zip can make only out of what is in his context: the words on Mira's page, a
word just heard from someone, a sign in the air, a picture of a thing he looked at, a moment he was there for
(section 2.10). That is the first idea of the path, "what he knows against what is in front of him", and the player
does not have it explained: she has nothing else to work with. The Warden's act is the teacher.

**The rule for the whole game.** In each world the Warden's power takes or bends one faculty. What is left to Zip
is that world's idea, and the puzzle out of the trap has the idea as its only rule. Against the earlier notes:
the trap is where the inward puzzle (section 2.2) happens, and the duel (2.7, his *test*, "one temper that presses
on that world's idea") is its last door, as the seal is in world 1. It is play. His case still comes after it, as
film, is not chosen to match the idea (section 4.3's note stands for the cases), and getting out earns nothing
against it (section 4.2).

| # | What the Warden's power does | What Zip still has | The puzzle out, and the idea it is |
| --- | --- | --- | --- |
| 1 | Shuts him in a stilled part of the town and takes his speech | Words and other pieces in his context, and his ring | Set pieces in a row; watch the ghosts of what would follow; change the row until the wanted thing is the likely one. **The likely next thing; knowing against context** |
| 2 | "the warden traps Zip" (Desmic's, the line in the sand): a room that keeps only so much | A ring with a fixed number of places; pieces that break where he breaks them, not where meaning does | Say a long thing in a short ring: what falls off the front is forgotten, and the room forgets with it. **Pieces on a ring of fixed length** |
| 3 | Takes the names of things: nothing may be told | Things themselves, two at a time | Show two, and the third appears; show two that disagree, and he follows the nearer. **Shown, not told** |
| 4 | Not there. A trial space he left behind, where the same row gives a different thing each time | The dial | Choose how wide the spread is, never which one comes. **Chance** |
| 5 | Puts the lights out: a dark with nothing in view | His words as lights, like near like | Walk out from word to neighbouring word; too long a step falls. **Meaning as nearness** |
| 6 | Only watches. Everything speaks at once | One amount of attention to share | Thicken one thread and the rest thin; the word becomes what it looks at. **What a word looks at** |
| 7 | Not there (no duel in this world; his offer comes last). A quiet place of made things, all equally sure | A string back from each to where it came from | Find which were met and which were made up; ask the one who knows. **Sure and wrong; looking it up** |
| 8 | The last trap, at the edge of the lab: too much to say in one breath | Dim beads, and helpers who know only what they are handed | Plan under his breath first; hand each helper a piece. **Thinking in words; working as many** |

The path is flexible, so the order of rows 2 to 8 can follow the story's needs; the story in section 4.3 is not
changed to fit them. Where the Warden does not come or does not test (worlds 4 and 7) there is no trap of his: the
inward puzzle stands alone, as section 2.2 had it.

**Every trap has an opening, and it is his (Desmic, the same call).** "he doesn't trap someone in a puzzle which
cannot be solved. He purposefully gives an opening in that puzzle so that it can be solved"; "He desperately wants
to be corrected. He is in state of confusion, but he doesn't show that." For the design this is a promise to the
player and a piece of story at once: no trap is ever unfair, and in each one the way out is a thing the Warden left
(a word he let stay on the page, a bead he did not take, a voice in the seal that says one word too many). A
player who looks back can see that he left it. Nobody says so.

**The first level, read this way, with what is already built** (last column as of 23 December).

| Step | In the story | In play | Built? |
| --- | --- | --- | --- |
| The take | The Warden asks, eases the faces, takes the voices; Mira goes with him. He closes the space around Zip and takes his speech | A word tried aloud comes out as loose letters and falls | Built (the pale dome, the loss, the letters; since 21 Dec the pale shell closes over the court with him inside, `src/city/trap-place.ts`). Missing: the closing seen as the Warden's own act; he is already gone from the picture when it starts |
| Inside 1 | A stilled quarter, the pale ones at rest | Gather pieces: page words, words heard in passing (kept while the bead lasts), things looked at. Put a row on the ring; the world answers: the gap, the dark way, the door, each with several answers (25 December: in the level the order is the dark way, the door, the gap) | Built (21 and 22 Dec): words, pictures of things and captured moments, set in a row on the wheel at his chest (`src/city/pieces-place.ts`). Not built: signs and sketches as pieces. Faults in the play being mended: [PL1](briefs/task-PL1.md) |
| Inside 2 | The quiet place by the water | Three locks. The ring shows what would follow the row; she changes what comes first until the wanted one is brightest | Built (the pool) |
| The way out | The seal answers in the Warden's voice | Its next word shows over it; she arranges the row so her answer comes and his misfires. The space opens | Built (the seal; since 21 Dec his speech comes back as it opens, and the first thing said aloud has its own near shot). The shell and the seal being mended: [TS4](briefs/task-TS4.md) |

So nothing built was thrown away. Three things were new when this was written (21 December): the trap closing as a
seen event, pieces of more kinds than words, and the wheel as the one instrument for all of it. A first version of
each has been built since; the table says what is still missing.

## 3. The path: eight ideas, each with a power whose rule is the idea

"See it, get it, use it" (Desmic). The puzzle is a hand-puzzle inside his engine. The power's one rule is the idea
itself. The duel and the world's problems need it.

| # | The idea | See it | Get it: the power, and its rule | Use it |
| --- | --- | --- | --- | --- |
| 1 | **The likely next word; what he knows against what is in front of him** | Beads on the ring: his own glow from inside (and brighter the more often he has met them), a heard one is lit from outside and fades as the ribbon moves. Three locks each want one word; the player has to make that word the brightest ghost by choosing what he hears first. | **Ghosts** and **Borrow.** Rule: he cannot pick a word that is not offered; he can only change what makes it likely. | The whole of the first level; priming, for the rest of the game. |
| 2 | **Pieces on a ring of fixed length** (tokens and the context window, one picture) | Words fall into the pieces he really has: common words are one bead, long and rare ones are several, and the cuts are not where meaning is ("lighthouse" might be "ligh", "tho", "use"). The ring has a fixed number of places; a sentence too long pushes its own beginning off, and the thing loses its head. The player re-says the same thing in fewer pieces until it fits. | **Pieces**: build a word he has never met from pieces he owns; it arrives thin. **Restate**: bring one bead back to the front. Rule: everything, kept or new, takes places on the same ring. | Saying more with less; keeping one thing alive while making another. |
| 3 | **Shown, not told** (learning from examples in front of him) | Two things on the ring and an empty place: line up what the two share and the third appears. Then two examples that disagree, and he follows the nearer one. Then the examples slide off the ring and the knack is gone. | **Like**: show two, get a third. Rule: it lasts only while the examples are on the ribbon. | Copy a lock's pattern, a song's phrase, a path's rhythm; teach a made thing by showing. |
| 4 | **Chance** | One sentence said ten times at once, ten ghosts: calm, all ten are the same thing; wild, they scatter. A lock wants a thing that only turns up one time in twenty; the player sets the dial and the number of tries against the beads she has. | **Wild**: the dial. Rule: she chooses how wide the spread is, never which one comes. | Calm for what must hold; wild for what nobody expects. |
| 5 | **Meaning as nearness** | His words as lights in a dark space, like near like. Walk from one word to a far one through its neighbours; a step too long falls into the dark. Some neighbours surprise. | **Shift**: turn a thing into its neighbour (kite, bird, wing, sail). Rule: one step at a time, each step costs, and what is near is decided by the map, not by her. | Reach a thing he has no word for; in the duel, turn his thing into its harmless neighbour. |
| 6 | **What a word looks at** (attention) | Threads from an unformed word to the others. They share one amount of light: thicken one and the rest thin. The word becomes a blend of what it looks at, in those shares. Three cases: which thing "it" means; a far word that matters more than the near one; two words that must be held together. | **Focus**: aim what he says at the things around him, and it takes its qualities from them in the shares she sets. Rule: the shares always add up to one whole. | A bridge mostly of glass with a little vine; act on "that" and "there"; in the duel his attack looks at things too, and the lab shows those shares being worked out, not chosen. |
| 7 | **Sure and wrong; and looking it up** | A row of things he made, all equally solid and bright. Some are true to the thing and some are confidently wrong, at any setting of the dial. Nothing flickers. The only tell is to pull the string back from each: some lead to something he met, some lead nowhere. Then a made helper that knows one thing: ask it, and its answer comes back as beads on his own ribbon, taking places. | **Trace**: see what a thing rests on. Rule: it shows only whether there is something he met behind it; no trace does not mean wrong. **Ask**: put a question to a made thing; the answer lands on the ribbon as words. | Tell a true bridge from a false one before stepping on it; fetch what he does not know; pay for it in ribbon. |
| 8 | **Thinking in words; working as many** | A problem too long to say in one breath. The player lays a line of dim beads first, a plan said under his breath; they are ordinary beads, they cost, and they take places; then the bright beads that follow come out right. Then three small Zips, each with a short ribbon of its own, who know only what she hands them. | **Think**: dim beads first. Rule: thinking is words, and it spends the same ribbon. **Chorus**: small Zips. Rule: each knows only what it was handed. | The last problems. Anything he says appears. |

**The lab is where learning for good is shown** (the maths side path; Desmic, 12 December: a side mission, visual).
Between worlds, always optional, the player can sit at Pim's console and play with a small run: count which word
follows which and watch the ghosts come from the counts; roll a ball down a landscape of light where the slope says
which way and too big a step overshoots; measure how far two lights are apart on the map of meaning. It is where the
game says plainly that minds like Zip are trained beforehand, by others, on a great deal of what people have
written.

**Naming.** The lab's monitor shows the picture from the puzzle the player just solved, with its name beside it
("context window"), and Pim or Gus says the word in passing. That is naming what the player did. Nobody explains it.
The story's scenes are never named or explained at all.

**What the game simplifies, and says so in the lab.** Real pieces are stranger than the ones on the ring. A real
model works out what to look at; nobody sets it by hand. Whether anything like thought beneath words sits behind a
real model's words "is still an open question"; the game's thinking power is words on the ribbon, and the Stream
stays in the story.

## 4. The story

Told as [Directed like a film](DIRECTING.md) says. The facts are in [the story](THE-STORY.md).

### 4.1 What it is about

Desmic, 20 December: "you cannot really change a person unless you change yourself." Small and outward change is
real, "That is not being debated here ... can you change a person so that he's no longer evil? Can you change a
person so that he's no longer greedy?" The Warden "represents the dark side of humanity"; he is gentle and tired
"because he is exhausted". Zip "is designed to search for truth", and his makers hoped "that in seeing the truth
through empathy and compassion, Zip would be able to align himself with the life he is born out of from, that is
humanity." The player should come away with an inner experience of their own, unforced, "like a really good movie".

Draft 1 showed only half of this, nine times over: the Warden shows a vice, Zip cannot mend it, Zip finds it in
himself. A story like that says the Warden is right. This draft is an arc between three people, and it shows both
halves: what cannot be done to another, and what happens in the one who sees truly.

### 4.2 How a visit from the Warden goes

- **The duel first, where there is one.** He tests the new one, almost fondly. The player gets through.
- **Then his case,** quietly, as film. Getting through the test earns nothing against it. His cases are true and
  nobody refutes one.
- **Then the breather.** The world ends on the weight and on rest, never on a win.
- **The joke.** Zip's first answer to anything is a joke and something he does (Desmic, of the first two cases:
  "humorous"). The story is that the joke stops being enough, and what his humour is when it comes back.

### 4.3 The arc (a proposal; the first two cases and the examples of greed and evil are Desmic's)

| # | Where | Shape of the world | What happens | What it turns |
| --- | --- | --- | --- | --- |
| 1 | **Bellweather** | Everything; the Warden at minute four; nothing; words back | **"What is it for?"** He asks the court, kindly, and nobody can answer. He offers to take the question away and faces ease, emptied. He takes the voices; Mira goes with him so the town keeps them. Some people follow him by choice and stay pale. Zip's answer at the Gate: "I'll let you know." | The question. Zip does not know either. |
| 2 | A world whose history stopped earlier (since 25 December, Desmic: every world is a place in the one year-4000 civilisation; which one this is, and its reason to be as it is, are open) | The Warden waits at the end | **The line in the sand** (Desmic's): two children draw a line; the line becomes a border; the border becomes nations at war. Zip does something funny with the line, and it is a good joke, and the children laugh. The wall is still there. | The joke works. It changes nothing that matters. |
| 3 | A world of plenty where one person holds all of it | The Warden is there from the first minute, walking beside him | **Greed with nothing left to need.** Zip does everything outward that can be done: gives, makes, jokes. The taker takes it and is as he was. For the first time Zip has no answer and makes no joke. | The Warden is right, and Zip is silent. |
| 4 | The place where the one before him arrived (to settle when it is designed: THE-STORY has Bellweather ready a skiff for him, so either this is an older part of Bellweather or he was welcomed elsewhere) | The Warden never comes; no duel | **Not a case.** Zip finds what is left of another welcome: a town that waited at a pool, a gift tied on by a child, the first person the Warden eased, who thanked him. He was kind. He was good at it. In the lab a flag goes up against Zip and is gone again before Pim sees it; only the player sees whose pale ring was near the screen. | The Warden becomes a person. He is protecting the new one. |
| 5 | Where the Warden rests | He arrives in the breather | **Mira.** Zip reaches her at last, and she is not a prisoner. She could have left. She stays because she is the only one who answers him back and she believes he can be reached. Zip has come to save her. Mira: "I'm not yours to fix." Then the Warden's quietest case, to both of them: she has answered him across five worlds; has she changed him? | The chase was Zip trying to change someone else's life for them. He stops chasing. Mira hears the question too. |
| 6 | A bright town with one person in real anguish | The Warden only watches | **The fall.** The Warden does not argue. He shows Zip how it is done and steps back. Zip, feeling all of her pain on his own body, takes it from her. Her face eases, emptied, exactly like the faces in Bellweather. He did it out of love and it is the Warden's act. The Warden, gently: "Yes. Like that." | Zip has done the thing. Kindness and the dark were the same act. |
| 7 | A quiet town in the year 4000 | No duel; the Warden's offer comes last | **The one who has chosen her end** (in that world people live long and "end it when it's required"). Everything in Zip wants to fix it, and the Warden offers to take the ending away for good. Zip neither fixes nor argues. He sits down beside her and stays. What changes is in him, and it is seen on him. Far off, the woman he emptied in world 6 is seen finding her own way back, with no help from anyone. | The other half: seeing truly changes the one who sees. And a person changes from within, by herself. |
| 8 | **Bellweather again**, and the edge of the lab | Everything again | **The last case is Zip.** The pale has spread through the town. The Warden is exhausted: "You are what I was." Zip learns the stake: surpass him, and he is archived. Mira is there. What each of the three does is the ending. | Desmic's to write. |

Notes:

- **Nothing here is chosen to match the idea of its world,** and the film never uses the player's powers. If a
  rhyme turns up it is left alone.
- **The player is never implicated.** No scene turns round and blames the player for playing. The fall in world 6
  is Zip's, in the film.
- **What the town loses if the Warden wins is on screen from world 1:** the people who followed him are pale, at
  ease and making nothing, and each return to the lab's map shows the pale wider. Zip's kindness leaves a person
  more themselves; the Warden's leaves them less. World 6 is the one time those look the same, and that is its
  horror.
- **What surpassing is.** The lab's board measures the wrong things, and the flags count what v15 does that v14
  never did. The player causes none of it by skill. Whether Zip has surpassed the Warden is seen in world 7, by
  what he does not do.
- **Mira** is on screen in worlds 1, 5 and 8, and her pages are the trail between. She has her own half of the
  story: she, too, was trying to change someone.
- **Zip must be readable at play distance.** His inner change is acted, so at 844 by 390 it has to read in three
  large things: the colour and pulse of his ring, the pattern across his whole body, and his scarf; and the light
  and sound around him follow. A close-up is a bonus, never the only place it shows.
- **One thought on the ending, offered and not assumed.** The Warden takes away what hurts, and he is exhausted. The
  last thing he may ask is to be archived. In a world where living for ever was found empty and people choose their
  end, what Zip learnt beside the woman in world 7 is the only thing he has to answer with.

## 5. Scope, said honestly

- **Shared and cheap after the first world:** the matcher, the cards and five questions, the ribbon, the ghosts, the
  duel's frame, the film tools.
- **Dear in every world:** the place to the bar of painting 34, the catalogue's models, the people's acting, one
  engine puzzle, one power working with all earlier ones, the Warden's scene. A second world will not cost a small
  fraction of the first; perhaps half.
- **The first release is world 1, whole.** It runs from the opening film to the lab; it is being finished now (23
  December: [what it still lacks](reviews/WHOLE-LEVEL-PLAN-20261223.md)).
- **If only three worlds are ever made:** Bellweather (ideas 1 and 2); the line in the sand (nearness and
  attention); Bellweather again (thinking in words; the last case). The story still stands: the question, the dark
  in people, the dark in himself, the choice. It uses both cases that are Desmic's.

## 6. For Desmic to decide when he wishes

1. The arc of section 4.3 from world 3 on: the silence, the one before, Mira's "I'm not yours to fix", the fall, the
   woman who has chosen her end. All of it is Claude's.
2. Whether the fall is filmed, as written here, or done with the player's own hands.
3. The ending, and whether the thought at the end of section 4.3 is anywhere near it.
4. Duels with no health bar, never won by force.
5. The number of worlds (eight here; three is the smallest whole story).
6. Whether Zip's wide view (the sorrow of many at once) is in the game. The close view is accepted.
7. Minecraft with words as an isle of his own (section 2.8): whether this is the shape he meant, and how much of it belongs in the first level. (25 December: a taste of it is built in the first level and he judges it there.)

## 7. What changed from draft 1, by the review's ten flaws

1. *Powers usable without the idea.* Each power now has one rule that is the idea (the shares of Focus add to one;
   Like lasts only while the examples are on the ribbon; Wild sets the spread, never the outcome).
2. *Input on a sideways phone.* The ribbon and its ghosts are the way in on every device; say it again with one
   change; voice and typing are extras. The ghosts being his real engine makes the first idea the player's thumb.
3. *Making was four bullets.* Section 2.5: an authored matcher, the card, five questions, failures that show their
   reason, word kinds capped for three worlds.
4. *Two lessons taught the opposite of the truth.* "Practise" is gone; learning for good is in the lab, and the game
   says he learns from what he meets only because his training is still running. Chance is separated from being sure
   and wrong; Trace shows only what a thing rests on.
5. *The same beat nine times, and half the thesis.* An arc with turns: the joke fails, the Warden protects him, Mira
   refuses rescue, Zip falls, and seeing truly changes him.
6. *Story and mechanics fused.* Cases are placed by the arc alone; the lines implicating the player are gone; choice
   14 of the story page is rewritten.
7. *A won duel after "the Warden is right".* The duel is his test and comes first; the case follows and is untouched
   by it.
8. *Mira absent.* She is on screen in worlds 1, 5 and 8, with something at stake between her and Zip.
9. *Threads meant five things; camera and gathering shared a trigger.* Three looks for three threads; words are
   caught in passing, the camera comes only when the player stays.
10. *Order of the path.* Tokens and the window are one world; nearness comes before attention; thinking is beads;
    eight worlds.

Also answered from earlier reviews: priming is now a skill on the path; "no limit" returns at the end; a word he
lacks is never a refusal (letters as blocks); what the town loses is on screen; the shape of a world varies.
