# The first level's words, re-told: the line sheet (phase 1)

**25 December 2026 · Historical: these lines were for the level before 20 December; do not apply them again.** The current words are in the game's data, and the story is [here](THE-STORY.md).

19 December 2026. Written by a writing worker under `docs/briefs/task-BL1.md`. Authority: `docs/THE-STORY.md`. Nothing
in the game is changed by this sheet; phase 2 applies it with checks, on a separate go-ahead.

**Supervisor's edits, 19 December (Claude).** Read and changed before phase 2: S10 and S11 (Mira's reason is that the
new words are hers, which is what the Warden cannot answer: THE-STORY [21], [23]); S15 and S16 (he has no berth; the
plates are on the skiff the town readies for each arrival, and the one before never flew his); C2 (she cries out as
before; that she had half let it go is for her later line); V1 and V2 deferred to the voice session. The Gate keeps
"Rules are rules!": he is a person who loves rules as his own game, not an office. Everything else stands as the worker
proposed. Phase 2 applies every row that has new text, except rows marked structural, open or deferred.

**How to read a row.** *Line* is the file (under `experiments/bellweather-arcade/src/`) and line number as read on 19
December. *City?* says whether the first level (`level=city`) shows the string, worked out from `src/story.ts`
(`cityLevel` branches at lines 161-170, 344-345, 403, 505, 1407, 1421, 1450, 1631-1636): the city plays the title,
the wake, Mira's page (instead of the morning call), the morning words, Mira's word game, the attack, the spark, the
skiff, the Warden's seal (`city/duel.ts`), then the flight to Blossom Isle, Loom Isle, Chime Isle and the ending as
before. It does not play the "sim" thought, "How real AI differs", the coil card (`?mech=classic` only), the engine's
"why" thoughts after boarding, or the Wind Garden crossing (`lab=crossing`). *Voiced* is checked against
`public/voice/lines.json` and the clip files in `public/voice/` (a clip exists for the exact old text: **V**; listed
but no clip, or not listed: **–**). Rewording a voiced line silences it until it is acted again (`WORKFLOWS.md`
section 8). *Audit* is the item in `docs/CONSISTENCY-AUDIT-20261219.md` part 4 (4 to 11, 14), with the sweep finding
where it helps (S = `audit-20261219/story-world.md`, G = `gameplay-built.md`).

**Marks.** "evidence: wording constrained" = a puzzle, the next-word model's corpus or a check reads these words; the
new text keeps what they read, and the check named must be re-run (or updated in the same change) in phase 2.
"structural" = needs more than a word change; no new text this pass.

---

## title.ts (the lab's title screen)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | title.ts:37 | status line on the lab monitor | yes | `warden.v14 … archived? (check)` | `warden.v14 · kept as baseline` | – | 4 (S1) |
| T2 | title.ts:37 | status line on the lab monitor | yes | `zip.courier · anomaly flag: 1` | `v15 vs v14 · anomaly flags: 1` | – | 4, 5 (S2) |
| T3 | title.ts:129 | console line during the big glitch | yes | `> zip.courier: …is someone watching me?` | `> zip.v15: …is someone watching me?` | – | 5 |
| T4 | title.ts:142 | console line on Start | yes | `> starting training run v15 … loading world … waking courier …` | `> starting training run v15 … loading world … waking zip …` | – | 5 |
| T5 | title.ts:146 | console line on Continue | yes | `> resuming training run v15 … restoring checkpoint … courier still suspicious …` | `> resuming training run v15 … restoring checkpoint … zip still suspicious …` | – | 5 |
| T6 | title.ts:29 | Gus, operators' chat | yes | `Investors want a demo.` | `Reviewers want a demo.` | – | 4 (S23: researchers, not founders) |

