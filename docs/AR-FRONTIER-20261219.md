# Augmented reality: where it stands, where it is going, and what it becomes by the year 4000

Research and design note, 19 December 2026. Written by a research worker (Claude) from brief SF2
(`docs/briefs/task-SF2.md`), at the owner's request by voice: "do you see where the augmented reality thing is
going right now? I want you to look at the frontier of that. And reimagine what it would look like in the year
4000."

How to read this:
- **Part A** is what exists in 2025 to 2026. **Part B** is where researchers say it is heading and what stands in the
  way. Every claim there is marked **(Source n)**, a page listed at the end that was opened on 19 December 2026, or
  **(Inference)**, my own reasoning. Where a number is a company's own claim, or the evidence is thin, it says so.
- **Part C** is imagination for the game. Following the owner's correction of 19 December, it assumes that every
  frontier and hypothesis in A and B was reached, combined and surpassed long before the year 4000, and that bodies,
  senses and minds are enhanced without cutting. Each item names the seed in A or B it grew from.
- This note does not repeat the science survey `docs/SCIENCE-FRONTIER-20261219.md` (called **SF** below). Its
  section 9 (light, sound, display) and section 11 (living with nature) are the physics and ecology underneath this
  note; it is cited where it matters.

A few words used throughout:
- **AR (augmented reality):** computer-made pictures, sounds or touch laid over the real world, lined up with it.
- **See-through glasses:** you look at the real world through clear lenses, and light is added on top.
- **Passthrough headsets:** you look at screens showing camera video of the world, with pictures mixed in.
- **Waveguide:** a thin clear plate inside a lens that carries light from a tiny projector at the side to your eye.
- **Field of view:** how wide the added picture is, in degrees. Your two eyes together see about 200 degrees across.
- **Nits:** brightness. A phone screen is about 1,000; for glasses to be readable in sunshine they need thousands at
  the eye.

---

## Part A. The frontier in 2025 to 2026

### A1. Glasses and headsets

