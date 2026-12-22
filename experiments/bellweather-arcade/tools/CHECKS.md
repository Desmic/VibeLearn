# Automated checks

## Finding a cause · 22 December 2026

Something looked, sounded or felt wrong, or a script says a wait or a walk failed. Before reading source, ask the game
(task DX1). Three commands, from this folder:

```text
node tools/wholerun.mjs --root <build>/out --out quality/<task>/whole-844 --size 844x390 [--from scene] [--to shell]
node tools/trace.mjs quality/<task>/whole-844/trace.json --around 234 --secs 6
node tools/trace.mjs quality/<task>/whole-844/trace.json --long-frames      (or --silent-lines, --repeats, --mismatch)
```

- **What happened then, and who asked for it?** Open the game with `&trace=1`; the page keeps its last 20,000 events in
  `__vlTrace` (`dump()`, `since(t)`, `around(t, secs)`, `last(secs)`, `clear()`). `&tracehud=1` as well draws the last six in a corner.
  Use a build from `tools/build.sh`: a vite build shortens the function names in "by".
- **Why can't he move?** `__vlDebug.held()` in any build, no switch needed; `held([x, z])` asks about walking that way. `says` is
  the answer in words, and `free` is true when nothing holds him or the camera.
- **The run stopped or timed out?** `log.txt` beside the stills has `why:` under every `NOT THERE` and `TIMEOUT`. A task that
  changes the level's route or timing updates `tools/wholerun.mjs`. New probes import `tools/probes/lib/player.mjs`.
- **Are these stills motion?** The player prints `FROZEN` when the game drew no new frame between them.

These find causes; they are not a check and nothing waits on them. The recorder itself costs time, so measure frame rate without it.

## Floating city · 18 December 2026

Run `node tools/city-check.mjs out chase recorded` and `node tools/city-check.mjs out chase silent`. Repeat with `bloom`, `lift`, `music`, `kite` and `canopy`. Explicit recorded mode requires the build’s voice manifest. Omitting the mode selects recorded timings when the manifest is present. The test loads the built cast and playback rules, simulates caption expiry and checks all four Warden lines for interruption. It never plays the clips. Chase also tests the post detour independently of the game’s segment check.

For local static staging, `node tools/stage-crossing.mjs <Vite output> <empty directory> city` selects the full level with the same defaults as `play-local.cmd dream`. Include the Vite build identity in `build.json`. Omitting `city` keeps the standalone Wind Garden defaults. Staging does not publish.

## Floating city · 17 December 2026

The chase check moves Mira’s hand at 20, 60 and 120 simulation steps per second with reduced motion on and off. It checks the transition between paper and swallow, direction toward Zip, shoulder and tail positions through each wingbeat, and the end of the handoff. It uses a synthetic palm trajectory. The separate Mira checks exercise the story staging.

Run `node tools/city-textures.mjs out` to verify the generated city JPEG dimensions and estimate mip storage by tier. [Texture compression notes](../../../docs/CITY-TEXTURES.md) distinguish these estimates from GPU measurements.

Run `node tools/city-check.mjs out chase` against a module build for the school projections, wing clearance, bakery headroom and reduced motion. The six routes also check the school and shade during the attack and recovery, then test the individual lake triangles against the school bounds with 2 m of clearance. The box enclosing the entire curving lake contains empty sky and would give a false overlap. These projections omit foreground assets, postprocessing and the live camera controller.

**18 December, on the PC.** `npm run -s check` on build `b-88253f5dfd84` first gave 18 run, 16 passed. Fixed the same day: `city-check`, `city-textures`, `mira-check` and `stage-crossing` are now listed in `tools/checks.json` (`kitcheck` had failed on them); the runner starts the type check with `node node_modules/typescript/bin/tsc` (it could not start `npx` on Windows); `tools/build.sh` falls back to `python` when `python3` is the Windows Store stub. After the fixes `tsc` and `kitcheck` pass; the other 16 had passed on the same build.

See the [review by area](../../../docs/FLOATING-CITY.md) for evidence by version. The checks sample the beam against the projected pupil, verify cue scheduling and cover reload after the first and third bells. They exercise 38 phrase cases, every combination of saved route and remembered counter, the six simulated replies to the Warden, hand colours and pose during walking, reduced motion, voice cells, draft preservation and an uninterrupted greeting. Listen is optional. These checks cannot establish how the light looks or how the mix sounds in Chrome.

To audit a prepared build without changing the public recording list, run `node tools/voice-lines.mjs --root out --dest audit/lines.json --audit`. This compares the bundled bytes against the manifest and files and counts outstanding recordings. It does not render or upload audio.

