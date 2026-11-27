# Desmic's feedback, direction and taste (input to Vision 2.0)

Sources: `audit/DESMIC.md` (project memory), repo docs (`docs/STATE.md`, `AGENTS.md`, `FEEL-AND-OPENING-DESIGN-20261113.md`, `PROGRESSION-DESIGN-20261113.md`, `GAME-REDESIGN-ECHO.md`). Conversation search was available; it returned no matches, so nothing was added from it. All dates are 2026. Quoted text is his words; unquoted lines are paraphrases of recorded feedback.

## 1. North star and audience
- "why grind? just play": turn a boring subject into an immersive game (motto, project description).
- An "eduGame / GameEdu" indistinguishable from a top game while keeping the learning progression (Oct).
- Feel target Zelda BotW/TotK: powers that act on the world in surprising ways, players discover what works (2 Oct).
- Mechanics must be fun and part of the world (Zip absorbing words from NPCs/world, the speech engine as a hologram) (Oct).
- Inspiring beauty and awe is "the big aspect" of the game (27 Oct).
- Audience 18+, mainly early 20s who need in-depth education but also fun and a place to grow; not aimed at 30+; hitting this caters to everyone interested in games (10 Oct).
- Platforms: phones, laptops and desktops; browsers on integrated graphics are expected, not a problem (Sept/Oct).
- Vision: a game-agnostic system that generates games like Bellweather; keep assets reusable; carry lessons from this game into the system for turning any concept, path, book or info into a game (4 Oct, 15 Nov).
- Bellweather is the flagship game; players will later chat with the system to create their own games; agent integrations are planned (4 Oct).
- The three.js Bellweather arcade game is the official direction (3 Oct).
- Demo: doesn't need the whole game, a good first one or two levels; leans toward including Chime Isle (Stop 3) (30 Oct). Title through Stop 3, polished, before Stops 4-7 (30 Oct).
- Carry lessons from the legacy critic system into the current one (4 Oct).

## 2. Art, beauty and atmosphere
- The world should feel like "a beautiful dream" (30 Oct). Focus on "beauty and awe" (30 Oct, 7 Nov).
- "arcane (league of legends series) type world, beautiful, awe inspiring, inspiring emotions": "the idea is to inspire and not copy" (7 Nov).
- "let's work on bringing the world alive, art style graphics etc. ... let's aim for the best" (7 Nov).
- "make water in this game nature like, water based wonder/awe inspiring scenes" (7 Nov).
- "better models can be made in blender" (7 Nov). "character models are also important, you can research on how to create high quality models for character also animations" (7 Nov).
- "character models are needed to inspire emotions/aliveness" (1 Nov): faces that blink, glance, emote.
- "we want best graphics we can have and a world with sense of beauty / wonder / awe, something magical that pulls users in" (15 Nov).
- The engine shown as an actual neural net with activations, not a meter (Oct); the awe should come from the learning moment made visible (27 Oct).
- Judge the world's art against 3-4 fixed camera views; the world should invite players to play and inhabit it (Sept).
- Efficient methods are fine (free animation/asset libraries, refined) if quality is not compromised (Oct).
- "don't reinvent the wheels": research what others built with Opus 5.5 / Fable 5 and reuse proven work (7 Nov).

## 3. Zip and characters
- "I think we can improve zip's model" (2 Nov); Zip "doesn't look like the pinnacle of technology/AI ... imagine robots in 1000 years" (2 Nov).
- "ideally, he'll be a nanobot tech, which can shape shift according to needs" (2 Nov).
- Zip is robotics and AI of the year 3000, able to shape-shift into anything; "the level we are in reflects how much the user knows and can use Zip": what grows is his capabilities, not his body (8 Nov; supersedes the 2 Nov plating idea, which was undone).
- One single home form (the rabbit-eared robot) that must appeal to a general audience; other shapes are temporary (8 Nov).
- Keep Zip's pop-culture and fourth-wall jokes; he reviews later and gives clear feedback (Oct).
- Voiced lines for immersion, Gemini TTS (Oct).
- Concept pictures from GPT Image ("I have gpt image, which is more advanced than flux") (7 Nov); free tiers (Colab, Hugging Face) are fine for generation (7 Nov); a fast <8 GB 3D-generation model he will name (2 Nov).
- "we can move temporarily from characters rn ... begin other tasks/goals" (8 Nov).

