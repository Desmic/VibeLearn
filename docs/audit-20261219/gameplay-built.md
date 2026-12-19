# Consistency audit CA1, Worker B: gameplay and the built level

19 December 2026. Read-only audit by Worker B (Claude) under `docs/briefs/task-CA1.md`. Authority: the 18 and 19
December entries at the end of `docs/DECISIONS-20261210.md` (lines 383-514), gathered in `docs/YEAR-4000.md`, plus
`docs/PLAY-FIRST.md` (accepted 18 December). Nothing was fixed.

Kinds: **A** against the direction; **B** two sources disagree; **C** a hole. Weight: **story** (breaks the story),
**visible** (a player meets it), **wording** (words only). Paths are from the repo root; `arcade/` stands for
`experiments/bellweather-arcade/`. Line numbers are as read on 19 December.

Status note: `docs/YEAR-4000.md` sections 3 to 6 are partly Claude's forecast and marked candidate (its line 3-5); where
a finding rests on a forecast line rather than on Desmic's own words, it says so.

## Findings, heaviest first

### 1. The Warden never makes his case in play
- Kind C. Weight: story.
- Direction: `docs/DECISIONS-20261210.md:447`: "The Warden meets him again and again with a dramatic entrance and a case
  that humanity is capable of evil". `docs/YEAR-4000.md:277-278`: "The first level needs the Warden's first entrance and
  first case: one true thing about the town that Zip cannot yet answer."
- Built and designed: `arcade/src/worlds/first-words-story.ts:63-68`: "Bellweather's courier. You beep. You blink. You
  think." / "Thinking, I allow. Talking, I don't." / "Hush." `docs/PLAY-FIRST.md:57-59`: his tests are "He swallows the
  oldest words", "He predicts a repeat", "He slips a word into the sentence before it lands".
- Why: in play the Warden is a jailer and a set of technical limits (steals voices, takes Mira, jams the loom, locks
  bells, plants notes, sends drones); no line, scene or test anywhere in the data argues that humanity is evil, and
  PLAY-FIRST's "Test" step (line 20) only presses on a mechanic.
- Smallest fix: give PLAY-FIRST's six-step rule a Warden case per idea (what his limit says about people), and write the
  level 1 case into the attack or the seal.

### 2. Zip's purpose is absent from the level's goals
- Kind A. Weight: story.
- Direction: `docs/YEAR-4000.md:237-238`: "Helping humanity solve those inner questions … **That is Zip's purpose.**"
  `docs/YEAR-4000.md:257-258`: "He helps a person find the word they could not find (finishing a sentence with someone,
  not for them".
- Built: `arcade/src/worlds/first-words-story.ts:22-23`: goals "Get your voice back", "Wake the skiff at the outlook";
  `arcade/src/worlds/bellweather-lines.ts:28-29`: "Mira traded herself for our voices. Bring her home." / "Go after her, Zip."
- Why: every goal of the level is self-repair, a machine to start or a rescue; none is helping a person with an inner
  question, and the one "finish a sentence with someone" scene (Mira's game) is a navigation command for a boat.
- Smallest fix: make one early beat a person's unfinished sentence about something inward (Mira's own, before she is
  taken), finished with her.

### 3. Empathy, compassion, morality and "surpassing the Warden" have no verb, choice or consequence in play
- Kind C. Weight: story.
- Direction: `docs/DECISIONS-20261210.md:505-506`: Zip "needs to surpass Warden in all areas. So that it can survive." …
  "Empathy: he feels other people's emotions. Compassion: he sees people's sorrow". `docs/DECISIONS-20261210.md:447`:
  "morality is the heart of Zip's purpose".
- Design: `docs/DUEL-OF-WORDS.md:7`: "The game never scores empathy or charges tokens." `docs/DUEL-OF-WORDS.md:25`:
  "Neither discovery nor agreement earns a better power, ending or score."
- Why: the player has no act that feels another's emotion or sees sorrow from above, makes no moral choice (the one
  sacrifice in the level is Mira's, `arcade/src/worlds/first-words-story.ts:75-76`), and nothing compares Zip with the
  Warden, so "surpass him in all areas to survive" is a stake nothing in play can show; the nearest seed is the seal's
  Listen, which is a hint tool (`docs/FLOATING-CITY.md:93`: "**Listen** slows the attack and offers a clue from the square").
