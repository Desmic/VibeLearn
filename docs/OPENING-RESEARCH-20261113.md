# Opening, tutorials, wonder, orientation: research for Bellweather (13 Nov 2026)

**25 December 2026 · Historical for the opening it proposes.** The findings from other games stand; the story is [here](THE-STORY.md).

Labels: **Source** = from a linked source (numbers refer to the list at the end). **Inference** = my reasoning or
general knowledge from playing these games, not a cited claim. Evidence quality is noted where it is weak.

## 1. What makes a great opening

**Findings**

- **The verb teaches the world.** Half-Life 2 starts with no weapon, no tutorial text and no cutscene; a guard knocks
  a can over and orders you to pick it up. One act teaches grabbing and throwing and tells you the society is
  oppressive and defiance costs something. **Source** [10]. This is the model for us: the first verb *is* the stake.
- **Put the player in the body of the one who matters.** Naughty Dog first planned to open as Joel and switched to
  Sarah because the night seen through a child's eyes was more frightening; warm soft light while bonding, then harsh
  light and long shadows as things go wrong; every moment must serve story, character or tension. **Source** [9].
  The player bonds *before* the loss by doing small ordinary things with the character (Sarah walks the house; the
  birthday watch). **Inference.**
- **Make the plateau first, and wall it.** Breath of the Wild's Great Plateau was built first as the test of the whole
  concept **Source** [3]; it is a cliff-walled miniature of the game: four shrines give the four runes, and the
  paraglider is the reward that lets you leave. **Source** [4]. The famous reveal (stepping out of the Shrine of
  Resurrection to the cliff edge, the whole land and the corrupted castle in view) puts the stake on the horizon
  in the first minute without a word. **Inference** (widely analysed; no primary designer quote found).
- **Landmarks are the narrator.** BotW's CEDEC talk: "triangle" landforms hide what lies behind them so the designers
  can surprise the player; towers were moved after heatmaps showed boredom. **Source** [5][6]. Outer Wilds' lead
  says the game never tells players what to do, but a visible landmark tells them where a path goes, and naming a
  destination too clearly spoils the discovery. **Source** [11].
- **Test whether players can retell the story.** Portal's team watched players rather than reading their reports,
  replaced a confusing force field with plain glass, and asked testers to retell the story afterwards; failing that
  meant the story wasn't landing. **Source** [12]. We can do exactly this in blind runs.
- **Ocarina of Time remake (verified).** Announced in 2026, released 5 November 2026 on Switch 2. **Source** [1][2].
  Opening structure kept (Navi, summoned to the Deku Tree, first get sword and shield), but: Kokiri houses now hold
  small activities (one Kokiri draws rupees in chalk and teaches a song about their values); rupees are more
  generous, so the shield errand is short; Navi interrupts far less and often speaks in passing speech bubbles;
  battle tips are opt-in. **Source** [2]. NPR's review notes the new cutscenes "can slow the game down" in the first
  hours. **Source** [13]. Lesson: even Nintendo's 2026 update moved *toward* our rules (barks in passing, help on
  request, activities in every house), and the one criticism is extra watching at the start.
- **Others (Inference, from play):** Journey shows the mountain in the first shot and never names it; Hollow Knight's
  King's Pass is wordless and teaches attack, jump and the fall into a ruined kingdom; Celeste's first screen is
  movement and its mountain is the stake; Hades makes the first death the tutorial and the story; Ori's prologue is
  mostly watched but short, tender and wordless, and it works because the loss is shown, not told. Genshin opens
  with a brief cinematic, then walks you on a beach with a companion who talks a lot; its opening is commonly
  criticised as slow. (Weak: no primary data.)
