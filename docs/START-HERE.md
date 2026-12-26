# Start here: a readme for agents working in this repo

Start with the [project map](PROJECT-MAP.md) for Bellweather, the earlier Learning OS, the creator
platform, studio recovery, deployment and the 16 December evidence. Desmic's latest direction takes
precedence over any limits invented in older briefs. Aim for AAA quality and measure actual play.

Earlier guide, 13 December 2026. This page tells you what the project is, how Desmic wants work done, how to
build, check and look at the game, and the mistakes not to repeat. The step lists for getting work from an idea to
his PC (briefs, workers, gates, porting, play-tests, voices, what to write down) are in `docs/WORKFLOWS.md`. If it disagrees with a newer dated note in
`docs/STATE.md`, `docs/DECISIONS-20261210.md` or the pages named in section 1, the newer note wins; then fix this page.
(`docs/VISION-2.1.md` and `docs/VISION-2.0.md` are historical.)

**16 December 2026.** [Play Wind Garden](https://bellweather-wind-garden.vastperiwinkle17.chatgpt.site)
without signing in or run `experiments/bellweather-arcade/play-crossing.cmd` locally.
[Deployment history](WIND-GARDEN.md#where-bellweather-has-been-published) distinguishes the Claude
review artifact, the public Bellweather Render site and this separate public preview.
Desmic wants game previews to open directly without sign-in. Use public links by default when publishing them.

## 1. What this is

- **Bellweather comes first** (Desmic, 16 Dec 2026). Aim for a AAA-quality browser game people play for
  its own sake. Players discover how things work through choices and consequences, without explicit lessons.
  The longer-term VibeLearn platform will draw on successful workflows from this game so people can make
  games with words, voice, pictures or sketches. Course-based games are one possible use.
  See the 16 Dec entry in `docs/DECISIONS-20261210.md`.
- **The game** is *Bellweather: The First Words*, a three.js + TypeScript web game in
  `experiments/bellweather-arcade`. Zip is a new mind dropped into a floating city of the year 4000, where
  spoken words come true, to help humanity with its inner questions; he has to find his own meaning to be able to.
  The player is not Zip: they are the human beside him (Desmic, 21 Dec: "a supporting character in their own right. A
  human side to Zip's so that it can learn the ways of humanity"), whose words reach him and whose ways he learns
  (19 Dec 2026: `docs/THE-STORY.md` is the one telling; he is not a courier; the level's words agree since 22 Dec, and
  `docs/RESPECT-THE-PLAYER.md` is a sensibility for every line; nothing in it is a rule).
  Players find out how language models work by playing. His speech engine is a real next-word model
  (`src/kit/ngram.ts`), never an answer key. The frame: two researchers watching training run v15 of a simulated
  world; the Warden is the run before him, v14, who pretended to be aligned. The lab found out and kept him to measure Zip against, and Zip must surpass him to survive.
- **The bar:** indistinguishable from a top game (feel: Zelda BotW/TotK; beauty: Arcane), and the learning
  progression is kept. Audience 18+, mostly early twenties. Beauty, wonder and awe are the biggest aspect.
- **Owner:** Desmic. He reviews on his laptop (RTX 3060 Laptop GPU 6 GB plus an Intel UHD) and phones (Galaxy F15,
  S24 Ultra). Only his verdict accepts a build.
- **Where it stands and what's next:** the top of `docs/STATE.md` (newest first). The plan is
  `docs/THE-WHOLE-GAME.md`; what makes the first level whole is `docs/FIRST-LEVEL-BUILD.md`; the play is
  `docs/PLAY-FIRST.md` (its 20 December sections).

## 2. Read in this order (about 20 minutes)

0. The **"Now"** block at the top of `docs/STATE.md`, then `docs/WORKFLOWS.md`, then `docs/THE-STORY.md` (19 Dec:
   the story, the two realities, Zip, the Warden, the stake; it wins over older story pages; **since 25 December read `docs/STORY-AND-WORLD.md` before it**: the story and the world as one, from Desmic's own words, newer than THE-STORY on the Warden, the lab, the ending and how the world works underneath) and `docs/YEAR-4000.md` (the world). A short way in: `docs/FIRST-LEVEL-AT-A-GLANCE.md`. Then `docs/DIRECTING.md`
   (20 Dec: the story is told like a film, by camera, acting, sound and light; its inner side is never a mechanic). Then
   `docs/THE-WHOLE-GAME.md` (20 Dec, draft: the play, the learning path and the story laid out world by world). Then the newest entries of
   `docs/DECISIONS-20261210.md` (end of the file) and, since 10-12 Dec, `docs/WORLD-BIBLE.md` (the world, the cast,
   Zip's body; read its dated notes first) and `docs/IN-WORLD-INTERFACE.md` (everything on screen becomes part of the world).
1. (Historical for world and story since 20 Dec; read for the machinery only.) `docs/VISION-2.1.md` (29 Nov: which bars are met, the year-4000 world, the Warden as v14, the swarm craft, the
   plan and the decisions) and `docs/STORY-V14-SCRIPT.md` (the beats and lines). Then `docs/VISION-2.0.md`:
   Desmic's feedback and tastes, the pillars, how we work; 2.1 replaces its world, story, cast and craft parts.
   Its audits are in `docs/audit-20261127/` (story, mechanics, perf, graphics, feedback).
2. `docs/STATE.md`: the "Now" block, then the dated entries (within a dated section they run oldest to newest).
   `docs/DAILY-LOG.md` has one short summary per day since 7 Sep 2026 (newest first); add each day's entry at the end of
   the working day.
3. `AGENTS.md`: the dated direction (newest section first) and the standing rules.
4. `experiments/bellweather-arcade/tools/CHECKS.md`: every check, the benchmark, timing and voices.
5. `docs/PLAYTEST-METHODS.md` and the end of `experiments/bellweather-arcade/tools/AI-PLAYTEST.md`: how blind
   play-tests work, and what the latest testers and critics said.
6. As your task needs it, for the machinery and ideas only (their story, stops and openings are the old game's): `docs/PROGRESSION-DESIGN-20261113.md` (the ladder, the stops),
   `docs/FEEL-AND-OPENING-DESIGN-20261113.md`, `docs/GRAPHICS-REVIEW-20261115.md`,
   `docs/GAME-REDESIGN-ECHO.md`, `docs/TEST-CONTRACT.md`, `docs/QUALITY-SYSTEM.md`,
   `docs/GENERATOR-IMPLEMENTATION-MAP.md`, `docs/GPU-CHOICE.md`.

Docs with a **Historical** banner (PlayCanvas, "Relay Rescue", the Moon gate, the limbo prison) describe earlier
games. Mine them for ideas; never follow them as instructions. Finished worker notes live in
`experiments/bellweather-arcade/docs/tasks/TASK-*-NOTES-<date>.md`.

## 3. How Desmic wants work done

- **Rules carry a date and an owner.** A rule an agent wrote as a cautious default is not Desmic's decision; when a rule
  blocks the bar, raise it and change it (the "CC0 only" asset rule stood for two months this way).
- **Decide and extrapolate.** He has said "you know my tastes". Ask only when a choice is genuinely his and can't
  be undone; otherwise pick, say what you picked, and carry on. Build straight after a plan; report as each piece
  lands.
- **Measure before and after**, with the same script on the same machine. Never claim a speed or quality change
  without both numbers.
- **Verify on the running game**, and on the real GPU for anything about look, motion, camera or frame rate.
  Look at every screenshot you take. Say exactly what you verified and what you didn't.
- **Best graphics on High, scaled down per tier.** High is the showcase and never gets worse for phones' sake.
  Medium and Low are High drawn cheaper (same colours, glow and kind of anti-aliasing), not a different look.
  No automatic quality step-downs.
- **Live in the game (Desmic, 12 Dec).** "all things should feel as part of the game where you never leave immersion,
  also text cards read as card you would see on a website and not in game". Speech, goals, choices and counts are
  drawn in the world as paint and light, not as cards (`docs/IN-WORLD-INTERFACE.md`; the first
  level is played with `hud=world`, which `play-local.cmd` sets). The joystick is the primary way to move. **Landscape only** (14 Dec): design
  and test at 844x390, look at smaller and larger landscape screens and desktop; portrait is out of scope.
- **Where it is going (Desmic, 12 Dec).** Finishing sentences is one part of the mechanism; "we should work towards
  unveiling more of that mechanism by fun in game". The game "should feel magical like being dreamed out using
  words": "imagine minecraft but with words, magical no limit, funny, fun, immersive, fun events, great characters,
  good music". Maths is a side mission (his ideation document is to come). Boss fights are duels of words
  (`docs/DUEL-OF-WORDS.md`). The order of work does not change for these: keep them in mind.
- **Show, don't tell.** Actions happen in the world at the place they concern. Speech and prompts live in the
  world (bubbles over speakers, barks in passing, prompts on the thing to touch). No bottom cards or button
  lists where a world action can do. Never explain what the player just saw. Puzzles make the player build or
  predict, never just pick.
- **Zip is funny** (his answers to the Warden are jokes and things he does). The old AI jokes (simulation, NPCs, "Is this Mario?") stay out of Zip's lines in the first level, because a newly made mind "only produces what he knows so far" (Desmic, 20 Dec; settled by the supervisor on his leave, 23 Dec); the researchers on the title screen keep theirs. Original characters,
  dialogue and assets only. Third-party assets are welcome when their licence allows a shipped commercial game (CC0, CC-BY, Mixamo, bought packs, AI tools): record the licence, customise to our look, keep raw Mixamo files out of git (`AGENTS.md`). Nobody modelled on real people.
- **Reuse:** rules, art and story are data (`src/worlds/`) or game-agnostic kit code (`src/kit/`). `kitcheck`
  fails if a kit or system tool names game content.
- **Progress is loud** (DMC-style ranks, callouts), but rewards are not learning evidence: a first try counts
  once.
- **Model use:** Opus workers for real work, Sonnet for mechanical tasks. Many workers at once on the PC (Desmic, 23 Dec:
  "there is no limit on number of subagents we can use"); memory is the ceiling (section 8). Fable runs only
  through Desmic (briefs in `docs/fable-briefs/`). **Astra** (Desmic, 26 Dec): `docs/ASTRA-GUIDELINES.md`,
  guidelines that keep evolving: a whole job, one start, then leave it alone; prepare first; a small context.
- **Update the docs as you go:** `docs/WORKFLOWS.md` section 9 lists what is written where.

## 4. Where things are

```
AGENTS.md, docs/                       direction, rules, design and decisions (dated; newest wins)
docs/STATE.md                          what landed, what's running, what's open (newest at the top)
docs/WORKFLOWS.md, docs/briefs/        how work lands; the briefs given to workers, their template and environment
play-rtx.bat                           older launcher (localhost:8137); Desmic now uses the game folder's play-local.cmd
tools/diag/                            PC diagnostics (GPU, overlays, event log, instance count); see its README
app/, manage.py, tests/                Python server (rules interpreter, auth, storage); the game doesn't use it yet
experiments/bellweather-arcade/        THE GAME
  src/main.ts                          boot, renderer, camera, input, test hooks (window.__arcade, __vlDebug)
  The first level (film to lab):
  src/first-run.ts                     the run from the first word to the lab (src/story.ts still starts it)
  src/worlds/first-words-run.ts        DATA: where things stand, when the Warden comes, the scene's steps and shots
  src/city/play.ts                     the play: saying things into being, the loss, the open problems
  src/city/{trap,pieces,inward,seal,court}-place.ts   the Warden's shell, the arranging game, the pool, the seal, the court
  src/opening-film.ts, src/film/       the opening film
  src/court-scene.ts                   the court's people as film scenes: the morning and the Warden
  src/dream/                           the dream line and the crossing
  qa/                                  the defect ledger; see its README
  The old game (frozen 20 Dec at the tag old-game-20261220):
  src/story.ts                         its beats: opening, attack, stops, flights, ending
  src/worlds/{blossom,loom,chime}-isle.ts   its three isles (the first level's Gate stands on Blossom's)
  Shared:
  src/guide.ts                         goal line, way thread, bubbles, barks, prompts, stars
  src/worlds/*.ts                      DATA: story lines, stops, sayings, voice cast, flights, misfires, folk spots
  src/kit/*.ts                         REUSABLE: ngram, ladder, engine-holo, lane-flight, fan-gates, cloud-sea,
                                       painted post, finish, late-pass, framing, camera-class, voice, overlay, bench
  public/                              models (GLB), kits (+ LICENSES/), voice clips + clips.json pack
  authoring/                           Blender scripts that build the models
  tools/                               build, checks, harness, flowcheck, probes, play server, voice, triage
  play-local.cmd                       Desmic: double-click; rebuilds, serves 127.0.0.1:8062, opens Chrome on the RTX
  TASK-<X>-NOTES.md                    worker notes since 10 Dec, one per task (older ones in docs/tasks/)
```

## 5. Build, run, check (from `experiments/bellweather-arcade`)

**20 December 2026 (Desmic: "we spend too much time on testing things. Rather than building it"; "we were
simultaneously maintaining an old version of a game").** The old game is frozen at the git tag `old-game-20261220`
and is no longer kept working. Until the new first level is whole, a task is checked by compiling, building,
starting the game and watching its scene on the RTX; the flow test, the check suite and the benchmark below are
not run. See `docs/WORKFLOWS.md` section 4 and `docs/DIRECTING.md`.

```text
npm ci                                  # once; never `npm install` inside a shared worktree
node node_modules/typescript/bin/tsc --noEmit   # types (started directly; npx adds half a minute)
bash tools/build.sh                     # -> out/ (what every check uses; also packs voice into clips.json)
npm run -s check                        # every static check, one line each, a final count; must be 18 run, 18 passed
                                        #   (4 ✗ lines inside it are expected: the self-test and fixture trap puzzles,
                                        #   named in the summary; a different number fails). No baseline: red is red.
node tools/kittest.mjs                  # kit unit tests: 0 failures
node tools/flowcheck.mjs --input touch  # plays the whole demo headless: must be 0 failed (segments: --only a,b)
node tools/framing.mjs                  # camera probe: head crossings, lens distance, people over Zip, stuck time
node tools/flightprobe.mjs              # flights: choice on screen, decisions, rider in frame, drone fairness
node tools/speedrun.mjs --reading       # words to read and confirm taps per beat
node tools/triage.mjs <run> ; node tools/jump.mjs <run> <step>   # sore moments of a play-test, then restore one
```

- The harness draws lazily (a frame only for a screenshot), so checks are fast on a free machine. A full flowcheck
  takes about 9 minutes on a free cloud machine (13 Dec), longer beside other jobs.
- **Copying a build outside the repo for a run?** Symlink `node_modules` into the copy, or the flowcheck can't
  import `three` and the flight segments fail for no real reason.
- **Test URLs:** the first level's own later starts are `title=0&run=warden` (the Warden comes) and
  `title=0&run=gate` (the Gate), added to the address `play-local.cmd` opens (they need its `level=city`); both skip
  the film. A `beat=` address opens the old game's story instead;
  `quality=low|medium|high`; `adaptive=0`. The story needs its entry settings (copy `testEntry` from
  `tools/games/first-words.mjs`), or an old test scene loads.
- **A/B switches** (each turns one recent change off): `look=0` old light; `frame=0` no shoulder framing; `slide=0`
  old camera slide; `lookover=0` camera collides with low props again; `seaskip=0` cloud sea marches every pixel;
  `ao=`, `aohalf=`, `aosamples=`, `shafts=`, `paint=`, `fxaa=`, `finish=`, `glowscale=`; `voices=0` silent.
- **Benchmark:** `bench=1|full|cost|load|soak|show` (`benchstage=N`, `benchviews=a,b`; the census is part of every
  `1`/`full` row, there is no `bench=census`). Since 10 Dec it also stands on the isles (Blossom gate and meadow, Loom,
  Chime at dusk) and waits for each isle's dressing (`area ready after N s` / `NOT LOADED` in the row). Trust the
  GPU-timer column; frame times snap to refresh steps.
- **Voice** (two engines since 12 Dec, and rewording a voiced line silences it: `docs/WORKFLOWS.md` section 8):
  lines and their directions are data (`src/worlds/first-words-voice.ts`). `node tools/voice-lines.mjs`
  lists them after a build. `node tools/voice.mjs [--only <speaker>]` acts new lines with Gemini TTS (key in
  `.env`, never committed; the free tier allows about 10 requests a day per model).
  `node tools/voice.mjs --encode` where ffmpeg is. A line without a clip still shows, silent.

## 6. Looking at the game on real GPUs (Desmic's laptop)

**17 December, Desmic’s PC.** Use installed Google Chrome for RTX verification. Desmic confirmed this is the only browser currently set up for his RTX. Confirm the renderer in each run. The settings and measurement protocol below predate the current work. See the [telemetry audit](FLOATING-CITY.md#chrome-and-telemetry-audit) for the separate host issue and approval boundary.


- **Playwright on the PC** (`mcp__remote-devices__playwright__*`): its own browser runs on the Intel UHD. For the
  RTX, launch a second Chrome inside the snippet with
  `channel:'chrome', args:['--force_high_performance_gpu','--use-angle=d3d11','--ignore-gpu-blocklist']`, and serve
  the build with `page.route('http://gpu.test/**', …fulfill({path}))` from a review copy under `_scratch_review/rv/`.
  One call is limited to about 60 s. For longer runs add `--remote-debugging-port=9333`, reconnect with
  `connectOverCDP` in each call, re-register the route, and close with `Browser.close` at the end. `file://`
  doesn't work.
- **Whole probes on the RTX:** run any harness tool with `VL_GPU=1` (plus `VL_QUALITY=high VL_DPR=1.5`). It opens a
  real Chrome on the discrete GPU instead of software GL. It must run as a Windows process, because the PC sandbox
  shell can't start browsers.
- Desmic's local play link: `experiments\bellweather-arcade\play-local.cmd` (rebuilds with vite into `dist/`, serves
  `127.0.0.1:8062`, opens Chrome on the RTX in its own profile). The first level is played with `hud=world` (the paint interface);
  the launcher sets it. Other switches go on the end of the address: `&zip=code` (the code-built Zip), `&trail=0`.
- **Timing protocol (before any real-GPU number; 10 Dec: another job on the card gave a false 15 fps, the same pages read
  144 an hour later).** (1) Run `nvidia-smi` and record the memory in use and the load: near idle with the game closed, else
  close the other job or say so. (2) One fresh browser per measurement: a second page in the same browser is throttled.
  (3) Wait until the area has finished loading (the benchmark does it and says `area ready after N s`; by hand wait for
  `[kit] blossom isle dressed` plus 10 s). (4) `adaptive=0` only on a build with the finishing-chain fix (P0-A item 2): before
  it `adaptive=0`, `draw=lazy` and `capture=1` built the High post 1.5x too wide until a resize. Details: `tools/CHECKS.md`.
- **22 December (Desmic): two kinds of hold on the PC.** Two game windows at once for looking (stills, walks, does-it-work, sound capture: `VL_LOOK=1` or `node tools/lock.mjs look <who> -- <command>`); the game alone for anything timed (`tools/probes/README.md`, "Two kinds of hold"). Never a number from a look run.
- **One game instance at a time for anything timed.** In the cloud, wrap every command that opens a browser in
  `flock /tmp/claude-0/game.lock.<1|2|3> …`. On the PC, close the test Chrome you opened before you finish.

## 7. Blind play-tests and the critic

18 December 2026 · Use the [milestone procedure](WORKFLOWS.md#7-blind-play-test). Play the target build directly, then use a fresh-context player at a meaningful milestone. Keep questions and scoring criteria out of their brief. Capture and assess motion and audio where available.

The step list is `docs/WORKFLOWS.md` section 7; since December the play server interviews the tester itself.

- `node tools/playserver.mjs --port 77xx --root out --input touch|keyboard --viewport 844x390|1280x720
  --persona <p> --max <N> --out <dir> [--questions <file>]`, then give a fresh agent only: "cat the brief and
  follow it". Personas are in `tools/playtest/personas.json` (student, explorer, rarely, commuter, critic). The
  critic is a game director on a Game of the Year jury, with its own questions in
  `tools/playtest/critic-questions.md`.
- Never name the lesson, the intended answer or a feature in the persona or the questions. The server's leak guard
  refuses questions that use design words the tester hasn't met. Log every run in `tools/AI-PLAYTEST.md`.
- Prioritise recurring complaints and major blockers. Limit judgements to the evidence actually experienced. Measure frame rate separately.

## 8. How the work runs (supervisor and workers)

The step list, the gates and the rule about failing tests are `docs/WORKFLOWS.md` sections 3 and 4.

- The main session designs, briefs, reviews, merges and commits. Work happens in the one checkout on the PC, many
  workers (Opus) at once, each from a written brief that names the files it owns. Every changed line is marked
  `(task ID)`; each worker builds into one fixed copy under `_scratch_review/<task>/`; two windows may look at once;
  memory is the ceiling. The shared rules are `docs/briefs/SWARM-20261223.md`. Each worker keeps a
  `TASK-<X>-NOTES.md` (done, next, measurements) so a restart can resume it. Resume a stopped worker; never restart
  its task from scratch.
- Sessions restart often and kill background commands. Queue long runs as background jobs, poll their logs, and
  re-queue what was lost.
- Review before commit: read the report, look at the frames yourself and watch the changed scene on the RTX. The flow
  test waits until the first level is whole.
- **Historical (cloud copy, before 20 Dec):** each worker had its own git worktree and branch of the cloud copy, with
  at most two workers and one test run at once (two cores), and the full flowcheck ran on the merged build.

## 9. Committing and pushing

The step list is `docs/WORKFLOWS.md` section 5.

- The repo is on Desmic's PC at `E:\Projects\VibeLearn` (`main`, `core.autocrlf true`, CRLF in most files), and
  work happens there, in that one checkout.
- Keep each file's line endings. Check before writing; most sources are CRLF on the PC.
- **Delete only with Desmic's word**, asked for each clean-up, naming what and how much; never through a folder that
  links to `node_modules` or `public`. Keep one build copy per task.
- **Evidence is backed up to Desmic's Google Drive before it leaves the PC** (26 Dec; batches, the line's speed, the
  log: `docs/EVIDENCE-BACKUP.md`). Reviews, recordings and verdicts are never thrown away. **Cold evidence lives on
  drive D since 26 Dec** (`D:\VibeLearn-evidence\<the same path from the repo root>`; the old folder on E holds a
  `MOVED-TO-DRIVE-D.txt`): a cited path that is missing on E is there.
- Commit with the repo's existing author identity and the session's attribution lines. The supervisor pushes each
  reviewed landing to `main` and `dev` (Desmic, 23 Dec: "push at each landing"). Workers never commit or push.
  **Publishing still waits for his word:** the hosted demo on Render, and the hosted artifact "Bellweather Painted
  Study" (`5767FASV8YrmnZSSh1Ug5y`), which is republished only on request.
- **Historical (cloud copy, before 20 Dec):** work happened in a cloud copy and moved to the PC as a tarball in
  `_scratch_review\`. From there git could not remove its own lock files, so stale `.git/index.lock` or
  `.git/HEAD.lock` files were moved aside before and after each git command (`mv` to `.git/stale-…`), and the
  "unable to unlink tmp_obj" warnings were harmless.

## 10. Never do

- Commit `.env` or any key, or put Desmic's email anywhere public.
- Delete or overwrite learner data or unrelated work; test on disposable data.
- Run a timed measurement beside another game instance (22 Dec: two windows may share the card for looking only, `tools/probes/README.md`), or leave a test browser running (one left for ~10 h ran the game at a third of
  its speed).
- Work around a tool or network denial: report it instead.
- Read browser storage or chat data with diagnostics. `tools/diag` reads log folders only.
- Ship a lower tier as a different look, add a permanent HUD button for a world verb, or let a reward count as
  learning evidence.
