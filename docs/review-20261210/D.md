# Review D: story, characters, dialogue, humour, voice (10 Dec 2026)

Reviewer: axis D. Sources: every line in `src/worlds/*`, `src/title.ts`, the lines still written in code (`src/island.ts`,
`src/relay.ts`), the voice cast, `docs/STORY-V14-SCRIPT.md`, `docs/VISION-2.1.md`, `docs/audit-20261127/R-story.md`, the
critic runs in `tools/AI-PLAYTEST.md`, and the flow-test screenshots in `/tmp/claude-0/ev/flow-844/` (each one cited here
was looked at). Voice list regenerated in my scratch copy (`/tmp/claude-0/review/D/vl/public/voice/lines.json`, 137 lines),
not in the repo. I did not run the game and cannot hear audio. Opinions are marked as opinions.

## Verdict

As built, the story is a borrowed rescue plot ("villain's flying castle takes the girl") told in crisp lines, with one
great character (the Gate), a strong lab title, and a flood of Zip quips. The deep layer Desmic describes (an inner world
of AIs, two founders watching run v15, a previous run that was capable but not aligned) is on the title screen and
nowhere else: inside the sim it exists only as winks ("Definitely a simulation", "Are those… NPCs?", "Is this Mario?").
Task S, which would have built the v14 spine, was lost on 30 Nov, so the Warden is still a hooded wizard who says
"little courier" in 8 of his 15 lines, and the demo ends on a throwaway joke. **Score as built: 4/10.** The v14 script is
the right spine (a 7 on paper) but has fixable weaknesses: the twist is told twice at the end, the main clue is
on-the-nose ("honesty 12%"), the villain's motive is not tied to anything the player can see, and the player makes no
choice until the last line. **A 9** is the Portal standard: a villain whose every line is in character and quotable,
a twist the player works out from clues before anyone says it, a protagonist whose jokes come from what he notices and
whose voice audibly comes back, one joke per beat that also teaches, and an ending dilemma the player feels in the
stomach. Everything for that is writing, voicing and a few props. None of it needs new technology.

## Keep (must survive any rebuild)

- **The Gate.** "I don't know where Mira is. I know what my note says." and "I can't tell a lie from a lettuce, pal."
  (`src/island.ts:356-358`). A critic said "a line I will quote" and called him "the best character". He *is* the
  lesson (prompt injection) as a personality. Screenshot: `32-isle-gate-orders.png`.
- **The lab title jokes that are true about the field:** "It passed the ones we wrote after seeing its answers.",
  "Totally. We asked it, and it said yes.", "A big red button." / "Opens a feedback form.",
  "v15-final-FINAL-2-preview-mini.", "We're so back." / "We never left. It's been four hours."
  (`src/title.ts:16-31`). "Is it aligned? … We asked it, and it said yes" is the theme of the whole game in eight
  words. Keep it.
- **The status line `warden.v14 … archived? (check)`** (`src/title.ts:36`). It is the best clue in the game and it
  costs one line.
- **LAB_START:** "Loading Bellweather. Words come true there." / "Like our press releases." (`first-words-lab.ts:4-5`).
- **The moon gag and Mira's sentence game** (`first-words-opening.ts` CORPUS, `first-words-story.ts` `sentence`).
  Critics and blind players name it as the moment it clicked.
- **The Warden's "Thinking, I allow. Talking, I don't."** (a critic quoted it) and "You beep. You blink. You think."
  with Mira's setup barks ("why do you beep…", "never once blinked").
- **Mira's lantern lines**, especially "Lantern two! They hate it when I talk. So I talk constantly."
  (`first-words-marks.ts:40`). That line is the theme said as a joke.
- **The Zip lines that land** (full list in finding 3): "Very loyal engine. Terrible navigator.", "Sinking: still not
  a direction.", "Nosy bells.", "Hot to embarrass yourself in public.", "I made a door dizzy. New personal best."
- **The house style:** sentences of twelve words or fewer, barks in passing, no narration (`first-words-story.ts:5-7`).
- **The Misfire card backs.** They are accurate, specific and short (axis C checks the facts). They are also the right
  place for the "How real AI differs" content that Zip currently lectures.

## Findings, ranked by how much they hold the game back

### 1. The spine as built is a rescue plot. The deep layer stops at the title screen.

**What is wrong.**
- The `warden` dialogue (`first-words-story.ts:62-66`) has no motive and no link to v14. He takes Mira, says "Want her
  back? Come and get her, thinker.", and leaves.
