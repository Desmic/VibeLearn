# Raising the bar: what slows us, what the GPT-6.3 Astra builds show, and the new first area

**25 December 2026 · Desmic's words here stand; the plan under them is of 14 December.** Portals join places in the one year-4000 civilisation, not the lab's runs, and Mira goes with the Warden by her own act ([the story](THE-STORY.md)).

14 December 2026. Owner: Desmic. Written by Claude after his message of 05:10. Status: his direction is binding;
the plan under it is Claude's and is open to him line by line.

## His words (14 Dec, 05:10)

"can you look at bottlenecks, cause I feel like we are moving slow, also I feel like with gpt 6.3 astra released we
need to raise the bar, Anthropic as well will be releasing new model in response, so more capable models are coming,
look at Gpt 6.3 Astra game builds, it is almost AAA quality game in approx. 12 hours of work, so let the first area
of the game be a floating city, work on graphics, world design, objects, textures etc., but First Research on Gpt 6.3
Astra game builds, so we need to aim for AAA quality it feels like, also let warden use portals to jump worlds
(different levels or game area), also let players speak things into existence using mic or typing, think Minecraft
but with generative technologies of many kinds (text, audio, video, sketches etc.) to allow players to build worlds,
challenges come from puzzles and boss battles like previously discussed, think"

## 1. What the GPT-6.3 Astra builds are (read 14 Dec; sources at the end)

GPT-6.3 Astra came out on 11 December with a "persistent mode" that keeps one task running for up to 24 hours.
Within two days people had posted dozens of 3D games.

- **The "12 hours, almost AAA" one** is a futuristic city by @xikhar. It runs in Unreal Engine 5, with Blender for
  most models, Tripo (an AI 3D generator) for the characters and the fal platform for generated media. It is a
  video: nobody outside can play it. The article that reported it calls it "still a far cry from a fully fledged
  AAA video game" and says how much the person did is unclear. Much of its look is Unreal's own renderer.
- **The ones that can be played in a browser** are three.js, most in a single file of 9 to 15 MB, built in 50
  minutes to about 8 hours: a storm-hit city with zombies (80 models made by Blender Python scripts, 759,212
  triangles, 9.86 MB, 50 minutes), a gothic-cathedral action game (a knight with a 35-bone cape, under an hour),
  a beach-town open world (35 Blender-scripted models, one prompt and one follow-up), a 24-hour racing game with
  eight cars and eight circuits.
- **What none of them has:** a lesson, a story with voiced people, twenty minutes of play that strangers have been
  tested on, a phone tier. They are first slices that look strong in a 30-second clip. That is the part of the bar
  that moved: the look of a first slice, and how fast it is reached.

**How they are made** (the pattern across the posts, and what we take from it):

1. **One long run with a finish line, checkpoints and a budget**, not many small tasks.
2. **Models in batches by Blender Python**: 35 to 80 models from scripts in one run, exported to the browser game.
   The hard part reported is keeping scale, naming and transforms the same across the batch.
3. **A look loop the builder runs itself**: take the same few camera views, look at each, fix, repeat. One guide
   says it in a line: "Screenshot 5 camera positions in a headless browser and look at each one."
4. **A picture of the target first**: concept images, then work until the game's frames match them (the trick
   posted for GPT-6 Astra in September, and fal's concept-first pipeline now).
5. **AI 3D generators for characters** (Tripo), hand-scripted models for buildings and props.
6. **Several agents at once** on separate parts.
7. **Something the builder can check by itself** at every step (the game runs, the views render).

## 2. Our bottlenecks, with numbers

Counted from the repository since 10 December, and from this week's sessions.

1. **We polish, they build.** Of 303 commits that changed files, 139 touched the game, 104 touched only documents
   and 44 only tests and tools. The most edited file in the project is the flow test (64 edits), ahead of any
   game file. The last three days went to one interface (paint) in the first five minutes.
2. **Every landed piece pays about an hour of fixed cost**: 18 checks (about 5 minutes), the 426-check flow test
   twice (9 minutes each on two cores), two blind runs (8 minutes each), the port to the PC, five documents and two
   Project copies. A 50-minute Astra build would not fit inside our overhead for one change.
3. **Our measuring stick cannot see what you want most.** Thirteen blind runs (46 to 58) scored 6 or 7, whatever
   we changed. The AI testers cannot judge look, sound or feel, and Vision 2.1 makes their score of 8 the gate for
   any new area. So the gate holds new content back while measuring something else.
4. **The look is made in the wrong place.** Worlds are built in code on a cloud machine with no graphics card and
   looked at through a software renderer; your RTX 3060 and Blender are used for one character and for 60-second
   looks. The Astra builds make 35 to 80 Blender models in a run.
5. **One line of work.** One worker at a time on the game, in a fixed order, with briefs sized to be safe
   ("painted lines hold longer") instead of sized to matter ("a district of the city").
6. **Two files hold most of the game** (`story.ts` 209 KB, `main.ts` 187 KB), so two workers collide.
7. **Small things wait on you** (seven open questions, two tests that no longer match the game), and Claude's own
   mistakes cost time (an hour on 14 Dec restoring `node_modules`).

## 3. What changes in how we work (Claude's decisions; overrule any)

1. **Two tracks at once**, each owning its own files: the **city** (look) and the **dream** (speaking things into
   existence). Interface polish stops except where a tester cannot go on.
2. **Runs sized like theirs:** one worker run is one district or one mechanic, with a finish line, checkpoints, a
   budget and its own look loop over fixed camera views.
3. **Gates by kind of change.** Look work behind a switch: type-check, the 18 checks, fixed-view sheets, numbers
   (triangles, draw calls, megabytes), then your RTX. No flow test or blind run until it becomes the default. Play
   work: as today, but the flow test once before the port, not per step.