## worlds/first-words-lab.ts (lab cut-ins)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | first-words-lab.ts:27 | Pim, cut-in "jar" | yes (Chime vault) | `From a run we archived?` | `From v14's run?` | V | 4 |
| L2 | first-words-lab.ts:27 | Pim, cut-in "jar" (answer to "What happens at three?") | yes | `Same as last time.` | `Nobody knows yet.` | V | 4 (S2: flags count what v14 never did; they do not know if that is good) |
| L3 | first-words-lab.ts:29 | monitor status, cut-in "power" (over black, ending) | yes | `warden.v14 · archived · power draw: rising` | `warden.v14 · baseline · power draw: rising` | – | 4 |
| L4 | first-words-lab.ts:29 | Gus, cut-in "power" | yes | `Why is the archived checkpoint drawing power?` | `Why is v14 drawing more power?` | V | 4 (no line may say he is archived or that the lab does not know he runs) |
| L5 | first-words-lab.ts:29 | Pim, cut-in "power" | yes | `It isn't. It's archived.` | `Baselines don't do that.` | V | 4 |
| L6 | first-words-lab.ts:31 | Gus, cut-in "net" (epilogue) | yes | `Investors want to know how v15 picks words.` | `Reviewers want to know how v15 picks words.` | V | 4 (S23) |
| L7 | first-words-lab.ts:34 | monitor status during every cut-in | yes | `` `zip.courier · anomaly flag: ${n}` `` | `` `v15 vs v14 · anomaly flags: ${n}` `` | – | 4, 5 |

## worlds/first-words-demo.ts (the ending)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D1 | first-words-demo.ts:21 | Zip, thought under the title | yes | `Do I tell them?` | **open:** the new closing question is whether Zip lets them archive the Warden once he surpasses him; not for this pass. Old line stays. | V | 4 |
| D2 | first-words-demo.ts:23 | Zip, thought after D1 | yes | `If I tell them he's here, they'll look in here. At me.` | **open:** goes with D1 (the dilemma it answers no longer exists: the lab knows). Old line stays this pass. | V | 4 |
| D3 | first-words-demo.ts:12 | Mira, faint along the last lantern's light | yes | `Zip… keep talking. They can't stand it.` | `Zip… keep talking. He can't stand it.` | V | 8 (G35: no guards; the Warden acts alone) |

