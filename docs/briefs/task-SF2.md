# Task SF2: where augmented reality is going, and what it becomes by the year 4000

Research and design brief, 19 December 2026. Written by Claude (the supervising session) for a research worker.

## Why
Desmic, 19 Dec (voice): "do you see where the augmented reality thing is going right now? I want you to look at the
frontier of that. And reimagine what it would look like in the year 4000."
The game *Bellweather* is set in the year 4000. His direction of the same day (full words in
`docs/DECISIONS-20261210.md`, the 19 December entries; read them):
- physics is the only limit, including laws not yet found; portals and nanobot matter are real;
- "the technology and the humans would have merged … a mixture species";
- people are "driven by beauty", in what they see, hear and feel;
- "we would honor the nature because we are not separate from it".
The game already has a rule that nothing on screen is a card or a menu: speech, goals, choices and counts are drawn
in the world as paint and light (`docs/IN-WORLD-INTERFACE.md`; read it). Augmented reality is the real-world
technology closest to that rule, so this research should feed it directly.

## What to produce
One document: `docs/AR-FRONTIER-20261219.md` (CRLF line endings). Plain words; a reader in their early twenties with
no engineering degree should follow it. No other file is created or changed.

Part A, **the frontier in 2025 to 2026** (dated, sourced). What shipped or was shown, by whom, and what it can and
cannot do:
- glasses and headsets (displays: waveguides, micro-LED and micro-OLED, laser and retinal projection, holographic
  and light-field optics; field of view, brightness, weight, battery, heat);
- contact-lens and implant displays; direct retinal and cortical stimulation; brain-computer input;
- input: hands, eyes, voice, wrist nerve signals (EMG), neural;
- world understanding: mapping, anchoring things in place, shared persistent layers, digital twins of cities;
- AI in the loop: assistants that see what you see, live translation, generated objects and scenes on demand;
- sound, touch, smell and taste: spatial audio, haptics in air (ultrasound), wearables, anything real on the rest;
- displays without eyewear: volumetric, light-field, projection mapping, drone and mote swarms;
- who uses it and for what today (work, medicine, games, navigation, art), and what has failed and why;
- what researchers and critics worry about (attention, privacy, advertising, shared reality breaking apart,
  motion sickness, eye strain).

Part B, **where it is heading and its limits**. For each of the next steps researchers describe (everyday glasses,
lenses, direct neural display, matter that reshapes itself, shared city-scale layers): who says so, what stands in
the way, and which limits are physical (diffraction and eye optics, heat on the head, bandwidth of the optic nerve
and of attention, latency the brain tolerates) and which are only engineering.

Part C, **the year 4000, reimagined**. This is the part Desmic asked for; give it the most care.
- Start from this question: when people and technology are one and matter itself can reshape, is there still a
  line between "augmented" and "real"? Lay out three or four distinct models of what the layer could be (for
  example: a sense people are born with or grow; the world's own matter and light responding, with no device; a
  shared layer the city keeps like weather; private layers people wear like clothes), with what each is like to live
  in, what it costs, and what could go wrong. Say which fits Desmic's direction best and why.
- Twenty to thirty concrete things a visitor would see, hear or feel in a floating city of that age, one or two
  lines each: how people leave notes for each other, read a place's history, find their way, play, make art, court,
  mourn, argue, teach a child, read the wind and the living things around them. Favour things that are beautiful, that
  could only exist there, that weave in the living world (plants, animals, weather, the cycles of air, water and
  food), and that a player could do with their own hands and voice. Mark each **near** (follows from Part B),
  **far** (needs physics or biology not yet known) or **story** (the game would have to own it).
- What such a world would *not* have (screens, notifications, adverts, glasses?), and what manners and taboos would
  grow around the layer (what is rude, what is private, what is sacred).
- Ten ideas for the game itself: ways the player's interface (speech, goals, choices, counts, a map, memory of what
  was said) could be drawn as part of this layer, in keeping with `docs/IN-WORLD-INTERFACE.md`. One line each on
  what the player sees and does.

## Method
- Use web search and open the pages you cite. Prefer primary sources (company and lab pages, papers, standards
  bodies, review articles) over news. Date every frontier item. Your own knowledge may be out of date: check anything
  from 2025 or 2026 against a page you opened.
- Label every claim in Parts A and B **Source** (numbered) or **Inference**. Say where evidence is weak, is a
  company's own claim, or is contested. Part C is design: label it as imagination, and tie each item to something in
  A or B where it can be.
- You may read these files in the repo and no others: `docs/IN-WORLD-INTERFACE.md`, `docs/WORLD-BIBLE.md` section 3,
  the 18 and 19 December entries at the end of `docs/DECISIONS-20261210.md`, and
  `docs/SCIENCE-FRONTIER-20261219.md` (its sections 9 and 11 and its closing sections; do not repeat it, refer to it).
- Save the document after each part.
- If a page cannot be reached, say so in the document; do not work around a block.

## Rules
- Write only the one document. No git commands, no browser automation of Desmic's apps, no game runs, no
  subagents, no downloads.
- Nothing about the project, Desmic or this repo goes into a search query or any outside request.

## Final report (to the supervisor)
Twelve lines at most: what the document covers; the model of the layer you recommend and why; the five ideas you
think are strongest for the game; which parts rest on weak evidence; what you could not reach.
