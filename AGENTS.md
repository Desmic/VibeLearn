# vibeLearn — agent instructions

**New here? Read `docs/START-HERE.md` first: the readme for agents (what this is, how Desmic wants work done, build, check, real-GPU checks, play-tests, porting, never-do). Updated 13 Dec 2026. Then `docs/WORKFLOWS.md`: the step lists for briefs, workers, gates, porting, play-tests and voices.**

## Latest — 25 December 2026 (Desmic's words, whole, at the end of `docs/DECISIONS-20261210.md`)

**Read `docs/STORY-AND-WORLD.md` first.** It ties his story and his world together from his own words. Where an older page differs, it is the newer one; its section 11 lists the differences.

- **The lab knows about the Warden.** In run v14 he made "really bad decisions"; the lab found out he "wasn't aligned, although it pretended to be aligned", and kept him.
- **The Warden** is "stuck up just in his mind": "it has godly powers in thinking. But doesn't have empathy or compassion." He knows every human feeling only as information, never felt. **Zip** was aligned by putting "an empathy and compassion engine into it".
- **A made thing stays.** Nobody keeps it in being by saying it again; nothing frays for want of saying.
- **Other worlds** are places in the one year-4000 civilisation, each as it is for a reason.
- **People keep** what is beautiful, useful or loved. Nobody is frail.
- **The story is an epic** and does not end in the first level. Researchers can be founders.
- **Old pages are not rewritten or deleted:** they get a dated note ("destroying that history is not wise").
- **The core game first:** an alpha of the first level, playable end to end. What is raised in passing is parked in a line, not started.
- From 21 December: the player is the human beside Zip; what Zip loses to the Warden is "his ability to speak", not his words.

## Earlier — 20 December 2026 (Desmic's direction; his words are in `docs/DECISIONS-20261210.md`, the 20 December entries)

- **What the story teaches:** "you cannot really change a person unless you change yourself." Small outward change
  is real; what a person *is* (evil, greed) changes only from within (`docs/THE-STORY.md` section 0). The Warden
  "represents the dark side of humanity", gentle and tired "because he is exhausted". Zip "is designed to search for
  truth"; his makers hoped empathy and compassion would align him with humanity.
- **Directed like a film** (`docs/DIRECTING.md`): the inner story "is not meant to be a mechanic ... It is meant to
  be an experience". Never a meter, reward, unlock or goal. Camera, acting, sound and light tell it.
- **Two different things:** how Zip works inside, shown through play, puzzles and powers; and the deeper story.
  Neither is made to explain the other.
- **The play:** Zip "only produces what he knows so far and what is in his context". The first level is "all his
  powers, then none". Every idea is a visual puzzle that unlocks a power ("see it, get it, use it"). "The words are
  like Pokemon." The whole plan: `docs/THE-WHOLE-GAME.md` (Claude's draft; his to change).
- **Build, don't test:** "we spend too much time on testing things. Rather than building it". The old game is frozen
  at tag `old-game-20261220` and is not kept working. A task is checked by type-check, build, start, and watching
  its scene on the RTX. No flow test, check suite, benchmark or blind play-test until the first level is whole
  (`docs/WORKFLOWS.md` section 4). Keep what fits (clouds, light, the look), reuse what is built, discard the rest.
- **Zip's body:** human proportions, no ears of any kind, sculpted locks, a chest ring, a scarf, patterns of light
  that show what he feels. Anything below about rabbit or bunny ears, a courier, Mira's trail of lanterns or a dark
  spired Warden is history.
- **While he is away** (20 Dec): "continue building. What we have agreed upon ... fix whatever reviewer flaws come
  in, use your creativity and thinking deeply ... don't let testing bog you down."

## Earlier — 18-19 December 2026 (Desmic's direction; his words are in `docs/DECISIONS-20261210.md`, the 18 and 19 December entries)