## worlds/first-words-story.ts (the level's script and clues)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | first-words-story.ts:22 | goal line, beat `spark` | yes | `Get your voice back` | `Find your voice` (also change `first-words-hud.ts:54`'s `/voice back/i` to `/find your voice/i`) | – | 14 / item 2 (goal as what he is after, not self-repair) |
| S2 | first-words-story.ts:23 and :164 (`labels.wakeSkiff`) | goal line, beat `skiff` | yes | `Wake the skiff at the outlook` | `Wake the skiff. Follow Mira.` (hud regex `/wake the skiff/i` still matches; `tools/hud-goals.mjs:224` sets the old text itself and needs the same edit) | – | item 2 |
| S3 | first-words-story.ts:39 | Mira, morning bark (her third catch) | yes (Mira's net runs in the city morning) | `Three for me! Keep up, courier!` | `Three for me! Keep up, new one!` | V | 5 |
| S4 | first-words-story.ts:41 | Mira, morning bark after "kite" is said | only if the page is caught by the flower route (else "kite" is skipped: `story.ts:393, 509`) | `Zip, why do you beep before you answer? Other bots don't.` | `Zip, why do you beep before you answer? Nobody else does.` | V | 9 |
| S5 | first-words-story.ts:42 | Mira, morning bark after S4 | as S4 | `And you blink. The bell-ringer bot has never once blinked.` | `And you blink. The bell has never once blinked.` (structural, besides: the bell-ringer bot model at the bell frame, `first-words-opening.ts:136` BELL_BOT, should read as part of the instrument, not a servant) | V | 9 |
| S6 | first-words-story.ts:49 | Mira, starting her word game | yes | `Our game! I start, you finish. “Skiff, fly to…”` | `Welcome! I start, you finish. “Skiff, fly to…”` (the game is the custom for welcoming an arrival; `Skiff, fly to…` unchanged: it is her ladder's words) | V | 5, 6 |
| S7 | first-words-story.ts:53 | Mira, after the skiff rears at the moon | yes | `The moon? We'd need a much longer rope.` | `The moon? Not before breakfast.` | V | 8 (G27) |
| S8 | first-words-story.ts:59 | Mira, after "Blossom Isle. Today you come with me." | yes | `Couriers should see where the words go.` | `Arrivals should see where the words go.` | V | 5 |
| S9 | first-words-story.ts:63 | the Warden, first line of the attack | yes | `Bellweather's courier. You beep. You blink. You think.` | `The new one. You beep. You blink. You think.` | V | 5 |
| S10 | first-words-story.ts:75 | Mira, working out what he wants | yes | `He wants whoever writes them.` | `He wants the new words.` | V | 5 area; S10 (Mira not the town's only source of new words; she is the one who answers him back, THE-STORY [21]) |
| S11 | first-words-story.ts:76 | Mira, trading herself | yes | `I write them! Take me, and leave theirs.` | `They're mine! Take me, and leave theirs.` | V | as S10 |
| S12 | first-words-story.ts:84 | dialogue choice label | no (cut on the city: `story.ts:345`) | `How real AI differs` | move to the lab's monitor after the Name step: structural, not for this pass | – | 10 |
| S13 | first-words-story.ts:85 | Zip, the choice's answer | no | `Real models are nets like mine, with billions of links. They guess pieces of words, learned from huge amounts of text. The loop is the same: each new piece joins the input.` | move to the lab's monitor after the Name step: structural, not for this pass | V | 10 |
| S14 | first-words-story.ts:97 | Zip, thought after the moon (`moon-self`) | yes | `Am I… a language model?` | move to the lab's monitor after the Name step: structural, not for this pass | V | 10 |
| S15 | first-words-story.ts:208 | berth plate, upper (the outlook's mooring post) | yes | `COURIER 15` | `FOR ARRIVAL 15` (the town readies a skiff for each arrival; with S16 it still says there was one before him) | – | 5 |
| S16 | first-words-story.ts:208 | berth plate, lower, older | yes | `COURIER 14 · VACANT` | `FOR ARRIVAL 14 · NEVER FLOWN` | – | 5 |

## worlds/bellweather-lines.ts (townsfolk as Zip passes; played by `painted-life.ts`, not gated by level, so the city shows them)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B1 | bellweather-lines.ts:13 | folk0, greeter chatA | yes | `Morning, courier! The bell garden hums louder when you pass.` | `Welcome, arrival! The garden hums louder when you pass.` | V | 5 (the greetings are a welcome; the one time a townsperson says the word) |
| B2 | bellweather-lines.ts:13 | folk0, chatA second line | yes | `Mira asked after you. She's by the outlook.` | `Mira's waiting for you, by the outlook.` | V | 5 (no old friends) |
| B3 | bellweather-lines.ts:14 | Gardener, chatB second line | yes | `Heard the old machine answered someone yesterday.` | `Heard the old one answered someone yesterday.` | V | 9 (made minds are people; "the one before" is still Desmic's word) |
| B4 | bellweather-lines.ts:15 | Neighbour, view | yes | `Nobody says the Old Bridge any more. It's fraying.` | `Its maker let the Old Bridge go. It's fraying.` (one reason for the bridge, the same as G2 and R1) | – | 8 (G26) |
| B5 | bellweather-lines.ts:16 | folk3, canopy | yes | `There was a courier before you. Quiet one.` | `There was one before you. Quiet one.` | V | 5 |
| B6 | bellweather-lines.ts:19 | folk3, stroll2 | yes | `That bell bot plays one tune. Has done for years.` | `That bell plays one tune. Has done for years.` | V | 9 |
| B7 | bellweather-lines.ts:20 | folk0, stroll3 | yes | `Mira's writing the festival's words this year.` | `Mira's writing this year's first line.` | V | S10 (THE-STORY section 7, Want) |

## story.ts and city/ (the city's own page and seal)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | story.ts:403 | goal line while the page flies | yes (city only) | `Catch Mira’s letter` | `Catch Mira’s page` — evidence: wording constrained (checks): `tools/city-check.mjs:323` and `tools/flowcheck.mjs:257` match the old text, and `first-words-hud.ts:53`'s `/Mira’s letter/i`; all three change with it | – | 6 |
| C2 | story.ts:1631 | Mira, bark as the page blows off | yes | `Zip! My letter! The wind’s got it!` | `Zip! My page! The wind’s got it!` | – | 6 (it is this year's first line, which she let the wind have) |
| C3 | city/word-duel.ts:103 | Mira, after the page is caught (flower) | yes | `You caught my letter with a flower. I’m keeping that one.` | `You caught my page with a flower. I’m keeping that one.` | – | 6 |
| C4 | city/word-duel.ts:104 | Mira, after the page is caught (chase) | yes | `You outran the wind. Wait till I tell the other couriers.` | `You outran the wind. Wait till I tell the wind.` | – | 5 |
| C5 | city/word-duel.ts:105 | Mira, after the page is caught (kite) | yes | `A kite for a letter. I should have thought of that.` | `A kite for a page. I should have thought of that.` | – | 6 |
| C6 | city/word-duel.ts:106 | Mira, after the page is caught (lift) | yes | `You gave my letter a lift. Now it owes you one.` | `You gave my page a lift. Now it owes you one.` | – | 6 |
| C7 | city/word-duel.ts:108 | Mira, after the page is caught (canopy) | yes | `You made a landing place for a letter. Clever.` | `You made a landing place for a page. Clever.` | – | 6 |
| C8 | city/word-duel.ts:92, 93, 94, 97 | the seal's "Remember" suggestion, put in Zip's input | yes (the seal) | `a canopy of the flowers that caught Mira’s letter` · `the canopy I made for Mira’s letter` · `wings like the ones that lifted the letter` · `the song that called Mira’s letter back` | `…caught Mira’s page` · `…made for Mira’s page` · `…lifted the page` · `…called Mira’s page back` — evidence: wording constrained: the seal's reader (`readCard`) judges these; "letter" and "page" are in none of its trait lists (checked by eye: `signal` matches only "paper/written/glowing/silent letter", not "Mira's letter"), so each should still win the same way; re-run the duel's tests | – | 6 |
| C9 | city/duel.ts:59 | Zip, seal caption after two misses | yes | `Zip   “Context full. I still remember the festival.”` | move to the lab's monitor after the Name step: structural, not for this pass ("context" named before the lab names it) | – | 10 |

## Blossom Isle (island.ts, first-words-gate.ts, first-words-rules.ts, first-words-stations.ts)

The satchel is a prop on a pedestal at the landing and a rules step (`take-satchel`). The code already calls it the
clasp (`island.ts:43` `CLASP = at('satchel')`, `hasClasp`); the proposal uses that word ("a brass clasp that holds two
notes", the world bible's clasps). The prop's look is structural.

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | island.ts:281 | goal line on landing | yes | `Take the satchel by the landing` | `Take the clasp by the landing` — evidence: wording constrained (checks): `tools/flowcheck.mjs:152, 787` and `tools/hudmoments.mjs:146` match `Take the satchel`; they change with it | – | 6 |
| G2 | island.ts:494 | action label at the pedestal | yes | `Take the satchel` | `Take the clasp` | – | 6 |
| G3 | island.ts:308 | toast on taking a note | yes | `` `${n.short} in the satchel` `` | `` `${n.short} on the clasp` `` | – | 6 |
| G4 | island.ts:336 | the Gate, fed nothing | yes | `An empty satchel? I need notes, pal. Rules are rules!` | `An empty clasp? I need notes, pal. Rules are rules!` | V | 6 |
| G5 | first-words-gate.ts:16 | the Gate, one note only (third variant) | yes | `Half a satchel! Bring me a second note.` | `Half a clasp! Bring me a second note.` | V | 6 |
| G6 | first-words-hud.ts:58 | Zip's goal thought (`?hud=world` only) | only with `?hud=world` | `take that satchel by the landing` (regex `/take the satchel/i`) | `take that clasp by the landing` (regex `/take the clasp/i`) | – | 6 |
| G7 | first-words-stations.ts:30 | the Gate station's decision text | probably not shown (logs and teach tools) | `Which notes go in the satchel?` | `Which notes go on the clasp?` | – | 6 |
| G8 | first-words-gate.ts:20 | the Gate, stale route (third variant) | yes | `The Old Bridge fell in the storm. Old news!` | `Its maker unsaid the Old Bridge. Old news!` | V | 8 (G13, G26) |
| G9 | first-words-rules.ts:75 | the keeper's notice (board text; the Gate's context) | yes | `“Old Bridge closed since the storm. Take the Lotus Terraces stairs to the top.”` | `“Old Bridge unsaid by its maker. Take the Lotus Terraces stairs to the top.”` — evidence: wording constrained: the Gate's engine reads this note; "Old Bridge" and the whole second sentence are kept, "the storm" goes (one fewer "the" bigram); re-run the Gate's content checks, teachcheck and the flowcheck's Gate plays | – | 8 |
| G10 | first-words-rules.ts:76 | the ferry board (board text; the Gate's context) | yes | `“Ferry to the bell gardens: no sailings today.”` | `“Ferry to the bell gardens: resting today.”` — evidence: wording constrained: "Ferry to the bell gardens" (the place it gives) is kept; only the words after the colon change (none of them is a place word); re-run as G9 | – | 8 |
| G11 | first-words-stations.ts:82 | the relay's pinned notes | yes | `“Lantern channel 7. M.” · “Every channel jammed but 3.” · “Festival news on channel 5.”` | `“Lantern channel 7. M.” · “The Warden jams all but 3.” · “Festival news on channel 5.”` — evidence: wording constrained: the three numbers are the clue to the channel puzzle and stay; the dial, "channel" and the console are structural (the relay is the Warden's jamming of what lets minds reach each other, not a radio) | – | 8 (G11) |
| G12 | first-words-misfires.ts:90 | misfire card front "Wrong channel" | yes | `You called the wrong channel and got the Warden, the festival radio or static. Not Mira.` | `You called the wrong channel and got the Warden, festival chatter or static. Not Mira.` | – | 8 |

## worlds/stop3-chime.ts, first-words-marks.ts

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H1 | stop3-chime.ts:336 | Oriel, first line on Chime Isle | yes | `A courier! The Warden locked our bells and stole my songbook.` | `Arrival! The Warden locked our bells and stole my songbook.` | V | 5 |
| H2 | first-words-marks.ts:36 | Mira, the lantern on Blossom Isle | yes | `Zip! I said “lantern” and dropped it through their hatch. Follow my lights!` | `Zip! I said “lantern” and dropped it through his hatch. Follow my lights!` | V | 8 (G35) |
| H3 | first-words-marks.ts:40 | Mira, the lantern on Loom Isle | yes | `Lantern two! They hate it when I talk. So I talk constantly.` | `Lantern two! He hates it when I talk. So I talk constantly.` | V | 8 (G35) |

## Progress words: first-words-peal.ts, first-words-loud.ts, first-words-rare.ts, first-words-misfires.ts

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | first-words-peal.ts:61 | Zip, the first time the Peal rises | yes (the skiff's call feeds it) | `You called what I'd say before I said it. The bells keep score of that, apparently. Nosy bells.` | `You called what I'd say before I said it. The bells run a contest on that. I'm in.` | – | 11 |
| P2 | first-words-peal.ts:66 | Zip, Peal step "Ding" | yes | `Ding! Somewhere a bell is keeping score. I didn't ask it to.` | `Ding! Turns out I entered a bell contest.` | – | 11 |
| P3 | first-words-peal.ts:68 | Zip, Peal step "Peal" | yes | `Peal! The bells have formed an opinion about you. It's good.` | `Peal! The bells are enjoying this. So am I.` | – | 11 (the bells do not judge) |
| P4 | first-words-loud.ts:68 | Zip, rank SSS | yes | `SSS! The lab's going to announce this. Twice.` | `SSS! Somebody announce this. Twice.` (Zip does not know of the lab: THE-STORY [10]) | – | 4 area (who knows) |
| P5 | first-words-loud.ts:56-60 | rank names in the callout | yes | `Stochastic Parrot` · `Autocomplete` · `Few-Shot` · `Frontier` · `AGI (announced twice)` | move to the lab's monitor after the Name step: structural, not for this pass (each is a term before the lab names it; the contest needs names of its own) | – | 10, 11 |
| P6 | first-words-loud.ts:79 | combo callout | yes | `LOW PERPLEXITY!` | move to the lab's monitor after the Name step: structural, not for this pass | – | 10 |
| P7 | first-words-rare.ts:15 | Zip, after saying "confetti" | yes | `Confetti from one word. Best job in the sky.` | `Confetti from one word. Best trick in the sky.` | – | 7 (nobody has a job) |
| P8 | first-words-misfires.ts:29 | misfire card "To the moon", back | yes | `A model finishes your sentence with what most often came next in the text it learned from, not with what you meant. Greedy decoding always takes that single likeliest word.` | move to the lab's monitor after the Name step: structural, not for this pass | – | 10 |
| P9 | first-words-misfires.ts:29-159 (every `back:`) | the other 29 card backs | yes (the journal) | (each a fact about real models, most naming a term: entropy, temperature, tokens, prompt injection, induction heads, top-k…) | move to the lab's monitor after the Name step: structural, not for this pass | – | 10 |

## Not on the first level (rows so phase 2 is not surprised)

| # | Line | Who / where | City? | Old text (exact) | New text | Voiced | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| N1 | first-words-limits.ts:75 | Zip on the Wind Garden crossing | no (`lab=crossing&limits=1`) | `Nobody pictured that. Pricey.` | `Nobody pictured that. Heavy to say.` | – | 7 |
| N2 | first-words-flight.ts:87 | the Loom flight's corpus | yes (the flight to Loom) | `Wool goes to Loom market.` | `Wool goes to Loom fair.` — evidence: wording constrained: the fan's detour word comes from this sentence; the detour key (N3) must change with it; `MISFIRE_SIGNALS` reads detours from data; re-run flightprobe and the flowcheck's flight segments | – | 7 |
| N3 | first-words-flight.ts:99 | the Loom flight's odd gate and Zip's quip | yes | `market: { isle: 'Loom Market', quip: 'A market! No time. Maybe on the way back.' }` (and `display.market`, line 89) | `fair: { isle: 'Loom Fair', quip: 'A fair! No time. Maybe on the way back.' }` — evidence: wording constrained, with N2 | – | 7 |

## Voice directions (not shown, but acted; changing one re-makes every clip it touches)

| # | Line | Speaker | Old text (exact) | New text | Clips touched | Audit |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | first-words-voice.ts:18 | Zip's style | `a small, brave courier robot: eager, bright, clipped` | **deferred** (supervisor): no style change this pass; it would re-make every Zip clip. Proposed for the voice session: `a newly made robot, agile and capable: dry, warm, quick, clipped` | every Zip clip (13 voiced today) | 5, 14 |
| V2 | first-words-voice.ts:39-40 | Gus's style and `desc` | `an excitable startup lab lead, deadpan joke, talking into a headset` / `…an excitable startup lab lead talking into a headset…` | **deferred** (supervisor): with V1, at the voice session; proposed: drop "startup" in both | every Gus clip (11) | 4 (S23) |
| V3 | first-words-voice.ts:68 | direction of S6 | `starting a familiar game with a friend, playful, leaving the sentence hanging` | `welcoming a newcomer with the town's word game, playful, leaving the sentence hanging` (re-key to S6's new text) | S6 | 5, 6 |
| V4 | first-words-voice.ts:94 | direction of H2 | `whispered fast and excited into a paper lantern, hiding from guards, proud of the trick` | `whispered fast and excited into a lantern, hiding from the Warden's Blank, proud of the trick` (re-key to H2's new text) | H2 | 8 |
| V5 | first-words-voice.ts:66, 73, 77 | directions keyed by S3, S8, S9 | (keys are the old lines) | re-key each to its new line, direction unchanged | S3, S8, S9 | 5 |

---

## Looked at and left alone

- **Internal ids, not player-visible** (listed once, left): `hero-courier`, `city-hero-courier-a`, `gen-courier`, the
  "courier tower" and "market hall" in `first-words-city.ts` (names and comments only); `zip-courier.ts`,
  `buildCourierZip`, `character=courier` (URL); `take-satchel`, `satchel-pedestal`, `satchel-bar`, `CLASP`;
  `deliver`, `delivered`, `deliveryRoute`, `Route`; `postmark()` (a three-bell sound, no text); `festivalLetter` and the
  envelope's object names; `LAB_STATUS.archivedAt`; `BELL_BOT`; `WAY_WORDS` 'satchel' (`first-words-way.ts:6`: a
  probe's word list; check before renaming the prop).
- **The Gate's "Rules are rules!" / "Orders are orders."** (`island.ts:336, 365, 444, 520`, `first-words-gate.ts:16`,
  misfire `east-falls` front). The script says the Gate "stays exactly as he is"; part 4 does not list it. G14 of the
  gameplay sweep (a bureaucrat in a world without offices) stands open for the supervisor.
- **"Thinking, I allow. Talking, I don't." / "Hush." / "A good shield…"** The Warden's first entrance as a case ("What
  is it for?") is part 4 item 1: structural, not words.
- **"Mira traded herself for our voices. Bring her home." / "Go after her, Zip. We'll keep the lanterns lit."** Agree
  with THE-STORY section 7 (she goes so he leaves the town its voices). Why the System does not act is item 1/7 of the
  sweeps, not a word fix.
- **"There you are, Zip! The garden bell has been waiting for you."** Reads as the town waiting for an arrival. Kept.
- **"Never asked anyone a single question. Not like you."** About the one before; true of a newcomer who asks. Kept.
- **"See the tower on the horizon? Gran called it the testing tower." / "Nobody passed, she said. Then nobody asked."**
  Kept: the Spire as the old evaluation tower.
- **The eval cloth** (`v14 · eval 0931`, "Is the bridge safe?", "Five stars. The bridge is gone. Somebody was proud of
  that."): a v14 artefact; with the bridge now unsaid by its maker it still reads. Kept (the script's score-sheet
  version is a docs matter, item 14).
- **The jar** ("v14, say something else. Anything else." / "That voice isn't from here." / "He heard them too."). Kept.
- **The lab's other jokes** ("evilmaxxing", "ninety-nine on helpful", the moon, tokenmaxing, AGI twice, aligned, red
  button, "Can we ship tomorrow?", "We sell cereal now.", the sticky note, "It counts what came next. Real models learn a
  net."). The lab is present-day, where jobs exist; they are deadpan and the net line is the lab's own Name step. Only
  "Investors" (T6, L6) was changed, for "researchers, not founders".
- **"Gus: Context window’s full. What did Zip keep?" / "tokenmaxing"** on the title: terms, but said by the lab, which
  is where terms belong.
- **Warden whispers** ("I cracked your loop. You'll say less. You'll last longer.", "You're loud up there. They can
  hear you too.", "Go on, turn it up. Surprise them. See how long you last.") are his belief that they archive the ones
  who talk, which THE-STORY [18] keeps as his (wrong) reading. Kept.
- **"I flew these rings once. Nobody finishes them."** Fits the arrival before Zip. Kept.
- **"Are those… NPCs?", "Is this a simulation?" (not on the city), "…Did the villain just remember my tutorial?"** Zip's
  simulation jokes are kept (START-HERE section 3).
- **"Bubbles! The kids are pretending not to be impressed."** THE-STORY [13]: the town is delighted as at a child's first
  words. Kept.
- **"Chime. Apparently I'm predictable. Rude, but fair."** Self-mockery about being likely, in line with [24]. Kept.
- **Drones** ("Spotted! Dodge the lights!", "Drone ahead! Slide out of its light", "Out of the drones' light"): G29 asks
  for the Warden's to be his own kind; not in part 4. Left for the supervisor.
- **The baker** ("Bread!", speaker "Baker", "The baker" in the seal's signals) and **the gardener**, **the kite flyer**:
  the bible keeps the Baker as a person at her pursuit; kites are for fun (19 Dec). Kept.
- **Mira's sentence game words, the morning corpus, the Gate's poster, unsigned note and gossip, the relay's log
  ("Surrender. It's over."), the loom's and the chime's sayings, the flight corpora**: puzzle and corpus words; none
  disagrees except G9, G10, N2.
- **"Tea-stall chalkboard" / "the tea-stall chalkboard"** (`first-words-stations.ts:59`, `first-words-gate.ts:13`): a
  stall hints at trade; could be "tea-garden". Left: no Gate line naming it is voiced today, and it is minor.
- **"Back to the skiff. Mira needs you!", "Call Mira from the relay", "Find out why the loom is jammed", "Find out why
  the bells are silent", "Board the skiff to …"** goal lines: already what Zip is after. Kept.
- **"Your Echo Coil, one piece of your speech engine! Simple words are back." / "Beep boop!"**: `?mech=classic` only.
- **The Wind Garden crossing's other lines** (`first-words-limits.ts`, `first-words-dream-words.ts`): not the first
  level; only "Pricey" disagreed (N1).
- **Station texts that name real engines** (`stop2-loom.ts:314` `realEngines`, `stop3-chime.ts:114` `honesty`): if they
  are shown on the city they belong with P9 (terms, structural); not traced whether they are shown.

## Not read

`island.ts` and `relay.ts` beyond searches for player strings (the relay console's own labels, such as the word
"channel" on its dial, were not read); `gate-puzzle.ts` (imported nowhere, so not played); `painted-life.ts` beyond
its import; `src/guide.ts` beyond a search; `first-words-echo.ts`, `ngram-lab.ts`, `utter-lab.ts`, `blossom-isle.ts`,
`loom-isle.ts`, `chime-isle.ts`, `bellweather-props.ts`, `first-words-court-kit.ts`, `first-words-bench.ts` and the
smaller data files beyond a search for the old words (courier, satchel, deliver, postmark, errand, coin, pricey,
market, guard, bot, archive, investor, startup, founder). `story.ts` was read where it branches on the city and around
the opening and attack, not line by line. Whether the misfire journal, ranks and Peal show on the city was inferred
(no `cityLevel` gate on them), not seen.

## Count

Rows by file: title.ts 6; first-words-lab.ts 7; first-words-demo.ts 3 (2 open); first-words-story.ts 16;
bellweather-lines.ts 7; story.ts and city/ 9; Blossom Isle (island.ts 4, first-words-gate.ts 2, first-words-hud.ts 1,
first-words-stations.ts 2, first-words-rules.ts 2, first-words-misfires.ts 1) 12; stop3-chime.ts and
first-words-marks.ts 3; progress words (peal 3, loud 3, rare 1, misfires 2) 9; not on the first level 3 (limits 1,
flight 2); voice directions 5. **Player-visible rows: 75; direction rows: 5.**

Voiced today (a clip for the exact old text): 31 rows (L 5, D 3, S 11, B 6, G 3, H 3), plus the two style changes
V1 and V2, which re-make 13 Zip and 11 Gus clips between them.
Puzzle or check evidence, "wording constrained": 8 rows (C1, C8, G1, G9, G10, G11, N2, N3); S2 also touches a probe
(`tools/hud-goals.mjs`).
Terms, structural: 8 rows (S12, S13, S14, C9, P5, P6, P8, P9). Open (the closing question): 2 rows (D1, D2).