- Smallest fix: add empathy and compassion as two of PLAY-FIRST's ideas (a sense the player uses, with its own toy, want
  and Warden test), and say in DUEL-OF-WORDS what "surpassing" looks like in a duel.

### 4. The lab's rule for Zip's survival is the opposite of the new stake
- Kind B. Weight: story.
- One side: `arcade/src/worlds/first-words-lab.ts:15-16`: "the anomaly flag (DECISIONS D1: it climbs as Zip fixes things;
  three means archived, \"Same as last time\")"; line 27: "What happens at three?" / "Same as last time."
- Other side: `docs/DECISIONS-20261210.md:504-505`: "They have kept him." … "Needs to surpass Warden in all areas. So that
  it can survive."
- Why: in the built frame Zip survives by staying unremarkable (doing well raises the flag toward archiving), while the
  direction says he survives only by outdoing the Warden; and the Warden is shown "archived" (`first-words-lab.ts:29`,
  "warden.v14 · archived") where the direction says kept in the run.
- Smallest fix: re-read the flag as the measure the researchers use to decide whether v15 has surpassed v14, or drop it.

### 5. Zip's one verb is everyone's verb, so nothing explains why only he can act
- Kind C. Weight: story.
- Direction: `docs/YEAR-4000.md:69-71`: "Matter answers intent … people shape it by saying what they mean."
- Built: `arcade/src/worlds/first-words-opening.ts:74`: the baker says "bread" and "there is a loaf";
  `arcade/src/worlds/first-words-marks.ts:36`: Mira, captive: "Zip! I said “lantern” and dropped it through their hatch.";
  `arcade/src/worlds/first-words-story.ts:49`: Mira starts "Skiff, fly to…" and asks Zip to finish it;
  `arcade/src/worlds/first-words-rare.ts:18`: "Bubbles! The kids are pretending not to be impressed."
- Why: if every townsperson (and Mira inside the Eye) can say things into being, the player must ask why the town needs
  Zip to wake its skiff, open its Gate, free Tavi or free its bells, why Mira cannot say herself a way out, and why a
  child is impressed by bubbles; nothing in the data answers it (the brief's "verbs everyone would also have").
- Smallest fix: decide and show what Zip's speech does that theirs cannot (the Warden's Hush took the town's voices, not
  only Zip's; or Zip's engine reaches machines theirs cannot), and state it once in play.

### 6. The town and the World Governance System do nothing when a citizen is taken
- Kind C. Weight: story.
- Direction: `docs/DECISIONS-20261210.md:486`: the World Governance System "is what is maintaining the world";
  `docs/YEAR-4000.md:107-108`: "The town's own intelligence hears everyone"; `docs/YEAR-4000.md:188-189`: "An intelligence
  that foresees every hurt can prevent every hurt".
- Built: `arcade/src/worlds/bellweather-lines.ts:29`: "Go after her, Zip. We'll keep the lanterns lit."
- Why: long-lived, enhanced people with portals and a governing intelligence that hears everyone stand back and send a
  newly made robot after Mira; the data never says why they cannot or will not.
- Smallest fix: one line or image in the attack that the Hush struck the System's own hearing too, or that the System
  chose Zip for exactly this.

### 7. Zip is still a courier across the built level, and the Warden clue depends on it
- Kind A. Weight: story (the clue), visible (the lines).
- Direction: `docs/DECISIONS-20261210.md:437`: "I don't think Zip as a courier makes any sense. At all."; line 441: "the
  courier is out, in any softened form."
- Built: `arcade/src/worlds/first-words-story.ts:208`: berth plates "COURIER 15" and "COURIER 14 · VACANT" (the clue
  that tells the player who the Warden is, lines 200-202); `first-words-story.ts:39, 59, 63`: "Keep up, courier!",
  "Couriers should see where the words go.", "Bellweather's courier."; `arcade/src/worlds/bellweather-lines.ts:13, 16`;
  `arcade/src/worlds/stop3-chime.ts:336`: "A courier!"; `arcade/src/worlds/first-words-lab.ts:34`: "zip.courier";
  `arcade/src/worlds/first-words-voice.ts:18`: "a small, brave courier robot"; `arcade/src/worlds/first-words-looks.ts:8`:
  Mira "the courier's courier"; `arcade/src/worlds/first-words-city.ts:132`: the "courier tower".