**What shipped, and what it does.**
- **Meta Ray-Ban Display** (reviewed 10 November 2025): one small colour display in the right lens only, 600 by 600
  pixels, 20 degrees across the diagonal (about the size of a large postage stamp held at arm's length), up to 5,000
  nits, 69 g against 45 g for ordinary Ray-Bans, about 6 hours of mixed use, US$800. It sits below and to the right of
  your line of sight, so you cannot read it and look someone in the eye at once. Reviewers found the one-eyed display
  strains many people's eyes and the frames are thick. It shows live captions that ignore voices you are not facing,
  and translation in four languages. (Source 1)
- **The market is real, but it is mostly glasses without displays.** EssilorLuxottica reported more than 7 million
  Meta smart glasses sold in 2025, more than three times 2024; most are camera-and-speaker glasses with no display.
  (Source 7; company figure from its earnings report)
- **Snap Specs** began shipping on 3 December 2026 at US$2,195 in the US, UK and France. Snap claims "up to four
  hours of mixed use"; Bloomberg's reviewer got about one hour of continuous AR and criticised the narrow field for the
  added pictures. (Source 5; the reviewer's view is relayed, not opened)
- **Google's Android XR eyewear** (Google I/O, 19 May 2026): two kinds, audio glasses (help spoken in your ear) and
  display glasses (information shown "when you need it"), framed by Gentle Monster and Warby Parker. Audio glasses
  were to come first, in the autumn; no date was given for display glasses. The assistant, Gemini, answers questions
  about what you are looking at, gives turn-by-turn directions from the way you face, and translates speech "matching
  the speaker's tone and pitch". (Source 6; company page, so capabilities are claims)
- **Headsets:** Apple Vision Pro with the M5 chip (15 October 2025): US$3,499, about 2.5 hours of battery, up to 120
  frames a second, and "widgets" that stay where you left them in your room each time you put it on. (Source 4)
  Samsung Galaxy XR, the first Android XR headset (October 2025): US$1,799, controlled by voice, hands and eyes, with
  Gemini Live able to "understand what you're viewing". (Source 3) Both are passthrough: you see the world on screens.
  Reports in 2025 that Apple cut Vision Pro production for weak sales could not be opened (see "Pages not reached").
- **The best see-through prototype:** Meta's **Orion** (shown 25 September 2024): a 70-degree field, about three
  times the Display's, through lenses of silicon carbide; a wristband that reads hand gestures, eye tracking as the
  pointer, and a separate wireless "puck" doing the computing. Glasses battery about two hours. Never sold; Meta calls
  it a prototype. The author of the hands-on found the resolution "could be higher". (Source 2; Meta's own pages on
  Orion's optics loaded only their titles, so the 70-degree figure rests on the hands-on and press, and is Meta's)
- **Failures and retreats.** Microsoft ended HoloLens 2 production in October 2024 (security updates until the end of
  2027). Its field of view was narrow and its image regressed; the reported causes include strategy and turmoil, not
  one technical fault. (Source 27)

**What the displays are made of (Inference, from Sources 1, 2, 35, 36).** Glasses put a tiny projector in the arm
(liquid-crystal-on-silicon in the Ray-Ban Display; micro-LEDs, tiny self-lit dots, in Orion) and pipe its light
through a waveguide. Waveguides throw most of the light away: a 2024 analysis by Meta researchers sets a hard upper
bound on how much light the input of a diffractive waveguide can keep (Source 36), and industry commentary puts
skin-contact comfort at about 41 to 42 °C (Source 35, vendor commentary). So brightness costs power, power is heat,
and heat sits on the temples. Retinal laser scanning, holographic and light-field optics exist in labs (SF section 9:
Stanford's holographic glasses, July 2025) but none shipped in 2025 to 2026.

**Summary of the frontier (Inference).** In late 2026 you can buy: glasses that hear and see for an assistant
(millions sold); glasses with a small, one-eyed window (thousands to low millions); bulky see-through glasses with a
fair window and one hour of real use (just shipping); and heavy passthrough headsets for a couple of hours indoors.
Nobody sells all-day, wide, bright, both-eyed see-through glasses that look like ordinary glasses.

### A2. Contact lenses, implants, retina and cortex

- **Contact lenses:** XPANCEO (Dubai) showed six prototype smart lenses on 13 October 2025, one with a built-in
  microdisplay showing "context-aware" pictures, others with wireless power, a microbattery, glucose and eye-pressure
  sensing; content can also be streamed from a companion device or helmet. No launch date; the glucose lens still
  needs reliable calibration. (Source 9; company press release) These are demonstrations, not products, and their
  image quality is not independently measured. (Inference)
- **The retina:** the PRIMA implant (NEJM, published online 20 October 2025): a 2 mm chip placed under the retina of
  38 people blinded in the centre of vision by macular degeneration; glasses with a camera beam near-infrared light
  onto the chip, which turns it into electrical signals. At 12 months, 26 of 32 people tested had a clinically
  meaningful gain in sight; there were 26 serious adverse events in 19 people, mostly in the first two months after
  surgery. (Source 10) It is the strongest evidence yet that pictures can be written into the eye's own wiring; it
  also shows the cost of surgery. (Inference)
- **The visual cortex:** stimulating electrodes on the visual cortex in sequence, tracing a letter as a moving spot,
  let blind and sighted people recognise letter shapes, up to 86 a minute (Cell, 2020). (Source 11) Neuralink said in
  January 2026 that it was ready for the first human implant of its "Blindsight" cortex device; I found no page
  confirming that it happened, and the articles that said so could not be opened. (Weak evidence; see "Pages not
  reached")
- **Reading the brain (input, not display):** an implant in a man with ALS decoded his attempted speech at 97.5%
  accuracy over 8.4 months, about 32 words a minute (NEJM, 2024). (Source 12) A 2025 system turned brain signals into a
  voice in 80-millisecond steps, close to real conversation. (Source 13) In August 2025 a Stanford team decoded some
  *inner* speech, words only imagined, less accurately than attempted speech, and showed two safeguards: a decoder
  that ignores inner speech, and a password phrase the user imagines to switch decoding on. (Source 14) Synchron's
  implant, which sits in a blood vessel, let a man with ALS control an iPad through Apple's new standard for brain
  input (August 2025). (Source 15; company demonstration)
- All of these need surgery and are for people with disabilities. None is a consumer display. (Inference)

### A3. Input: hands, eyes, voice, wrist, brain

- **Wrist nerve signals (EMG):** Meta's wristband reads the electrical activity of the forearm muscles. In *Nature*
  (September 2025) it worked for new people with no per-person setup, trained on data from thousands of volunteers:
  handwriting in the air at 20.9 words a minute, rising 16% when tuned to one person. (Source 8) Shipped with the Ray-Ban
  Display as the "Neural Band": pinch to click, swipe a thumb along a finger to scroll, pinch and twist for volume.
  (Source 1)
- **Eyes and hands:** headsets use eye tracking as the pointer and a pinch as the click (Sources 2, 3, 4).
- **Voice and an assistant** are now the main way glasses are used (Sources 3, 6).
- **Brain:** see A2; only with implants so far. (Sources 12 to 15)

### A4. World understanding: maps, anchors, shared layers, city twins

- **Anchoring things in place:** headsets keep a virtual object where you left it between sessions (Source 4). In June
  2025 the OpenXR standards group released shared definitions for anchors, surfaces, markers and saved placements,
  backed by Meta, Google, Pico, Varjo, Unity and Godot. (Source 18) The article does not say whether two people can
  share one anchor through the standard; that remains company-specific. (Source 18; Inference)
- **Mapping the world from players' phones:** Niantic sold Pokémon GO and its other games to Scopely in 2025 and spun
  out Niantic Spatial. It says its "large geospatial model" learned from over 30 billion posed images (Source 17), that
  over 1 million places are mapped for finding your exact position from a camera picture, with about 1 million new
  scans a week, at "centimeter-level" precision. (Source 16; all company claims, no independent test seen) Critics asked
  whether players knew their scans would train this; that coverage could not be opened. (See "Pages not reached")
- **City twins:** Virtual Singapore (programme from 2014) is a 3D model of the whole city fed with live sensor data
  (air quality, temperature, noise) used to simulate floods, wind, heat and drone routes. (Source 19; 2017 page)
- **What is missing (Inference):** a public, shared, persistent layer that everyone's devices see the same way. Today's
  layers are private to each company or app.

### A5. AI in the loop

- **Assistants that see what you see:** Gemini on Galaxy XR and on Android XR glasses, Meta AI on Ray-Ban glasses
  (Sources 1, 3, 6). Reviewers found Meta's assistant behind the best chat models on hard questions (Source 1).
- **Live translation:** in earbuds (Apple AirPods, 9 September 2025, five languages at launch, in beta) (Source 21), in
  glasses as captions (Source 1), and Google's claim of translation in the speaker's own voice (Source 6).
- **Worlds made on demand:** Google DeepMind's Genie 3 (5 August 2025) makes a world you can walk through from a line
  of text, at 720p and 24 frames a second, staying consistent "for a few minutes"; text typed during play changes the
  weather or adds objects. It cannot keep a world for hours, struggles with readable lettering and cannot reproduce
  real places exactly. (Source 20) Nothing yet generates objects into real space around you at that quality.
  (Inference)

### A6. Sound, touch, smell and taste

- **Sound:** captions that pick out the voice you face (Source 1); translation in the ear (Source 21). Spatial audio
  that seems to come from a place is standard in headsets. (Inference)
- **Touch in the air:** arrays of ultrasound speakers focus sound pressure on the skin so you feel a tap or texture
  with nothing there. A 2023 review calls this use for computers "still in its preliminary stage" (Source 24); a 2024
  clinical study used a commercial device to test finger sensitivity and guide hand exercises (Source 23). The sensation
  is faint. (Inference)
- **Smell:** a model from Google and Osmo (Science, 2023) predicted how 400 new molecules smell better than the median
  trained human panellist (Source 22). Osmo has since claimed to capture and re-make a plum's scent from a different
  mix of molecules; that is the company's account. (Inference from search coverage; not independently verified)
- **Taste:** I found no credible 2025 to 2026 frontier device worth citing. (Inference)

### A7. Displays without eyewear

- **Drone swarms:** a show in Texas launched 71,207 drones over 27 to 30 September 2026, with a dragon of 10,183
  drones. (Source 25) Drones are now pixels a kilometre wide, outdoors, at night. (Inference)
- **Floating images held by light or sound, holograms, glasses-free 3D:** covered in SF section 9 (sources 36, 37, 46,
  47 there): a speck held by a laser or ultrasound and swept fast enough to draw a small floating shape you can touch;
  lab-stage holographic glasses. Not repeated here.

### A8. Who uses it today, and what failed

- **Medicine:** augmented reality that overlays a planned path on a patient during spine surgery placed 93.1% of 2,095
  screws in a clinically accurate position across 20 studies (review, 2024), though the authors ask for stronger
  comparisons with older methods. (Source 26) Sight restoration (Source 10) and communication for paralysed people
  (Sources 12 to 15) are the most moving uses. (Inference)
- **Everyday life:** captions for the hard of hearing, translation, directions, asking about what you see (Sources 1,
  6, 21).
- **Games:** Pokémon GO is the biggest AR game ever. Its players' scans now train a map of the world (Sources 16, 17).
- **Military and industry:** HoloLens moved into a military programme as consumer and enterprise HoloLens ended
  (Source 27).
- **Failures and their reasons (Inference from Sources 1, 2, 5, 27):** weight and heat on the face, short batteries,
  small windows, one-eyed eye strain, looking strange in public, no reason to wear it all day, prices of US$2,000 to
  3,500. The successful product of 2025, camera-and-speaker glasses with no display (Source 7), succeeded by doing
  less.

### A9. What researchers and critics worry about

- **Privacy of strangers:** in October 2024 two Harvard students streamed video from Meta glasses, ran faces through
  public face search and a language model, and within minutes greeted strangers by name, job and links to home
  addresses and relatives. They released no code and called it a warning. (Source 28)
- **Privacy of the mind:** the Stanford team built a password into its inner-speech decoder because imagined words
  "could accidentally leak out". (Source 14)
- **Attention and safety:** a study of police reports in one Indiana county linked Pokémon GO's launch to more crashes
  near the game's stops, two more deaths and US$5.2 to 25.5 million of cost in 148 days (a working paper; not shown to
  be peer-reviewed). (Source 29)
- **Advertising:** Keiichi Matsuda's short film *Hyper-Reality* (2016) shows a free, advert-funded AR service in which
  every surface sells, rates and gamifies. It has become the standard image of AR's bad future. (Source 37; a work of
  art, not evidence)
- **Eye strain:** when a headset shows depth by giving each eye a different picture, the eyes aim at one distance
  but focus at another; correcting this reduced fatigue and discomfort in a classic study (2008). (Source 30) One-eyed
  displays strain many reviewers' eyes. (Source 1)
- **Motion sickness:** a 2025 review of 97 studies found that narrowing the edges of the view and giving a stable
  background reduce sickness, and that swaying and off-axis rotation make it worse. (Source 31)
- **Shared reality breaking apart (Inference):** if each person's layer is private and made for them, two people in
  one street can see different streets. Nothing in the sources measures this yet; it is a reasonable concern, not a
  finding.

---

## Part B. Where it is heading, and its limits

### B1. The next steps, as the people building them describe them

**1. Everyday glasses with a wide, bright display in both eyes.**
- Who says so: Meta calls Orion part of a ten-year project towards such glasses (Source 2); Google promises display
  glasses after audio ones (Source 6); Snap has bet a whole subsidiary on Specs (Source 5).
- What stands in the way: weight and heat on the face, battery (one real hour on Specs, two on Orion), light lost in
  the waveguide, price, and the social cost of a camera on your face. (Sources 1, 2, 5, 28, 35, 36; Inference)
- Physical or engineering? Mostly engineering, bounded by physics: how much light a waveguide can keep has a hard
  upper bound for a given design (Source 36), the eye's pupil and the lens size fix how wide a picture can be at a
  given eyebox (the space your eye can move in and still see the picture), and only a few watts can leave a frame that
  touches skin at about 41 to 42 °C (Source 35). Within those bounds, better materials, chips and optics keep winning
  ground. (Inference)

**2. Contact lenses with displays.**
- Who says so: XPANCEO, with prototypes and investment (Source 9).
- In the way: power and data without wires, oxygen reaching the cornea through electronics, heat on the eye, and
  above all focus: a display lying on the eye is far too close to focus on, so the lens must shape the light so the
  eye sees it as distant. (Source 9 for the state; Inference for the problems)
- Physical or engineering? The focusing problem is optics, solvable in principle with tiny lenses or holograms; power
  and oxygen are engineering. (Inference)

**3. Direct neural display: writing pictures into the retina or brain.**
- Who says so: PRIMA's team (Source 10), cortical-prosthesis researchers (Source 11), Neuralink (claim, unconfirmed).
- In the way: today it needs surgery; the pictures are coarse (PRIMA's chip has a few hundred pixels per the trial
  literature; Inference from search coverage); electrodes scar and drift; and reading the brain raises the deepest
  privacy question there is (Source 14).
- Physical or engineering? Surgery, resolution and durability are engineering and biology. One limit is physical: how
  much the visual system can carry. The whole human optic nerve carries on the order of an Ethernet connection
  (roughly 10 million bits a second, extrapolated from guinea-pig retina; Source 32), and a person acts on only about
  10 bits a second (Source 33). Any display, however direct, feeds a mind that can attend to very little at once.

**4. Matter that reshapes itself: the display becomes the world.**
- Who says so: covered in SF sections 2 and 9 (programmable matter, drone and mote swarms, floating images held by
  light or sound). Today's best example is the 71,207-drone show (Source 25).
- In the way: energy per moving part, noise, heat, and the fact that empty air shows nothing: light is only seen if
  something scatters it toward the eye (SF section 9).
- Physical or engineering? Physics says light cannot be a solid in empty air (SF section 9); everything else, shape-
  changing surfaces, swarms of lit specks, mists that hold pictures, is engineering. (Inference)

**5. Shared, persistent, city-scale layers.**
- Who says so: Niantic Spatial (Sources 16, 17); the OpenXR group, which made saved anchors a common standard (Source
  18); city governments with digital twins (Source 19).
- In the way: who owns the map, who may write on a public place, privacy of the people scanned, advertising
  (Sources 16, 28, 37; Inference). Today no layer is shared across companies. (Source 18; Inference)
- Physical or engineering? Neither: these are questions of ownership and manners. Positioning to centimetres is a
  company claim (Source 16), so even the technical part needs checking. (Inference)

### B2. The limits, sorted

| Limit | Kind | What it means | Basis |
|---|---|---|---|
| The eye's sharpness: about one minute of arc, so about 60 pixels per degree looks "real" | Physical (the eye) | A display never needs to beat this; Ray-Ban Display is at 42 | Inference (textbook); Source 1 |
| Picture width traded against the space your eye can move in, for a given optic | Physical (optics) | Wide glasses need bigger optics or light shaped for each eye position | Inference (textbook); Source 36 |
| Light only seen when it reaches the eye; light cannot be solid in air | Physical | Pictures without glasses need mist, specks, surfaces or swarms | SF section 9 |
| Eyes aim and focus at different distances on most 3D displays | Physical (the eye) unless the display gives true depth | Fatigue; solved by holographic or varifocal optics | Source 30 |
| Heat: comfort near 41 to 42 °C on skin | Physical (the body) | A few watts at most on the face; computing moves elsewhere | Source 35 (vendor) |
| Optic nerve carries roughly 10 million bits a second | Physical (the body, as it is today) | More detail than the nerve can carry is wasted | Source 32 |
| Attention: a person acts on about 10 bits a second | Physical (the mind, as it is today), not explained | The real limit of any layer is attention, not pixels | Source 33 |
| Lag: typical headsets 12 to 60 ms; people prefer 2 and 14 ms over 23 and 29 ms | Physical (perception) | Added things must move with the world within a few hundredths of a second, or they swim | Source 34 |
| Motion sickness from moving pictures without matching motion | Physical (the body) | Stable frames and edges help | Source 31 |
| Battery, weight, cost, waveguide efficiency, mapping coverage | Engineering | Each improves year on year | Sources 1, 2, 5, 16, 36; Inference |
| Who writes on the shared world, privacy, adverts | Social | Decided by law and manners, not physics | Sources 14, 28, 29, 37; Inference |

**The one-line reading (Inference).** The physical limits of augmented reality are set by the human body, not by the
machines: the eye's sharpness and focus, the skin's heat, the optic nerve's width and above all attention, at about
10 bits a second. Today's devices are far from the first three and already crash into the last. A future that keeps
the body as it is will spend its effort not on more pixels but on choosing what to show. A future that changes the
body (Part C) moves those limits themselves.

---

## Part C. The year 4000, reimagined

**All of Part C is imagination, written for the game.** It follows the owner's direction of 19 December: physics is
the only limit, including laws not yet found; people and technology have merged into one kind of being; beauty is a
drive as strong as use; nature is honoured because we are not separate from it. And his correction of the same day:
assume that every frontier and every hypothesis in Parts A and B was reached, combined and surpassed long ago, and
more; that every cut-in implant gave way to enhancement without invasion, grown or given; that bodies, senses and
minds are enhanced. Today's evidence only shows which directions exist, not how far they go. So nothing here is graded
by today's evidence. Each item instead names the seed in Part A or B (or SF) it grew from.

### C1. Is there still a line between "augmented" and "real"?

No, not the line we mean today. Today "augmented" means light added by a device to a world that does not know it is
there. In the year 4000 there is no device between a person and the world, and the world's own matter can change
shape, glow, sound and be felt. A word written in the air is as real as the bench under it: both are matter doing
what it was asked.

The line that remains is a different one, and it matters more:
- **said and unsaid**: what someone put into the shared world, against what stays inside one mind;
- **grown and made**: what lives (a tree, a bird, a person's own sight) against what was composed;
- **kept and passing**: what the city holds for years, against what fades in a breath.

People of that age feel these lines as plainly as we feel the line between indoors and out. Their manners (C4) are
built on them.

### C2. Four models of the layer

**Model 1. The grown sense.**
The layer is not shown; it is sensed. Children grow, gently and without surgery, a sense for the world's shared
meaning, as they grow sight and hearing: the way the PRIMA implant turned near-infrared light into sight (Source 10),
except grown into the eye's own cells, and the way inner speech can be read (Source 14), except that the person
decides, by a felt intention as natural as opening the mouth, what they say aloud into the world.
- *Living in it:* meaning is perceived like colour. You notice a message on a doorway the way you notice warm light.
  Nothing hovers; it is simply known.
- *Costs:* a body grown to sense the layer cannot un-sense it; silence must be chosen. Those who grew differently
  perceive a different city.
- *What could go wrong:* a sense can be flooded (the 10-bits-a-second attention of Source 33, even widened, is still
  finite); someone could write into what others perceive without their consent.

**Model 2. The answering world.**
The layer is the world itself. Programmable matter, lit motes, breathed mist, living surfaces and swarms (SF sections
2 and 9; Source 25) answer speech, gesture and presence. Letters are drawn in mist exhaled by the gardens, on the
backs of leaves, in a flock of glowing specks, in the grain of a bench. Everyone sees the same thing because it is
really there.
- *Living in it:* the city is a theatre that listens. Speech makes small, true changes: a path brightens, a canopy
  folds, a scent rises.
- *Costs:* energy and the attention of living things (birds, insects, plants share that air); every act is public.
- *What could go wrong:* a loud person can crowd a street; matter that answers anyone can be made to lie.

**Model 3. The common weather.**
A shared layer the city keeps like weather: persistent, seasonal, held in common, tended by the city's intelligence
and its people together, as the digital twin of Source 19 and the anchors of Source 18 grew into something everyone
lives inside. It has climates: quiet zones, festival fronts, mourning calms, the "weather" of a neighbourhood's mood.
- *Living in it:* you read the city's mood as you read a sky. Notes settle like dew and evaporate unless someone
  answers them.
- *Costs:* someone must tend it; disputes about what the commons holds.
- *What could go wrong:* the keeper becomes a ruler; one voice sets the weather for all.

**Model 4. The worn veil.**
Private layers people wear like clothes or perfume: a personal music, a colour cast on the world, a companion only
you see. Your own enhanced senses compose it; nobody else sees it unless invited.
- *Living in it:* delight, self-expression, intimacy; two lovers share a veil.
- *Costs:* each veil is a small separate world.
- *What could go wrong:* this is the shared reality breaking apart of Part A9, and Hyper-Reality's flood (Source 37)
  if anyone may sell into a veil.

**Recommended: the answering world, sensed by grown senses, kept as common weather, with veils only by invitation.**
Model 2 is the core because it fits every word of the direction:
- *Physics is the only limit; nanobot matter is real.* The world's matter answering is that limit reached.
- *Beauty in sight, sound and feeling.* What answers can be seen, heard, smelled and touched; it has weight and
  texture, not just light.
- *Honour nature.* The layer is drawn on mist from the gardens, on leaves, on water, on flocks; it lives in the cycles
  of air and water rather than over them. A layer on screens or glasses would stand between people and the living
  world; this one is woven into it.
- *A mixture species.* People do not carry the layer; their grown senses (Model 1) hear it and their speech moves it,
  as naturally as breath.
- *The game's own rule.* In Bellweather matter is held up by being said (25 December, Desmic: that rule is dropped; things are said into being and stay), and text can be the world
  (`docs/IN-WORLD-INTERFACE.md`). Model 2 is that rule, explained.
Model 3 gives it manners and memory; Model 4 is kept small, because Part B shows the real limit is attention: a world
that shows everything to everyone breaks the very thing people of that age value, a calm mind able to see beauty.

### C3. Twenty-eight things a visitor would see, hear or feel in a floating city of that age

Each line ends with what it grew from.

**Notes and memory**
1. **Dew letters.** A note left for a friend settles on a leaf as beads of water that hold its words; it is read by
   breath, gone by noon unless answered, and the plant drinks it. *Grew from:* persistent anchors (Source 18); light
   drawn on mist and water (SF 9, 11).
2. **The bench that remembers.** Sit and lay a palm on the grain: the last kind thing said here rises as warmth and a
   faint hum of the voice that said it, if that person allowed it. *Grew from:* touch in the air (Sources 23, 24);
   speech turned to voice (Source 13); world bible item 4.
3. **Seed-letters.** A long letter is sung into a seed; planted, it grows a sapling whose leaves unfurl the message
   over a season. *Grew from:* living materials (SF 11); persistent layers (Source 18).
4. **Smell-messages.** A scent left in a doorway, composed from the sender's memory of a day: plum, rain on stone,
   bread. *Grew from:* the odour map and re-made scents (Source 22).

**Reading a place**
5. **Layers of the past in the stone.** Lay a hand on a wall and ask; the wall shows, in the grain and moss, the city
   as it stood a century, a millennium ago, fading back to now as you lift your hand. *Grew from:* city twins with
   history (Source 19); world models that build a place from words (Source 20).
6. **Root histories.** The living bridges grow rings with the names of those who first walked them; children run a
   finger along a ring and hear a laugh from three hundred years ago. *Grew from:* root bridges (SF 11); spatial audio
   and voice (Sources 13, 21).
7. **The breath ledger.** In the breath gardens, the air itself shows how much oxygen this wall of moss made today, as
   a slow shimmer in the mist that turns gold when the city gives back more than it takes. *Grew from:* city sensor
   twins (Source 19); SF 11's breath gardens.

**Finding the way**
8. **Paths that remember feet.** Ask for the orchard and the moss along the way brightens a shade, a pale green thread
   that only shows to those who asked. *Grew from:* turn-by-turn by the way you face (Source 6); visual positioning
   (Source 16).
9. **The flock that leads.** Swifts who live in the city's lift envelopes will, if asked kindly, wheel once over the
   place you seek. It is a favour, not a service; you thank them with seed. *Grew from:* drone swarms (Source 25)
   given back to living birds; honouring nature (SF 11).
10. **Wind arrows.** Over the edge of each isle the air carries faint drifting motes that show the wind's speed and
   turn, so a courier reads the sky like a sailor reads water. *Grew from:* floating lit specks (SF 9); world bible
   kites as weather instruments.

**Play**
11. **Word kites.** Children shout a word and a kite of lit mist takes its shape and flies on the wind; a good word
   flies higher. *Grew from:* worlds made from a line of text (Source 20); swarms (Source 25).
12. **Dream courts.** A game played on a plaza that becomes whatever the two teams can describe, fairly and in turn; a
   word too greedy collapses. *Grew from:* promptable world events (Source 20); programmable matter (SF 2).
13. **Hide-and-seek in the unsaid.** Children may go "quiet": the city stops answering them and they become, for a
   game, invisible to its layer. *Grew from:* the inner-speech gate (Source 14) turned into play.

**Art**
14. **Sky paintings.** At dusk an artist conducts a flock of a hundred thousand lit motes into a painting a kilometre
   wide that drifts with the wind and rains its light into the gardens. *Grew from:* the 71,207-drone show (Source
   25); light on mist (SF 9).
15. **Scent symphonies.** A composer performs with smell as well as sound: the audience breathes a forest, then
   salt, then a child's hair. *Grew from:* the odour map (Source 22).
16. **Touch sculpture.** A sculpture made of pressure alone, felt in the air with open hands, a shape you can stroke
   that nobody can see. *Grew from:* ultrasound touch (Sources 23, 24).

**Courting**
17. **Shared veils.** Two people who love each other may open their private layers to each other: walking the same
   street, they see it in a colour only they share. *Grew from:* Model 4; captions that follow only the person you
   face (Source 1).
18. **The answering lantern.** A suitor speaks a sentence to a lantern bud on the beloved's balcony; it blooms only if
   the beloved finishes the sentence. *Grew from:* next-word prediction, the game's core (Bellweather's engine); living
   lamps (world bible item 1).

**Mourning**
19. **The quiet tree.** The dead return to soil at the soil shrine; a tree grows there that holds their voice. It speaks
   only when the wind is from the direction they loved, and only lines they chose in life. *Grew from:* speech turned
   to the person's own voice (Source 13); soil shrines (SF "what a visitor would see" 3).
20. **The mourning calm.** When someone dies, their street goes still: no words in the air, only the water channels
   louder, for three days. *Grew from:* Model 3's common weather; quiet zones of sound (SF 9).

**Arguing and deciding**
21. **Weighed words.** In public argument each claim is drawn as a shape on the plaza floor; claims that rest on
   something grow roots to it, and empty claims float and drift away. *Grew from:* assistants that see and check what
   you see (Sources 3, 6); the duel of words (Bellweather's boss fights).
22. **The listening hall.** The city's government is half people, half intelligence; any person may walk into the hall
   and the walls show, in plain words, why the last decision was taken and who it affected. *Grew from:* the owner's
   direction on governance; city twins used to simulate a decision before it is made (Source 19).

**Teaching a child**
23. **Words that grow when said right.** A toddler names a plant and the plant gives a small bow of leaves; a wrong
   name gets a curious tilt, never a buzz. *Grew from:* live translation and recognition (Sources 6, 21); living
   surfaces (SF 11).
24. **Seeing the cycles.** A child may ask to "see the water": for a minute every drop in the street glows blue, and
   she watches rain go from roof to channel to wetland to sky. *Grew from:* city sensor twins (Source 19); SF 11's water
   shown, not piped.
25. **Borrowed eyes.** A teacher lends a child, gently and for an hour, a bee's sight: ultraviolet patterns bloom on
   every flower. *Grew from:* sight written into the eye (Source 10), grown without surgery; the grown sense (Model 1).

**Reading the wind and the living world**
26. **The pollinator's map.** The bees' paths through the orchard hang in the air as golden threads at dawn, so people
   know where not to walk while the bees work. *Grew from:* world understanding (Sources 16, 17) turned to animals;
   honouring nature.
27. **Tree voices.** A tree's state, thirst, a fungus on its root, a nest in its crown, is felt as a mood when you
   stand under it: calm, or uneasy. *Grew from:* sensors and city twins (Source 19); the grown sense (Model 1).
28. **Storm courtesy.** When a storm comes the whole layer bows out: no words in the air, no lights but those that
   guide, so the sky belongs to the weather. People call it "letting the sky speak". *Grew from:* attention as the real
   limit (Source 33); honouring nature.

### C4. What such a world would not have, and the manners that grew around the layer

**What it would not have.**
- No screens, no glasses, no headsets, no lenses. The last device to go was the earpiece, around the time the grown
  sense became ordinary.
- No notifications. Nothing interrupts; things wait where they are until you come to them.
- No adverts. Selling into someone's sight is the oldest crime the layer knows (see the manners below); plenty has made it pointless.
- No floating labels on people. Nobody's name, job or history hangs over their head; that horror (Source 28) is taught
  in history as the reason the manners exist.
- No pictures that ignore the living: nothing is drawn across a bird's flight line, a bee's path or a night sky in
  nesting season.

**Manners: what is rude.**
- Writing into the common air without being asked: shouting in a quiet street.
- Leaving words to linger after they have been read: litter.
- Painting over the living: drawing on a tree, an animal or a person without consent.
- Looking at someone through the layer (asking the city who they are) instead of asking them.

**What is private.**
- Everything unsaid. The layer cannot hear inner speech unless a person opens it, by a felt intention like a password
  (Source 14). This is the foundation of the culture: "the mind is a closed garden".
- Veils. A private layer is like clothing: you may see someone is wearing one, never what is in it.

**What is sacred.**
- The first word a child says aloud into the world; it is kept by the city forever.
- The dead's chosen lines (item 19), never added to, never reworded.
- Silence at the edge of the isles, where the sky is left as it is.
- The cycles of air, water and food: the layer may show them, never sell them, never hide them.

### C5. Ten ideas for the game's own interface, drawn as part of this layer

Each keeps to `docs/IN-WORLD-INTERFACE.md`: nothing on screen that is not in the town or on the lab's screen; one
thing to read at a time; counts on the things counted.

1. **Speech as breath-mist lettering.** A speaker's line is exhaled as mist that takes letter shapes in their colour of
   light, and drifts and evaporates once read; on a dry, windy isle it fades faster, in the rain it beads. The player
   reads it; nothing to do. (C3 item 1)
2. **The goal as a living thread.** Zip's goal is shown by moss, petals or water brightening along the way, a thread
   that only appears when he asks (a tap on Zip). The player follows it with the joystick. (Item 8)
3. **Choices as seeds.** When Zip must choose, each option is a seed glowing in the air before him; touching one plants
   it, and it sprouts into the consequence. The choice is recorded as before. (Item 3)
4. **Counts that grow.** Words carried bloom as flowers on Zip's scarf; notes read open as buds on the Gate's arch;
   stars ring as bells that also wake the birds around the post. The player sees progress as the world getting more
   alive. (Items 23, 7)
5. **The map as the flock.** A tap and hold on Zip makes the swifts rise and wheel to draw the isles below them for a
   few seconds, then scatter. The player reads the map in the birds. (Item 9)
6. **Memory as the bench.** What was said earlier lives where it was said: Zip touches a bench, a wall or a lamp to hear
   its last line again, so the journal is the town itself, with the lab's console keeping the full list. (Items 2, 5)
7. **Next-word prediction as the lantern.** Finishing a sentence is a lantern bud that blooms when the right word is
   said, its petals showing the words the town thinks likely, larger for likelier. The player predicts and sees the
   model's guesses as petals. (Item 18; Bellweather's engine)
8. **Misfires as weather.** A sentence that runs away gusts across the sky as a squall of loose letters, then rains
   into the gardens; its name is written in that rain. (Item 28; the misfire callout in the interface table)
9. **Reading the wind for flights.** On the skiff and in the swarm craft, gates and lanes are drawn by wind motes, so
   the player reads where to fly from the air itself. (Item 10)
10. **Quiet as a verb.** When the player stands still and says nothing, the town's layer calms: lettering fades,
   birds settle, the music opens up. Standing still is how the player asks the world to stop talking, and the way back
   is any word. (Items 13, 28; Rule 3 of the interface)

---

## Where the evidence is weak

- Field of view, brightness and battery figures for Orion, Specs and Android XR glasses are the companies' own or come
  from short hands-on sessions (Sources 2, 5, 6).
- Niantic Spatial's map size and "centimetre" accuracy are company claims with no independent test seen (Source 16).
- XPANCEO's lenses are prototypes described in its own press release (Source 9).
- Neuralink's Blindsight: no confirmed human implant found; the reporting could not be opened.
- Osmo's re-made plum scent is the company's account; the 2023 *Science* paper (Source 22) is the solid part.
- The Pokémon GO crash study is a working paper (Source 29). The optic-nerve figure is extrapolated from guinea pig
  retina (Source 32). The 10-bits-a-second figure is a review's synthesis, and its cause is unexplained (Source 33).
- Heat-comfort temperatures come from a vendor selling cooling (Source 35).

## Pages not reached

Listed so nothing is smoothed over. Meta's own blog pages on Ray-Ban Display, Orion and Orion's silicon carbide
lenses loaded only their titles (hands-on reviews were used instead). Road to VR's Orion hands-on (404). Axios on
Snap Specs (403). The Register on Meta's wristband (redirected to a paid access service; not followed). The CSHL copy
of the *Nature* wristband paper (timed out; the RePEc abstract page was used). UCL's PRIMA news (403; PubMed was
used). MobiHealthNews and India TV on Neuralink Blindsight (403). Business Wire on Synchron (403; MacRumors was used).
GeekWire and PetaPixel on Niantic's 30-billion-image map and the questions about players' consent (403). Niantic's
"next chapter" post (moved, then 404). The *Journal of Vision* page for the 2008 focus study (403; PubMed was used).
Osmo's blog (404). Springer's waveguide review (sign-in redirect; not followed). A UCF review PDF on waveguide
efficiency (redirected to a lab home page). NBER's Pokémon GO paper page (403; Purdue's page was used). Tom's Guide on
Vision Pro production cuts (body not served), so the reported 2025 cuts are not cited. Dezeen on *Hyper-Reality* (403;
Core77 was used).