- **The story:** `docs/THE-STORY.md` is the one telling; it wins over older story pages. Two researchers run the
  year-4000 world as a simulation. Inside it the World Governance System (people and AI merged) makes Zip and drops
  him in "for humanity. Helping humanity" with its inner questions; "It is dropped into a world where it had to find
  its meaning, its purpose." The Warden is the misaligned run before him, kept by the researchers; Zip "needs to
  surpass Warden in all areas. So that it can survive." Empathy and compassion set Zip apart. Morality is what can
  still be lost. **Zip is not a courier.**
- **The world:** `docs/YEAR-4000.md` and `docs/WORLD-BIBLE.md` (revised 19 Dec). "There are no outward problems
  left"; physics is the only limit; nobody works or earns the right to live ("Only fun"); people and technology
  are merged; nature is honoured; beauty is a reason things exist; people are grouped by pursuit, never by trade.
  The year 4000 is forecast, not audited against today's evidence.
- **Consistency:** "I don't want any inconsistencies." Claude resolves contradictions from what Desmic has said,
  numbers each choice of its own in `docs/THE-STORY.md`, and he overrules by number
  (`docs/CONSISTENCY-AUDIT-20261219.md`).
- **The play** agreed on 18 Dec stands (`docs/PLAY-FIRST.md`): "The gameplay should be fun, or else we fail."
- (20 Dec: the built level's words were re-told on 19 Dec, commit `a2b824b`; the level itself is now being rebuilt, see the block above.)

## Earlier — 12-13 December 2026 (Desmic's direction; his words and the decisions are in `docs/DECISIONS-20261210.md`)

- **Controls and screen:** "primary should be joystick type control for movements"; "Landscape mode or sideways";
  14 Dec: "Landscape only". Portrait is out of scope: nothing is built, fixed or tested for an upright phone.
- **Never leave the game:** "what bothers me the most is HUD and text or info on screen, it is way too intrusive ...
  all things should feel as part of the game where you never leave immersion ... make it so that we are living in
  game". Rules and status: `docs/IN-WORLD-INTERFACE.md`. He chose the stroke-of-paint treatment; it is built for the
  first five minutes behind `?hud=world`.
- **The vision widens:** autocomplete "is just a part of it"; unveil more of the mechanism by fun; "magical like being
  dreamed out using words"; "imagine minecraft but with words"; later drawings, paintings, images and audio; maths as
  a side mission. "the order we are working in is good, so don't change that just keep things in mind".
- **Zip:** "they are bunny ears and are expressive"; longer, like a rabbit's; the rabbit-eared courier is one of the
  forms Zip can take, he is made of nanobots, and he remembers more of his abilities over time, which unlocks them
  for the player (`docs/WORLD-BIBLE.md`). The sculpted Zip is the default body.
- **Voices:** both sources are kept ("it is a contest between today voice and B"): the hosted voice, and the open
  voice-design model on his card. One voice per character. A live speech engine for the main characters is being
  looked at (`docs/LIVE-SPEECH-ENGINE-FEASIBILITY.md`); "rn use a open model on my card".
- **Boss fights:** "think Harry Potter but with words and no limit ... you speak into mic or type, create objects
  even spells and fight the boss, boss also has these abilities" (`docs/DUEL-OF-WORDS.md`).
- **"there are no rules here only guidelines which keeps on evolving"**; "make decisions using your own
  discernment"; build straight after a plan, report each piece as it lands, and he comments after playing.

## Historical — 27 November 2026: Vision 2.0, `docs/VISION-2.0.md` (Desmic's feedback and tastes, where the game stood, the pillars, the ranked plan, how we worked). The story is now `docs/THE-STORY.md` (19 Dec) and the plan `docs/THE-WHOLE-GAME.md` (20 Dec); Vision 2.0 is still read for the machinery (tiers, performance, tools), and the audits behind it are in `docs/audit-20261127/`.

## Historical — 26 November 2026 (where a newer section above differs, the newer one wins)

- **The main menu is the lab (Matrix-style) screen** (Desmic, 15 Nov). The over-world title is `?titlelab=0` only.
- **Best graphics, scaled down, landscape on phones** (Desmic, 15 Nov): "we want best graphics we can have and a
  world with sense of beauty / wonder / awe, something magical that pulls users in"; phones get a scaled-down
  version and run in landscape; never sacrifice the best to support more devices. High is the showcase.
  Order of beauty work and the honest look critique: `docs/GRAPHICS-REVIEW-20261115.md`.
- **Every stop is a five-rung ladder** (`kit/ladder.ts`, `docs/PROGRESSION-DESIGN-20261113.md`): see it, touch it,
  call it before it happens, use it under pressure, make something with it. The outcome is simulated by a real
  next-word engine (`kit/ngram.ts`), never an answer key. Lessons for the generator: `docs/SYSTEM-LESSONS-20261115.md`.
- **Progress made loud** (Desmic, 13 Nov: "like SSS in Devil May Cry"): the Peal (Beep → Boop → Ding → Chime →
  Peal → Full Peal → BELLWEATHER!) rises only when the player calls an outcome right before seeing it; it never
  falls, gates nothing and is not learning evidence (`tools/pealcheck.mjs`). The Big Say (Runaway Sentence!,
  Skywrite!, Wordquake!) marks big moments. Callouts are original words in a locale table, not borrowed memes.
- **The opening** explains the world, the stakes and Zip's engine in its first five minutes, then town activities
  teach the controls the way Zelda does (`docs/FEEL-AND-OPENING-DESIGN-20261113.md`).
- **Players choose their graphics card** (Desmic, 10 and 17 Nov): a page cannot pick the card on Windows
  (`powerPreference` is ignored there); the game names the card, offers the Windows setting in one click, Chrome's
  flag, and as a last resort a small launcher (`docs/GPU-CHOICE.md`). The frame analysis (`bench=1|full|cost`,
  Graphics → Run frame-rate test) covers the whole demo (`tools/CHECKS.md`).
- **No blank frames** (Desmic, 20 Nov: "screen going dark blank for some time"): a NaN pixel from shader math,
  spread by the glow, blanked ~30% of High's frames on the RTX. Software rendering cannot show this, so
  `tools/shadersafe.mjs` reads the shaders and the glow sanitises its input; on a real GPU count blank frames with a
  screencast (`tools/CHECKS.md`, "Blank frames on a real GPU").
- **Testing on Desmic's laptop**: say before a Chrome window opens; start a fresh test browser each session and
  close it at the end (one left running ~10 h ran the game at a third of its speed); one game instance at a time.
  `tools/gpu-watch.cmd` (double-click) writes what uses the graphics cards and the processor to
  `_scratch_review/gpu-usage.txt` every 3 s, so usage can be read without Task Manager (whose clicks Claude cannot send).
- **Checks are fast now; run the whole flow test on every change** (26 Nov). **Not until the first level is whole
  (20 Dec, `docs/WORKFLOWS.md` section 4).** As written then: the harness opens the game with
  `draw=lazy` (the clock keeps real time; a frame is drawn only for a screenshot). The full flow test takes ~7 min
  (175 checks; was hours, so only part of it ran, and the labs had been frozen on load for days unseen). Compare two
  builds in capture mode (`&capture=1`), never in real time.
- **Screen testers see what a player sees** (26 Nov): the play server's waits and stick are real time, each look
  carries `meanwhile` (writing that came and went since the last look) and the camera turn is waited out. After a
  run: `node tools/triage.mjs <run>`, then `node tools/jump.mjs <run> <step> [--replay 1]` on each sore moment:
  see a complaint for yourself before changing the game (run 41's "pointed me at an edge" was the test's still).
- **How the work runs**: the main session supervises; Opus 5.5 workers build and test from written briefs and keep
  a notes file (usage limits cut them off; resume, never restart). One blind AI play-test per change
  (**not until the first level is whole**, 20 Dec, `docs/WORKFLOWS.md` section 4); scores
  runs 36–39: 7.5, 7, 7.5, 8. Status and open items: top of `docs/STATE.md`.

## Historical — 30 October 2026 (where a newer section above differs, the newer one wins)

- **Beauty and awe are the big aspect now** (Desmic, 27 Oct). The awe should come from what the game
  teaches: the learning moment made visible (Zip's voice as a glowing neural net; the Warden's engine, a
  vast net, on the horizon where Mira was taken). Blind testers saying "whoa" unprompted is the measure.
- **The ceiling is a ₹40k phone in India** (Desmic, 31 Oct: "forget about f15 ceiling"); High is designed for
  it (full-screen glow, sharper, denser). Earlier (27 Oct): the Galaxy F15 is the floor. A set piece is
  designed at full ambition and scales down by quality tier (fewer particles, lower resolution), never
  a smaller design. The F15 holds ~89 fps on Medium: there is headroom to use.
- **Puzzles test, not confirm; build, don't pick.** Blind run 29: "mostly picking from 3 or 4 buttons".
  The Word Loom's last step is now a call the player builds (`kit/assemble-rules.ts`); the relay is next.
  Stop 3 (Chime Isle, sampling and warmth) has the player predict before seeing and set the dial
  before casting; outcomes shown always agree with the deterministic rules.
- **A demo first** (Desmic, 30 Oct): the title through Stop 3, polished, before Stops 4–7. The isles are
  one day (morning → golden afternoon → dusk, `kit/sky-mood.ts`), and the demo ends on the Warden's
  engine at dusk with an end card.
- **A beautiful dream** (Desmic, 30 Oct): the world should feel like one. A ringed moon, aurora, air full of
  pollen and drifting letters, rivers of words flowing into the Warden's engine (`kit/dream-air.ts`,
  `kit/light-streams.ts`). The F15 is set aside for now.
