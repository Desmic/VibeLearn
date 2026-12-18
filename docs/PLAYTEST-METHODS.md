# Ways to play and test the game, compared (3 Oct 2026)

18 December 2026 · [Current play and interview workflow](WORKFLOWS.md#7-blind-play-test). Older capability limits below describe the original tools. Direct play, continuous video, audio and stills support different claims. Record which were used. Reserve fresh players for a coherent milestone.

Desmic asked (3 Oct) for an honest comparison of every way an agent can play Bellweather,
after a change shipped with spinning heads and an unmeasured frame-rate drop. No single
method sees everything; each change needs the right mix.

## What each method can judge

| Method | Real GPU / fps | Feel (motion, camera, controls) | Flow and logic | Timing | Coverage per hour | Repeatable | Cost to Desmic |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A. Scripted headless play-through** (cloud, Playwright + game hooks: `playthrough` = `flowcheck` as phone + as laptop + `timing` + `speedrun` (+ `breaker` as a phone); `_cine`) | no (software GL, ~1–5 fps) | no (stills only) | **yes**, every beat, both input modes | **yes** (game-time logs with real voice lengths) | whole game, ~15 min | **yes** | none |
| **B. AI play-tester** (`tools/playserver.mjs` + an agent with a persona) | no | partly (reads screenshots like a newcomer) | yes, unscripted: finds confusion and loopholes | coarse | one path, slow | partly | none |
| **C. Claude app browser pane** (on Desmic's laptop) | **yes** (Intel UHD integrated) | barely: screenshot round trips of seconds | slow, by hand | no | a few minutes of game per hour | no | pane must stay visible |
| **D. Screen control of Chrome** (computer use) | yes (whichever GPU Chrome uses) | barely (same round trips) | slow | no | very low | no | approvals; desktop busy |
| **E. Claude in Chrome extension** | **yes** (laptop GPU) | barely | slow | no | low | partly | none: **use it for the frame-rate test** (below) |
| **F. In-game frame-rate test** (`bench=1`, *Graphics → Run frame-rate test*) | **yes**, on any device | no | no | no | 40 s per run | **yes** | one tap on the phone |
| **G. Desmic on the F15 / laptop** | **yes** | **yes** (the only real judge) | yes | yes | — | no | Desmic's time |

Why C–E rarely help: the hosted game runs inside claude.ai's cross-origin frame, so an agent
there cannot use the game's hooks or fast-forward; it can only look at pictures and press
keys, seconds apart. The sandbox on the laptop has no browser or GPU at all.

## Running the frame-rate test yourself (agents): Claude in Chrome

Don't hand the benchmark to Desmic when Chrome is connected (3 Oct feedback: "lazy response,
use claude extension on chrome"). It runs on the laptop's real GPU:

1. One tab in the session's tab group; open the artifact URL (baseline or current). Never two
   game tabs at once; never pick a Chrome profile yourself.
2. The game frame's address is hidden and cross-origin, so no JS hooks: drive the game's own
   UI. Title menu → *Graphics* → tier (reloads) → *Graphics* → *Run frame-rate test*.
3. Wait in ≤ 60 s chunks (a longer batch times out), then `zoom` on the top of the page to
   read the table. Same tier, same "Show frame rate" setting, for every build compared.
4. Record the rows in `tools/CHECKS.md` (device-ratio table) the same turn.

The F15 is the one thing an agent can't reach: ask for one sweep run per release there.
Notes from the runs:
- The test now asks for a screen wake lock, falling back to a muted video. The panel's first
  line says which worked, and whether it ran in an in-app web view (the Claude app) or a
  browser.
- On 4 Oct the game frame stopped taking clicks in one Chrome session: three tries, then
  stop and say so (don't loop). Reloading the tab didn't help that time; it may need the
  Chrome window in front.

## The routine

1. **During work:** A for every change that touches story, UI, input or timing (fast, full
   coverage). `tools/timing.mjs` for any cutscene or dialogue change.
2. **Before publishing a big change:** `node tools/playthrough.mjs` (both input modes:
   phone taps + thumb stick at 393×760, laptop E/Space/numbers/WASD at 1024×640, then the
   timing log), *and a human-style review of its contact sheets (`sheet.html`) and timing
   log*, not just the pass count. Look for: animation poses that changed, heads/limbs at odd
   angles, UI covering subjects, text clipping, prompts in the wrong place.
3. **Anything that can change frame rate:** F before and after, on the same device; record
   in the device-ratio table (`tools/CHECKS.md`). The v59 baseline artifact exists for this.
4. **New or reworked player experience:** B with a newcomer persona (adult, 18+).
5. **Feel:** G, with a short checklist from the agent per build (what changed, what to watch).
6. **C** only for a visual spot check on a real GPU (a shader, a colour, the benchmark
   table), never as a play-test.

## Known blind spots (and what covers them)

- Animation smoothness, camera feel, control responsiveness → only G (A can catch *wrong
  poses* in stills, not jerky motion).
- Real frame rate and resolution → F (numbers), G (feel).
- Audio mix and voice acting → G (A checks that clips exist and how long they are).
- Touch: A sends real touch events (taps on prompts, a dragged thumb stick) on an emulated
  phone; a real thumb on a 6.5" screen (reach, mis-taps, palm on the stick) is G.
- A measures distances and speeds in game time; it can't tell whether a speed *feels* right.

## Speedrun, break and tamper tests (4 Oct)

These run on any game that keeps the test contract (`docs/TEST-CONTRACT.md`).

- **`speedrun.mjs`** walks the game for real, along a 0.25 m path planned over the game's own
  walkable ground, and times it. It proves from data that no learning station can be skipped.
- **`breaker.mjs --input touch`** breaks it like a phone player would.
- **The `tamper` probe** edits the save by hand and checks that the learning can't be skipped.

First findings (4 Oct):

- **Speedrun to the end of Stop 2: 154.8 game seconds.** Skiff puzzle about 22 s, the Gate
  about 26 s, the Loom about 23 s. Every station had to be answered, and every checkpoint was
  earned.
- **"rise" is hard to reach.** The skiff needs "rise", whose word floats 1.1 m from the decoy
  "sink". It can only be absorbed from a pocket behind the planter, reached by a strip about
  0.5 m wide along the wall. "sink" is offered across the open courtyard. With one prompt at a
  time (the nearest wins), the decoy is the easy one. **Fixed the same day:** the prompt now
  picks the word the camera is aimed at (`echo.ts`; rule in `PLAY-DESIGN-20261003.md`).
- **The satchel "finding" was the bot's.** It stopped 1.86 m from the satchel, just outside
  the 1.7 m prompt range. The bot now steps in to 1 m first, and only reports a design note
  when that doesn't help.
- **The game's own tap-to-walk can't route around the courtyard wall.** It gets stuck at
  (3.1, −3.2) on the way to Mira. Players steer, so it matters little, but it is why the
  tests plan their own paths.

## Puzzles proved from their rules, and played from them (4 Oct)

- **`rulecheck.mjs`** (in `npm run check`, under 1 s) proves every puzzle from its rules data:
  it can be finished, it can be finished without a wrong answer, it has no softlock, and every
  decision has right and wrong answers. It prints the answer key. All 5 pass.
- **The speedrun now plays every learning station from its rules alone**, through
  `data-action` tags.

What building the rules-only player taught (useful for any agent that plays games):

- **Re-plan from the live state.** Don't follow the answer key in order: moves that can come
  in any order (which word first) come in whatever order the world offers them.
- **Don't open a puzzle early.** Opening the skiff engine with two of three words led off the
  perfect path. Open a station only when its own move is a good one, or when no remaining good
  move is the kind found out in the world (learned while walking).
- **When there's no goal marker** ("Read the notes"), explore like a player: walkable spots
  in widening rings, nearest first.
- **Busy UIs animate in real time.** Wait while any tagged control is disabled, and while a
  puzzle UI is open with its next controls not yet shown.
- **Pace:** a rules-only player finishes Stop 2 in about 219 game seconds; the hand-tuned
  route took 144. The difference is exploring for the notes and waiting on animations.

## Lessons from building the two-mode play-through (3 Oct)

- Taps must wait for the target to hold still: prompts pop in with a short scale animation
  that takes seconds at software frame rates, and a tap on a moving button lands nowhere.
  `locator.tap()` waits for a stable element; a raw `touchscreen.tap(x, y)` does not.
- Cutscenes crawl at software frame rates, worse on the laptop-sized screen: wait on them in
  **game time** (`h.until(fn, seconds)` fast-forwards with `__arcade.simulate`), not wall time.
- The first two-mode run found real issues the mouse-only run never showed: Mira's skipped
  cold-open line left on screen under her real one, the thumb-stick hint far from the stick,
  townsfolk bubbles that placed themselves outside the overlay (so prompts landed on their
  text), Zip thoughts shown long after their moment. Fixed 3 Oct (v67).
- One "finding" was the test's own doing: it teleported Zip *inside* planters (the word spots),
  so the camera pressed into his back. `h.pose` now warns when a spot isn't walkable ground.
  Still worth having: the camera now rises to look over a low thing behind Zip.
- After any change to `main.ts` wiring, load the game once before a long run: a 35-minute
  play-through that times out at "Opening the garden…" is a startup error.