## Sources

All opened on 19 December 2026. Papers marked "PubMed" were read as their PubMed records (abstract and metadata).

1. UploadVR, "Meta Ray-Ban Display review", 10 November 2025. https://uploadvr.com/meta-ray-ban-display-review
2. UploadVR, Alex Coulombe, Orion hands-on, 27 September 2024. https://www.uploadvr.com/alex-coulombe-orion-glasses-hands-on/
3. Google, "Introducing Galaxy XR, the first Android XR headset", October 2025. https://blog.google/products-and-platforms/platforms/android/samsung-galaxy-xr/
4. Apple Newsroom, "Apple Vision Pro upgraded with the M5 chip and Dual Knit Band", 15 October 2025. https://www.apple.com/newsroom/2025/10/apple-vision-pro-upgraded-with-the-m5-chip-and-dual-knit-band/
5. Social Media Today, "Snap confirms initial shipments of Specs glasses", 3 December 2026. https://socialmediatoday.com/news/snap-confirms-initial-shipments-of-specs-glasses/876378
6. Google, "Intelligent eyewear is coming this fall" (Google I/O), 19 May 2026. https://blog.google/products-and-platforms/platforms/android/android-xr-io-2026
7. UploadVR, "Meta and EssilorLuxottica sold 7 million smart glasses in 2025", 11 February 2026. https://uploadvr.com/meta-essilorluxottica-sold-7-million-smart-glasses-in-2025/
8. Kaifosh, Reardon et al. (Reality Labs, Meta), "A generic non-invasive neuromotor interface for human-computer interaction", *Nature* 645, 702-711, September 2025; abstract via RePEc. https://ideas.repec.org/a/nat/nature/v645y2025i8081d10.1038_s41586-025-09255-w.html
9. Optica corporate member news, "XPANCEO presents six smart contact lens prototypes at GITEX Global 2025", 14 October 2025. https://www.optica.org/about/newsroom/corporate_member_news/2025/xpanceo_presents_six_smart_contact_lens_prototypes_at_gitex_global_2025/
10. Holz et al., "Subretinal Photovoltaic Implant to Restore Vision in Geographic Atrophy Due to AMD", *NEJM* 394(3), 2026, online 20 October 2025. PubMed 41124203. https://doi.org/10.1056/NEJMoa2501396
11. Beauchamp et al., "Dynamic Stimulation of Visual Cortex Produces Form Vision in Sighted and Blind Humans", *Cell* 181(4), 2020. PubMed 32413298. https://doi.org/10.1016/j.cell.2020.04.033
12. Card et al., "An Accurate and Rapidly Calibrating Speech Neuroprosthesis", *NEJM* 391(7), 2024. PubMed 39141853. https://doi.org/10.1056/NEJMoa2314132
13. Littlejohn et al., "A streaming brain-to-voice neuroprosthesis to restore naturalistic communication", *Nature Neuroscience* 28(4), 2025. PubMed 40164740. https://doi.org/10.1038/s41593-025-01905-6
14. Stanford Medicine news on Kunz et al., *Cell*, inner speech decoding, 15 August 2025. https://med.stanford.edu/news/all-news/2025/08/brain-computer-interface.html
15. MacRumors, "Watch brain-controlled iPad in action for the first time" (Synchron), 4 August 2025. https://www.macrumors.com/2025/08/04/watch-brain-controlled-ipad/
16. Niantic Spatial, GDC 2025 recap, 2 April 2025. https://nianticspatial.com/blog/gdc-2025-niantic-spatial-computing-ar-recap
17. Android Central, "Niantic goes geospatial", 30 May 2025. https://www.androidcentral.com/apps-software/niantic-spatial-geospatial-focus-digital-physical-fusion
18. UploadVR, "OpenXR spatial entities extensions", 17 June 2025. https://www.uploadvr.com/openxr-spatial-entities-extensions/
19. GovTech Singapore, "5 things to know about Virtual Singapore", 28 March 2017. https://www.tech.gov.sg/media/technews/5-things-to-know-about-virtual-singapore/
20. Google DeepMind, "Genie 3: a new frontier for world models", 5 August 2025. https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/
21. Apple Newsroom, "Introducing AirPods Pro 3", 9 September 2025. https://www.apple.com/newsroom/2025/09/introducing-airpods-pro-3-the-ultimate-audio-experience/
22. Lee et al., "A principal odor map unifies diverse tasks in olfactory perception", *Science* 381, 2023. PubMed 37651511. https://doi.org/10.1126/science.ade4401
23. Akdağ et al., "Measuring tactile sensitivity and mixed-reality-assisted exercise for carpal tunnel syndrome by ultrasound mid-air haptics", *Frontiers in Neuroscience* 18, 2024. PubMed 38312930. https://doi.org/10.3389/fnins.2024.1319965
24. Bao et al., "Peripheral focused ultrasound stimulation and its applications", *Frontiers in Neuroscience* 17, 2023 (review). PubMed 37123351. https://doi.org/10.3389/fnins.2023.1115946
25. Guinness World Records, "Texan night sky lit up with over 70,000 drones", October 2026 (shows 27 to 30 September 2026). https://www.guinnessworldrecords.com/news/commercial/2026/10/texan-night-sky-lit-up-with-over-70000-drones-during-record-breaking-aerial-performance
26. Youssef et al., "Accuracy of augmented reality-assisted pedicle screw placement: a systematic review", *European Spine Journal* 33(3), 2024. PubMed 38177834. https://doi.org/10.1007/s00586-023-08094-5
27. UploadVR, "Microsoft discontinuing HoloLens 2", 1 October 2024. https://www.uploadvr.com/microsoft-discontinuing-hololens-2/
28. Engadget, "Students used Meta's smart glasses to automatically dox strangers", 2 October 2024. https://www.engadget.com/wearables/students-used-metas-smart-glasses-to-automatically-dox-strangers-via-instagram-streams-170228496.html
29. Purdue University, "Pokémon Go may have cost us billions in damage" (Faccio and McConnell), November 2017. https://www.purdue.edu/research/features/stories/pokemon-go-may-have-cost-us-billions-in-damage-purdue-research
30. Hoffman, Girshick, Akeley, Banks, "Vergence-accommodation conflicts hinder visual performance and cause visual fatigue", *Journal of Vision* 8(3), 2008. PubMed 18484839. https://doi.org/10.1167/8.3.33
31. Allison and Palmisano, "Visual Factors in Cybersickness: A Literature Survey and Meta-Analysis", *Multisensory Research*, December 2025. PubMed 41389808. https://doi.org/10.1163/22134808-bja10181
32. Koch et al., "How much the eye tells the brain", *Current Biology* 16(14), 2006. PubMed 16860742. https://doi.org/10.1016/j.cub.2006.05.056
33. Zheng and Meister, "The unbearable slowness of being: Why do we live at 10 bits/s?", *Neuron* 113(2), 2025. PubMed 39694032. https://doi.org/10.1016/j.neuron.2024.11.008
34. Penner et al., "Perceptual Requirements for Low-Latency Head-Mounted Displays", arXiv 2603.15796, 16 March 2026. https://arxiv.org/abs/2603.15796
35. Electronic Design, Mike Housholder (xMEMS Labs), "AI glasses are running into a heat problem", 30 July 2026 (vendor commentary). https://www.electronicdesign.com/technologies/power/article/55394603/xmems-labs-ai-glasses-are-running-into-a-heat-problem
36. Zhao et al., "Theoretical efficiency limit of diffractive input couplers in augmented reality waveguides", arXiv 2401.06900, January 2024. https://arxiv.org/abs/2401.06900
37. Core77, "Hyper-Reality: a provocative glimpse into an augmented reality future" (Keiichi Matsuda's film), 19 May 2016. https://www.core77.com/posts/53185/Hyper-Reality-A-Provocative-Glimpse-into-an-Augmented-Reality-Future

Also relied on, not repeated: `docs/SCIENCE-FRONTIER-20261219.md` sections 2, 9 and 11 and its closing sections, and
their sources.