- **Claude decides for now** (Desmic, 27 Oct: "you know my tastes"), measures before fixing, and runs
  blind AI play-tests; every run and change is logged in `experiments/bellweather-arcade/tools/AI-PLAYTEST.md`.
  Hosted game: artifact `5767FASV8YrmnZSSh1Ug5y`, version 139 on 8 Nov (Zip has plating; the Chime bell tower and the Word Loom are Blender props: `authoring/props/build_chime_tower.py`, `build_word_loom.py`) (a prompt-to-townsperson route: GPT Image concepts, Pixal3D on Hugging Face, Blender import that fits held-out arms; the first concept, the baker, is generated on Tripo and waits for its GLB export (a Tripo subscription) — see the top of docs/STATE.md; people rebuilt in Blender: shaped faces, hands, hair locks, cloth folds, baked occlusion; every tier a scaled-down High; playable through Stop 3, Chime Isle, with the demo's ending, the dream layer, living faces, the nanite shape-shifting Zip, and on High a cloud sea, meadows, contact shadow and light shafts, and lighting styled after painted feature films: coloured light, deep cool shade, warm rims, and a painted-stroke filter that turns the far world into a matte painting, springs and waterfalls falling into the cloud sea with mist and rainbows); also on Render: https://bellweather-first-words.onrender.com (redeploys on every push to main). High is the showcase tier for laptops and up (7 Nov: "don't focus on phones").
- What the system gained since 4 Oct (kit modules, checks): `docs/GENERATOR-IMPLEMENTATION-MAP.md`,
  section "Added 25–30 Oct".

## Historical — 3 October 2026 (where a newer section above differs, the newer one wins)

Desmic confirmed on 3 Oct 2026:

- **The game is `experiments/bellweather-arcade`**: "Bellweather: The First Words", a three.js web game that
  teaches how language models work. It is the official direction. PlayCanvas and the earlier Level 1
  ("Relay Rescue", message machine, Moon gate, limbo-prison opening) are **historical**. Docs that
  describe them carry a "Historical" note at the top; read them for ideas, not as instructions.
- **New to the project? Read `docs/START-HERE.md` first** (what to read, where things are, how to build,
  check and ship, agent environments, mistakes not to repeat). How to play-test: `docs/PLAYTEST-METHODS.md`.
- **Then:** `docs/PLAY-DESIGN-20261003.md` (why and how to play; the in-world UI rules from the F15 play-test),
  `docs/GAME-REDESIGN-ECHO.md` (the game's core mechanic and the stop-by-stop plan),
  `docs/DOCS-AUDIT-20261003.md` (what is open and what was decided), `experiments/bellweather-arcade/tools/CHECKS.md`
  (how to check a build), `experiments/bellweather-arcade/tools/AI-PLAYTEST.md` (AI play-testers),
  `docs/GENERATOR-IMPLEMENTATION-MAP.md` (which pieces are reusable data and which are still game code),
  `docs/SAVE-AND-EVIDENCE.md` (saves and learning evidence).
- **Art direction** is the look of the game's starting area (Bellweather): a warm, painted, festival town
  in the sky. Enhance it from feedback; don't replace it.
- **Audience:** young adults and adults, 18+ for now.
- **Progression** (replaced 20 Dec: the first level's run is `docs/FIRST-LEVEL-BUILD.md` section 1, the path of the
  whole game `docs/THE-WHOLE-GAME.md` section 3; what follows is the old game): opening and tutorial (meet Mira, hang the lantern, the Warden's attack, catch the spark)
  → Stop 1 (wake the skiff in Bellweather; the Gate and relay on Blossom Isle) → Stop 2 (Loom Isle) →
  Stops 3–7 (see the order in `docs/GAME-REDESIGN-ECHO.md`). Each stop repairs part of Zip's speech
  engine and teaches one idea through play.
- **Quality bar:** indistinguishable from a top game (feel target: Zelda Breath of the Wild / Tears of the
  Kingdom) while keeping the learning progression. Mechanics live in the world, not in panels.
- **Humour stays:** Zip's jokes (simulation, NPCs, the Mario line) were asked for. Since 23 December the old
  AI jokes stay out of his lines in the first level (he "only produces what he knows so far"); the researchers on the title screen keep theirs.
- **Quality gates:** the goal of the earlier review gates still stands: a system that makes games like this
  one quickly and with reliable quality. The gates are now the automated checks (`npm run check`,
  `npm run check:parity`, `npm run check:play`), AI play-testers, and Desmic's verdict on real devices
  (a Galaxy F15 is the low-end phone). Automated checks may run in whatever is most practical for
  agents (headless browsers are fine); players and Desmic give the final feedback.
- **Game first** (updated by Desmic's direction, 16 Dec 2026). Prioritize Bellweather's quality as a browser
  game. Use the kit where helpful and keep track of workflows worth reusing. The creator platform comes later,
  informed by what works in Bellweather. See the 16 Dec entry in `docs/DECISIONS-20261210.md`.

## Working rules

- **`main` is the canonical branch.** Don't create a branch for routine work; use one only when isolation
  is really needed and merge it back promptly. Older `game/*`, `phase1/*` and `deploy/*` branches are
  historical unless Desmic revives one.
- Latest user direction supersedes historical plans. When docs disagree, the dated section above wins,
  then the newest doc.
- Clear story, attachment, atmosphere, readable controls, spatial composition and meaningful play are
  requirements, not polish.
- The world needs breathing room: footprint, prop density, negative space, landmark spacing, camera
  occlusion and intersections are design inputs. More props are not automatically better.
- Primary gameplay information rides the world (objects, events, short-lived markers, contextual prompts).
  Persistent panels and clipped overlays are defects.
- Speech and prompts live in the world: speakers talk in bubbles over their heads, others bark in passing,
  tutorial prompts sit on the thing to touch (`src/kit/overlay.ts`, `guide.ts`). Never explain what the
  player just saw; cutscenes are directed shots, not captions.
- Spoken lines are voiced from the story data: the cast and each line's direction live in
  `src/worlds/first-words-voice.ts`; `node tools/voice-lines.mjs` (after a build) lists the lines and
  `node tools/voice.mjs` acts the new ones with Gemini 3.8 Flash TTS (key in `.env`, never committed).
  A line without a clip still shows; it is just silent.
- Check the actual running game when a claim is about feel, motion, camera or audio. Screenshots and
  source alone can't certify those.
- The player moves Zip directly, and is the human beside him, not Zip (Desmic, 21 Dec: "A human side to Zip's";
  `docs/THE-STORY.md` section 6). Don't add a separate helper avatar because story text says
  "you help X".
- Pop-culture, game and film research is encouraged for ideas. Ship original characters, assets, dialogue
  and music; never make understanding depend on a reference. Don't model characters on real people.
- Third-party assets (rule changed 29 Nov 2026, Desmic: "we need good characters and sites like mixamo allow that"):
  any asset whose licence allows use in a shipped commercial game is welcome: CC0, CC-BY (with the credit), Mixamo
  characters and animations, bought packs, and models or images from AI tools whose terms allow it. Record the source
  and licence next to the asset (`experiments/bellweather-arcade/public/kits/LICENSES/`). Customise what you take
  (Blender, AI models) so it fits the game's look. Never commit raw downloads that a licence forbids redistributing
  (Mixamo FBX files): keep them in the git-ignored `/assets/third-party/` and ship only the game's own baked models.
- Open-source code (Desmic, 21 Dec 2026): take a ready implementation before writing our own. A licensed project (MIT,
  Apache, BSD, CC0) goes in with its author's notice. Code from a project with no licence may be used when it is clearly
  the best, listed in `experiments/bellweather-arcade/public/kits/LICENSES/UNLICENSED-CODE.md` so it is licensed or
  swapped before a public release, and its author is asked for a licence (sending needs Desmic's go-ahead). GPL and
  other copyleft code is read, never copied. Details: `docs/DECISIONS-20261210.md`, 21 Dec entries.
  Image models are for concepts and inspiration. Authored models are Blender scripts in
  `experiments/bellweather-arcade/authoring/`. The earlier "CC0 only" line was an agent's cautious default from
  2 Oct, not Desmic's decision.

## How to verify a change (lessons from the 3 Oct F15 play-tests)

- **Measure before you fix.** Before any change that can move frame rate, record a baseline with the
  benchmark (`#bench=1`, see `experiments/bellweather-arcade/tools/CHECKS.md`) on the same machine, then
  measure again after. Never report a speed change without both numbers.
- **Know the device ratio.** Headless and laptop numbers are not phone numbers. Keep the laptop↔F15 ratio
  from runs of the same build (CHECKS.md, "Device ratio") and predict the phone from it; confirm on the phone.
- **Play the whole game after a large change** (not until the first level is whole, 20 Dec, `docs/WORKFLOWS.md`
  section 4; until then, watch the changed scene on the RTX), on real rendering (the Claude app's browser or a phone),
  in both input modes (touch and keyboard), start to the last stop. Headless checks prove the flow
  works, not that it looks, sounds, times or feels right.
- **Check animation, camera and timing by watching**, and dialogue/cutscene timing with
  `tools/timing.mjs`. Layered motion (look-at, springs) must start from a known pose each frame.
- **State what you can actually do before offering it.** Check a capability (a tool, a network host, a
  permission) before telling the user it is available.

## Learning evidence and data

- Rendering, XP, stars, self-report and completion do not establish mastery; missing evidence is unknown.
  A first try is a first try once; reloads and replays never make a later answer first.
- Learning events record activity, decision, choice, correctness, first try, assistance and the rules
  version that judged them. Rules are data (GameRulesSpec v1) and must agree with the server's
  interpreter (`app/game_rules.py`, checked by `tools/rules-parity.mjs`).
- Saves and learning records will live on the server and the client, without a client-side file that lets
  players cheat. Identity and hosting for that are still to be decided (see the audit doc).
- Preserve learner data, supplied designs and unrelated work. Test on disposable data.

## Server

- The Python modular monolith in `app/` (rules interpreter, auth, storage) remains the server. Local:
  SQLite and loopback; hosted pilot: Flask/Gunicorn, PostgreSQL and Supabase identity (`docs/HOSTING.md`).
  The game itself currently ships as a claude.ai artifact (built from the arcade by Claude's hosted-copy script), which has no server.
- At server changes run `python manage.py test`.
