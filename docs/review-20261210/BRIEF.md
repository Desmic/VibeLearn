# Full review of Bellweather, 10 December 2026: brief for every reviewer

Read `/tmp/claude-0/briefs/ENV3.md` first. You review ONE axis (your launch message names it and gives your lock).
Desmic asked: "Review all the things, along all the axis like game direction, gameplay, learning progression, story,
graphics, optimizations etc., see what we can improve". Be a hard, specific, fair reviewer who has read the code and
looked at the game, not a summariser of the docs. The docs say what was intended; judge what is actually there.

## How to work
1. Read the docs listed in ENV3, quickly. Then spend most of your time in the code, the data and the running game.
2. Every finding needs evidence: `file:line`, a screenshot path you looked at, or a number you measured. Label anything
   you could not check as "not verified". Label opinions as opinions.
3. Compare with the best: name the game or technique that does this well and what exactly it does (web search is fine
   for facts about other games and techniques; cite the page).
4. Prefer fewer, deeper findings. Twelve real ones beat forty shallow ones.

## Report: write `/tmp/claude-0/review/<axis>.md` in this shape
- **Verdict:** one paragraph: where this axis stands against Desmic's bar, with a score out of 10 and what a 9 would be.
- **Keep:** what is strong and must survive any rebuild (short list, with evidence).
- **Findings, ranked by how much they hold the game back.** For each: what is wrong (evidence); why it matters to a
  player aged 18–25; the fix; **polish or rebuild**; size S (hours), M (a day), L (several days) for one Opus worker;
  what it depends on.
- **Quick wins:** things under two hours that visibly help.
- **Not verified / needs the RTX, a phone or human hands.**
- **Questions for Desmic** (only real ones, at most three).
Your final message to the supervisor: the verdict paragraph, the top five findings in one line each, and the report path.

## The axes

### A. World, art, graphics, animation, immersion (the owner's top concern)
Judge the look and the sense of place against "Arcane-level", "a beautiful dream" and "year 4000". Cover: the world's
composition and scale (do the town and the isles feel like places people live in, or like a level?), materials and
light, the painted post pass, sky, cloud sea, water, foliage, the year-4000 layer from task W, characters (models,
rigs, faces, how they move and idle; read `docs/CHARACTER-PIPELINE.md` and `authoring/`), the townsfolk as a living
crowd, effects when words come true, camera framing as cinematography, UI art, audio and music as immersion (read the
sound data; you cannot hear it, say so), and awe set-pieces (how many exist, what they are). List the ten things that
most break immersion. Say plainly which parts cannot reach the bar by tuning and need new assets (models, animation,
textures) and what those assets are, so an asset pipeline (image models for concepts, image-to-3D such as Hunyuan3D,
Mixamo for rigs and motion, Blender for finish) can be pointed at them. Use the RTX frames when they are there.

### B. Gameplay, mechanics, controls, camera, on-screen text
Inventory every verb and every choice the player has, per beat, from the code and data. Which choices are real (a wrong
choice is possible, costs something and teaches)? Where is the player held still, reading, or pressing the only button?
Minute-by-minute pacing of the first 20 minutes. The flights. Controls on touch and keyboard, the camera after K5, the
goal line, bubbles, prompts, stars, ranks, the journal: what is on screen at once (use the flow test screenshots and
`reading.txt`). Failure and retry. Difficulty curve. What would make the hands interesting (BotW/TotK: systems the
player combines), and which two or three mechanics would do most for depth without breaking the lesson.

### C. Learning progression
What does each stop actually teach, as built, and is it true of real language models (check the engine `src/kit/ngram.ts`,
the ladder, the stops' data, the 25 misfire cards and any facts against current knowledge; web search to confirm)?
Does the player predict, build or test, or only confirm? Where could a player finish a stop without the idea? Order and
gaps of concepts (tokens, context, sampling/temperature, attention, training data, prompt injection, hallucination,
alignment...) for someone who wants "in-depth education"; what evidence of learning the game records and whether it is
honest; transfer (does anything ask the player to use an idea in a new setting?). Propose the curriculum for the next
stops and a cheap automatic check that a stop teaches its rule (for example: turn the rule off and the scripted
solution must fail).

### D. Story, characters, dialogue, humour, voice
Read every line in the game's data (`src/worlds/*story*`, `*opening*`, `*voice*`, stops, misfires, loud, title) and the
v14 script. Judge the story as built: stakes, why the player should care in the first five minutes, each character's
want and voice, the Warden, Mira, Zip's jokes (which land, which are filler: list them), the lab frame, the ending.
Judge the v14 plan too: is it the right spine, what is weak in it, what would make it unforgettable (name the two or
three moments a player would retell). Show-don't-tell violations. Pop and internet culture: what would land with
people in their early twenties now without ageing badly. Voice coverage and direction. Give rewritten lines where you
criticise lines.

### E. Performance, loading, size
Measure, do not guess: build size by file type and the biggest files, what loads before first frame, time to
interactive in the harness, draw calls and render-target memory per bench view and tier (`bench=census`; the M2 and W
notes show how), shader count and compile stalls, per-frame allocations if you can see them, the cost centres in the
frame loop from reading `src/main.ts` and the kit. What scales with tier and what does not. The ten cheapest wins and
the three structural ones (for example texture compression, mesh merging and instancing, LOD, lazy loading by area,
WebGPU readiness in three.js). Software GL timings are not real: report counts and sizes, and list exactly what the
supervisor should time on the RTX and the Intel.

### F. Code health, tests, tools, and reuse for the game-making system
Size and shape of the code (`src/main.ts` and `src/story.ts` are very large: what should be split and how), the kit
boundary (what in `src/kit/` still knows this game; what in the game should be kit), data vs special cases, dead code
and stale switches, the test and probe suite (what a change can still break unnoticed; flaky or slow checks; note that
`npm run -s check` currently stops at the tool-listing check because of unlisted probe scripts and `tools/concept.py`),
docs that are stale or contradict each other, and how far this codebase is from "describe a subject, get a game of this
quality": what the generator would need (a world bible format, stop templates, asset slots, automatic checks).
Recommend the order of refactors that pays for itself.