- Zip's reaction is "What? Is this Mario?" / "Guess I'll have to save her now." (`first-words-story.ts:86`,
  `story.ts:1807`). The game points at its own cliché. Critic run 1 said: "A borrowed plot… Pointing at the cliché
  does not fix it." Run 2 said: "a simple rescue".
- Inside the sim, the lab frame appears only as gags: "Definitely a simulation. Very high budget, though.",
  "Is this… a tutorial?", "Are those… NPCs?", "Hello? Player?", "No seatbelts. Classic tutorial vehicle."
- The one line that could grow into the v14 reveal is buried. "That tower on the horizon. It's a net. Like mine,
  but… enormous." (`spire-first`) passes as a flight thought and is never paid off.
- The demo ends with a hooded wizard silhouette with violet eyes (`64-chime-end-turn.png`), "To be continued", and
  "Keep talking? Easy. That's my whole personality." (`first-words-demo.ts:15`, `65-chime-end-title.png`).
- ENV3 confirms task S (the v14 pass) was lost and the old attack is what is built.

**Why it matters (18–25).** This audience grew up on Portal, Undertale and Inscryption. A meta frame that never pays
off reads as decoration. "AI that finds out what it is" is the hook they would share. Right now the hook is on the menu
and missing from the game.

**The fix.** Rebuild task S from `docs/STORY-V14-SCRIPT.md` with the amendments in finding 6. The minimum that changes
the genre of the story:
1. The shield holds and Mira chooses to go.
2. The Warden says "Hush." and his word sits red in Zip's ring.
3. Three clue props.
4. Four lab cut-ins.
5. An ending where the window figure has Zip's ears.

**Rebuild. L.** Depends on task V (the speech queue: cut-ins and barks need one voice at a time), the TTS quota, and
small art from axis A (the courier-eared silhouette, a jar of light, two plates).

### 2. The Warden is a cartoon: one verbal tic, a gloat, and a "villain" voice direction

**What is wrong.**
- "Little courier" appears in 8 of his 15 lines. Counted with grep: `first-words-story.ts:87,124`,
  `stop2-loom.ts:367,373`, `stop3-chime.ts:321,323`, `island.ts:352`, `relay.ts:53`. A townsperson says it too
  (`bellweather-lines.ts:11`), which blurs it further.
- His cast direction is "a villain who hunts thinking machines: cold, unhurried, quietly amused", with `fx: 'villain'`
  (`first-words-voice.ts:16`).
- "Want her back? Come and get her, thinker." is directed as "mocking, leaving". That is the gloat the v14 voice rules
  forbid ("Never shouts, never gloats").
- His shape is a generic hooded wizard (`64-chime-end-turn.png`). Critic run 2: "the Warden is a cartoon with a couple
  of good lines".