- **Drop-off data.** Poki (the largest web game portal) asks "can the player start having fun within ten seconds?",
  targets 65%+ "conversion to play" and 5+ minutes average play, and warns against long intros and dialogue-heavy
  tutorials. **Source** [14]. Google Play describes a "gorge" pattern where players leave minute by minute through the
  first five minutes, and calls the first ten minutes crucial. **Source** [15]. GameAnalytics' 2026 benchmarks put
  top-quartile mobile D1 retention just above 30% **Source** [16], i.e. most players never return. Web numbers are
  portal-specific and casual-skewed; treat them as direction, not targets.

**Our current opening, read from the story data** (`first-words-prologue.ts`, `first-words-story.ts`, `story.ts`):

| Time (approx.) | What happens | Player does |
|---|---|---|
| 0:00–0:20 | Dusk flyover of the Warden's engine; a lab log ("SIM-LAB // run v15", "objective: hang a lantern. everything else is unscripted.") and four narrator lines | watches (or Skip) |
| ~0:20 | rewind glitch to 06:40; crane shot down to Mira, "Zip! Up here!" | watches |
| | walk to Mira, talk; "Hang the lantern on the skiff for me?" **[Next]** | walk, tap |
| | take her word, say "lantern" (lantern rises; coil film ~3.6 s; toast "tutorial: calibrate courier · complete (+1 verb)") | 2 taps, then watches |
| | "Good. Your engine's tiny…" **[Next]**, beep **[choice]**, blink **[Next]**, "what's that noise?" **[Next]** | taps Next four times |
| | the attack film (~13 s of held beats), one "Shield Mira!" button, static, the spark flees | watches, one tap |

