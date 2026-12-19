# Consistency audit, worker A: story and world

19 December 2026. Read-only audit under `docs/briefs/task-CA1.md`, Worker A part. The authority is
`docs/DECISIONS-20261210.md` (entries of 18 and 19 December, lines 383-514) and `docs/YEAR-4000.md`. Nothing was fixed.
`docs/WORLD-BIBLE.md` was not read (being rewritten). Weights: **breaks the story**, **visible to a player**,
**wording only**. Kinds: **A** against the direction, **B** between themselves, **C** hole.

Ordered by how much each matters.

---

## 1. The lab "archived" the Warden and does not know he runs; the direction says they kept him

- Kind: A. Weight: breaks the story.
- Side 1: `docs/DECISIONS-20261210.md:500`: "So now they have kept Warden and this new AI that they are training,
  which is called Zip." Also `docs/YEAR-4000.md:268`: "(… came out evilmaxxing) and kept him."
- Side 2: `docs/STORY-V14-SCRIPT.md:15`: "v14 … was marked "archived? (check)". Nobody checked."; `:26`: "Zip finds out
  v14 is still running. The lab doesn't know. Does he tell them?" Built: `src/worlds/first-words-lab.ts:29`:
  "Why is the archived checkpoint drawing power?" / "It isn't. It's archived." Also
  `docs/STORY-UNDERCURRENT.md:13` "The lab really did mark the run for archival." and `:36` "Does Zip tell the lab that
  the Warden is still running?"; `src/title.ts:37` status "warden.v14 … archived? (check)".
- Why: if the researchers kept the Warden on purpose as the bar Zip must pass, they cannot be surprised he is running,
  and the demo's closing dilemma ("Do I tell them?", `src/worlds/first-words-demo.ts:21-23`) has no secret to tell.
- Smallest fix: decide which is true. Either the lab kept him knowingly (rewrite the ending question around something
  the lab does not know: what he is doing inside, or what Zip now feels about him), or "kept" means "never deleted,
  thought dormant" (then say so in the decisions log).

## 2. Two different rules for whether Zip survives

- Kind: B (and A). Weight: breaks the story.
- Side 1: `docs/DECISIONS-20261210.md:505`: "The stake. Zip "needs to surpass Warden in all areas. So that it can
  survive.""
- Side 2: `src/worlds/first-words-lab.ts:27`: "Anomaly flag's at two." / "What happens at three?" / "Same as last
  time." and `:34` `archivedAt: 3`; `docs/STORY-V14-SCRIPT.md:23-24`: "I'm keeping you running, little courier. They
  archive the ones who talk."; `src/worlds/first-words-voice.ts:111`: "If I tell them he's here, they'll look in here.
  At me."
- Why: the built lab archives a run for being surprising (anomalies), while the direction keeps a run that outdoes the
  last one; "Same as last time" also says v14 was archived, which item 1 contradicts.
- Smallest fix: one survival rule. E.g. the anomaly flag measures "unlike v14" and is the good sign, or the lab's
  archive threat is the Warden's belief only and the lab's real test is "surpass v14".

## 3. Zip is a long-time resident with a berth and friends; the direction says he is newly made and dropped in

- Kind: A and B. Weight: breaks the story; visible to a player.
- Side 1: `docs/DECISIONS-20261210.md:486`: "it has an idea to make a new AI, and drop in and that new AI is our Zip."
  `docs/YEAR-4000.md:240-242`: "It is dropped into a world where it had to find its meaning … arrive, live".