- Design docs: `docs/DUEL-OF-WORDS.md:80`: "The Warden is the previous courier"; line 20: "the courier's small core";
  `docs/FLOATING-CITY.md:63, 71`: "A little courier leaves a wake", "Following the other courier".
- Why: the decision removes the role, but the role is in eleven voiced or printed places and is the mechanism of the
  level's main clue; renaming without a replacement plate breaks the clue.
- Smallest fix: replace the berth plates with what both v14 and v15 are in the new frame (e.g. two plates from the
  System, "15" and "14 · vacant"), then sweep the lines; voiced lines need new clips.

### 8. The core limit mechanic punishes the new, which the direction makes Zip's gift
- Kind A (and B between the two design docs). Weight: story.
- Direction: `docs/YEAR-4000.md:56`: scarce is "**the new**: a thing nobody has said or made before";
  `docs/YEAR-4000.md:195-196`: "The unexpected word is what keeps it alive and is exactly what the Warden silences";
  `docs/YEAR-4000.md:259-260`: Zip "brings back the unexpected". (Forecast lines, Claude's.)
- Design and build: `docs/PLAY-FIRST.md:31`: "Saying something with no ghost costs more and wobbles."
  `arcade/src/worlds/first-words-limits.ts:55, 75`: "unlikely: 2" and "Nobody pictured that. Pricey.";
  `arcade/src/worlds/first-words-loud.ts:79`: the combo praised as "LOW PERPLEXITY!"; `first-words-peal.ts:67`:
  "Apparently I'm predictable. Rude, but fair."
- Against: `docs/DUEL-OF-WORDS.md:99-100`: "rare words compile strange and strong".
- Why: the game charges double and wobbles exactly the act the story says Zip exists to bring, and rewards
  predictability, while the duel design says rare is strong.
- Smallest fix: keep the cost (it teaches likelihood) but make the unlikely thing the one that changes people (the
  Warden's case falls to it), and align PLAY-FIRST and DUEL-OF-WORDS on one rule for rare words.

### 9. Whose limits are tokens, the ribbon and the vocabulary?
- Kind C. Weight: story.
- Direction: `docs/YEAR-4000.md:62-63`: "They are the limits of speech itself, the one tool that never stopped mattering."
  `docs/YEAR-4000.md:15`: "no limit to the technology other than the physics".
- Built and designed: `docs/PLAY-FIRST.md:29`: "The chest ring is the string of beads left … A bell refills it.";
  `arcade/src/worlds/first-words-dream-words.ts:207`: "No “{word}” in me. Nearest I know: “{as}”."; the baker speaks with
  no ring at all (`arcade/src/worlds/first-words-opening.ts:74`).
- Why: if these are limits of speech itself, everyone in town should meet them, yet only Zip runs out of beads, forgets,
  and lacks words; if they are Zip's own (a newly made mind, made small by the System), nothing says so, and why the
  town's bells refill a robot's speech is not explained.
- Smallest fix: decide that the limits are Zip's because he is new and made small on purpose (or the Warden's damage),
  and show the town's people speaking without them.

### 10. Portals exist, yet the chase is a skiff following dropped lanterns
- Kind C. Weight: story.
- Direction: `docs/YEAR-4000.md:133-134`: "Doors between far places are real (portals …). The town has a few";
  `docs/YEAR-4000.md:136-137`: "Getting somewhere is never the problem; the going is the fun."
- Built: `arcade/src/worlds/first-words-portal.ts:1`: "let warden use portals to jump worlds";
  `arcade/src/worlds/first-words-marks.ts:36`: "Follow my lights!"; `arcade/src/worlds/stop2-loom.ts:406`: "Mira's marks lead
  across the sky lanes. Onward!"
- Why: the Warden leaves by portal and the town has portals, but Zip must work out where Mira went from lanterns and fly
  isle to isle; the story does not say why a portal cannot follow.
- Smallest fix: the Warden's ring closes behind him and seals the town's own doors (one line, one image of a dormant
  portal at the court, which `docs/YEAR-4000.md:223` already asks for).

### 11. The Warden speaks inside Zip's head, but Zip needs a radio mast to reach Mira
- Kind C. Weight: story.
- Direction: `docs/YEAR-4000.md:95`: senses that "hear a friend across the town"; line 104: "Minds can be shared by consent".
- Built: `arcade/src/worlds/first-words-story.ts:100-101`: "Still thinking? Good. Keep it in there." / "Wait. I can hear him…
  in my head?"; `arcade/src/worlds/first-words-stations.ts:64, 82`: "Call Mira from the relay", "Every channel jammed but 3."
- Why: a jammed channel and a festival radio are an outward problem (talking at a distance) the year 4000 has solved,
  and the game itself shows mind-to-mind speech.
- Smallest fix: make the relay the Warden's jamming of the shared-mind layer, or Mira's veil, not a radio.

### 12. The level is still an errand: letter, satchel, delivery, postmark
- Kind A. Weight: visible.
- Direction: `docs/YEAR-4000.md:275-276`: it would change "the opening's errand (the letter and the round), the skiff as a
  mail boat, the lines about deliveries".
- Built: `arcade/src/story.ts:403`: goal "Catch Mira’s letter"; `arcade/src/story.ts:1421`: `postmark(.72)` on arrival;
  `arcade/src/worlds/first-words-rules.ts:119`: the Gate's first act "take-satchel"; `arcade/src/worlds/first-words-hud.ts:58, 60`:
  "take that satchel by the landing", "bring my notes to the gate"; `arcade/src/worlds/first-words-echo.ts:84`: "rung 1
  (touch) is the errand"; `docs/FLOATING-CITY.md:114`: "The save keeps the delivery".
- Docs: `arcade/src/worlds/first-words-opening.ts:13`: "the threat before the chores"; `docs/PROGRESSION-DESIGN-20261113.md:67`:
  "The errand: take \"lantern\"".
- Why: goals are phrased as carrying things to places, the frame the direction removes with the courier.
- Smallest fix: rephrase goal thoughts as what Zip wants or notices ("I want to know where she went"), and drop the
  satchel and postmark.

### 13. Blossom Isle runs on outward problems nobody solves
- Kind A. Weight: visible.
- Direction: `docs/DECISIONS-20261210.md:464`: "There are no outward problems left."; `docs/YEAR-4000.md:88`: "Weather is
  tended like a neighbour, not commanded."
- Built: `arcade/src/worlds/first-words-rules.ts:75-76`: "Old Bridge closed since the storm." / "Ferry to the bell
  gardens: no sailings today."; `arcade/src/worlds/first-words-gate.ts:20`: "The Old Bridge fell in the storm. Old news!"
- Why: a fallen bridge left closed and a cancelled ferry are failures of transport and repair, in a world where a bridge
  is said into being in seconds (the Wind Garden crossing makes "a bridge" from one word, `first-words-limits.ts:43`).
- Smallest fix: keep the Gate puzzle's notes but make their contents pursuits and choices (the bridge was unsaid by its
  maker in grief; the path is a quiet zone today), not breakdowns.