What it fails to establish (**Inference**, against the brief's world):

1. **The world's rule is told, then shown once, small.** "Once, there was a world made of words" is narration; the
   only proof before the attack is one lantern. Nobody else in town makes words real, so the player can't tell
   whether that is how the world works or Zip's quirk. The festival is never seen happening.
2. **Who Zip is and what he wants.** He is called a "courier" but delivers nothing; he has no want before the attack.
   An opening needs the hero to want something small that the villain then makes impossible.
3. **Why Mira matters.** She gives one errand and then four cards of observing him. There's no shared activity, no
   joke between them, no plan for the day. The bond is described rather than built.
4. **The stake and the villain's motive.** "Thinking, I allow. Talking, I don't" is the only motive, delivered
   mid-cutscene; the player doesn't yet know that talking (an engine) is what makes the world. The engine on the
   horizon is shown in the prologue at dusk, then never connected to the town's words before the attack.
5. **The lab frame undercuts the stake.** "everything else is unscripted" and the rewind tell an 18+ player
   nothing is at risk before anything is at risk. Keep the jokes; move them into Zip's mouth (**Inference**).
6. **Where the player only watches:** the prologue, the crane, the two short films, the four Next cards and the
   attack. In the first ~2.5 minutes the player makes about two meaningful inputs. That matches the tester's
   "mostly watching and tapping Next".

## 2. Tutorials as activities

**Findings**

- **Safe sandbox with a gate.** The Great Plateau: walled by cliffs; free order; each shrine is a self-contained room
  teaching one rune with a reason (a shrine is a reward on the map, not a lesson); the old man trades the paraglider
  for all four; the paraglider is both the gate key and the next verb. **Source** [4][3]. Tears of the Kingdom's
  Great Sky Island repeats the shape in the sky; its developers note sky islands placed to real scale looked like
  "specks of trash" from below and had to be enlarged to read. **Source** [7]. (I found no primary interview detail
  on the Sky Island tutorial itself.)
- **Errands with a reason in the world.** Ocarina's Kokiri Forest: you need a sword and shield because Mido blocks
  the path; the shield costs rupees, so you cut grass and explore houses; the sword is in a crawlspace that teaches
  crawling and the boulder dodge. **Source** [2] (structure) and **Inference** (details from play). The remake adds
  a tiny lesson per house. **Source** [2].
- **Optional life.** Cuccos (gather them, or anger them), korok seeds (a tiny secret under a rock, 900 of them),
  cooking (combine things you found; the pot is the reward), fishing (a calm, skill-based diversion). They make the
  place feel lived in and teach the same verbs with no stakes. BotW's own notes tie cooking to exploration
  ("scarcity can be good"). **Source** [5]. Our project already chose stray sparks as the korok equivalent.
- **The test is the teacher** (Portal, already in our progression design): the chamber can't be passed without the
  idea. **Source** [12] and `PROGRESSION-DESIGN.md`.

## 3. Beauty and wonder

**Findings**

- **Awe = vastness + a need to accommodate** (something too big or too new for your current picture of things), with
  beauty, threat, ability, virtue and the supernatural as its flavours. **Source** [17][18] (Keltner & Haidt 2003, and
  the Greater Good white paper). Practical reading: a vast thing seen, *and* it means something you didn't expect.
  Our brief already says the awe should come from what the game teaches; the research supports that pairing.
- **BotW art direction (CEDEC 2017):** a deliberate compromise between realism and symbolism; simplified distance
  like a painting omits detail; the view split into near, middle and far, each with its own technique (far:
  particles and simplified forms; middle: fog; near: light through obstructions); mountains and mist make the land
  feel larger; floating particles catch sunlight for a moist haze; looks-right beats physically correct; over 200
  parameters cut to about 50. **Source** [6].
- **Sky: Children of the Light** (mobile, in clouds): each realm is a time of day with its own palette (soft lavender
  dawn, bright midday, melancholy rain, a big burning red sun at dusk, quiet night); capes make every player readable
  and the silhouette suggests flight. **Source** [19]. A painterly style held across seasons. **Source** [20].
- **Journey and Gris:** Journey shows the destination from the first frame (**Inference**). Gris starts colourless
  and restores colour area by area as the heroine regains herself; its first areas are deliberately sparse and grow
  livelier. **Source** [21]. This is the closest model to "Zip's voice returns and the world lights up".
- **Painterly film:** Arcane's backgrounds are 3D sets with painting projected onto them, uneven hand lines, painterly
  brushes and softened detail away from the action, "as if they're beautiful paintings". **Source** [22].
  Spider-Verse's sequel used compositing nodes that turn 3D renders into painterly images to match concept art.
  **Source** [23]. Our painted-stroke filter is in this family.
- **The Last of Us light script:** warmth for bonding, hard light for loss. **Source** [9].
- **Cost on a mid-range phone browser (Inference, with our own numbers).** Our F15 holds ~89 fps on Medium
  (AGENTS.md). Cheap: fog and height fog in the material shader, gradient-map/LUT grading, vertex-shader wind,
  emissive glyphs, camera composition. Expensive on phones: extra full-screen passes (bloom chains, painterly
  filters, SSAO) because mobile GPUs pay per pixel per pass; very many transparent particles (overdraw); real-time
  shadows on many casters. Our rule (scale down, never a smaller design) still applies; measure with `#bench=1`.

## 4. Phone orientation

**Findings**

- **3D adventure games on phones are landscape.** Genshin Impact, Honkai Star Rail, Wuthering Waves and other
  open-world action games ship landscape-only on phones (**Inference**, well known, no single source). Sky shipped
  landscape and later tested an iPhone portrait mode in beta. **Source** [24] (weak: a walkthrough page).
- **Portrait is the norm for casual and web games.** Poki tells developers to design landscape on desktop and portrait
  on mobile. **Source** [14]. Colonist.io (a web board game) went portrait-first: over 92% of its mobile games were
  played in portrait; one-handed play; one layout halves bugs; it says 95% of mobile games are portrait-first.
  **Source** [25] (self-reported). These are casual, menu-driven games; the argument transfers weakly to a
  third-person 3D game where the view *is* the game.
- **Why landscape for us (Inference):** a third-person camera needs horizontal field of view to show the horizon
  isle, the engine and the next landmark at once; reveals and set pieces are composed wide; two-thumb control
  (stick plus camera/ring) fits landscape; in portrait the bubbles, the ring and the stick compete for a narrow
  strip, and our code already has to push portrait cameras back and up (`story.ts`, `aspect() < .8` cases).
- **What the web allows.** `screen.orientation.lock()` works on Chrome for Android (since 2014) and Firefox for
  Android (since Oct 2025); Safari on iOS does not support it; baseline status is "limited". **Source** [26].
  Locking is typically allowed only in fullscreen and must be requested from a user action; a sandboxed iframe needs
  `allow-orientation-lock`. **Source** [27]. In WebKit's thread, iPhone also lacked the element Fullscreen API that
  lock depends on (2023; recheck on current iOS). **Source** [28]. The manifest `orientation` member applies only to
  an installed web app and support varies. **Source** [27] (the page notes this from general knowledge; treat as
  weak).

## Recommendations for this game

### A. A new first five minutes (beat by beat)

Principles: first input within ten seconds; the first verb is the world's rule; build the bond by doing; the
threat on the horizon is seen, not narrated; the attack stays a surprise (Desmic, 8 Nov).

1. **0:00–0:20 Wake (the title is the world).** No narration. The title sits over the live morning: Zip asleep in a
   courier's mail basket on the outlook, the cloud sea and isles at three depths, and far off, faint, the dark net
   of the Warden's engine with thin threads of letters drifting toward it. "Tap to wake" (or any key) is Zip's eye
   opening. *Establishes:* place, scale, a quiet wrongness. *Hear:* wind, a distant bell, no music. *Data:* a
   `title` beat with a camera mark and a prompt; delete `PROLOGUE.narration`, `objective`, `rewindLine`.
2. **0:20–1:00 Catch the morning's words (move, look, absorb).** It is Lantern Morning: the bell garden's bells ring
   and words float up from the flowers. Mira, on the outlook steps with a net, is catching them too and losing. Her
   bark as Zip moves: "Bet I get more than you!" The player runs and taps words to pull them in (from range, the
   run 14 lesson). *Establishes:* words are things in this world; Mira is playful and competitive; Zip is quick.
   *Cut:* the crane, the "There you are!" card and its Next.
3. **1:00–1:45 Say it, it's real (the first cast).** The festival needs the skiff's lantern lit for today's first
   flight. Zip has "lantern" in his ring; cast it at the hook (existing film, keep it under 3 s). Nearby townsfolk
   cast their own morning words: the baker bot says "bread" and a loaf pops onto the sill, the bell-ringer bot says
   "ring". *Establishes:* this is how the whole world works, and machines are the ones who speak it. Keep one joke:
   Zip thinks "Is this… a tutorial?" *Cut:* the toast "calibrate courier · complete (+1 verb)" (a panel explaining
   what the player just saw).
4. **1:45–3:00 Finish my sentence (the bond, and the lesson's seed).** Mira's game with him, their ritual: she starts,
   he finishes. She says "Skiff, fly to…", the ring opens with her words in it and his gathered words beside it, and
   the player builds the end. Whatever the engine adds happens: "…the bakery" swings the skiff toward the bread; she
   laughs. Then the real one: "…Blossom Isle", and she says the want aloud: "Today you come with me. Couriers
   should see where the words go." Her beep and blink observations become barks *during* this game, not cards
   ("You beeped. You always beep first."). *Establishes:* Mira and Zip's friendship, Zip's want (to fly out with her),
   and next-word completion as something warm. *Cut:* the four Next cards `good`, `blink`, `look` (keep `beep` as a
   bark).
5. **3:00–4:15 The attack (playable).** Every word in the air turns and streams toward the horizon; the bell garden
   goes quiet; the Warden's ship rises over the outlook. Lines kept: "You beep. You blink. You think." Then the
   player's one action is a *cast*, not a button: the ring holds Mira's last word ("with") and the ones he caught;
   casting makes the dome (existing nanite shield). It holds, cracks, breaks. "Thinking, I allow. Talking, I
   don't." The beam tears the coil out; Zip's words scatter as sparks across town; Mira is taken. "Want her back?
   Come and get her, thinker." *Establishes:* the villain eats words, the motive is speech, the place he took her is
   the thing seen at 0:00. *Cut:* "Brave, too. Machines aren't brave." (fine but one line too many), the
   Gardener's "Everyone inside!" (keep the Neighbour's). Light: warm to hard and cool (the TLOU lesson).
6. **4:15–5:00 Try to shout (the loss in the player's hands).** The player opens the ring to call her name; the ring is
   empty and cracked; the cast comes out as static (`static` line). Then a spark of his voice wriggles in the
   flowers and flees: the chase begins. The engine on the horizon now glows brighter. *Establishes:* what is lost
   (voice, friend, the town's words) and the plan (get your voice back, follow her).

Lines cut or moved, in total: 4 narration lines, 2 lab lines, 4 Mira cards, 1 toast, 1–2 Warden/town barks. The
simulation jokes stay in Zip's thoughts (`sim`, `npc`, `mario`).

Build cost as data: the beats live in `FIRST_WORDS_L1.beats` and `dialogues`; new data needed is a `festival` block
(ambient words per townsperson and what each makes real), Mira's sentence game as a small station with a
`kit/ngram.ts` table, and the attack cast as a station whose every outcome is the shield. **Inference:** about the
size of one existing station plus timing work in `story.ts`.

### B. Tutorial activities for Bellweather (the plateau after the attack; the skiff is the gate)

After the attack the town is the walled sandbox: the skiff can't leave without a sentence, and the words for it are
held by townsfolk who each want something done. Free order; each teaches one verb; each ends with something made
real.

1. **The bell garden catch** (move, camera, absorb from range). The scattered sparks and words drift between flower
   beds on the wind; catch three before they settle. Already half built (the spark chase).
2. **The baker's order** (load and cast; wrong is funny). The baker bot's engine is cold and he can't finish his
   morning shout: "Fresh…". Zip completes it; "fresh bread" fills the sill, "fresh paint" splashes the baker. He trades
   "rise". Uses the Tripo baker concept already in progress.
3. **The bridge bells** (order matters). Four bells on the Old Bridge sound only when words are cast in an order the
   bell-ringer bot has heard before; the wrong order plays a funny tune. Rings the lantern line across the bridge and
   earns "toward".
4. **The lost letter on the roofs** (traversal and looking up). A courier's letter blew onto the rooftops; following
   its fluttering line teaches climbing or jumping (whatever Zip has) and reveals the second view of the engine.
   Reward: the word "Blossom" written on the letter.
5. **Word fishing off the outlook** (optional, calm). Cast a line into the cloud sea; rare words bite (lore, and words
   for side roads later: "knowledge is the key"). The town's fishing spot, also a place to watch the sky.
6. **Lantern moths** (optional cucco equivalent). Moths that carry single letters swarm when you rush them and settle
   on whoever stands still; collecting all of them spells a secret word. Stray sparks remain the korok seeds.

The gate: the skiff (exists). The paraglider equivalent: the sentence road itself, the next verb and the way out.

### C. The five highest-value beauty techniques for our look

1. **The earned reveal with a vast landmark.** Compose the outlook so that one step through the garden arch opens
   onto three depths: Bellweather near, the Blossom Isle middle, the Warden's engine and the ringed moon far. Silence,
   then one chime. Cheap (camera and placement). Ties awe to the stake.
2. **Colour returns with the voice (the Gris principle).** After the attack, Bellweather loses saturation and its
   words stop drifting; each coil relit restores a band of colour and the dream air. One grading uniform per tier.
   This makes the learning moment literally visible.
3. **Three-layer atmosphere (BotW's split).** Near: crisp, warm rims; middle: height fog tinted by `sky-mood`; far:
   the painted-stroke matte. On phones keep fog in the material shaders and drop the stroke pass first.
4. **One wind for everything.** A single wind field drives grass, bunting, Mira's scarf, pollen and the drifting
   letters, gusting at story beats (the words all turn toward the engine at the attack). Vertex shader, cheap.
5. **A colour script by beat, plus music restraint.** Morning lavender and gold for the bond, hard cool light for
   the attack, golden afternoon for the flight, dusk for the engine (Sky's realm palettes, TLOU's light). Music
   enters late and leaves for every reveal.

### D. Orientation: landscape-first, portrait tolerated

- **Recommendation:** design and compose for landscape on phones; keep portrait playable (never block the game);
  ask once, kindly.
- **Implementation outline:**
  1. Title screen: a "Play" button that, inside the tap, tries `document.documentElement.requestFullscreen()` then
     `screen.orientation.lock('landscape')`; catch every error and carry on (works on Android Chrome and Firefox).
  2. If still portrait after that (iOS, the claude.ai artifact iframe, or a rotation lock on the phone): one in-world
     hint on the title, Zip tilting his head sideways with "Turn me sideways, the sky's wider", dismissable, shown
     once per device (localStorage in try/catch). Listen to `screen.orientation` change events and `matchMedia
     ('(orientation: landscape)')`.
  3. A web app manifest with `"orientation": "landscape"` and `"display": "fullscreen"` for players who install it
     on Android (Render deploy; it won't apply inside the artifact).
  4. Landscape layout: stick and ring in thumb arcs, `env(safe-area-inset-left/right)` for notches, bubbles above
     characters; portrait keeps today's pushed-back cameras.
  5. Log orientation per session in playtests so the choice is measured, not assumed.
- **Risks:** the hosted artifact is an iframe and lock will almost certainly fail there (**Inference**: needs
  `allow-orientation-lock` and fullscreen permission we don't control); iOS can't lock at all; casual web players
  hold phones upright (Poki, Colonist); landscape Safari toolbars eat height (**Inference**); two thumbs are needed,
  so bus play one-handed is lost.

## Anti-patterns

- Narrating the world before the player can touch it; a title-card story the player can't fail to ignore.
- "Next" on a line that needs no answer; four cards in a row; a toast that names what just happened.
- A meta-frame ("it's a simulation, everything is unscripted") stated before the player cares.
- An attack where the hero's one action is a button that does nothing; a villain motive delivered only in cutscene.
- Blocking portrait with a full-screen "rotate your device" wall; calling `lock()` outside a user tap.
- Extra full-screen passes on phones for beauty that could live in materials.

## Sources

1. RPG Site, OoT remake announced: https://www.rpgsite.net/news/20641-the-legend-of-zelda-ocarina-of-time-remake-switch-2-exclusive-remake-trailer ; Zelda Universe, date and changes: https://zeldauniverse.net/2026/09/08/nintendo-reveals-ocarina-of-time-remake-trailer-and-release-date-for-the-switch-2/
2. VGC hands-on, OoT remake: https://www.videogameschronicle.com/features/after-two-hours-playing-the-legend-of-zelda-ocarina-of-time-remake-its-fired-a-hookshot-into-my-heart-again/
3. Nintendo Everything, GDC 2017 (Great Plateau made first): https://nintendoeverything.com/zelda-breath-of-the-wild-devs-on-starting-out-with-10-people-showing-miyamoto-the-2d-prototype-great-plateau-made-first-more/
4. Great Plateau: https://en.wikipedia.org/wiki/Great_Plateau
5. Game Developer, 5 lessons from BotW (GDC/CEDEC): https://gamedeveloper.com/design/5-design-lessons-learned-from-i-the-legend-of-zelda-breath-of-the-wild-i-
6. Famicast, CEDEC 2017 translated, part 5 (art and 3D): https://www.thefamicast.com/2017/12/part-5-art-and-implementation-of-3d.html
7. Nintendo, Ask the Developer TotK part 3: https://www.nintendo.com/sg/interview/totk/03.html
8. Zelda Universe, CEDEC world design (triangles, towers): https://zeldauniverse.net/2017/10/09/a-deep-dive-into-nintendos-development-of-breath-of-the-wild/
9. Naughty Dog, building the TLOU opening: https://www.naughtydog.com/blog/building_the_last_of_us_opening_scene
10. Game Developer, "Pick up that can": https://gamedeveloper.com/design/-quot-pick-up-that-can-quot-storytelling-in-half-life-2
11. Mobius Digital, The intentionality of wandering: https://www.mobiusdigitalgames.com/blog/the-intentionality-of-wandering
12. Game Developer, Best of GDC: secrets of Portal: https://www.gamedeveloper.com/game-platforms/best-of-gdc-the-secrets-of-i-portal-i-s-huge-success
13. NPR review, OoT remake: https://www.kuow.org/npr-news/2026-11-04/review-the-legend-of-zelda-ocarina-of-time-remake-is-superb-streamlined-and-safe
14. Poki best practices (via Defold docs): https://defold.com/extension-poki-sdk/best-practices
15. Google Play, the first ten minutes: https://medium.com/googleplaydev/why-the-first-ten-minutes-is-crucial-if-you-want-to-keep-players-coming-back-to-your-mobile-game-4a89031b6308
16. GameAnalytics 2026 benchmarks summary: https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game
17. Keltner & Haidt (2003), Approaching awe, Cognition and Emotion 17(2): https://doi.org/10.1080/02699930302297
18. Greater Good Science Center, The Science of Awe: https://ggsc.berkeley.edu/images/uploads/GGSC-JTF_White_Paper-Awe_FINAL.pdf
19. CGWorld, GDC 2020 "Art of Sky": https://cgworld.jp/feature/202008-gdcsky.html
20. 80.lv, art of Sky interview: https://80.lv/articles/interview-a-deep-dive-into-the-art-of-sky-children-of-the-light-with-thatgamecompany
21. Gris: https://en.wikipedia.org/wiki/Gris
22. 80.lv, Arcane backgrounds: https://80.lv/articles/arcane-artists-show-how-they-combine-traditional-art-3d-for-backgrounds
23. SIGGRAPH, Non-photorealistic compositing of the Spider-Verse: https://history.siggraph.org/learning/non-photorealistic-compositing-of-the-spider-verse-by-davignon-and-st-clair/
24. Sky iPhone portrait beta: https://game-solver.com/sky-children-of-the-light/beta-iphone-portrait-mode/
25. Colonist, portrait-first: https://blog.colonist.io/why-colonist-is-going-portrait-on-mobile
26. Web features explorer, orientation lock: https://web-platform-dx.github.io/web-features-explorer/features/screen-orientation-lock/
27. MDN, ScreenOrientation.lock(): https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock
28. WebKit bug 257695: https://bugs.webkit.org/show_bug.cgi?id=257695

## Summary (150 words)

Great openings teach the world through the first verb (Half-Life 2's can), bond the player by doing small things with
the character before the loss (The Last of Us), and show the stake on the horizon (BotW's reveal, Journey's
mountain). The 2026 Ocarina remake, released 5 November, moved toward barks in passing, opt-in help and small
activities per house. Ours starts with narration and a lab log, then four Next cards and a watched attack: about two
real inputs in 2.5 minutes. Proposal: wake into the live title; catch festival words with Mira; cast the lantern
while townsfolk make words real; a "finish my sentence" game that builds the bond and Zip's want; a playable attack
cast; static when he tries to shout. Six town activities with the skiff as gate. Beauty: earned reveal, colour
returning with the voice, three-layer atmosphere, one wind, colour script. Orientation: landscape-first, portrait
tolerated, lock where Android allows, one kind hint elsewhere.