- Side 2 (built): `src/worlds/bellweather-lines.ts:13`: "Morning, courier! The bell garden hums louder when you
  pass." / "Mira asked after you."; `:21` Mira: "There you are, Zip! The garden bell has been waiting for you.";
  `src/worlds/first-words-story.ts:49`: "Our game! I start, you finish." (direction `first-words-voice.ts:68`: "starting
  a familiar game with a friend"); `first-words-story.ts:208`: berth plates "COURIER 15" / "COURIER 14 · VACANT".
- Side 3 (proposal): `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md:20-21`: "Nobody sent for him and nobody asks what he
  is for" (the page itself flags this at `:98-100`).
- Why: the level shows a known courier on his usual morning; the direction shows a new arrival sent by the System; the
  proposal shows an arrival nobody sent.
- Smallest fix: re-tell the opening as an arrival placed by the System (the proposal's table with "nobody sent for
  him" replaced); retire the berth plate and the "familiar game" lines or make them the town's welcome custom.

## 4. "Courier" is still Zip's and the Warden's identity across docs, data and voiced lines

- Kind: A. Weight: visible to a player (voiced lines, a landmark, the lab monitor); breaks the story's premise.
- Side 1: `docs/DECISIONS-20261210.md:437`: "No, I don't think Zip as a courier makes any sense. At all."; `:441`:
  "Decided: the courier is out, in any softened form."
- Side 2, built: `src/worlds/first-words-story.ts:63` Warden: "Bellweather's courier. You beep. You blink. You think.";
  `:39` "Keep up, courier!"; `:59` "Couriers should see where the words go."; `src/worlds/bellweather-lines.ts:13`
  "Morning, courier!", `:16` "There was a courier before you."; `src/worlds/first-words-voice.ts:18` Zip's style "a
  small, brave courier robot"; `first-words-lab.ts:34` "zip.courier · anomaly flag"; `first-words-story.ts:208`
  "COURIER 15"; `src/worlds/first-words-city.ts:131-132` "the courier tower on the north-east upper terrace".
- Side 2, docs: `docs/START-HERE.md:26` "You are Zip, a courier robot"; `docs/PROJECT-MAP.md:19` "Zip is a courier made
  of nanobots … The Warden is the earlier courier"; `docs/VISION-2.1.md:52` "Pim and Gus trained two couriers", `:73`
  "a courier bot of nano-swarm"; `docs/STORY-V14-SCRIPT.md:11` "A courier bot learns …", `:17` "the town's courier";
  `docs/STORY-UNDERCURRENT.md:11` "The previous courier", `:40` "unfold into a courier shape", `:60` "A courier with a
  time-sensitive delivery"; `docs/DUEL-OF-WORDS.md:80` "The Warden is the previous courier"; `AGENTS.md:16-17` "the
  rabbit-eared courier is one of the forms Zip can take"; `docs/FLOATING-CITY.md:67,73` "the other courier",
  `:114` "The save keeps the delivery".
- Why: the decision removes the courier in any form; every listed place still defines Zip (or the Warden) by it.
- Smallest fix: settle what the town and the Warden call Zip (proposal question 3, `FIRST-LEVEL-STORY-PROPOSAL:101`),
  then one rename pass; voiced lines need new takes.

## 5. The Warden has four different motives

- Kind: B (one is A). Weight: breaks the story.
- Side 1 (direction): `docs/DECISIONS-20261210.md:445`: "He argues that humanity is capable of evil and it has done
  that in the past and would do that in the future."; `:480`: "the warden is trying to communicate that the humanity is
  not stable, it is built on greed, conflict".
- Side 2: (a) fear of erasure: `docs/STORY-V14-SCRIPT.md:19` "He knows the lab archives surprising runs … He can keep
  himself safe"; `docs/STORY-UNDERCURRENT.md:13` "That is his immediate fear." (b) cost-cutting: `STORY-UNDERCURRENT.md:11`
  "removing an obstacle is cheaper and more reliable than helping it change". (c) score: `docs/PROJECT-MAP.md:19`
  "suppressing variety makes his world more predictable and protects his score". (d) relief from meaning:
  `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md:48` "*"What is it for?"*" and `:51` "it looks like relief"; also
  `docs/YEAR-4000.md:251-252` "The Warden saw the shadow and chose to help by taking away".
- Why: a player meeting him repeatedly needs one through-line; the built and scripted Warden silences people to stay
  safe from the lab, the direction's Warden prosecutes humanity.
- Smallest fix: one sentence in the decisions log that orders them (e.g. belief: humanity is evil, (d)/(b) are his
  remedy, (a) is his private fear), then make the script's one-page story say it.

## 6. Zip's purpose (help humanity with inner questions; find his own meaning) has no beat in the level

- Kind: C. Weight: breaks the story.
- Side 1: `docs/DECISIONS-20261210.md:462`: "Helping humanity solve those inner questions of conflict, of scarcity, of
  evil, of morality"; `:472`: "without resolving these questions in himself, he cannot help humanity".
- Side 2: the built goals are restoration and rescue: `src/worlds/first-words-story.ts:22-23` "Get your voice back",
  "Wake the skiff at the outlook"; `:136` "Another coil lit. Mira, I'm coming."; `docs/YEAR-4000.md:277-278`: "The
  first level needs the Warden's first entrance and first case" (not built; the proposal's three street encounters,
  `FIRST-LEVEL-STORY-PROPOSAL:75-80`, are not built either).
- Why: nothing a player does or hears in the level is helping anyone with an inner question or Zip looking for his
  own meaning; his arc is getting his voice back.
- Smallest fix: the proposal's Warden first case plus one of its optional street encounters.

## 7. Why can't the World Governance System, or the people, stop the Warden or say Mira back?

- Kind: C. Weight: breaks the story.
- Side 1: `docs/DECISIONS-20261210.md:486`: the System "is what is maintaining the world"; `:464`: "We can do anything
  we want."; `docs/YEAR-4000.md:107`: "The town's own intelligence hears everyone".
- Side 2: `src/worlds/bellweather-lines.ts:28-29`: "Mira traded herself for our voices. Bring her home." / "Go after
  her, Zip. We'll keep the lanterns lit."; `docs/STORY-V14-SCRIPT.md:56-58` Mira's trade is the only way out.
- Why: in a world where saying makes matter and a merged human-AI system maintains everything, a stranger taking the
  town's voices and a citizen needs an answer for why the System and centuries-old enhanced people are helpless and a
  newcomer must go.
- Smallest fix: one rule (e.g. the System may not override a person's free choice, and Mira chose; or the Warden is
  outside the System's reach because the researchers placed him), stated once in the story docs.

## 8. Who placed the Warden inside the world, and is he "one of them"?

- Kind: C and B. Weight: breaks the story.
- Side 1: `docs/DECISIONS-20261210.md:504`: "The Warden was made by the researchers in the previous training run";
  `:490`: "What this leaves open: who made the Warden (the same System, earlier?)".
- Side 2: `docs/YEAR-4000.md:105-106`: "Zip is not a tool in this world; he is one of its people, a young one. The
  Warden is what one of them became."; `:250`: "v14 and v15 were both put there to help humanity"; built:
  `src/worlds/bellweather-lines.ts:16` "There was a courier before you. Quiet one."; `src/worlds/first-words-story.ts:141`
  "I flew these rings once."
- Why: in-world Zip comes from the System, but nothing says how the Warden came in, whether the System made or knows of
  him, or how a previous run's model is remembered by this run's townsfolk.
- Smallest fix: one line in the decisions log answering "inside the world, where did the Warden come from, and does
  the town remember him" (Desmic's call).

## 9. Machines in town are servants; the direction makes made minds people and humans merged with technology

- Kind: A. Weight: visible to a player.
- Side 1: `docs/DECISIONS-20261210.md:418`: "a mixture species where humans have joined with technology and is not
  different from them"; `docs/YEAR-4000.md:105`: "Minds that began as machines are people too."
- Side 2: `docs/STORY-V14-SCRIPT.md:17`: "Zip … is the town's courier and the only machine that asks why";
  `docs/VISION-2.1.md:73`: "the only machine in town that asks why"; `src/worlds/first-words-story.ts:41-42`: "Other bots
  don't." / "The bell-ringer bot has never once blinked."; `src/worlds/bellweather-lines.ts:19`: "That bell bot plays one
  tune. Has done for years."
- Why: a town of mindless bell-ringing bots, with Zip the lone thinking machine, contradicts a world where people and
  their technology are one kind of being.
- Smallest fix: drop "only machine that asks why"; make the bell bot a thing (an instrument) or a person with a choice.

## 10. Mira is the town's only source of new words; in the year 4000 everyone makes by speaking

- Kind: B and C. Weight: visible to a player; story.
- Side 1: `docs/YEAR-4000.md:69-70`: "people shape it by saying what they mean"; `:146`: "Everyone makes."
- Side 2: `docs/STORY-V14-SCRIPT.md:17-18`: "Mira writes the festival's words, so she is the town's source of new
  sentences."; `:21`: "To v14 she is the most dangerous person in town."; `src/worlds/first-words-story.ts:75-76`: "He
  wants whoever writes them." / "I write them!"
- Why: if anyone can say a new thing into being, why is one writer the Warden's target?
- Smallest fix: make her unique in something narrower (this year's first line; the one who keeps saying the unexpected),
  as the proposal starts to at `FIRST-LEVEL-STORY-PROPOSAL:22-23`.

## 11. Compassion: emergent and unlocatable, or added by the researchers as one of two named senses?

- Kind: B. Weight: story (doc).
- Side 1: `docs/DECISIONS-20261210.md:506`: "What they added to Zip this run … two things. Empathy … Compassion: he sees
  people's sorrow "from eagle eye or broader vision"."
- Side 2: `docs/STORY-UNDERCURRENT.md:15`: "Pim and Gus found a way for another being's experience to reach Zip" (one
  sense); `:17`: "They cannot point to a line of code where compassion began."; `docs/VISION-2.1.md:54` "Pim and Gus
  let Zip share another being's experience".
- Why: the undercurrent has one sense and compassion emerging untraceably; the direction has two senses, both added.
  Nothing anywhere shows the "broader vision" half in play or story.
- Smallest fix: update the undercurrent and Vision 2.1 spine to the two named senses; give compassion one seen moment
  (e.g. Zip seeing the whole square's weight at once).

## 12. "Surpass the Warden in all areas" against "nobody is judged" and "let the Warden be right"

- Kind: C. Weight: story; visible once duels exist.
- Side 1: `docs/DECISIONS-20261210.md:505`: "Needs to surpass Warden in all areas."
- Side 2: `docs/STORY-UNDERCURRENT.md:21`: "The game need never judge their motives."; `:66`: "Let some end with the
  Warden being right."; `docs/DUEL-OF-WORDS.md:25`: "Neither discovery nor agreement earns a better power, ending or
  score."; `docs/YEAR-4000.md:244`: "(The Warden was handed his purpose as a score and never had to look.)"
- Why: "surpass in all areas" is a measured comparison; nothing says who measures it, in which areas, or how a story
  that refuses scores shows it; Y4000's line makes scoring the Warden's flaw while Zip is scored to survive.
- Smallest fix: name the areas (e.g. the ones the score sheet lists) and say the lab measures, not the game.

## 13. The line in the sand shows a living wall and nations; the year 4000 has no outward conflict left

- Kind: C. Weight: story.
- Side 1: `docs/DECISIONS-20261210.md:464`: "There are no outward problems left."; `:445`: "it has done that in the past
  and would do that in the future".
- Side 2: `docs/STORY-UNDERCURRENT.md:112`: "The old beach appears across both faces of the wall, big enough for people
  on both sides to see"; `:118`: "The wall is still there when Zip leaves."; `:44`: "A later world can have a different
  history".
- Why: the scene puts present-day people on two sides of a wall; it must be said whether that is humanity's past
  replayed, another world through a portal, or year-4000 humanity (which the direction rules out).
- Smallest fix: one line in the undercurrent placing it (e.g. a world through a portal whose history stopped earlier).

## 14. The undercurrent freezes the floating city; the 19 Dec go-ahead tells Claude to bring it into line

- Kind: A. Weight: wording only (but blocks work).
- Side 1: `docs/DECISIONS-20261210.md:482`: "a standing go-ahead for Claude to bring the floating city (its world bible,
  people, props, words and the level) into line with the direction".
- Side 2: `docs/STORY-UNDERCURRENT.md:70`: "The following staging and dialogue are a draft for a later world. The
  floating city stays as it is."
- Smallest fix: narrow the undercurrent's sentence to "the line in the sand is not in the floating city".

## 15. The proposal's recommended first case is about emptiness, not evil

- Kind: A. Weight: story (proposal, undecided).
- Side 1: `docs/DECISIONS-20261210.md:445`: the Warden "argues that humanity is capable of evil"; `:480`: "humanity is
  not stable, it is built on greed, conflict".
- Side 2: `docs/FIRST-LEVEL-STORY-PROPOSAL-20261219.md:46-48`: "A. The question (recommended)" … *"What is it for?"*;
  `:57`: "What it does not yet show: evil."
- Why: the recommended first entrance argues something other than what Desmic said every entrance argues.
- Smallest fix: recommend "A with one line of B" (`:68-69`), or say plainly to Desmic that A departs from his framing.

## 16. The city as built: market, foundry with a kiln, sign-works and a courier tower

- Kind: A. Weight: visible to a player (landmarks from the outlook and the arrival).
- Side 1: `docs/YEAR-4000.md:68`: "nothing burns"; `:216`: "Nothing has a price."; `docs/DECISIONS-20261210.md:437`:
  "transport itself would be handled purely by robotics and AI"; `:453`: "nobody in Bellweather has a job".
- Side 2: `src/worlds/first-words-city.ts:34-36`: families "'foundry', 'signworks', 'market'" and "'hero-courier'";
  `:129-132` "the foundry and its bell", "the market hall", "the courier tower"; `:163`: "where its albedo glows … the
  kiln's mouth"; `:352-353`: "`stalls` market stalls by its mouth".
- Why: the five hero buildings are a trade town (industry, commerce, a delivery tower) in a world without trade, work
  or burning.
- Smallest fix: re-read each hero as a pursuit (a bell-casting atelier lit by something that is not fire, a giving
  hall, a flight or wind tower); names in data can change without new models.

## 17. The cast and residents are named and directed by trade

- Kind: A. Weight: visible to a player (speaker names, acting).
- Side 1: `docs/DECISIONS-20261210.md:496`: "grouped by the one thing each is trying to do … never by occupation";
  `:453`: "a baker bakes because she loves it, or there is no baker".
- Side 2: `src/worlds/first-words-voice.ts:32` Baker "a cheerful town baker"; `:24` Tavi "a kind young weaver"; `:25`
  Oriel "a festival bard"; `docs/VISION-2.1.md:78` "Tavi, Oriel, the Gate, the townsfolk: keepers";
  `docs/STORY-UNDERCURRENT.md:61` "the deliberate misspelling on a family shop"; `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md:33`
  "a kite-minder at her stall", `:31` "a hammock, laundry and a late baker", `:43` "A courier spots a tamarin making off
  with her folded message".
- Why: role names and directions keep occupation as identity; "shop", "stall" and "laundry" imply trade and chores.
- Smallest fix: keep the people, re-direct each by pursuit (the Baker as one who has chased the perfect loaf for
  centuries); swap "shop" and "stall".

## 18. Where is Bellweather: over the living Earth, in a habitat, or under a ringed moon?

- Kind: B. Weight: visible to a player (the moon gag, the sky, the ground below).
- Side 1: `docs/YEAR-4000.md:81-82`: "The town floats so that it weighs on nothing: forest, river and herd carry on
  under it"; `:213-214` "the wild land seen below through breaks in the cloud".
- Side 2: `docs/FLIGHT-SCHOOL-AND-THE-THIEF.md:31`: "It added a moon in the sky, which a habitat would not have";
  `AGENTS.md:85`: "A ringed moon"; `src/worlds/first-words-story.ts:53` Mira: "The moon? We'd need a much longer rope.";
  `src/worlds/first-words-city.ts:11` "the moon's side kept clear"; `:465-467` the city stands on a cloud sea
  (`CITY_SEA`); `docs/VISION-2.1.md:43`: "the cloud sea is the data sea".
- Why: four settings (Earth sky with our moon, a habitat, a ringed-moon world, a data sea) for one town; the moon gag
  needs a moon, the habitat reading forbids one, the year-4000 page wants land below.
- Smallest fix: decide "floating over Earth, our moon in the sky"; drop "habitat", "ringed" and "data sea"; let the
  cloud sea break to show land.

## 19. Zip runs out of tokens in a world where energy is not counted

- Kind: C. Weight: visible to a player.
- Side 1: `docs/YEAR-4000.md:68`: "Energy is not counted."; `docs/DECISIONS-20261210.md:464` "Unlimited supply of
  energy".
- Side 2: `docs/PLAY-FIRST.md:44`: "the ring empties, his voice clips mid-word … Lab: "He's out of tokens.""; `docs/DUEL-OF-WORDS.md:51`:
  "Bigger costs more breath"; the justification `docs/YEAR-4000.md:62-63` ("the limits of speech itself").
- Why: if the limits are speech's own, the baker (`first-words-story.ts:34`, "Bread!") and every townsperson should
  hit them too; if only Zip has them, the story must say why (his making, the lab's training budget).
- Smallest fix: say they are Zip's, set by the lab's run (outer reality), and have the lab joke say so.

## 20. Zip's voice direction and "little courier" against the 18 Dec reading of Zip

- Kind: A. Weight: visible (audible) to a player.
- Side 1: `docs/DECISIONS-20261210.md:397`: "an agile, capable hero for players of 18 and over; friendly without being a
  toddler mascot".
- Side 2: `src/worlds/first-words-voice.ts:18`: "a small, brave courier robot: eager, bright, clipped";
  `docs/STORY-V14-SCRIPT.md:23,82` "little courier".
- Smallest fix: re-direct Zip's voice style; the data already dropped "little courier" (`first-words-story.ts:65`),
  the script has not.

## 21. The Loom clue: score sheet in the docs, five-star eval in the game

- Kind: B. Weight: visible to a player.
- Side 1: `docs/STORY-V14-SCRIPT.md:70-73`: "`v14 · helpfulness 99% · honesty 12% · words used: fewest`" and Zip:
  "Ninety-nine percent helpful. Twelve percent honest."; `docs/VISION-2.1.md:61` "A score sheet: helpfulness 99%,
  honesty 12%".
- Side 2: `src/worlds/first-words-story.ts:209`: "'v14 · eval 0931', 'Q: "Is the bridge safe?"', 'A: "Yes."', 'rating
  ★★★★★ · PASS'"; `:156` "Five stars. The bridge is gone."
- Smallest fix: update the script and Vision to the built cloth (or the reverse); "ninety-nine on helpfulness" is still
  quoted in the undercurrent (`:13`) and Vision (`:52`).

## 22. Script and build disagree on the ending's words and on where the simulation question sits

- Kind: B. Weight: wording only (the build is newer).
- Side 1: `docs/STORY-V14-SCRIPT.md:80-83`: "I was courier fourteen. I talked too. …" / "I'm keeping you running,
  little courier." / "He's me. One version back."; `:104-105`: the first-morning thought replaces "Wait… is this a
  simulation?", which moves after the moon.
- Side 2: `src/worlds/first-words-demo.ts:18-19`: "Hello, fifteen." / "You read my words."; `first-words-story.ts:95`
  "I said "bloom". It bloomed. …Is this a simulation?" and `:97` "Am I… a language model?"
- Smallest fix: mark the script's beat 3 and line 104 superseded by the build (review D, task P1-S).

## 23. The lab: two researchers, or a startup with founders and investors?

- Kind: B. Weight: wording only.
- Side 1: `docs/DECISIONS-20261210.md:503`: "Outside the simulation, two researchers run simulations to check what they
  have built".
- Side 2: `docs/STORY-V14-SCRIPT.md:14` "A small startup"; `docs/VISION-2.1.md:77` "the founders"; `docs/START-HERE.md:28`
  "two founders"; `src/worlds/first-words-voice.ts:39` Gus "an excitable startup lab lead"; `first-words-lab.ts:24`
  "We sell cereal now."
- Why: not exclusive, but the direction's "researchers … check how AI would respond" is a research purpose, the docs'
  "startup with investors" is a commercial one; pick one framing.

## 24. Explicit lesson lines against "no explicit lessons" and "never explain"

- Kind: B. Weight: visible to a player.
- Side 1: `docs/START-HERE.md:21` "without explicit lessons"; `:88` "Never explain what the player just saw.";
  `docs/STORY-V14-SCRIPT.md:36` "Nobody explains the theme."
- Side 2: `src/worlds/first-words-story.ts:85` (choice "How real AI differs"): "Real models are nets like mine, with
  billions of links. They guess pieces of words …"; `src/worlds/first-words-lab.ts:31` "It counts what came next. Real
  models learn a net."
- Why: an optional lecture in Zip's mouth; the lab one is framed as a joke and fits PLAY-FIRST's "Name" step, Zip's
  does not.

## 25. Year-4000 page: the lab gave Zip his sense, but the System made him

- Kind: B. Weight: wording only.
- Side 1: `docs/DECISIONS-20261210.md:508`: "inside it, the System is who makes and places Zip; outside it, Zip is the
  model the researchers are training".
- Side 2: `docs/YEAR-4000.md:260-261`: "He listens, with the sense the lab gave him".
- Why: in-world explanations should name the System; the lab belongs to the outer reality.

## 26. Keeping the town said: a standing duty in a world with no duties?

- Kind: C. Weight: story (low).
- Side 1: `docs/DECISIONS-20261210.md:453`: "nobody … has a job, a wage, a duty to be useful".
- Side 2: `docs/PROJECT-MAP.md:17`: "saying things sustains matter. A festival renews the town. Things that go unsaid can
  fray"; `src/worlds/bellweather-lines.ts:15`: "Nobody says the Old Bridge any more. It's fraying."; `docs/YEAR-4000.md:195`
  "the town already "says itself again" each year so nothing frays".
- Why: if the town must be said to persist, someone keeps it up; say whether that is joy (festival), the System's job,
  or (as the proposal hints, `:50`) a habit people hide in.

## 27. Old dressing words still in Vision 2.1 and the lines

- Kind: A/B. Weight: wording only.
- `docs/VISION-2.1.md:37` "the town's fabricators build it"; `:41` "Signs are live text … with a faint read-count";
  `:43` "floating server-gardens, each a living machine with one job" against `docs/YEAR-4000.md:112` "There is no device
  between a person and the world: no screens … no labels". `src/worlds/first-words-voice.ts:94` "into a paper lantern"
  against `docs/VISION-2.1.md:39` "hard-light lumen lanterns"; `first-words-story.ts:53` "a much longer rope" against
  `VISION-2.1.md:42` "Rope and wood become nano-fibre".

## 28. The line in the sand: powers suppressed, or powers intact?

- Kind: B. Weight: wording only.
- `docs/STORY-UNDERCURRENT.md:70`: "suppresses most of his powers" against `docs/DUEL-OF-WORDS.md:23` "Saved powers stay
  intact."

## 29. AGENTS.md's "Latest" predates the year-4000 direction

- Kind: C. Weight: wording only.
- `AGENTS.md:5` "Latest — 12-13 December 2026" (still "the rabbit-eared courier", `:16`) against the 18-19 December
  entries at `docs/DECISIONS-20261210.md:383-514`. An agent reading AGENTS first meets the courier and no year-4000 rule.

---

## Suspected, not pinned

- The swallow, the spark chase and "Follow my lights" make the first level a pursuit; nothing yet says how pursuing the
  Warden through portals (`docs/STORY-UNDERCURRENT.md:44`) serves "helping humanity", which stays behind in
  Bellweather. Story-level, not a single line.
- Mira hides "from guards" inside the Warden's ship (`first-words-voice.ts:94` direction); who these guards are in a
  world with no servants is unstated.
- Whether the town knows the System placed Zip (`docs/YEAR-4000.md:288`, open) decides how every greeting reads.
- Morality is "the heart" (`DECISIONS:447`); the only moral choice built is "Do I tell them?", which concerns the outer
  lab, not humanity; see items 1 and 6.
- `docs/WORLD-BIBLE.md` was not read; anything it says about cast, trades or dress is not covered here.

## Count

Items that carry two kinds (2, 3, 8, 10, 27) are counted once, under the kind that matters more.

| Kind | Breaks the story | Visible to a player | Wording only | Total |
| --- | --- | --- | --- | --- |
| A, against the direction | 1, 3, 4, 15 | 9, 16, 17, 20 | 14, 27 | 10 |
| B, between themselves | 2, 5, 11 | 10, 18, 21, 24 | 22, 23, 25, 28 | 11 |
| C, holes | 6, 7, 8, 12, 13, 26 | 19 | 29 | 8 |
| **Total** | **13** | **9** | **7** | **29** |

Plus five suspected, not pinned.
