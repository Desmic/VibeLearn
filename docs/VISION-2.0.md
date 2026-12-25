# Bellweather — Vision 2.0

**25 December 2026 · Historical for story, cast and plan.** Desmic's tastes on this page still stand; for the rest read [the story](THE-STORY.md).

27 Nov 2026. The commentable copy is the claude.ai doc "Bellweather — Vision 2.0"
(https://claude.ai/artifact/WENVnCaSYn2Tb8xnfvAXqp). If the two differ, Desmic's comments there win. The full audits
behind this are in `docs/audit-20261127/` (R-story, R-mechanics, R-perf, R-graphics, R-feedback).

## North star

Bellweather is the flagship game of VibeLearn, a system that turns any subject into a game you would play for its own
sake. Its motto is *why grind? just play*.

- **The promise:** a game indistinguishable from a top game, where learning how language models work happens through
  play, not through lessons.
- **The audience:** 18+, mainly people in their early twenties who want real depth and fun, and a place to grow.
- **The feeling:** a beautiful dream. Beauty, wonder and awe are the game's biggest aspect, at the bar of Arcane:
  inspire, don't copy.
- **The feel:** Zelda BotW / TotK. Show, don't tell. Actions happen in the world, at the place they concern.
- **The system:** everything built here (art, kits, checks, lessons) is reused to generate the next game. Players will
  one day chat with the system to make their own.

## Desmic's direction and tastes

Every piece of feedback so far, grouped by theme, is in `docs/audit-20261127/R-feedback.md`, with dates and his exact
words. Where he changed his mind, the newer call stands. The patterns behind his taste:

- **Awe over polish.** Learning itself should be the spectacle.
- **Inspire, never copy.** Reuse proven work; don't clone it.
- **Never design down.** Every tier is High, scaled down. Never sacrifice the best for phones; tone a few things down
  for the phone experience instead (27 Nov).
- **Learning disguised as play.** Puzzles that test understanding; no forced failure.
- **In the world, not on the UI.** No bottom cards; prompts at the place.
- **Loud, joyful progress and humour.** DMC-style ranks, combo callouts, Zip's pop-culture and fourth-wall jokes.
- **No muddled openings.** Visuals plus narration.
- **Characters that feel alive and futuristic.** Zip is year-3000 nanotech with one home form.
- **No visible flaws, no wasted effort, no hand-offs.**
- **Systems thinking.** Every lesson feeds the generator.

## Where the game stands (27 Nov)

- **Built:** the demo runs from the title to the end of Stop 3:
  - the lab title;
  - the morning in Bellweather and Mira's sentence game (the moon gag);
  - the attack and the theft, then the spark chase;
  - the skiff court and the flight;
  - the Blossom Gate, Loom isle (tokens) and Chime isle (sampling and temperature);
  - the dusk ending card.

  Underneath is a reusable kit: a real n-gram engine with solvability proofs, the ladder, lane flight, cloud sea, way
  thread, painted post, townsfolk rig, voice, and a bench with GPU timers.
- **Testers:** blind runs 43–45 all scored 7/10, and the score has stopped moving. Every tester explained next-word
  prediction, the loop, context and tokens unprompted. The moon is where it clicks. What holds it back:
  - the opening: "I just tapped three buttons";
  - the calls: "felt random";
  - the Loom: four testers reasoned correctly and were marked wrong;
  - the later stops: "pick one of 4 buttons";
  - the ending: "I wanted to find Mira".
- **Measured:**
  - RTX 3060 High: 143–145 fps at 1280×720 @1. But at pixel ratio 1.5 it runs at **48 fps**, and contact AO takes
    10.6 of 19.8 ms on arch-reveal (9.3 of 19.3 ms on word-road), because it draws the scene three times.
  - Intel UHD Medium: a mean of ~49 fps.
  - Phones: not measured since 4 Oct.
  - Medium has no glow, anti-aliasing, AO or reflections, which breaks the scaled-down-High rule.
  - Voice: 123 lines, 72 with clips; the new opening is not voiced.

## Vision 2.0, pillar by pillar

### Graphics and atmosphere
- **Aim:** light and air do the work, not more objects:
  - coloured light that bleeds into the air;
  - a long, low sun with backlit blossom;
  - layered haze between the isles;
  - surfaces hand-painted at texel scale;
  - one colour script owned by the story, with a grade for each beat.
- **Today:**
  - The light is evenly bright.
  - The grade is saturated (1.26 after ACES).
  - Bloom fires only above 0.92.
  - Shadows are hard.
  - The game has four material images, and everything is lambertized.
- **Arrived when:** the 11 fixed views beat today's side by side, and blind testers say "beautiful" and "whoa"
  unprompted.

### Beauty and awe
- **Aim:** the sky is the hero. The cloud sea becomes volumetric, with silver linings, isle shadows and banks to fly
  through. Six designed set-pieces:
  1. The boot-up: the code rain turns to petals and the camera drops into the town at dawn.
  2. The arch reveal as a light event.
  3. Colour drains at the attack and returns with each repair.
  4. The dive through the sentence.
  5. A river of words pours off Loom Isle.
  6. The Peal's lantern wave and aurora at Chime.
- **Today:** Chime at dusk is the only frame called the prettiest. The word road is one beige wash.

### Story and the opening
- **Aim:** lead with the rule, the bond and the threat, before any chores:
  - a spoken word becomes a thing in the first seconds;
  - the player says words where they belong;
  - Zip is visibly the odd machine;
  - the tower is in frame and never named;
  - the shield moment waits for the player;
  - the Warden has a face;
  - Mira's marks are real lanterns;
  - the demo ends on her voice;
  - one sim joke per beat, in order.
- **Today:** the first goal has no "why"; the meta jokes come before the world; the shield was missed in 4 of 4 runs;
  the three stops follow one template; the opening is mostly unvoiced.
- **Arrived when:** a blind tester says, unprompted, what words do, why the Warden came, and what they want next.

### Mechanics
- **Aim:**
  - every power acts on the world, and every stop needs the one before;
  - the Loom and the Chime move onto Zip's ring and the ladder;
  - every call can be worked out from the world;
  - puzzles test the idea;
  - few confirmation taps.
- **Today:** separate consoles; 22–28 confirmation taps per run; the flight is mostly holding forward.
- **Arrived when:** under 8 confirmation taps per run, and at least 3 misfires described per tester.

### Learning progression
- **Aim:** from trivial to very engaging.
  - Calls are learned from the town's sayings.
  - Misfire cards carry the real-LLM fact at adult depth.
  - The powers follow the history of language models: n-grams, tokens, learning from reading, attention, vectors.
    Each upgrade turns an old failure into a success.
  - Stops 4–7: training and poisoning, instruction tuning, attention and embeddings, hallucination and retrieval,
    thinking aloud.
- **Today:**
  - **Taught by play:** prediction from counts, the loop, context, tokens and the window, sampling and temperature.
  - **Not yet taught:** training, attention, embeddings, hallucination.

### Feel
BotW-grade movement and camera:
- Zip framed over the shoulder;
- no poles through his head, no hedges to bump into, no camera behind trees;
- one prompt at a time, in the world;
- loud progress (ranks, power moves, combo callouts).

### Performance and tiers
- **Aim:**
  - High is the showcase at real laptop resolutions.
  - Every tier is High scaled down: the same colours, glow and kind of anti-aliasing, at lower resolution and sample
    counts.
  - No work goes on unseen pixels.
  - Players get a frame cap and a resolution slider.
  - Load time and heat are measured.
- **Arrived when:**
  - High holds 60+ fps at pixel ratio 1.5 on the RTX with the new beauty added;
  - Intel Medium holds 48+ fps with glow and anti-aliasing;
  - a phone soak test shows no throttling at 60 fps.

## The plan

Ranked by how much a player feels each item against the work it takes. Every item is checked on the running game and
the real GPUs, then followed by a blind play-test.

### Wave 1: building now (four Opus workers, one git worktree each)
| Work | What changes for the player | Check |
|---|---|---|
| Opening (task O) | A spoken word becomes a thing within seconds of waking; words are said at their place; the shield moment waits; the Warden gets a face; the bell-ringer bot; jokes in order, no idle nag | First made thing within 30 s; the shield cast in 3 of 3 blind runs |
| Readable calls and the Loom (task C) | The corpus is written on the town as sayings; guesses are sized by chance, with threads back to the sayings; the Loom shows its pieces, and the player marks the cuts on the rail | 2 of 3 blind runs call "Bellweather" right and say why |
| Performance (task P) | N8AO without transparency passes; no MSAA after the first pass; folk and leaves culled; bench load, soak and census; frame cap and resolution slider | RTX High at pixel ratio 1.5: 48 fps today, target 60+ |
| Light and air (task G) | AgX and a gentler grade; bloom that bleeds; a lower sun; soft shadows; height fog; less far smear; lantern light pools; all behind `look=1` | A/B of the 11 views on the RTX |

### Wave 2
- Medium as a scaled-down High (quarter-resolution glow, SMAA, half-resolution AO).
- The cloud sea skips hidden pixels.
- Voice the opening and add a voicecheck.
- Words as light glyphs.
- The colour drain and return.
- The arch-reveal light event; the Peal's lantern wave.
- Mira's marks; an ending on her voice.
- Stars with reasons and a Misfires journal.
- Fewer confirmation taps; stop cards become barks.
- Over-the-shoulder framing.

### Wave 3
- The Loom and the Chime on Zip's ring.
- Flying the fan (wind gates sized by chance).
- Zip's hero look.
- Painted surfaces (a trim sheet, decals, Blender bakes).
- Load pipeline (meshopt, KTX2, a bundled hosted build).
- Zelda-style town activities.

### For Fable (through Desmic)
1. A volumetric sky.
2. A temporal pipeline (TAA and upscaling).
3. "The Engine's Ascent": the power progression and the Stops 4–7 curriculum.

### Desmic's calls
- "Version 14" as the story spine: the title's archived build is the Warden. It is an offer; it will not be built
  unless he wants it.
- Phone numbers: he runs one benchmark link on the F15 and the S24 Ultra after Wave 1.

## How we work

- **Supervision:** the main session designs, briefs, reviews, checks on the real GPUs, merges and commits on the PC.
  Opus 5.5 workers build and test, up to four at once. Sonnet takes small jobs. Fable only through Desmic.
- **After a plan:** build straight away and report as each piece lands. Nothing is pushed or published unless asked.
- **Measure before and after**, on the same script and device: the RTX 3060 for High, the Intel UHD for Medium. Looks
  are judged on the 11 fixed views plus the opening.
- **Blind play-tests after big changes.** A complaint repeated in three runs becomes the next task.
- **Checks stay clean:** tsc, `npm run check` (4 known fixture lines), kittest, and the full flowcheck (176 checks).
  One game at a time; workers queue on `flock /tmp/claude-0/game.lock`.
- **Frontier research:** a scheduled task runs daily at 05:45 IST and writes briefs to the project's
  `claude/frontier/`. It pings only when something is notable. Each wave's briefs start from the latest brief.
- **Rules that stand:**
  - High is never made worse for phones, and lower tiers are High scaled down.
  - Show, don't tell; actions happen in the world.
  - Keep Zip's jokes.
  - Original content only.
  - Kit code stays game-agnostic.
  - Every lesson goes into the docs and memory.