On Desmic’s PC only installed Chrome is verified for the RTX. The harness option `VL_RTX_OFFLINE=1` requests installed Chrome, checks the reported GPU, blocks page networking and serves assets from files without a server. Explicit flags now override the manifest so `portal=1` selects the intended portal. This isolates page traffic only. The separate host telemetry incident is documented in the [audit](../../../docs/FLOATING-CITY.md#chrome-and-telemetry-audit). Keep the denied connection blocked.

Use a compiled module build with Three.js and the vendor folder available. Replace `out` below with the module build directory if necessary. A Vite bundle alone does not contain the importable modules.

```powershell
node tools/mira-check.mjs out
node tools/city-check.mjs out chase
node tools/city-check.mjs out bloom
node tools/city-check.mjs out music
node tools/city-check.mjs out lift
node tools/city-check.mjs out kite
node tools/city-check.mjs out canopy
```

The sky lake checks drive music, canopy and kite up the right bank and cut back at 60, 20 and 30 simulation steps per second respectively. Check time above the surface, ascent after launch, clean re-entry, sun direction and intensity, wake and spray state, camera clearance against the undeformed mesh and release of the geometry at landing. Canopy uses reduced motion. Chase, bloom and lift fly straight. The eased flight camera samples the other courier at the turn prompt and checks for visible fish after jumping. The tests also check passing distance, rider lean, retained foam while airborne, and cleanup after landing. The straight line must remain free of forced turns and fish. A simulation pass cannot verify GPU shader compilation, the audio mix or performance.

Each city test runs from waking through the Blossom landing. Chase stays in one scene. The other five routes rebuild from a saved first bell and check the verified landing save. Bloom and music take different threat orders. Music includes simulated speech cancellation, refusal and recognition. Music sends a signal by simulated speech, kite by Recall and canopy by typing with reduced motion. Check the incoming swallow and its five lights, its projected centre in three landscape frames and its departure from shot. Music also reloads mid-flight. Chase, bloom and lift keep the sound route. DOM, input, assets and guide are test doubles. The tests use no microphone, browser, renderer, network or existing user saves.

For the pending browser pass, use the flow harness below with `VL_FAREWELL=1`, `VL_EXTRA=&portal=1&city=1&hud=world&dream=1&simlife=1&level=city` and segments `title,meet,spark,skiff,flight`. Boarding now checks a transparent wall, prism, recalled bell, roots and the transition into flight. The harness can restart between segments. Confirm continuity separately on a fresh run.

## Mira’s departure · 17 December 2026

From the game directory, after compiling the modules, run `node tools/mira-check.mjs out` or pass the path to the equivalent build. This checks opacity, the flying letter, portal transitions with and without reaching, and chest input using simulated elements. No renderer or audio is involved.

For the full game route, set `VL_FAREWELL=1` and `VL_EXTRA=&portal=1&city=1&hud=world&dream=1&simlife=1` in the test process environment. Use `node tools/flowcheck.mjs --only title,meet,spark --input touch --viewport 844x390` against the rebuilt output. This exercises the unskipped trade, Reach and a real tap on the offscreen control. Without the flag the original Skip check runs. The new browser assertions still need a complete run.

## Fixed views

Headless checks run against a build of the game. They're a safety net. They don't
replace people playing for feel and fun.

The `views` segment of `flowcheck.mjs` records draw calls and triangles for each screenshot.
As of 16 December 2026 it checks that both counters returned positive integers. The earlier
400-draw cutoff was an agent assumption. Compare actual frame times, stutter, visual quality
and responsiveness during play on the target device. A valid counter alone says nothing about speed.

**The quality system (4 Oct):** every check writes the same report (`lib/report.mjs`, bound to
the build in `out/build.json`); `node tools/quality.mjs` gives one verdict per lane;
`node tools/affected.mjs` says which checks a change calls for; `checks.json` lists every check
with its lanes, scope, cost and what it proves (the list an agent or orchestrator reads);
`kitcheck.mjs` keeps the kit and system tools free of this game; `verdict.mjs` records a
person's verdict on a build. Why and how: `docs/QUALITY-SYSTEM.md`.

## The gate: `npm run -s check` (10 Dec 2026)

`npm run -s check` runs `tools/check-all.mjs`: every static check, one after the other, **none stopping the rest**, one line
per check and a final count (`check: 17 run, 17 passed, 0 FAILED; 4 ✗ lines are expected`). Exit 1 when any check fails.
Until 10 Dec it was one `&&` chain: the first red check (the tool listing) hid the nine after it, and "4 baseline ✗" in
worker notes let a real failure hide among the deliberate ones. Build first (`bash tools/build.sh`); `--only a,b` runs some,
`--list` names them, `--verbose` shows a failed check's whole output. Every check's full output is kept in
`quality/<build>/check-logs/<id>.log`.

**Expected failures.** Four lines in the output start with ✗ and are meant to: `rulecheck` and the fixture's `rulecheck` each
feed their engine a deliberately trapped puzzle (`selftest.trap`) and print "cannot be finished without a wrong answer" and
"SOFTLOCK: 1 reachable state(s) can never finish; e.g. after smash"; the check passes only when it catches the trap. The gate
lists these per check (`expect` in `check-all.mjs`), shows them as "expected", and fails a check whose ✗ lines differ in
number or text, so a new real ✗ cannot hide among them. Nothing else is a baseline: a worker's `npm run -s check` must end
with 0 FAILED.

**Where scripts live.** `tools/*.mjs` are the real tools; each is listed in `tools/checks.json` with its scope (`kitcheck`
fails on an unlisted one). Task-named one-offs live in `tools/probes/` (still start; each says in its first line what it
is; run them from the game folder as `node tools/probes/<name>`), the ones that no longer run in `tools/archive/` (kept as
written; see its README), asset-making scripts in `tools/assets/` (`concept.py`: concept images, reads a key from `.env`).
Nothing is loose in the game folder (`kitcheck` fails on a `.mjs`/`.py` there). `toolsyntax` parses `tools/`, `tools/lib/`
and `tools/probes/`.

| Check | What it does | Time |
| --- | --- | --- |
| `check-all.mjs` | The gate above: runs the 17 static checks (tsc, toolsyntax, storycheck, rulecheck, kitcheck, kittest, uttercheck, ngramcheck, laddercheck, pealcheck, shadersafe, tapsafe, blindcheck, the fixture's three, assetcheck) and prints the count. `npm run -s check`. | ~20 s |
| `kitcheck.mjs` | The kit imports nothing from the game; system code (kit, `lib/`, system-scope tools) names nothing from the game's world (manifest `nouns`, storage keys) outside comments; every tool is listed in `checks.json`; every escape in `quality/escapes.json` is generalized and caught by a listed check. In `npm run check`. | <1 s |
| `kittest.mjs` | Unit tests for pure kit rules on made-up cases (targeting: aimed beats near, lined-up things defer to priority; earned progress; paths round walls; build-from-parts rules: cost adds and subtracts, over the limit is wrong with its reason). In `npm run check`. | <1 s |
| `postsize.mjs` | The finishing chain's render targets are the canvas size, not the canvas times the pixel ratio again: loads the game at DPR 1.5, `adaptive=0`, and compares `__vlPost.ao.beautyRenderTarget.width` and `composer.renderTarget1.width` with the canvas, then resizes and expects no change (`--quality high|medium`). The same rule is a node test in `kittest.mjs`. Built from P0-A item 2 (10 Dec). | ~1 min |
| `flightprobe.mjs` | The flight between islands (kit lane flight) flown five ways: hands off, full speed, in pushes, by the goal arrow, and steering for each ring. Hands off flies only the rings on the lane line; steering catches all; pushes never loop off the lane (was 77 s to land). | ~5 min |
| `npm run check:fixture` | Runs the manifest, story, station, progress and rules checks and the intent generator on `fixtures/night-market`, a second, different game (data only): proof the checks aren't this game's. In `npm run check`. | ~2 s |
| `uttercheck.mjs` | Proves every place that asks the player to say a thing into existence (`kit/utter.ts`) is solvable from the words it offers, with more than one working phrasing and at least two ways to be wrong. In `npm run check`. | <1 s |
| `ngramcheck.mjs` | Proves every place in a next-word lab (`kit/ngram.ts`, `lab=ngram`) is solvable from what can be read there in any reading order, that its lesson can't be skipped, and that there is more than one wrong thing to say. In `npm run check`. | <1 s |
| `blindcheck.mjs` | The AI play-tester's brief and personas (`tools/playtest/`) say nothing about any game's design and nothing that primes a judgement; the interview leak guard (`tools/lib/leak.mjs`) refuses design and leading words on made-up cases. In `npm run check`. | <1 s |
| `moveprobe.mjs` | Walking under a thumb, measured from where the player stands (`--start`, `--close-at x,z;…`): a sidestep holds its line and doesn't turn the camera; a glancing push slides along an edge; the camera never sits inside the player's head with the body drawn. Built from blind testers' complaints (6 Oct). | ~3–10 min |
| `reachprobe.mjs` | Walks at each station's goal marker from eight sides, the way a player follows it, and checks the station's button shows where the walk stops: the Gate, the relay, the Word Loom. Also scans the town and Blossom Isle on a 0.2 m grid for body-wide strips to get wedged in, and for pockets: the game's own push from every walkable spot (0.25 m grid, 16 ways) that sticks across a 45° cone (run 23's tree-and-rock V; wall corners excepted; the town's are a warning for now). Built from blind runs 15–17.; also the Loom Isle mooring and the chime tower (Stop 3) | ~6 min |
| `camprobe.mjs` | The camera and getting about, measured: no glance at a goal already on screen; a goal behind: no swing, the arrow pulses; one glance at a goal off to the side; the goal arrow's turn holds while walking; back from a dialogue, the camera isn't pressed into Zip; with the goal behind a wall the arrow faces the way round; on a raised isle a tap walks Zip to where the finger met the ground; across town, how often the camera ends up pressed into Zip (under 7%). Built from runs 15–17 and Claude's computer-use play.; and that it never looks straight down at Zip from above (no view over 60°, tilted fully down); and, on Blossom Isle, that the lens never sits in a tree crown left drawn (run 23); and that, seen from Zip's head, the lens is never behind a wall (town spots against something, 8 headings; run 28) | ~18 min |
| `arrowwalk.mjs` | Getting about the way blind testers do: from five spots in the town, tap the goal arrow and hold forward 4 s at a time, until Mira is reached or ten pushes are spent. Reports pushes, taps and metres; `--compare 1` plays it again with the walk assist off (`&steer=0`). Built from run 26 ("I keep ending up back at the entrance"). | ~20 min |
| `playtest/compare.mjs` | Blind play-tests side by side, by how each idea came out (unprompted … missed), keep-playing score, steps, an optional on-screen tally. | <1 s |
| `utterlab.mjs` | Plays the utterance test area (`lab=utter`): wrong phrases fail visibly, right ones work; walks across the bridges it made. | ~6 min |
| `ngramlab.mjs` | Plays the next-word lab (`lab=ngram`): suggestions are what was read; a rare word is shown, not said; reading lifts a phrase to the top; "let it finish" says the favourite; walks across what it made; each speak shot pulls back rather than swinging round (measured in degrees); Zip names the link to language models at the end. | ~6 min |
| `quality.mjs` | The gate: reads every report for this build (`quality/<build>/`) and gives each lane pass / fail / warn / unresolved, never averaged; lists what would resolve each open lane. Exit 1 on a fail. | <1 s |
| `affected.mjs` | Changed files (git, or given) → the checks to run, with cost. | <1 s |
| `verdict.mjs` | A person's verdict on a build (`--lane feel --status pass|fail --by Desmic --note …`); the build id is in the pause menu. | — |
| `intent.mjs` | What the game means to communicate, generated from its data (for the AI play-tester's comparison step). | <1 s |
| `storycheck.mjs` | Validates the game manifest (`src/game.ts`), then checks story scripts, stations, rules specs and island entities in the build: ids, handlers, anchors, dialogue jumps, decisions the rules judge, content that must agree with the rules' answers; lines follow the house style. No browser. | ~1 s |
| `rulecheck.mjs` | Proves things about every puzzle from its rules data alone (GameRulesSpec): explores every reachable state with the game's own rules engine and checks it is **solvable**, can be won **without a wrong answer**, every decision its station declares has a **right and a wrong** answer, and there is **no softlock** (from every reachable state the goal can still be reached). Prints each puzzle's fewest-moves perfect run (the answer key). Self-tests on a trapped puzzle. In `npm run check`. | <1 s |
| `mixcheck.mjs` | Measures the real audio output (an analyser on the master bus): ambience 12–25 dB under the voices, music under them but heard, nothing clipping. Run after changing any sound level. | ~1 min |
| `assetcheck.mjs` | Reads every GLB the game ships and reports its phone cost (triangles, draw calls, materials, textures, size) against the budgets in `asset-budgets.json`. Over budget fails. No browser. | <1 s |
| `rules-parity.mjs` | Runs the same random action walks through the browser's rules engine and the server's (`app/game_rules.py`) and checks they agree. Needs Python. | ~10 s |
| `camwalk.mjs` | Walks the opening routes with the real follow camera and scores every half second (Zip on screen, view blocked, lens inside something, too close). | ~5 min |
| `replay.mjs` | Replays an AI play-test's actions in a fresh session and scores the camera after each step, so a reported moment can be reproduced. | a few minutes |
| `playserver.mjs` | The body of the AI play-tester: a game session an agent drives step by step, seeing only screenshots, text and buttons. Blind by default: the tester gets only the fixed brief (`GET /brief`); afterwards an interviewer agent, the only one that sees the intent, questions it through `/interview`, which refuses leaking questions before the reveal. Writes a play log, a trace, the interview and a report. See `AI-PLAYTEST.md`. | as long as the play, plus the interview |
| `lookdev.mjs` | Not a check: screenshots of the same fixed views of every place in the demo (title, opening, Blossom terrace, isle gate and relay, Loom, Chime, the flight) for before/after art comparisons. `VL_QUALITY=high` for the showcase tier; `--extra '&sea=0'` adds URL switches for a "before". | ~15 min |
| `seadev.mjs` | Not a check: a look-dev loop. Loads the game once in capture mode, then renders named shots (a forced mood, a fixed camera, optional uniforms, fog scale, grade) from a JSON list; `--frag` re-injects a material's fragment shader from disk between shots, to iterate without rebuilding. | ~1 min a load |
| `flowcheck.mjs` | Plays the whole game the intended way: title → Mira → attack → spark → absorb words + hologram engine at the skiff → flight → gate → relay → Loom Isle (Stop 2) → save and Continue → the stray sparks (each walked to and taken) → fixed camera views. Checks checkpoints, first-try logging, stars, and that nothing errors. `--input touch` plays as a phone (taps on prompts, tap-anywhere to read on, the thumb stick); `--input keyboard` as a laptop (E, Space, number keys, WASD/Shift, 1024×640); default `mouse` clicks. Touch and keyboard add a `controls` segment (stick tilt/jog, Shift-walk, which controls show).; the opening shows the Warden's engine on the horizon; Stop 3 (Chime Isle): the mooring reached on foot, the hop flown, the chime tower played with wrong first tries (sampling shown, cold five times, the lock and the bard) and its evidence; Chime Isle is at dusk (time of day by place, `kit/sky-mood`); the title's Settings opens Sound and Controls and keeps a volume; Mira's lantern on each isle (reached, her line plays from it, Zip answers); the demo's end after Stop 3 (the last lantern calls, its light streams to the Warden's tower, her voice, his turn in the window, "To be continued" and Zip's line; control back by itself; a skip ends it at once); Continue resumes on Chime Isle; faces live (Mira's mouth moves while she talks; Tavi is a body-kit person with a face). (`--only` runs that skip earlier stops fail `resume`: the save is verified against progress, so a jump straight to Chime Isle resumes where that progress really is.) | ~15 min |
| `playthrough.mjs` | Runs `flowcheck` as a phone, then as a laptop, then `timing`, one after another, and writes `index.html` linking each run's **contact sheet** (`sheet.html`: every screenshot, failures on top) and the timing log. The before-publishing check for big changes. | ~35 min |
| `breaker.mjs` | Plays like a mean tester and checks that the game's promises still hold (below). `--input touch` plays as a phone: rapid taps, thumb stick, the pause button. | ~15–20 min |
| `speedrun.mjs` | Walks the whole game the fastest correct way (learning stations played from their **rules alone** via `data-action` tags, `docs/TEST-CONTRACT.md`): a path planned over the game's own walkable ground (no teleports), every cutscene skipped, nothing read, every puzzle right first time. Times each checkpoint in game seconds (`pacing.json`). Fails if a goal can't be reached on foot, if a prompt never shows near its goal, if any learning station (from data) ends with no answers, or if a checkpoint is reached without the stations its progress spec requires. Notes, as warnings, places where the player must step around another prompt, and moves it had to look round for because the goal pointed elsewhere (a goal mustn't give a puzzle's answer away, so a player who knows what they still need explores). | ~6 min |

```
node tools/storycheck.mjs [--root out]
node tools/assetcheck.mjs [--root public] [--json]
node tools/rules-parity.mjs [--app ../../app] [--walks 300]
node tools/playserver.mjs --input touch --persona commuter [--intent utter --start '&lab=utter']   # tester: GET /brief; interviewer: GET /interview/brief
node tools/flowcheck.mjs [--input mouse|touch|keyboard] [--out flowcheck] [--only controls,title,meet,...] [--base URL] [--root out]
node tools/playthrough.mjs [--out playthrough] [--only touch,keyboard,timing]
node tools/breaker.mjs  [--input mouse|touch] [--out breaker] [--only oob,walls,mash,order,scum,pause,skip,resize,tamper,monkey] [--minutes 4] [--seed 1337]
node tools/speedrun.mjs [--input touch|keyboard] [--out speedrun] [--verbose]
```

Both write `report.md`, `report.json` and screenshots into `--out`, and exit with code 1
on a failure. They share `harness.mjs` (static server, headless browser sized for the input mode, helpers
that act the way the chosen player would — `press`, `card`, `act`, `stick` — report and contact
sheet).

## The promises the breaker checks

- **Zip stays in the world.** He's always on walkable ground and never falls through,
  whether he runs into every edge, taps far off the map or walks off the island.
- **Walls hold.** The hedge, the closed gate and the joins between them can't be passed.
- **Mashing doesn't double anything.** Rapid clicks on actions, cards and the satchel never
  give more than two notes, two cards or doubled decisions.
- **Order can't be broken.** Notes can't be taken before the satchel, the relay can't be
  used before the gate opens, and the skiff can't be woken before its beat.
- **First tries can't be faked.** A wrong answer followed by a reload and the right answer
  doesn't count as a first-try success (this protects the learning evidence).
- **Pause, restart and skip are safe.** Pausing inside the cutscene keeps the story going.
  "Restart" on the island keeps Zip on the island. Skipping the attack still saves the
  checkpoint.
- **A hand-edited save can't skip the learning.** Cases are generated from the progress spec:
  a save at the last checkpoint with no answers resumes where the record allows ("Wake the
  skiff"); one missing the last station resumes one checkpoint back. A broken save offers a new run. A *forged* learning record is still believed:
  that is a warning, because only progress signed on a server can stop it
  (`kit/progress.ts`, `worlds/first-words-progress.ts`).
- **Rotation works.** Turning the phone mid-puzzle keeps the relay console fully on screen.
- **Random play doesn't break anything.** Minutes of random taps, keys, buttons and pauses
  (including reloads that random clicks cause) never leave Zip stuck or the screen in a bad
  state.

## How it runs fast

Software rendering in a headless browser is slow, so the checks use the game's test hooks
rather than real-time input for long movements. `__arcade.simulate(seconds, { keys | walkTo })`
runs the game's own update in fixed 50 ms steps without drawing. `__arcade.walkable(x, z)`
answers whether a spot is walkable. `__vlStory.debug*` reads story state and taps
puzzle pieces. Any game built on this harness should expose the same hooks.

### Drawing only when asked (draw=lazy, 26 Nov 2026)

On the cloud's software renderer one frame takes ~0.8 s. Drawing every frame starved everything else: the game's clock
(50 ms a frame at most) ran at about 1/15 of real time, every `page.evaluate` waited ~1.3 s for the frame to end, and a
screenshot took 8.5 s. The harness now opens the game with `&draw=lazy`: the clock keeps real time in 50 ms steps and a
frame is drawn only when a screenshot is taken (the harness wraps `page.screenshot`; a tool can call `__arcade.draw()`).
`simulate` no longer draws either. Measured (844x390, Low): evaluate 1306 → 0.9 ms; screenshot 8.5 → 2 s; load 27 →
17 s; `simulate(1)` 2.75 → 0.04 s; flowcheck title..isle about 32 min → 131 s, 86/0 both ways. `VL_DRAW=always` brings
the old way back (to compare, or for a check that reads the canvas without a screenshot).

One catch, found by the flow test: without a frame, world matrices went stale (three.js updates them while drawing), so
screen positions and picks read old places (the engine's guess fan was tapped where it had been: 5 failures). Each lazy
step and each `simulate` now updates them.

Comparing two builds: run in capture mode (`&capture=1`, the clock moves only by `simulate`), never in real time. Real-time
runs of one build differ (arrowwalk gave 4 then 2 of 5 spots).

## Debugging a play-test moment (jump, triage; 26 Nov 2026)

- `node tools/triage.mjs <run>`: every moment worth a look in a play-test (what the tester said, a sore one marked !,
  failed taps, looks where nothing changed, camera turns the player did not make, the goal coming back, a slow clock),
  each with the tester's picture, the game's state and a jump command. Reads files only; seconds.
- `node tools/jump.mjs <run> <step> --input touch --viewport 844x390 [--run s] [--eval js] [--replay 1]`: opens the game at that look
  (the save, its checkpoint, where Zip stood and the camera looked; time held) and says whether the goal matches what
  the tester saw. The play server keeps each look's state in `<run>/state.jsonl` for this. A save holds checkpoints, not every
  step of a beat; `--replay 1` presses the tester's own actions again (the play server's hands, `tools/lib/hands.mjs`)
  up to the step. Tried on a short run: the replay reached step 6 with the same goal and Zip within 1 cm.
- Rule: see a complaint for yourself (jump) before changing the game. Run 41's "Turn toward the goal pointed me at an
  edge" was the test server's still, not the game.

## Found so far

- 1 Oct: "Restart" in the pause menu dropped Zip into the hidden town while he was on
  Blossom Isle. It now returns him to the island landing, and does nothing mid-flight.
- 3 Oct: the off-screen goal arrow was never added to the page (a comment swallowed the
  call). It shows now.

## Look-dev for cutscenes

`node tools/_cine.mjs` plays the cold open and the attack and saves a screenshot about every
second of game time (`/tmp/cine`). Use it after changing a shot list; judge timing and feel
on a phone. In headless runs the game draws about one frame a second, so a check that waits
for something drawn by the world overlay (a bubble, a prompt) must wait several seconds.

## Scene timing

`node tools/timing.mjs [--scene opening|attack]` plays a cutscene in game time and prints
every line with its speaker and real voiced length, flagging a speaker cut off by their own
next line. The attack film holds at its next beat until a voiced line is finished
(`CUT_GATES` in `story.ts`), so its length grows with the voices; check it after new clips.

## Voices

`node tools/voice.mjs` makes missing clips (Gemini 3.8 Flash TTS; townsfolk on Flash-Lite).
On the free tier each model allows about 10 clips a day; the script keeps what it made and
stops a model when its day is used up. Each sandbox command has a short time limit, so run it
per speaker (`--only Mira`) when working from Claude's sandbox. `--reencode` redoes the game
MP3s from the WAV masters (pauses longer than 0.42 s are shortened).

## Blank frames on a real GPU (shadersafe, and the screencast count)

Software rendering (every headless check) gives 0 where a real GPU on Direct3D gives "not a number": normalize of a
zero vector, pow of a negative base. On 20 Nov such a pixel, spread over the screen by the glow pass, blanked about
30% of High's frames on the RTX 3060 (the game area showed the page's blue backdrop for a frame at a time). Two
guards now:
- `node tools/shadersafe.mjs` (in `npm run check`): reads every shader source for unguarded normals from screen
  derivatives, `pow(1 - x)` with an unclamped x, and a glow pass that does not sanitise its input. Self-tested.
- On the laptop (real GPU), count frames that have a picture: start `Page.startScreencast` on a CDP session
  (`ctx.newCDPSession(page)`; jpeg, 160x90 is enough), turn the camera for a few seconds, decode each frame in the
  page and count frames whose mean brightness is the backdrop's (about 48 of 255 in the morning town). A healthy
  build has 0. To find the cause, switch effects off one at a time with `window.__vlFx.set(name, false)`, and scan
  the scene image for NaN with `renderer.readRenderTargetPixels` on `__vlPost.ao.beautyRenderTarget` (half floats:
  exponent bits all ones). Reading the canvas from a `requestAnimationFrame` wrapper gave unreliable
  numbers here (mostly the cleared buffer); trust the screencast, which shows what was presented.
- Every bench run now counts NaN or infinite pixels in each view's scene image (`BAD PX` in the table, `bad` in
  the JSON) and leads its recommendation with "Rendering fault" if any appear, so the fault shows up on whatever
  device runs the frame test. `window.__vlBadPixels()` gives the same count for the frame just drawn (High only;
  null on tiers without the half-float scene image). Proved headless: 0 on a clean frame, 2500 with a planted NaN patch.

## Frame-rate benchmark and the device ratio

Open the game with `bench=1` (on the hosted copy: `#bench=1&title=0&story=0&quality=medium`,
or `quality=high`; add `adaptive=0` to hold the resolution fixed). In-game: *Graphics → Run frame-rate
test* (the quick run). The views are data (`src/worlds/first-words-bench.ts`), the runner is
`kit/bench.ts`; a view that needs a story beat is reached by reloading into it (`beat=…`, one
**stage** per place, results carried in `sessionStorage`; the panel says "stage n/m").

| Mode | What it does | Time on a laptop (estimate, not yet measured) |
| --- | --- | --- |
| `bench=1` | the original four town views (hero vista, looking back, bell garden, courtyard), the skiff court, mid-flight on the word road, and (since 10 Dec) the isles: **Blossom Isle at the Gate and in the meadow, Loom Isle, Chime Isle at dusk**; then the **resolution sweep** of the four town views and the four isle views at 0.6×, 0.8×, 1×, 1.25×, 1.5×, 2× held fixed (up to the screen's own density) | ~6 min, 6 loads |
| `bench=full` | all of the above plus the garden-arch reveal (engine and moon) and the dusk ending with the engine (the ending's camera rise, started on demand) | ~7 min, 7 loads |
| `bench=cost` | on the two heaviest views of this device's last run (else looking-back and the skiff court): each effect switched off in turn (cloud sea, contact AO, paint strokes, light shafts, glow, grass, dream air, townsfolk, horizon clouds, shadows) and the frame time it saves | ~2 min per view |
| `bench=show` | the last finished run again (this tab, else this browser) | — |

`benchsec=N` shortens each view's measuring to N seconds (headless checks use 1). `benchviews=a,b` runs only those views
(`bench=1|full|cost|soak`), in the game's order. **The census** (draws and triangles by pass and by object, and the
render-target MB) is part of every `bench=1`/`full` row (`WHAT IS DRAWN`, `rtMB` in the JSON); there is no `bench=census`.

**Isle views wait for their area (P0-A, 10 Dec).** A view that names an area (`needs` in `worlds/first-words-bench.ts`: the isle's
dressing group, `island-dressing:<island id>`) is not measured until that group is in the scene (the meadow kit arrives after
the first frame, 3.4 MB: a sample taken then measured an undressed isle, 217k against 553k triangles in the same view), and then
not until the shader count has stopped growing. The row says `area ready after N s`, or `NOT LOADED` (the wait ran out after
120 s: ignore the row; it also stays out of the recommendation); the JSON rows carry `loaded` and `loadedMs` (null: the view
names no area). `bench=1`/`full`, `cost` and `soak` all wait.

Reading the tool's own output (`tools/benchrun.mjs`, headless proof of the flow, `ROOT=out Q=high DPR=1.5 node tools/benchrun.mjs full <dir> '&adaptive=0&benchviews=blossom-gate,chime-isle'`): software GL, so the fps mean nothing; the stage flow, the rows (`rtMB`, `loaded`) and the counts do.

**Reading the table.** Per view: fps as played (snapped to the screen's refresh steps), the
90th-percentile frame, the longest frame and the frames over 50 ms (hitches), the resolution
scale, draw calls and triangles of the **whole frame** (every pass: on High the scene is drawn
three times by the contact-shadow pass, its own and twice more for transparent things, plus the
pool's reflection when it is in view and ~22 post-pass quads; before 20 Nov these read 1 and 0
on High, because each post pass reset the counter), shader programs in use and how many were
compiled on entering the view (`+n`: a first visit that compiles is a hitch a player feels once). `NOT REACHED`: the
view's moment did not come (it was measured anyway; ignore the row). The header gives the card
and its class (`integrated-pc`, `other` = a dedicated card…), tier, build, screen size and
density, and whether the page stayed visible: a run during which the page was hidden is marked
**INVALID** (a hidden page is throttled). The **recommendation** at the end says the tier and
resolution that hold this device's refresh step in every view (else 30 fps), and whether a
faster card is probably present. Every view measured as played counts at every resolution of
the sweep (the sweep covers only the town views). A tier's resolution floor never stands above
the screen's density (a 1× screen at 1× on High is High), and a card that holds its refresh step
at or above the floor is never told to use a lower tier; when it holds only under the floor, the
line gives both choices (the lower tier for the steady rate, this tier at its floor for the look). *Copy results* puts
the whole run (JSON) on the clipboard; where the clipboard is refused (a phone's in-app web
view) it opens a selected text box to copy by hand. Also `window.__vlBench` and the console
(`[bench]`). Old JSON fields (`rows[].fps/medianMs/p90Ms/costMs/res/draws/tris`, `meanFps`,
`sweep`) are unchanged, so the rows below stay comparable.

**What costs what.** Fps snaps to refresh steps, so a saving under one step does not show in
frame times (20 Nov, RTX laptop: every switch read 36.1 fps). Where the browser has GPU timer
queries (`EXT_disjoint_timer_query_webgl2`, most desktop Chrome) the **GPU time is the
headline**: measured at the resolution played, largest saving first, the frame time only for
reference (the method says so). Without them, `bench=cost` raises the resolution (1× … 3×) until
the frames leave the refresh step they sit on (80% of frames within 4% of one interval), then
compares the mean frame time with each effect off; if they never leave the step it says
**NOT SEPARABLE** rather than print savings that mean nothing. Switching the
shadows off recompiles the materials; the bench waits until no new programs appear before
measuring. Effects a tier does not draw are left out (Medium and Low have no post passes).
The switches are also there by hand: `__vlFx.names`, `__vlFx.set('glow', false)`.

The forced-finish "cost" column was dropped from the table (still in the JSON): on
Windows/ANGLE `readPixels` waits on the whole pipeline and read 44 ms on a build running at
72 fps. Fps snaps to refresh steps (144 Hz laptop: 72 / 48 / 24), so read the sweep, not one
number.

Rules: measure **before** changing anything that can move frame rate, on the same device,
then after. The page must be visible: a hidden or covered browser throttles drawing.

### Timing protocol (real GPU; 10 Dec 2026)

On 10 Dec the isles read 14-17 fps on the RTX 3060 and an hour later the same pages read 144 fps: with the game closed the
card showed 3.5 GB of 6 GB in use and 27% load (a Python process, Blender and the Codex app), so another job was using it.
A frame time taken that way is not the game's. Before any real-GPU timing:
1. **Run `nvidia-smi` first** (`nvidia-smi --query-gpu=name,memory.used,memory.total,utilization.gpu --format=csv`) and write
   the memory in use and the load next to the result. With the game closed it should be near idle; if something else is on the
   card, close it or say so in the result and do not compare the number with another run.
2. **One fresh browser per measurement.** A second page in the same browser is throttled and reads far too low; a test browser
   left running for hours gave 36-48 fps on a build that does 144 in a fresh one.
3. **Wait for the area to finish loading.** The benchmark does it itself (isle views wait for their dressing: `area ready after
   N s`, or `NOT LOADED`). By hand, wait for the console line `[kit] blossom isle dressed` (Loom and Chime: `[kit] loom-isle
   dressed`, `[kit] chime-isle dressed`) and ten seconds more. A sample taken sooner can land on the kit's decode, the dressing
   and the new shaders (217k against 553k triangles in the same view).
4. **`adaptive=0` only on a build with the finishing-chain fix** (P0-A item 2, 10 Dec; `tools/postsize.mjs` and kittest prove
   it). Before it, `adaptive=0`, `draw=lazy` and `capture=1` built the High post at 1.5x per axis (2880 wide instead of 1920) until
   a resize, so any such timing was inflated on the AO path. Adaptive play was never affected.

Device ratio. The phone is the target, but most runs happen elsewhere. Keep a table of the
same build measured on each device; the ratio of frame costs predicts the phone from a
laptop run (and is re-checked on the phone before a release):

| Build | Device | Tier | Mean fps | Mean cost ms | Notes |
| --- | --- | --- | --- | --- | --- |
| v59 (baseline artifact) | laptop Chrome, Intel UHD, 958×814 @1, 144 Hz | medium | 66.2 | — | adaptive settled at 0.6–0.72×; looking-back 48.5 (3 Oct, run by Claude via Claude in Chrome) |
| v67 | same laptop | medium | 47.8 (47.6 on a repeat) | — | held at 1.0× by the new Medium floor; looking-back 24 |
| v68 sweep | same laptop | medium | 0.6×: 71.8 · 0.8×: 65.4 · 1.0×: 47.8 | — | worst view 70.4 / 47.8 / 24.2. Equal to v59 at equal pixels: the drop is the resolution floor alone |
| v59 | Galaxy F15 | high | ~45 (Desmic, 3 Oct, adaptive) | — | resolution fell to ~0.6x |
| v68 sweep | Galaxy F15, **inside the Claude app** (web view), 384×673 @2.81, 90 Hz | medium | as played 78.8 at 1.44–1.5× (looking-back 45) · sweep 0.6/0.8/1.0×: 90.1 · 1.25×: 78.9 · 1.5×: 67.3 · 2×: 56.3 | — | (Desmic, 4 Oct) every view holds the 90 Hz cap up to 1.0×; the heaviest view (looking-back) drops to 45 from 1.25×. The phone slept during the run (v69 asks for a wake lock) |
| b-ef2b4685850a (21 Nov) | laptop **RTX 3060** (Chrome, fresh browser with the fast-card switch), 1280×720 @1, 144 Hz | high, adaptive off | 144.4 (`bench=full`, every view 142.9–144.9) | 13.6 | skiff court and arch reveal were 36.1 on 20 Nov (bench and camera CPU cost, fixed); arch entry 14 ms, 0 shaders compiled (was 1111 ms, 24). `bench=cost` GPU per frame: arch 5.9 ms, word road 6.7 ms (contact AO 1.8–1.9, cloud sea 1.0–1.6, paint 0.6–1.1). A test browser left running ~10 h gave 36–48 fps on the same build: start a fresh one |
| b-ef2b4685850a (21 Nov) | same laptop, **Intel UHD** (Playwright's own Chrome), 1280×720 @1 | medium (auto), adaptive off | 44 (views 29–48, dusk ending 71) | — | sweep 0.6×: 72.1 · 0.8×: 53.9 · 1×: 39; recommends Medium at 1x for 30 fps and the fast card |

**What the two devices say (4 Oct).** Compare in megapixels, not ratios. The F15 holds its
refresh cap (90) in every view up to ~0.26 MP (1.0×). The heaviest view drops one refresh
step at ~0.4 MP. The laptop's heaviest view drops a step at ~0.5 MP (0.8×) and two steps at
0.78 MP (1.0×). So for this scene the F15, even inside the Claude app's web view, has about
the laptop's per-pixel throughput. **Rule of thumb: a laptop run at the same megapixels
predicts the F15 to within one refresh step.** A real browser on the phone will only be
faster.

**Decision (Desmic, 4 Oct): sharpness.** Medium resolution floor 0.8× (was 1.0×), ceiling
1.5×. On the F15, Medium sits at 1.44–1.5× and never needs the floor. On the laptop, the
heaviest view can drop to 0.8× (48 fps instead of 24).

Pixels, not ratios, compare across devices: the laptop at 1.0× draws 958×814 = 0.78 MP; the
F15 (393×851 CSS, DPR 2.625) draws 0.33 MP at 1.0× and 0.12 MP at 0.6×.