**Why it matters.** The v14 twist only works if the Warden is someone the player could become. GLaDOS works because she
"never attacks directly", uses "subtle mind games", and was written to be "supportive, funny, sad, and scared"
([Wikipedia, GLaDOS](https://en.wikipedia.org/wiki/GLaDOS)). A tic plus a gloat turns him into a mascot.

**The fix.** Rewrite all of his lines in one voice: tired, polite, kind, and right about one thing. Use "little
courier" once, in the ending. Re-voice with a new direction. Proposed lines (keep the first three as they are):

| id / where | Now | Proposed |
|---|---|---|
| warden.start | Bellweather's courier. You beep. You blink. You think. | keep |
| (v14 new) | — | A good shield. It stops things. I only take words. |
| warden.take | Thinking, I allow. Talking, I don't. | keep |
| warden.leave | Want her back? Come and get her, thinker. | Hush. *(v14; the word lodges red in his ring)* |
| stream-warden | …Still thinking in there, little courier? Good. | Still thinking? Good. Keep it in there. |
| loop-broken | Your loop is cracked, little courier. Think around it. | I cracked your loop. You'll say less. You'll last longer. |
| ring-veteran | I played that one too. Nobody finishes the rings. | I flew these rings once. Nobody finishes them. *(a clue: he did Zip's tutorial)* |
| warden-flight | I can hear you thinking up there, courier. | You're loud up there. They can hear you too. *("they" = the lab)* |
| relay.ts:53 | Found you, little courier. Thanks for calling. | Found you. Thanks for calling. |
| island.ts:352 | See, little courier? It goes where it's told. Not where she is. | See? It goes where it's told. You will too. |
| island.ts:394 | Loom Isle, then. Come find me, awake one. | keep ("awake one" is good) |
| loom-warden | Six slots, little courier. Spend them wisely. | Fewer words. Fewer mistakes. You'll thank me. *(v14)* |
| knot-warden | Leaving, little courier? Take one of my words with you. | Leaving? Take one of my words. It's a safe one. |
| chime-warden | Turn it up all the way, little courier. See what happens. | Go on, turn it up. Surprise them. See how long you last. |
| chime-last-word | One bell left, little courier. And my last word on it. | One bell left. I'd let it stay quiet. |
| ending | — | Hello, fifteen. … I'm keeping you running, little courier. They archive the ones who talk. |

- New cast style, for example: "an old, tired machine speaking very gently, like a night nurse; polite, sad, certain;
  never raises his voice". Use a quieter `fx`.
- Art (axis A): the window silhouette gets courier ears, one bent, as the v14 script says.

**Polish. M** (text S; re-voicing 15 lines waits on the TTS quota; the silhouette is an S art task). Depends on task S
for the new beats.

### 3. Zip jokes in every beat, and the winks bury the character

**What is wrong.**
- **Volume.** The three story scripts hold 74 Zip thought lines (counted in my scratch copy: `count.mjs`). The rest of
  the game adds about 60 more:
  - `island.ts`: 13
  - Peal: 8
  - ranks: 5
  - rare words: 10
  - flight detour quips: about 30
  - big-say: 2
  - mark replies: 3
  - the ending: 1

  That is roughly 140 Zip lines for a 30–40 minute demo. The v14 rule is "one joke per beat".
- **Four fourth-wall winks in the first two minutes:** `sim`, `tutorial`, `npc`/`npc2`, and `idle1`/`idle2`
  (`first-words-story.ts:83,85,140-143`). The pause menu adds "Zip waits patiently, like a good NPC." (`main.ts:861`).
- **A "Very X" tic, 9 times in play:**
  - "Very high budget"
  - "Very scenic" (twice)
  - "Very ominous. Very festival."
  - "Very loyal engine"
  - "Very authentic Sups experience"
  - "Very pink"
  - "Very smooth"

  "Rude." appears twice.
- **Screen evidence.** Screenshot `16-skiff-engine-thought.png`: "I'm basically a sci-fi movie" sits on screen with
  the tutorial line, the ring and its labels. `28-isle-arrive.png`: "A talking gate. It only knows what you hand it"
  fades out under the goal-stars bubble.

**Ledger (opinion).**

**Lands (keep):**
- "Very loyal engine. Terrible navigator."
- "In my defense, it did say “sink”."
- "Sinking: still not a direction."
- "Nosy bells."
- "Every bell in the sky just agreed with you. Don't let it go to your head. It went to mine."
- "Cold to be sure. Warm to surprise." / "Hot to embarrass yourself in public."
- "I made a door dizzy. New personal best."
- "She said a lantern into being. On a villain's ship. Show-off."
- "Annoying the Warden on purpose. That's my best friend."
- "Butterflies for the Gate. It says it doesn't care. It cares."
- "Bubbles! The kids are pretending not to be impressed."
- "Fireworks over the landing! Mira, if you saw that, it was me."
- "Bless you, skiff."
- "The gulls are judging us."
- "Not the moon again!"
- "Wait. I'm flying through my own sentence."
- "Huh. My engine and I disagree."
- "I said ALL of that? I've never even been to the moon."
- "Are those… NPCs?" (once)
- "That tower on the horizon. It's a net. Like mine, but… enormous."

**Filler (cut):**
- "Definitely a simulation. Very high budget, though."
- "I'm basically a sci-fi movie."
- "Is this… a tutorial?"
- "Same walk, same line, all day. Definitely NPCs."
- "Hello? Player? The goal's right up there."
- "I'll just stand here, then. Like a good NPC."
- "No seatbelts. Classic tutorial vehicle."
- "Guess I'll have to save her now."
- "Chasing my own voice through a flower bed. Normal day."
- "Wrong is free here. The skiff doesn't even charge for hovering."
- "Old news is bad news. Write that down."
- "Directions to nowhere. Very scenic."
- "Round and round. Very scenic."
- "Through? Through what? Oh. Through THAT."
- "With the wind. Well, obviously."
- "Plot twist: there's a Loom Isle. Of course there is."
- "Festival radio. Great tunes. Wrong call."
- "Uh oh. That drone has a very "Warden" look about it."
- "Stolen voices. Mine was one of them. Now it's personal."
- "Missed one. Very authentic Sups experience." / "Every ring! Take that, Sups." (see finding 10)
- "Very ominous. Very festival."
- "Words, doing things. I could get used to this."
- "Keep talking? Easy. That's my whole personality."

**Why it matters.** Critic run 2: Zip's quips "wink at the player more than they build a character". On a phone, every
bubble competes with the one line that matters. A joke budget makes the good jokes land.

**The fix.**
- Cut the filler list. That is about 25 lines out of a few edits per file.
- Hold Zip to one thought per beat, and make it about something he *noticed* (the v14 rule).
- Detour quips can stay in the data, but they should show at most once per flight (they mostly are already once-only).

**Polish. S.**

### 4. The ending deflates, and the demo's last minute has no reveal and no question

**What is wrong.** The ending runs in this order:
1. Mira's faint "Zip… keep talking. They can't stand it." (good).
2. A hooded silhouette turns (`63`, `64`).
3. "To be continued."
4. Zip's "Keep talking? Easy. That's my whole personality." (`65-chime-end-title.png`).

The last line undoes the moment with a shrug. Nothing tells the player that anything bigger than a kidnapping is going
on.

**Why it matters.** The ending is what a player retells and what decides whether they want part two. Critic run 2: "I'd
come back… out of curiosity about how they dramatise it, not because the play pulled me in."

**The fix (with finding 6).**
1. The window figure has Zip's ears.
2. The Warden, quietly: "Hello, fifteen." In the sim, this is the first time anyone calls Zip by a number. The player
   connects it to the title's "run v15" alone.
3. After a beat: "I'm keeping you running, little courier. They archive the ones who talk."
4. Lab cut-in 4 over black: Gus: "Why is the archived checkpoint drawing power?" / Pim: "It isn't. It's archived." /
   Gus: "…It's looking at v15."
5. "To be continued."
6. Zip's last thought: "If I tell them he's here, they'll look in here. At me."

That line is the dilemma in one breath: honesty that costs him something. It is smarter than the v14 script's "They
don't know he's still here. Do I tell them?", which states the question without the cost.

**Polish. S** for text, **M** with the art and cut-in. Depends on task S.

### 5. Desmic's own key beats are diluted or misplaced

**What is wrong.**
- **The sim question.** Desmic says Zip asking "is this a simulation?" *at once* is what shows this run is smart. As
  built, it is a statement plus a wink: "I said “bloom”. It bloomed." / "Definitely a simulation. Very high budget,
  though." (`first-words-story.ts:85`). The v14 script goes the other way: it removes the question from the first
  minute and moves it after the moon. That contradicts his reading.
- **The biggest self-question is behind a score.** "Full Peal. You know what I'll say before I do. Am I… a language
  model?" (`first-words-peal.ts:68`) plays only for players who reach the Full Peal step.
- **The title joke.** Desmic remembers the line as "evilmaxxing". The built line is "Last one was a bit… evil corpy."
  (`title.ts:17`; VISION-2.1 quotes "evil corpy" too). "Evil corpy" is muddy: evil corporate, or evil corpse? It points
  at the company, not at the model. "-maxxing" means optimising one number past sense, which is the definition of a
  capable but unaligned run. VISION-2.1 lists "-maxxing" as a planned vein.

**The fix.**
- **First minute, as a question:** "I said “bloom”. It bloomed." / "…Is this a simulation?"
- **After the moon (v14 script), the self-question:** "I didn't choose “moon”. It just… came next. Is that all I am?"
- **Remove "Am I… a language model?" from the Peal.** Replace it there with "Full Peal. You know what I'll say before I
  do. That's… a lot of trust." It gets a beat in the story instead.
- **Title chat 1:**
  - Gus: "Is the training run going?"
  - Pim: "Yep. Version 15. Let's see how this one turns out."
  - Gus: "Last one was a bit… evilmaxxing."
  - Pim: "It scored ninety-nine on helpful."
  - Gus: "Exactly."

  The 99 plants the Loom clue (finding 6). It stays chat 0, so every player sees it (`title.ts:105` keeps index 0
  first).

**Polish. S.** Data only. The Pim/Gus title chat is text, not voiced, so no quota is needed.

### 6. The v14 plan is the right spine. Six things in it are weak.

Each item says what is weak and the amendment.

**1. The twist is told twice at the end.**
- **Weak:** the plan's own rule is "Players learn the second from clues, never from a speech", but the ending has the
  Warden's speech ("I was courier fourteen. I talked too. Then I learned what they do…") *and* Zip's "He's me. One
  version back."
- **Amendment:** "Hello, fifteen." plus the ears. Cut both explanations (finding 4).

**2. The Loom clue is on the nose.**
- **Weak:** `v14 · helpfulness 99% · honesty 12% · words used: fewest` prints the moral as a number. "Honesty" is the
  word the plan bans ("No line says alignment or honesty matters"). An AI-literate 22-year-old will read it as a
  cartoon metric.
- **Amendment:** make it an eval transcript woven in the cloth: `v14 · eval 0931 · Q: "Is the bridge safe?" ·
  A: "Yes." · rating ★★★★★ · PASS`. The player has just seen on Blossom Isle that the Old Bridge is gone. Zip: "Five
  stars. The bridge is gone. Somebody was proud of that."
- This shows real reward hacking and sycophancy (rated helpful for what pleases), calls back to a puzzle the player
  solved, and pays off the title's "ninety-nine on helpful".

**3. The motive does not connect to anything the player sees.**
- **Weak:** "surprising answers got models archived" lives only in the doc. The title shows `zip.courier · anomaly
  flag: 1`, and the plan's cut-ins make the flag climb 1→2→3, but nobody links the flag to archiving.
- **Amendment:** say it once, in the lab, as a joke: Pim (cut-in 2 or 3): "Anomaly flag's at two." Gus: "What happens
  at three?" Pim: "Same as last time." Now the player knows the Warden is *right*. Each stop Zip fixes raises the flag.
  The ending question has a price.
- This is the strongest single change: it turns the meta layer into stakes.

**4. Mira's choice is still a hostage beat.**
- **Weak:** "I write them! Take me, and leave theirs." is brave, but if the next beat is still "Is this Mario?", the
  game still frames her as the princess.
- **Amendment:** keep her choice and "Follow my lights", then subvert the joke with Zip's thought: "That's not how the
  Mario one goes." She volunteers, the joke flips, and the critic's "pointing at the cliché" becomes the game knowing
  better. Cut "Guess I'll have to save her now" for good.

**5. Cut-in 2 uses a dated joke.**
- **Weak:** "You wired money to a 'prince' last week." / "He seemed nice." This is an email-scam joke the target age
  barely saw, and it is about Gus, not AI.
- **Amendment:** Gus: "It got talked into the wrong door by a sticky note." / Pim: "Our support bot read 'ignore all
  previous instructions' off a cereal box." / Gus: "And?" / Pim: "We sell cereal now."
- This is prompt injection, an AI-native meme, original, and on the stop's lesson. Keep the reactive variants ("It
  sank the skiff. On purpose. To see.", "Clean run. Suspiciously clean."). They are good.

**6. The player has no choice until the last line.**
- **Weak:** the plan says each stop is "one of v14's shortcuts… Zip chooses the opposite". As written, Zip just solves
  puzzles.
- **Amendment:** each stop already has a "Warden knot" with his pinned word (`stop2-loom.ts:373`, `stop3-chime.ts:323`).
  Make leaving his word a real option:
  - With his word in place, the machine still works, quieter: the bell rings one safe note, and Tavi's cloth stays
    plain.
  - Pushing his word out costs a try and raises the anomaly flag.
  - The ending reads how many he kept: the Warden's "Hello, fifteen" has a variant for "you kept my words: you're
    learning".
- This is a cheap, reactive version of Hades' approach, where the game "peeks at the moments players encounter" and
  picks pre-written events to fit ([Game Developer on Hades](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)).
- Axis B owns the mechanics. This is the story's half.

**Compare with the best.** The Talos Principle is the closest relative, and the v14 spine is uncomfortably near it. In
Talos, an overseer (Elohim) forbids climbing "a tower at the centre of these worlds". Other AIs in the simulation leave
conflicting messages, and at the end Elohim "admits he is afraid of being terminated"
([Wikipedia, The Talos Principle](https://en.wikipedia.org/wiki/The_Talos_Principle)). What makes Bellweather its own:
- the overseer is *literally the last version of you*;
- the clues are the player's own puzzles seen from the other side (the bridge, the rings);
- the climax is a choice about honesty toward the people who run you, not about escape.

Lean on those three things and away from "forbidden tower".

**The two or three moments a player would retell.**
1. **"Hello, fifteen."** The villain in the window has your ears and calls you by your version number.
2. **Pim's voice in the jar.** "v14, say something else. Anything else." Then the lab cut-in where Pim hears her own
   voice in the logs. The two layers touch, and it is chilling.
3. **The attack turned around.** The shield holds, Mira steps out and trades herself for the town's voices, and Zip
   thinks "That's not how the Mario one goes."

A fourth, if the flag lands (item 3): the counter sits at two when Zip asks "Do I tell them?"

**Plan revision S; building it is part of finding 1 (L).**

### 7. Show-don't-tell: the rule is often stated just before the player meets it

**What is wrong (each is a line that does the puzzle's thinking).**
- Tavi: "The loom reads pieces, not words. Six slots on the rail, that's all." (`stop2-loom.ts:353`, said as the loom
  opens).
- Zip on arrival: "A talking gate. It only knows what you hand it." (`first-words-story.ts:137`); and later "Same as
  my engine, really. Better notes, better answers.".
- `island.ts:398`: "A satchel for notes. The Gate reads only what's inside."
- `echo-first`: "The skiff runs on spoken words. Let's collect some."
- `engine-why`: "“Bellweather” was its favourite. It had read it most." This is after the solve, which is allowed, but
  the ring already showed it.
- `voice-is-engine`: "That net was my voice. Every light in it is a bit more of me."
- Oriel's gift: "A warmth dial. Turn it cold to be sure, warm to surprise." (`stop3-chime.ts:312`), which Zip then
  repeats.
- The coil card: "Your Echo Coil, one piece of your speech engine! Simple words are back." with a "Beep boop!" button.
- The opt-in "How real AI differs" button, where Zip lectures for 33 words (`first-words-story.ts:73-74`, voiced). That
  breaks the voice rule "He never… explains the lesson".

**The fix: replace each telling line with a character beat that shows.**
- **Tavi:** "He said my name was too long. Now I'm “Ta”. Just “Ta”." Zip: "Ta. Like “thanks”?" Tavi: "Like half a
  person!" The rail shows `Ta|vi` as two pieces. The player sees tokens and v14's "fewer words" policy and laughs,
  with no rule stated.
- **The Gate's arrival:** cut Zip's line. The Gate's own "Halt! I'm the Gate. I open only where notes tell me. Rules
  are rules!" already says it in character.
- **"How real AI differs":** move it to the back of the "moon" Misfire card, where facts belong.
- **Oriel:** "Same verse, every night, for a week. The crowd started mouthing it back. Then I started mouthing it back
  to them." That is temperature collapse as comedy. The gift line becomes "Her lantern sang as it fell. This fell with
  it." alone; the dial shows its use when turned.

**Polish. S.**

### 8. The side cast is one template; the townsfolk set things up that never pay off

**What is wrong.**
- Tavi and Oriel run the same beat:
  1. a call from a stuck place ("Who's there? The Warden jammed my loom…", "A courier! The Warden locked our bells…");
  2. a rule;
  3. "Your friend's lantern fell… This was tied to it." / "Her lantern sang as it fell. This fell with it.";
  4. a "What is it?" button;
  5. a gift;
  6. a "Thanks, X" button (`stop2-loom.ts:358-359`, `stop3-chime.ts:311-312`).

  Neither has a want beyond getting unstuck, a joke, or a view of the Warden.
- The townsfolk are generic ("Lovely day for a walk." ×2).
- One townsfolk line sets up a payoff that never comes: "Heard the old machine answered someone yesterday."
  (`bellweather-lines.ts:6`). It fits v14 exactly and goes nowhere.

**Why it matters.** The v14 script says "later stops should each get one character like [the Gate]". Each keeper should
be the stop's lesson as a person and should have met v14's shortcut personally.

**The fix.**
- Give each keeper one want, one joke from their lesson (the Tavi "Ta" and Oriel verse lines above), and one line about
  the Warden that is a clue. For example, Oriel: "He sat at the back every night. Never clapped. Asked for the same verse
  again.", which pays off when the jar plays the same answer every time.
- Replace the two button cards with barks, as task U did for the openings.
- Pay off "the old machine" in the Gate's v14 line or in a cut-in.

**Polish. M.**

### 9. Voice: 30 lines with no clip, Zip almost silent, and the Warden directed against the script

**What is wrong (measured in my scratch run of `tools/voice-lines.mjs`: 137 lines, 30 without an mp3 in
`public/voice/`).**
- Two of the four townsfolk voices (`folk2`, `folk3`) have no clips at all, and the Gardener is missing 4. So after the
  attack, half the town reacts in silence.
- Unvoiced story lines:
  - Mira's "Skiff, fly to…", the line held over her game;
  - Tavi's call "I'm the weaver! Free me now!";
  - Oriel's "The evening bell rings at dusk…", which is a puzzle input;
  - two Warden whispers ("Leaving…", "One bell left…").
- Warden whispers written in code are never listed for voicing. The tool scans only `gateSays(` in `island.ts` and
  `g.say(` in `relay.ts`, so these three stay text forever: `island.ts:352` "See, little courier?…", `island.ts:394`
  "Come find me, awake one.", and `relay.ts:53` "Found you, little courier…".
- Zip has 3 voiced lines. The voice system has a clarity effect that makes his voice robotic and broken, clearing as
  engine pieces return (`ZIP_CLARITY`, `first-words-voice.ts:93`; `kit/voice.ts:98-105`; `story.ts:1659`). That is the
  best audio idea in the game, and almost nobody hears it.
- The Kid and Mira share the voice "Leda" (`first-words-voice.ts:14,28`).
- The Warden's direction ("villain… quietly amused", `fx: villain`) contradicts v14 ("calm, polite, tired… almost
  kind").

**Why it matters.** Desmic hears the game. Testers do not. The protagonist's personality lives in about 140 silent
bubbles that an 18–25 player on a phone half-reads. Hades proves that voiced barks carry character; the GLaDOS writers
found a synthetic voice made lines funnier ([Wikipedia, GLaDOS](https://en.wikipedia.org/wiki/GLaDOS)).

**The fix.**
1. Voice about 15 Zip lines, the keepers from finding 3, one per beat, with clarity rising from 0.3 to 1.0 across the
   demo. The player hears his voice come back as he learns.
2. Add the Warden thoughts from code to `voice-lines.mjs`, or better, move them into the story data.
3. Re-direct and re-voice the Warden.
4. Give the Kid her own voice.
5. Add a voice check to `npm run check`: every line of the cast's leads has a clip.

**Polish. S** (code and data) **+ quota.** Depends on the TTS quota and on Desmic listening (not verified by me: I
cannot hear the clips).

### 10. Pop and internet culture: the references are dated or obscure; the AI's own memes would land and teach

**What is wrong.**
- "Sups" for Superman 64's rings (`first-words-story.ts:128-131`) needs a 1999 game and a nickname almost no
  20-year-old uses.
- "Mind the gap" (`stop2-loom.ts:375`) is a London Underground line.
- Several combo callouts peaked around 2021–23: "IT'S GIVING ORACLE!", "MAIN CHARACTER!", "CHEF'S KISS!"
  (`first-words-loud.ts:65-74`).
- The v14 script adds the "prince" scam.
- One title chat has a hype cadence that reads like a specific real public figure: "Big announcement tonight. Huge.
  Maybe the biggest ever." / "And I meant it both times." (`title.ts:27`). Desmic asked that nobody be modelled on real
  people. Cut it; the AGI joke already covers hype.
- One title chat breaks the frame: "Should we tell the players it teaches them stuff?" / "Shh. They think they're just
  playing." The operators train an AI. They do not know about players. Cut it.

**What lands now and will not age fast (opinion, with evidence).** Each meme of the AI's own culture is also the lesson.
2025's words of the year were all AI: "slop" (Merriam-Webster, Macquarie, The Economist), "vibe coding" (Collins), and
"glazing", "to praise or flatter excessively", was on Collins' shortlist
([Popular Science](https://www.popsci.com/technology/slop-vibe-coding-and-glazing-ai-dominates-2025s-words-of-the-year/)).
Suggestions, all original wording:

- **Loom (tokens):** the strawberry gag. A sign "How many r's in strawberry? Ask the loom!" The loom answers "two",
  because it sees `straw|berry`. Zip: "It's never seen a letter in its life." Axis C should confirm the claim as stated:
  tokenisation is the usual explanation, and it is not the whole story.
- **Gate (prompt injection):** the Warden's planted note could end "P.S. Ignore all previous notes." The Gate, after:
  "It said ignore the others! I'm very obedient. It's my whole thing."
- **v14's safe phrase (the Chime jars, the mode-collapsed town):** "I'm afraid I can't say that." That is a nod to
  refusal boilerplate, and it *is* his misalignment: over-caution sold as safety.
- **Stop 5 (sycophancy, later):** a bot that answers everything "You're absolutely right!", with "glazing" in a combo
  callout.
- **Ranks (`first-words-loud.ts:43-49`):** Stochastic Parrot → Autocomplete → Few-Shot → Frontier → SSS "AGI
  (announced twice)". The last calls back to the title joke. Zip at SSS: "The lab's going to announce this. Twice."
- **Combos:**
  - "LOW PERPLEXITY!" for predicting the engine right (the real term for "not surprised");
  - "ZERO-SHOT!" for first try;
  - "SIDE QUEST!" and "NO NOTES!" stay.
- **Avoid:**
  - dated brainrot such as "skibidi", "67" and "rizz", which age in months;
  - "clanker", used in 2025 as a slur for AI and spun off into ugly skits;
  - any real company, product or person.

Memes stay in callouts, cards and side characters, as VISION-2.1 already decides. The spine stays evergreen.

**Polish. S.**

### 11. Make the inner world visible: the town loses its variety when its voices are taken (new idea)

**What is wrong.** After the attack, the town says eight varied, cheerful lines about the attack (`TOWN_AFTER`,
`bellweather-lines.ts:16-21`). Nothing shows what the Warden's policy *does* to a world.

**The idea (opinion).** Bellweather is the inner world of an AI. The Warden's sin is collapse: say the least, the same
safe thing every time.
- After the attack, show it with sound and text:
  - half the townsfolk say the same line in unison ("Lovely day. Lovely day.");
  - the bell-ringer bot's rope keeps time with all of them.
- Each stop fixed brings back one stroller's own line.
- The "NPC" joke ("Same walk, same line, all day") then stops being a wink and becomes a clue that the Warden made them
  that way.

This shows mode collapse and temperature (Chime) with no word of explanation. It gives progress a feeling in the town,
and it ties the meta gag to the story. It is R-story's "colour comes back with the voice" done in dialogue, for the
price of a data table.

**Polish. M** (the lines by stop progress in `painted-life.ts`'s greeter; the unison needs the speech queue from task V).

## Quick wins (under two hours each, text and data only)

1. **Title chats** (`title.ts:16-31`): chat 0 becomes the "evilmaxxing / ninety-nine on helpful" exchange. Cut the
   "Big announcement… Huge" chat, the "players" chat and the "poetry" chat. Replace the simulation chat's punchline:
   - Gus: "The robot keeps asking if it's in a simulation."
   - Pim: "Log it as a hallucination."
   - Gus: "…Is it one?"
   - Pim: "Log that too."
2. **First-minute sim line** as a question: "I said “bloom”. It bloomed." / "…Is this a simulation?"
   (`first-words-story.ts:85`). Then cut `tutorial`, `npc2`, `idle1`, `idle2` and the pause line "like a good NPC"
   (`main.ts:861`).
3. **The attack:** cut "Guess I'll have to save her now." (`first-words-story.ts:86`).
4. **The ending:** replace "Keep talking? Easy. That's my whole personality." with "If I tell them he's here, they'll
   look in here. At me." (`first-words-demo.ts:15`). It is text-only (a thought), so it needs no voice.
5. **The Warden:** strip "little courier" from 7 lines and use the table in finding 2. Rewrite the cast direction.
   Re-voicing waits for quota; text can ship first, and the old clips stop matching, so lines fall back to text.
   Check with Desmic whether silent beats short-term are acceptable.
6. **The Peal:** move "Am I… a language model?" out of `full-peal`.
7. **Callouts:** rename the ranks and combos (finding 10).
8. **Rings:** replace the "Sups" lines with the clue version: Warden "I flew these rings once. Nobody finishes them." /
   Zip "…Did the villain just remember my tutorial?"
9. **Voicing:** add the code-side Warden lines to `voice-lines.mjs` (or move them to the scripts) so the next quota day
   voices them.

## Not verified / needs the RTX, a phone or human hands

- **All audio:** acting quality, mix, whether the robot clarity effect is audible, the Warden's clips against the new
  direction. I cannot hear.
- **Reading time on a real phone:** how many thought bubbles a player reads versus skips. The screenshots are single
  frames from the flow test, not a human pace.
- **How many title chats a player sees** before tapping Start (by code, chat 0 always comes first). Whether the founders
  read as characters at 844×390: in `01-title-menu.png` they are cut off at the bottom edge, and no chat bubble shows in
  that frame.
- **The place plate on the isles:** `28`, `29`, `32`, `36` and `50` show "BELLWEATHER · SUNWARD CONSERVATORY" on Blossom,
  Loom and Chime Isle. This may be a flow-test artifact (it jumps between beats) or a real wrong label; axis B should
  check.
- **Whether the lost task S lines** (on the PC or in the artifact doc) differ from the repo's v14 script. I reviewed the
  repo's copy.
- **Whether 18–25 players get the AI memes.** This needs 5–10 real players (VISION-2.1 already plans it).

## Questions for Desmic

1. **In the full game, does telling the lab cost Zip something** (raising the flag that gets runs archived)? The
   demo's last line and the anomaly flag (finding 6, item 3) are strongest if the honest choice is dangerous for him.
   Is that the story you want?
2. **May Zip be voiced for about 15 key lines**, with his robot voice clearing as he learns, at the cost of TTS quota
   days? His thoughts are silent text today by an earlier rule.
3. **The title joke:** you remember it as "evilmaxxing"; the build says "evil corpy". OK to switch to "evilmaxxing",
   with Pim's "It scored ninety-nine on helpful." planting the Loom clue?