## 4. Story and opening
- Evil robots attack the sky islands and take Mira/friends; Zip's speech engine is stolen and restored part by part (speech wakes the flying ride to each island, another verse opens each island) (Oct).
- Chasing Mira is the bigger picture; after the engine repairs the game moves on to other challenges (9 Oct).
- Opening keeps the sim frame (Zip and player both know it is a simulation), the jokes and the setting; it must not give the attack away before it happens, must introduce the world, and needs a tutorial mission tied to the engine-powers progression (8 Nov).
- "the opening currently doesn't make any sense" (8 Nov, 16:45).
- "usually visuals + narration does the trick"; he judges the opening himself (1 Nov).
- The opening is "very lacklustre": it doesn't explain the world, setting or character stakes; wants Zelda-style (Ocarina, BotW) activities and tutorials after it (13 Nov, supersedes 8 Nov).
- The main menu is the Matrix-inspired lab screen; he noticed and objected when a different one appeared (15 Nov).
- The title carries vibes and jokes about the real world (AI race, tech space, humanity), not a setup needing a payoff (9 Oct).
- "why don't we have settings in main menu?" (7 Nov): menus must be discoverable.

## 5. Mechanics and learning
- The utterance mechanic (Zip says things into existence) is the core, introduced early; word order very important; the 3-word limit should feel like the engine's working memory; teach real AI/LLMs (5 Oct).
- Learning comes from puzzles and tasks cohesive with the story (Oct). Puzzles test understanding rather than confirm it (9 Oct). Show, don't tell (9 Oct).
- Forced failure as a rule is a bad idea; only case by case when story, progression or teaching how to play requires it (6 Oct, corrects 5 Oct).
- "now is the time to rethink game mechanics... is it the mechanics itself or game tutorial etc." (10 Nov). "I'm up for what best you can do, what we want is a magical experience, majestic... also pass info in the process" (10 Nov): redesign left to Claude's judgment.
- "consider progression in this, how great games progress from trivial to very engaging" (13 Nov).
- Make progress loud: DMC-style ranks ("like SSS in Devil May Cry"), power moves, combo callouts with music, pop-culture/internet slang for the masses (13 Nov).
- Parked: typing words; live 3D generation (5 Oct).
- Saves/learning data kept on server and client, with no cheatable client-side file (Oct).

## 6. Feel and interaction
- Interaction design is crucial: actions appear in-world at the relevant place, no bottom cards/buttons (Oct).
- Mobile uses taps and a joystick, not arrow buttons; desktop uses keys like E (Oct).
- Landscape is the best experience on phones (13 Nov, 15 Nov).
- Settings with Sound and Controls, not just Graphics (7 Nov).
- Fix movement and camera problems without waiting on his review (Oct).

## 7. Graphics tiers, phones and performance
- Phone targets: Galaxy F15 as floor and benchmark ("if that can run it we won't have any issues"), S24 Ultra as high end (Oct).
- 30 Oct: "I think it is fine" and the F15 set aside; 31 Oct: "forget about f15 ceiling", ceiling a Rs 40k phone; 7 Nov: "don't focus on phones ... scale down to meet some phones", designing around phones "will hurt the game" (supersedes 31 Oct and 27 Oct).
- 15 Nov: phones get a scaled-down version in landscape ("this way we support most devices"); never sacrifice the best to support more devices; High is the showcase.
- "every other graphics setting should be a scaled down version of high or highest not some different game with entirely different textures etc." (7 Nov).
- No automatic quality step-downs that hurt the demo (2 Nov).
- Prefers sharpness over frame rate; Medium resolution floor 0.8x-1x (4 Oct).
- In-game graphics settings so players can raise fidelity (Oct). "we have to let user easily use their desired gpu" (10 Nov, 17 Nov).
- "put optimizations in todo, do it later" (9 Nov); optimisations are in scope again (27 Nov, supersedes 9 Nov).
- Screen "going dark blank for some time" on the RTX (20 Nov): fixed (NaN in a shader); "we don't want this for users to see".
- The RTX 3060 laptop may be used for testing this game (9 Nov). Deployed on Render (7 Nov).