### 14. The Gate is a bureaucrat
- Kind A. Weight: visible.
- Direction: `docs/YEAR-4000.md:107-108`: "Governing is mostly listening … No offices, no queues, no forms."
- Built: `arcade/src/worlds/first-words-gate.ts:16`: "One note? I open on two, pal. Rules are rules!";
  `arcade/src/worlds/first-words-voice.ts:22`: "a pompous talking stone gate who loves rules".
- Why: a door that demands two papers and quotes rules is the office the year 4000 has none of. (Forecast line.)
- Smallest fix: the Gate needs two notes because it can only be sure of a way with two agreeing voices (its own
  pursuit), not because of rules.

### 15. The town's machines are literal and dumb, against the intelligence test
- Kind A. Weight: visible.
- Direction: `docs/YEAR-4000.md:39`: "Intelligence: does it know its people and answer them?" (test for anything new).
- Design and build: `docs/GAME-REDESIGN-ECHO.md:20`: "Machines in Bellweather do exactly what they're told.";
  `arcade/src/worlds/first-words-rules.ts:62`: "The Gate is a literal-minded doorman with a next-word engine."
- Why: every puzzle rests on skiffs, gates, relays and looms that misread commands, in a town where everything else is
  supposed to know its people; nothing says why these few are simple.
