# Decisions for Phase 1 (10 Dec 2026, supervisor, delegated by Desmic: "make decisions using your own discernment")

Answers to the reviewers' open questions. Desmic may overrule any; until then build on them.

- B1 (may wrong cost something?): yes, small and real. A wrong landing is flown back from. Failure stays cheap, never a
  game over. The anomaly flag is the other price, and it runs the other way: defying the Warden (reading his word as
  data, not obeying it) raises the flag; obeying him keeps it quiet. Corrected the same night; the first version had
  this backwards.
- B2 (puzzles out of the modal ring into the world?): yes, as the direction. Not in the current stop task; a later
  "world verbs" task moves them once the stops teach.
- B3 (jump and glide on foot?): not now. Revisit after the world reskin.
- C1 (how deep?): the behavioural level (what models do and why they fail) is the target, plus one honest correction
  of the count-table belief ("real models learn a net, not a table") at the end of the demo. No training arc yet.
- C2 (may the game test?): yes, diegetically: the lab runs an "eval" on Zip after each stop, on a real-chat-like
  screen, unhinted. It is a later task; leave a hook for it.
- C3 (knots around trust and provenance?): yes. The Warden's word arrives as quoted text (a sign, a note Zip reads).
  The defence is to treat it as read, not obeyed (quotes or a locked "first ring" of Zip's own rule). The Warden's
  own tactic becomes the true one: he floods the ring to push Zip's rule out (the many-shot shape).
- D1 (does telling the lab cost Zip?): yes. The anomaly flag climbs as Zip fixes things; Pim's line makes plain that
  three means archived ("Same as last time"). The demo ends on "Do I tell them?" with that price visible.
- D2 (voice Zip?): yes, about 15 key lines, his robot voice clearing as he learns. Spread over the TTS quota days.
- D3 (title joke): done ("evilmaxxing", P0-C).
- World (Desmic agreed 10 Dec): the world bible's twist holds. Matter is held up by being said; what nobody says frays
  to lattice; the attack drains the square's colour as its voices are taken; the Peal is the town saying itself
  again; the Warden is made of the Blank; his ship is the Eye (a white ring of lenses), not a bat.

## 11 December 2026 (Desmic, 02:02 IST)

- Zip's head vanes: option 3 of `authoring/concepts/out/01b-zip-vane-options-chatgpt-20261210.jpg` "works for now": two
  short flat fins at the temples, angled back like small sails, the left one folded at its tip. It is the base for Zip's
  redesign; the sheet's torso still reads like a dress, so the redesign keeps the bell torso shorter, with a clear gap of
  light above the legs.
- Image downloads: "download images all you want" (the original files of generated concept images, into the project
  with their prompts beside them).
- Ranks: "think and decide on the ranking system"; Desmic will comment after playing the whole game. Decided (supervisor):
  - **The goal stars set the letter**, because the goals are the learning: every star S, at least two thirds A, at least
    a third B, less C.
  - **Style lifts it one step and never past S.** Style is the misfires met at the stop (up to 3) plus its combos (up to
    the stop's room for them), as a share of that most; half or more lifts C to B, B to A, A to S.
  - **SSS needs every star and style at 0.8 or more.**
  - So style never stands in for a goal. Before, Chime Isle reached S with 2 of its 4 stars; now that run is A, and S
    needs 3 of 4 with style, or all 4. The rule is `src/kit/rank.ts`, its numbers `rankRule` in
    `src/worlds/first-words-loud.ts`; kittest has six cases and the flow test works the rank out again from the data.
  - Kept: the rank names (Stochastic Parrot to "AGI (announced twice)"), Zip's lines, the best rank kept per stop,
    the rank written on the stop's last stars banner with the stop's star tally.

## 12 December 2026

- **Zip keeps the bell as drawn.** Desmic, asked whether the concept's bell should be shorter or rounder: "Keep bell
  as drawn". And on 11 Dec: "zip is our main character, so we need it to be high quality and needs special care."
  The code-built Zip's short handbell (my 11 Dec review: "a handbell, not a dress") is therefore not the target.
- **How Zip gets his quality.** The rig stays (skeleton, clips, eyes of light, springs, nanite skin, the four forms,
  charms). What changes is where his shapes come from: a 1.5M-face sculpt made from our own three-view sheet in HY 3D
  Studio, split into parts, then cut, reduced to about 20,300 triangles and baked to one normal map in Blender
  (`public/characters/zip-sculpt-parts.glb`, task P1-Z4, behind `?zip=sculpt`). Robots need no weight painting: each
  part follows a bone or a blend along a chain, by the rig's own rule. The code-built Zip stays the default until
  Desmic approves the sculpt from real-GPU frames.
- **Mira and the other people go through the game's own character route, not Mixamo.** Mixamo's auto-rigger showed
  that the Studio's 12,400-triangle quad mesh bends well, but the game already has a shared 17-bone skeleton, CC0
  clips baked onto it and a face rig (docs/CHARACTER-PIPELINE.md, `authoring/characters/import_ai_character.py`).
  Next for Mira: that importer with her texture kept (it bakes to vertex colour today, too coarse for a hero at
  6,200 vertices) and a face that can act. Raw Mixamo files stay out of the repo, as before.
- **Hy3D's terms.** Desmic read them on 11 Dec: "Licence is permissive, their entire product is create assets for
  your game or project". I could not open the page myself. Provenance of each file is recorded beside it.
- **Blind run 50's order of work** (task P1-X): words back beside Zip when the phone is held sideways, the goal arrow
  neither flips nor points over a drop, the flight's stars say what earned them, the lab frame made one clear idea
  (a complaint in three runs).

### 12 December, morning: Desmic on controls, the interface and where the game is going

His words, to keep:
- Controls: "primary should be joystick type control for movements". The phone held sideways is the default
  ("Landscape mode or sideways"). So 844x390 is designed first and 393x760 kept working; tap-to-go is not the primary
  way to move.
- Zip's ears: "they are bunny ears and are expressive, I never said they are folded and never move". The bible's bent
  left ear is withdrawn (it was mine). The chest ring: "small chest ring looks fine".
- The interface: "what bothers me the most is HUD and text or info on screen, it is way too intrusive, also not
  appealing, all things should feel as part of the game where you never leave immersion, also text cards read as card
  you would see on a website and not in game, rework on that, make it so that we are living in game". He pointed at
  how GTA 6 and other new games show information.
- The mechanic: "core mechanics as autocomplete words is just a part of it, it was inspired by real LLMs we should
  work towards unveiling more of that mechanism by fun in game".
- The feeling: "game should feel magical like being dreamed out using words rn, later we can include drawings or
  paintings or image (using image gen and 3D model gens etc., or world models etc.)"; "imagine minecraft but with
  words, magical no limit, funny, fun, immersive, fun events, great characters, good music to engage us".
- Maths: "keep maths as side mission (I'll give you my ideation doc for this, cause understanding of AI requires a
  level of math and can be done in a fun visual way for some maths)".
- Order of work: "the order we are working in is good, so don't change that just keep things in mind".

What I decided from it:
- The interface is rebuilt on the rules in docs/IN-WORLD-INTERFACE.md (task P1-H): nothing on screen that is not
  part of the world or of the lab's own screen; words are the world's material, so speech is lettering in the air
  beside the speaker, not a card; what stays as controls fades unless a thumb is on it.
- P1-Y (the isle's notes) says how many notes, which and where through the boards' own lights and the Gate's arch,
  not a new chip; it measures the first minute's text and leaves its look to P1-H.
- Ear poses per feeling go into both Zips as data (P1-Z5).
- Each stop gets a line in a table of which part of a language model's working it lets the player touch, so the gaps
  show (not written yet).

### 12 December, 08:38: ears, Zip's forms, and sound in the dream

Desmic: "also later audios, later we can include audios, along side hand drawn paintings or images we can include,
let's make ears a bit longer, more like rabbit ear and expressive, also you may know it is one of the forms that zip
can take, and is made of nanobots, we have made it so that zip remembers more of it's abilities over time and it
unlocks in game for players to have fun".

What I decided from it:
- Ears: longer rabbit ears, about 24 cm root to tip, upright and a little apart at rest, on both Zips (P1-Z5). The
  worker shows three lengths in one frame so Desmic can say "that one"; 24 cm is used until he does.
- Zip's forms: the bible now says in his own entry what STATE.md recorded on 8 Nov: a body of nanobots, the
  rabbit-eared courier is his home form, and his abilities come back to him over time.
- What is true in the game today, plainly: four shifts exist (chest opens onto the engine, a hand becomes a cage of
  light, wings, a ball of signal light) and the story plays them at fixed moments. None is yet an ability the player
  is given and can use when she likes. That is a gap against Desmic's words, and it gets its own task after the
  interface (working name P1-A, "remembered abilities"): each stop ends with Zip remembering one thing he can do, the
  thing is useful in the stop that follows and fun everywhere else, and it is called up in the world (a gesture on
  Zip, never a button bar). First candidates, from what is already built: wings as a short glide off any ledge;
  signal as a dash along any lantern wire; the cage hand as a way to carry a loose word.
- The dream's materials, in order: words now; later drawings, paintings and images; later sound (a word or a tune the
  player gives becomes part of the world). Nothing is built for the later ones yet; the order of work is unchanged.

### 12 December, 08:41: a live speech engine

Desmic: "look at smaller LLMs or some models which may act as speech engine for our main character and important
side characters, such models are open source now, have a look at feasibility".

Desk research is in docs/LIVE-SPEECH-ENGINE-FEASIBILITY.md. My position: live speech on the device is feasible now;
a live writer is feasible on laptops and strong phones only; authored lines stay for the lesson, the story spine and
Zip's jokes, and a live layer is added beside them under a director written in ordinary code. Three small spikes are
proposed and none is started: they wait for Desmic's word on downloading model files to his PC and on whether a
rented GPU server is ever on the table.

### 12 December, 13:30: boss fights as duels of words

Desmic: "I have incredible idea about boss fights we can do, think Harry Potter but with words and no limit, a
magical battle based on current progression and skills unlocked, you speak into mic or type, create objects even
spells and fight the boss, boss also has these abilities".

Written up in docs/DUEL-OF-WORDS.md. My position: it is the world's own rule (matter is said into being) turned into
a fight, and the Warden having Zip's abilities is already the story's twist. Free words in, fair rules underneath: a
small model only reads what was said into a few fields; ordinary code decides its force from what the game has taught
(context, common and rare words, repetition, warmth, what Zip has remembered). The boss's likeliest next words show
above him, so reading the engine is the strategy. Voice, typing, or picking caught words. It comes after the
interface rework and the remembered-abilities task; nothing is built.

### 12 December, evening: boss fights, after Desmic played two prototypes

From his other chat (project doc claude/boss-fights-handoff-2026-12-12.md). His verdict: "say anything" (any attack,
any answer she can describe, settled by the properties of things) is more fun and leads; "make him say it" (steering
the boss's next word) is more of a puzzle and stays, with a tutorial and a progression; the final design mixes both.
The scope is infinite and is not a table of elements. docs/DUEL-OF-WORDS.md now leads with this. The order of work is
unchanged: camera, interface, remembered abilities, then a first fight.