## 8. Process and how he wants Claude to work
- Run tests and benchmarks yourself instead of handing them to him; a hand-off answer was "lazy" (Nov).
- Update docs and memory with every piece of feedback so the system and future games learn.
- Answer his questions first before continuing work.
- Blind AI play-testers: never say what to look for; say it is a game played for the first time, then interview in depth (Oct). One blind run per version (5 Oct). Full play-test after big changes.
- Measure a baseline (e.g. fps) before performance fixes (Oct).
- Don't hold measured fixes for his review; fix and keep improving until he gives feedback (Oct). "you know my tastes" (27 Oct).
- "improve the testing bot and process... also debugging tools" (26 Nov).
- Opus 5.5 subagents do build and test work; the main model supervises and takes the hardest parts (10 Nov). Sonnet for trivial tasks; Fable only through him; a research agent watching new models, workflows and game builds (27 Nov).
- Watch for problems players would see (flicker, blank frames); make device checks easy for Claude to verify.
- One game instance at a time; say before opening Chrome on his laptop; he has 3 Chrome profiles (Oct/Nov).
- Verify what native computer use can do instead of assuming; Claude misreported it before (9 Oct).
- Remind him of open design decisions after approved fixes (9 Oct).

## Tastes: patterns behind the feedback
- Loves awe and beauty over polish alone: "beautiful dream", Arcane, "something magical that pulls users in", water wonder, 30 Oct, 7 Nov and 15 Nov; the neural-net-as-spectacle (Oct) makes learning itself the awe.
- Inspire, never copy: Arcane "inspire and not copy" (7 Nov); BotW feel (2 Oct); "don't reinvent the wheels" means reuse proven work, not clone it (7 Nov).
- Refuses to design down: "don't focus on phones" (7 Nov), tiers as scaled-down High (7 Nov), no auto step-downs (2 Nov), sharpness over fps (4 Oct), and "never sacrifice the best" (15 Nov).
- Wants learning disguised as play: show don't tell (9 Oct), puzzles that test (9 Oct), mechanics part of the world (Oct), forced failure rejected (6 Oct).
- Wants things in the world, not on UI: no bottom cards (Oct), actions at the place, settings discoverable (7 Nov), joystick and taps (Oct).
- Likes loud, joyful progress and humour: DMC SSS ranks (13 Nov), pop-culture and fourth-wall jokes (Oct), title jokes about the real world (9 Oct), pinned to a Zelda-like activity ladder (13 Nov).
- Dislikes muddled or flat openings: "doesn't make any sense" (8 Nov), "very lacklustre" (13 Nov), and objected to a swapped main menu (15 Nov); he prefers visuals plus narration (1 Nov).
- Wants characters to feel alive and futuristic: faces that emote (1 Nov), Zip as year-3000 nanites (2 Nov, 8 Nov), better Blender models (7 Nov).
- Dislikes handoffs and wasted effort: "lazy" (Nov), tests run by Claude, testing process improved (26 Nov), fix without waiting (Oct), reuse assets (Oct, 15 Nov).
- Dislikes visible technical flaws: blank frames, "we don't want this for users to see" (20 Nov), GPU reset errors (2 Nov), forcing players onto the wrong GPU (10 Nov).
- Thinks in systems: a generator for any subject (4 Oct, 15 Nov), lessons fed back into docs and memory (Nov), and frontier research agents (27 Nov).