4. **The gate for new areas becomes two-part:** the look judged by you on fixed views on your RTX, and one blind
   run per milestone for "can a stranger play it". The rule "no Stop 4 until 8" is suspended by your new order of
   work; say if you want it kept.
5. **One record, not five:** the Now block in `docs/STATE.md`, the play-test log, and a decision entry only when
   something is decided. The daily log is written once a day.
6. **Models by Blender Python in batches**, in the cloud (headless) and on your PC, to one scale, one palette and
   one naming scheme; AI 3D generation (Hy3D, 100 a day on your account) for people and hero objects.
7. **Stay in the browser on three.js.** Unreal would give the city clip sooner and lose phones, links and
   everything built. The target is a stylised, authored look (your "adult Arcane with our twist"), not photoreal.

## 4. Thinking it through

### The first area is a floating city

The world bible already says the town is larger than the court: terraces stepping down 20 to 80 m, six to ten
spires, ribbon bridges. Today those are flat cards. The city becomes real geometry, and the court becomes one
district of it: you arrive in a city, not a courtyard. First a slice at the bar (task C1): the four views a player
sees in the first three minutes, built until they hold up on the RTX. Then the districts one by one.

### The Warden jumps worlds by portal

- It answers "how do we get to other levels" with one image: a ring of his Blank opens, the other world is visible
  and moving inside it, and he takes Mira through.
- It fits the hidden story. He is the last training run; a portal is him stepping between the lab's environments.
  Pim and Gus can see it on their screen as a run leaving its sandbox.
- Each stop is a world of its own, so each can have its own rules, look and generative toy, and loads only when
  its portal opens. The skiff stays for travel inside a world.
- Zip learns to open them: saying a place well enough compiles a door to it. That is the reward for each stop.

### Speaking things into existence ("Minecraft with words")

The seed is in the game (say "bloom" at a bed and flowers come; `kit/utter.ts` and the `lab=utter` test area).
Three layers, each useful alone:

1. **Said from what he knows (instant, offline, phones too).** Type or speak; the words go through Zip's engine;
   a thing compiles from a catalogue of parts with modifiers (size, colour, material, number, float). An unknown
   word gives "the nearest thing I know", which is how embeddings work. Task D1.
2. **Composed (seconds, needs a language model).** Free text becomes a recipe of parts and behaviours ("a bridge
   of bells that rings when walked on"). Needs a small model behind our server or OpenRouter: your call on cost.
3. **Dreamed (minutes, generative).** A sketch appears at once and resolves into a generated model, texture,
   painting, sound or song (Hy3D, an image model, ACE Music). Needs a server, a budget and a filter on what may be
   asked for. Later: video and world models.

The lesson is the limit, not a lecture: how many words he can hold is the context window; words break into pieces
(tokens); a wild-or-safe dial is temperature; he can only make what he has read (the signs are his training data,
so exploring grows the vocabulary); a wrong but confident thing is a misfire. Puzzles ask for a thing he cannot
yet say; duels are two engines doing this against each other (`docs/DUEL-OF-WORDS.md`).

## 5. Order (changed by his message; his earlier "do not change the order" covered the list before it)

1. **C1: the city slice** (running): the first three minutes' four views as a real floating city, behind `?city=1`.
2. **D1: say anything, typed or spoken, from what Zip knows** (running), behind `?dream=1`.
3. **C2: the districts**, and the court's people and objects to the same bar; Mira and the folk as generated models.
4. **W1: the Warden's portal** in the attack: the ring, the live view through it, Mira taken through.
5. **D2: composed things** (needs his answer on the model and its cost). **B1: the first duel of words.**
6. From the old list, kept: a way-finder a new player can find in paint; the silent hosted lines; the stations.

## 6. His calls

1. Suspend "no new area until blind runs score 8" (section 3.4)? Claude has assumed yes.
2. A paid model for layer 2 (OpenRouter or the Gemini key already in `.env`), and a monthly ceiling.
3. Target pictures: three or four concept images of the city from GPT Image, which he prefers, would give the
   workers something to match. Claude will write the prompts if he wants to make them.
4. Still open from before: the two tests, the 121 MB folder, voices by ear, ear length.

## Sources (read 14 December 2026)

- wccftech, "OpenAI's GPT-6.3 Astra Helps Build Stunning Cyberpunk 2077-Like Game Demo In Just 12 Hours Using Unreal
  Engine 5": https://wccftech.com/openais-gpt-6-3-astra-helps-build-stunning-cyberpunk-2077-like-game-demo-in-just-12-hours-using-unreal-engine-5/
- vibegamer.io, "GPT-6.3 Astra 3D Games: 19 Games You Can Play in Your Browser": https://vibegamer.io/blog/gpt-astra-6-3-3d-games
- flowith-ai/awesome-gpt-6.3-astra, games: https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/main/cases/games.md
- OrcaRouter, "GPT-6.3 Astra's GTA Demo: 35 Blender Models, Two Prompts" (a vendor's reading):
  https://www.orcarouter.ai/blog/gpt-6-3-astra-gta-blender-demo
- NeilXbt on X, "How to Master GPT-6.3 Astra in 5 Projects" (the zombie city's numbers; the five-views rule):
  https://x.com/neil_xbt/status/2132115931803312192
- Anshu on X, 5 Sep (concept images first, then match the frames): https://x.com/anshuc/status/2096008083826725132
- The New Stack on the release and persistent mode: https://thenewstack.io/openai-gpt-6-3-astra
- Earlier here: `claude/frontier/2026-12-13.md`, item 2.