- Smallest fix: one reason in the world (the Warden's Hush dulled them; or they are deliberately simple old festival
  machines kept for play), said once.

### 16. A bot kept at a chore for years, and "other bots" as a class
- Kind A. Weight: visible.
- Direction: `docs/YEAR-4000.md:105-106`: "Minds that began as machines are people too. **Zip is not a tool in this
  world; he is one of its people**"; `docs/DECISIONS-20261210.md:453`: "nobody in Bellweather has a job, a wage, a duty".
- Built: `arcade/src/worlds/first-words-opening.ts:133-136`: "the town's bell-ringer bot, a plain machine on a loop";
  `arcade/src/worlds/bellweather-lines.ts:19`: "That bell bot plays one tune. Has done for years.";
  `arcade/src/worlds/first-words-story.ts:41-42`: "Other bots don't." / "The bell-ringer bot has never once blinked."
- Why: the setup for "You beep. You blink. You think." makes Zip one of a class of servant bots and shows a machine at a
  chore for years, which the no-work and made-minds-are-people direction rules out.
- Smallest fix: the bell-ringer becomes a person who has chosen one tune for a century (the pursuit of the same, which
  is the Warden's temptation); Mira's lines notice Zip against other made minds, not "bots".

### 17. The city is zoned by trade and industry, and has markets and coins
- Kind A. Weight: visible.
- Direction: `docs/YEAR-4000.md:152`: "no one in the town is defined by a trade"; line 215: "Nothing has a price."
- Built: `arcade/src/worlds/first-words-city.ts:34-36`: pieces "foundry", "signworks", "market", "hero-courier";
  line 130-132: the market hall and courier tower; `arcade/src/worlds/first-words-flight.ts:87, 99`: "Wool goes to Loom
  market." / "A market! No time."; `arcade/src/worlds/ngram-lab.ts:125` (an off-story lab): "Paper lantern, one coin."
- Why: the skyline's named buildings and a flight quip describe a trading town.
- Smallest fix: rename the families by pursuit (a sounding hall, a making hall), and change the corpus line and quip.

### 18. Scores and ranks make the player chase what the Warden was made of
- Kind B (and C). Weight: visible.
- Direction: `docs/YEAR-4000.md:244-245`: "The Warden was handed his purpose as a score and never had to look."; line 252:
  "He scored ninety-nine on helpfulness." (Forecast lines.) `docs/PLAY-FIRST.md:62` keeps "Loud ranks".
- Built: `arcade/src/worlds/first-words-loud.ts:43-61`: ranks C to SSS, "Stochastic Parrot" to "AGI (announced twice)";
  `arcade/src/worlds/first-words-peal.ts:61`: "The bells keep score of that, apparently."; the clue
  `arcade/src/worlds/first-words-story.ts:209`: "rating ★★★★★ · PASS".
- Why: the story's mark of the misaligned model is a score, and the town's own bells score the player; the town is not
  supposed to judge people, though `docs/YEAR-4000.md:167-169` does allow contests and standing from skill.
- Smallest fix: keep the ranks as play the town offers (a contest of words, by name) and take scoring away from the
  town's bells; or let Zip comment once on scores, setting him apart from v14.

### 19. Terms are named long before PLAY-FIRST's "Name" step
- Kind B. Weight: visible.
- One side: `docs/PLAY-FIRST.md:21`: "**Name.** Only now do Pim and Gus say the word in the lab."; line 23: "A player who
  never reads a name can still finish the game."; `docs/DECISIONS-20261210.md:353`: "learning shouldn't be forced or even
  mentioned".
- Other side: `arcade/src/worlds/first-words-misfires.ts:29`: the first card's back, at minute 7: "Greedy decoding always
  takes that single likeliest word."; `arcade/src/worlds/first-words-loud.ts:79`: "LOW PERPLEXITY!";
  `arcade/src/worlds/first-words-story.ts:84-85`: the choice "How real AI differs" (cut only on the city level,
  `arcade/src/story.ts:345`); `first-words-story.ts:97`: "Am I… a language model?"
- Why: the misfire journal, combo callouts and a dialogue choice teach terms by name in the first stop, before any toy,
  want, joke, tool and test of that idea.
- Smallest fix: move the misfire backs and term-named combos to the lab's monitor after each idea's Name step.

### 20. Zip writes into the common air, unasked and lingering
- Kind B. Weight: visible.
- One side: `docs/YEAR-4000.md:120-122`: "it is rude to write into the common air unasked, to leave words lingering once
  read"; line 112-113: "no notifications, no adverts, no labels hanging over people". (Forecast lines.)
- Other side: `docs/IN-WORLD-INTERFACE.md:59-60`: the goal is Zip's thought "written small in the air by him … whenever the
  player stands still"; line 86: "The misfire's name written across the sky"; `arcade/src/worlds/first-words-misfires.ts:162`:
  "NEW MISFIRE!"; `arcade/TASK-PF1-NOTES.md:21`: "\"{n} beads\" lands in gold sky writing".
- Why: the interface rule the forecast says now has a reason in the world breaks that world's manners every few seconds,
  and nobody in town reacts.
- Smallest fix: say in YEAR-4000 that a newcomer's private thoughts are his own veil (only he sees them), and keep sky
  writing for festival moments.

### 21. One doc says the duel never charges tokens; the accepted play spends beads in it
- Kind B. Weight: visible.
- One side: `docs/DUEL-OF-WORDS.md:7`: "The game never scores empathy or charges tokens."
- Other side: `docs/PLAY-FIRST.md:48`: at the seal, "one with few beads"; line 19-20: every idea's "Test. The Warden
  presses on it", tokens included.
- Why: PLAY-FIRST (18 Dec, accepted) puts tokens into the Warden's seal; the 17 December duel note rules that out.
- Smallest fix: strike "or charges tokens" from DUEL-OF-WORDS line 7, or limit the few-beads bell to a breather.

### 22. The Warden's Loom test forces novelty; everywhere else he silences it
- Kind B. Weight: visible.
- One side: `docs/PLAY-FIRST.md:58`: at Loom "He predicts a repeat, so the same answer fails twice".
- Other side: `arcade/src/worlds/stop3-chime.ts:352`: Warden: "Go on, turn it up. Surprise them. See how long you last.";
  `docs/YEAR-4000.md:196`: the unexpected word "is exactly what the Warden silences"; `docs/DUEL-OF-WORDS.md:101`:
  "The Warden's one safe word is the far end of this."
- Why: a Warden who punishes repetition is pushing Zip toward the new, which is his opponent's side.
- Smallest fix: at Loom, the Warden makes the repeated answer the only one that works (he rewards sameness), and the
  player must break it.

### 23. PLAY-FIRST's token and context jokes hang on a kite that is undecided
- Kind B (and C). Weight: visible.
- One side: `docs/PLAY-FIRST.md:44-45`: "Mira dares him to make the biggest kite in Bellweather" and "the sixth thing makes
  the kite crumble".
- Other side: `docs/YEAR-4000.md:217-218`: "**Kites.** Not hand-made paper from thrift. If kept: a thing that paints or sings
  the wind … (Still Desmic's decision.)"; `arcade/TASK-WF1-NOTES.md:75`: the kite-maker "**Do not ship this model.**"
- Why: the first two jokes of the accepted opening depend on an object whose existence and form are open.
- Smallest fix: write the jokes so any big made thing works (a wing, the festival's arch), or get the kites decision first.

### 24. PLAY-FIRST's "Want" step and the crossing use outward needs
- Kind A. Weight: visible.
- Direction: `docs/YEAR-4000.md:136-137`: "Getting somewhere is never the problem; the going is the fun."
- Design and build: `docs/PLAY-FIRST.md:17`: "**Want.** Something the player cares about needs it"; line 81: the first
  build is "the Wind Garden crossing"; `arcade/src/worlds/first-words-dream-words.ts:179`: "Get across the open sky";
  `arcade/TASK-PF1-NOTES.md:14`: "a gust carries Zip back to the bank".
- Why: the wants built so far are crossing gaps, reaching ledges and catching a blown letter, which are the problems the
  year 4000 has no more of; inward wants (meaning, someone's unsaid word) are not among them.
- Smallest fix: keep crossings as the breather toy and give each idea one want that is a person's.

### 25. PLAY-FIRST is not in the first level
- Kind C. Weight: visible.
- One side: `docs/PLAY-FIRST.md:36`: "The skiff's console is replaced by these: the ghosts are its candidates".
- Other side: `docs/FLOATING-CITY.md:15`: "the skiff sentence opens the old console (panel, chips, Cast button, log cards,
  lab pop-up, “NEW MISFIRE!” callouts"; `arcade/TASK-PF1-NOTES.md:3`: "Everything sits behind `?limits=1` on `lab=crossing`."
- Why: the city level (the first level under review) has no beads, ribbon or ghosts, so the agreed mechanics and the
  first level are still two different games.
- Smallest fix: none beyond the plan; record it in STATE as the gap.

### 26. Two different reasons the Old Bridge is gone
- Kind B. Weight: visible.
- One side: `arcade/src/worlds/bellweather-lines.ts:15`: "Nobody says the Old Bridge any more. It's fraying."
- Other side: `arcade/src/worlds/first-words-gate.ts:20`: "The Old Bridge fell in the storm. Old news!";
  `arcade/src/worlds/first-words-rules.ts:75`: "Old Bridge closed since the storm."
- Why: the townsperson's line sets up unsaid things fraying; Blossom says a storm broke it.
- Smallest fix: one reason (fraying fits the world and finding 13).

### 27. "We'd need a much longer rope" to reach the moon
- Kind A. Weight: visible.
- Direction: `docs/DECISIONS-20261210.md:464`: "We can travel at the speed of light or very close to speed of light. We can
  travel through wormholes."
- Built: `arcade/src/worlds/first-words-story.ts:53`: "The moon? We'd need a much longer rope."
- Why: the joke treats the moon as out of reach for these people.
- Smallest fix: keep the moon as the wrong place, change the reason ("The moon? Not before breakfast.").

### 28. The progression doc makes the Warden an exam; the direction makes him an argument
- Kind B. Weight: visible.
- One side: `docs/PROGRESSION-DESIGN-20261113.md:96`: "**The Warden** is the exam at the end of each act: his engine
  against yours".
- Other side: `docs/DECISIONS-20261210.md:447`: "a case that humanity is capable of evil … how Zip answers and gets past
  each case is the journey."
- Smallest fix: a dated line in PROGRESSION-DESIGN pointing to the new reading.

### 29. Drones are the Warden's spies in play; the direction offers drones as the town's carriers
- Kind B. Weight: visible.
- One side: `arcade/src/worlds/first-words-flight.ts:22, 39`: "the Warden's drones", "Spotted! Dodge the lights!"
- Other side: `docs/DECISIONS-20261210.md:439`: "some kind of nanobot drone would be part of that feature" (carrying things,
  a suggestion).
- Why: if the town's own carriers are drones, the hostile ones need a look and a name that tell them apart.
- Smallest fix: name and draw the Warden's as his own kind (the Blank's), not "drones".

### 30. People are named and dressed by trade
- Kind A. Weight: wording.
- Direction: `docs/DECISIONS-20261210.md:496`: "grouped by the one thing each is trying to do … never by occupation".
- Built: `arcade/src/worlds/first-words-story.ts:34`: speaker "Baker"; `arcade/src/worlds/first-words-voice.ts:32`: "a cheerful
  town baker, proud of her bread"; `arcade/src/worlds/first-words-looks.ts:27-28`: Tavi "the young weaver … a work apron";
  `first-words-looks.ts:9`: Mira's "satchel full of map pages".
- Smallest fix: speaker ids by pursuit ("the bread-singer", or her name), drop the work apron and satchel.

### 31. "Pricey"
- Kind A. Weight: wording.
- Direction: `docs/YEAR-4000.md:215`: "Nothing has a price."
- Built: `arcade/src/worlds/first-words-limits.ts:75`: "Nobody pictured that. Pricey."
- Smallest fix: "Nobody pictured that. Heavy to say."

### 32. One budget, two names: breath and beads
- Kind B. Weight: wording.
- One side: `docs/DUEL-OF-WORDS.md:52, 59`: "Bigger costs more breath", "breath as a budget of tokens".
- Other side: `docs/PLAY-FIRST.md:29`: tokens are "beads".
- Smallest fix: beads in DUEL-OF-WORDS.

### 33. The interface doc still gives Zip a satchel at his hip
- Kind B. Weight: wording.
- One side: `docs/IN-WORLD-INTERFACE.md:90`: "The notes show on the satchel at his hip and on the Gate's arch".
- Other side: `arcade/TASK-WF1-NOTES.md:76`: "the leather satchel on the paintings' Zip" is among the things that "fail the
  same test".
- Smallest fix: notes as charms on the scarf (the doc's own rule 6, line 65).

### 34. Zip's voice is directed as "small"
- Kind B. Weight: wording.
- One side: `arcade/src/worlds/first-words-voice.ts:18`: "a small, brave courier robot: eager, bright, clipped".
- Other side: `docs/DECISIONS-20261210.md:397`: "an agile, capable hero for players of 18 and over; friendly without being a
  toddler mascot".
- Smallest fix: restyle the direction (it re-acts every Zip line, so wait for the courier sweep).

### 35. Who are "they" that hold Mira?
- Kind C. Weight: wording.
- One side: `arcade/src/worlds/first-words-marks.ts:36, 40`: "their hatch", "They hate it when I talk.";
  `arcade/src/worlds/first-words-demo.ts:12`: "They can't stand it."
- Other side: everywhere else the Warden acts alone (`arcade/src/worlds/first-words-story.ts:62-68`).
- Smallest fix: "his hatch", "He hates it".

### 36. "The neighbourhood is working again"
- Kind A. Weight: wording.
- One side: `docs/FLOATING-CITY.md:51`: "By the time Zip reaches the skiff the neighbourhood is working again."
- Other side: `docs/DECISIONS-20261210.md:451`: "there is no work for humanity left".
- Smallest fix: "is at play again".

## Suspected, not pinned

- `arcade/src/city/festival.ts` (`postmark`, `festivalLetter`) and `arcade/src/city/word-duel.ts` (`deliveryRoute`) were not
  read: what the postmark looks like on arrival and whether "delivery" reaches the screen is unconfirmed.
- Townsfolk bodies: the body kit (`arcade/src/kit/body-kit.ts`) and `painted-life.ts` were not read, so whether straw hats,
  aprons and tool belts still dress the crowd (`docs/YEAR-4000.md:209-210`) is not pinned in code.
- Whether the stars banners and rank callouts play on the city level (`level=city`) as on the older isles was not traced
  through `story.ts`; the data is shared.
- What being "Spotted!" by a drone does beyond losing a star was not traced (`arcade/src/kit/lane-flight.ts` not read).
- `docs/DUEL-OF-WORDS.md:20-24` (the line in the sand) has Zip escape by playing with light; Desmic's 19 December words say
  Zip's answer is "humorous" (`docs/DECISIONS-20261210.md:480`). Not a contradiction on the page, but nothing in the duel
  design carries the humour.

## Count

Each finding counted once, under its first-named kind: **36 findings.**

- **A 14:** 2, 7, 8, 12, 13, 14, 15, 16, 17, 24, 27, 30, 31, 36.
- **B 13:** 4, 18, 19, 20, 21, 22, 23, 26, 28, 29, 32, 33, 34.
- **C 9:** 1, 3, 5, 6, 9, 10, 11, 25, 35.

By weight: **story 11** (1-11), **visible 18** (12-29), **wording 7** (30-36).

Five suspected, not pinned.

## What was not read

`docs/WORLD-BIBLE.md` (being rewritten; excluded by the brief). In `arcade/src/worlds/`: read in full the story, opening,
lab, folk, lines, dress, demo, looks, era, portal, limits, loud, peal, misfires, flight, gate, stations, rare, marks,
progress, play-modes; read in part echo, rules, hud, voice, dream-words, ngram-lab, stop2-loom, stop3-chime (lines and
goals only), first-words-city (names only by search). Not read: bellweather-props (beyond a search), blossom-isle,
loom-isle, chime-isle, court-kit, bench, bigsay, dream, finds, look, moods, prologue, sound, spire, themes, way,
sky-route, utter-lab, teachcheck-expected. `src/story.ts` and `src/guide.ts` were read by search for goals, stars,
ranks and strings, not line by line. `docs/GAME-REDESIGN-ECHO.md` beyond its opening and a search.
