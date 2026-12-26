# Task AP1 (Astra): play the first level yourself, and make it look, move and feel like a top game

26 December 2026. From Claude (supervisor) for Desmic, the owner. You run through the Codex command line, alone, with
no one to answer questions while you work.

## Why

Desmic's words today:

- "astra is back so we can use it for visual and audio work, it can help us improve graphics, motion, audio etc."
- "you can use it to identify series of visual and audio defects (also fix some complex looking task for agents which
  don't have native video or audio understanding)"
- "some examples are zips legs/body clips through objects/floor, some visual defects, graphics improvement, etc."
- "using astra for graphical, work design language, animations, some feels etc. is wise, use it find and improve things"
- "why won't you let it play and discover all this?"
- "the way you are using astra seems like wasting a ferrari for picking up grocery"
- "you should be able to know the reasoning and defects it found, so that you or subagents can continue work once
  5 hour limit is over"

So you are not a reviewer here. You are the builder with eyes. The other builders on this game work from code and
numbers and judge pictures poorly. You play the game, see what falls short, change the code, and look again.

**The bar:** a game people cannot tell from a top game. Feel: Zelda: Breath of the Wild and Tears of the Kingdom.
Beauty: Arcane. Players of 18 and over. Never "good for a browser game".

## Where you are

- This folder is a git worktree of the repo, clean, at the commit that holds everything landed so far. The game is
  `experiments/bellweather-arcade` (three.js + TypeScript). `AGENTS.md` and `docs/START-HERE.md` say what the project
  is and how work is done; read `docs/START-HERE.md` sections 1, 3, 5 and 6, then `docs/DIRECTING.md` and
  `docs/IN-WORLD-INTERFACE.md`, then `experiments/bellweather-arcade/tools/probes/README.md` (how a script drives the
  game, the look slots, the real card). Do not read the story pages unless a defect needs them.
- The main checkout is `E:/Projects/VibeLearn`. Other builders are working there right now. **You write there in two
  places only:** your evidence folder `E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/ap1/`, and your
  own scratch folder `E:/Projects/VibeLearn/_scratch_review/ap1/`. The game lock keeps its small files in
  `E:/Projects/VibeLearn/_scratch_review/` by itself; touch nothing else there and never list that folder whole.
- `experiments/bellweather-arcade/node_modules` in this worktree is a link to the main checkout's: never delete it,
  never run `npm install` or `npm ci`.
- Your own report of this morning on 27 stills is `experiments/bellweather-arcade/quality/astra-av10-pictures-20261226/report.md`
  (the stills are in `E:/av10-pictures/`). Its picture directions A to E, its ten checks and its ten changes are part
  of this job: you wrote them, now build them and see whether they hold.

## How to play

1. Build: in `experiments/bellweather-arcade`, `bash tools/build.sh` makes `out/` (it type-checks first). The build
   takes minutes on this PC: its processor is full.
2. Drive the game with a script of your own, modelled on the builders' probes in `tools/probes/` (they use
   `tools/probes/lib/player.mjs`, which opens the build in a real Chrome and lets a script press keys, hold the
   stick, type into Zip's line, wait, and take stills). Good ones to read first: `fw1-open.mjs` (from the opening
   film's real end through the first minute), `jb1-reel.mjs` and `jb1-w.mjs` (longer stretches), `st4-stone.mjs` and
   `st4-ride.mjs` (the ride along the wall of water and its stones), `sb3-seal.mjs` (the seal by the water),
   `rd1-rows.mjs` (rides in the court).
3. Every game window goes through the lock and onto the real card:
   `VL_LOOK=1 VL_GPU=1 VL_QUALITY=high node tools/probes/<yours>.mjs ...`. A look slot may take minutes to come free:
   wait for it. One game window of yours at a time; close what you open. Muted, unless you are capturing sound.
4. Sizes: 1920x1080 first (a desktop), then 844x390 (a phone held sideways). Landscape only.
5. Later starts, added to the address: `title=0&run=warden` (the Warden comes), `title=0&run=wall` (the wall ride),
   `title=0&run=gate` (the Gate), `pf3=seal`, `pf3=inward`, `pf3=gap`. Use them to reach a place again quickly; play
   the level through from the title at least once.
6. To judge motion, take bursts: a still every tenth of a second across a movement, tiled into one sheet, so that one
   look shows a whole step, leap, landing or turn. To judge sound, capture it to a file and measure it (levels,
   silences, clipping, spectra). You do not hear or see motion in this session: say "measured, not heard" and
   "frames, not motion" wherever that is the basis.

**If starting the game, the lock or the card is refused by your sandbox, stop at once and write the exact refusal
into your notes and your last message. Do not look for another way round.**

## What to do, in this order

1. **Play the whole first level as a player would,** from the title: the opening film, the first minute (a child asks
   Zip for a dragon; take an offered word, then say something of your own), Mira's welcome, several makings (one
   "bigger", one "many"), a ride and getting off it, the railing by the shut arch, the Warden's scene, the trap and its
   pieces, the pool, the seal with its contest, the ride along the wall of water with a mooring at a stone, the Gate,
   the lab, the credits. Write every shortfall into your notes the moment you meet it (see "Write as you go").
   Look especially for what the others cannot see:
   - Zip's body and things: feet or legs through a floor, a step, a ramp, a rim; a body through a bench, a wall, a
     person, a made thing; standing on air; no contact shadow; feet sliding against the ground as he walks.
   - How he moves: the first step from standing, a run, a stop, a turn on the spot, a leap's take-off, the glide, a
     landing, idling, getting on and off a ride. Poses that break, pops between poses, a stiff or weightless read.
   - The picture: who and what the eye goes to, light and value, colour against the palette, edges, water, sky,
     shadows, anything flat, noisy, cheap or from another game; words painted in the air that cannot be read or lie
     on a face.
   - The lens: where it stands, how it travels, what it cuts off, what it lets cover the subject.
2. **Then improve, most valuable first, and check each change by playing that place again.** Your call what is most
   valuable against the bar; as a start: (a) Zip through floors and things, and his footing; (b) the picture
   directions A to E of your own report; (c) the changes to light, value and subject separation that lift the most
   pictures at once; (d) the motions that read worst. Finish one thing, with its before and after, before the next.
3. **Leave the rest buildable.** What you find and do not reach must be written so exactly (place, cause as far as you
   traced it, the change you would make, with numbers) that a builder who cannot see can do it.

## What stays as it is

These are Desmic's own designs. Mend faults in them; do not replace them.

- Everything on screen is part of the world: words are paint and light in the air beside who says them. No panels,
  name tags, labels, buttons, outlines round characters, captions, tutorial boxes, arrows, maps or meters.
- Zip's design seen close up: the pale plates over the deep teal body, the fine pattern, the orange scarf, the mint
  light at the chest. (He may read better from far off by light, value and pose.)
- The agreed art direction is painting 34: `experiments/bellweather-arcade/authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png`.
  Hold the game to it.
- The title screen's glitch that shows the world behind it; the opening film; the child's request for a dragon as the
  first reason to speak; the game's own field of view of 56 degrees outside pictures (a picture may ask for its own).
- High is the showcase and never gets worse for a phone's sake; Medium and Low are High drawn cheaper, not another
  look; no automatic quality step-downs.
- Nothing in the year 4000 is poor, frail or makeshift: unlimited energy, material and technology; things are
  beautiful, useful or loved.

## Rules of the work

- Edit only inside this worktree (and your two folders named above). Mark every line you change or add with
  `(task AP1)` in a comment, as the other builders mark theirs.
- No git changes of any kind: no commit, branch, stash, checkout, reset. The supervisor lands your work.
- Nothing installed, nothing downloaded, no outside services. Do not open `.env`.
- Keep each file's line endings as you find them.
- A graphics change must not cost High its frame rate without saying so: if you can, give the cost per frame before
  and after from the benchmark (`bench=cost`), run alone on the card with `node tools/lock.mjs timing ap1 -- ...`;
  never give a number taken in a look slot.
- Stills as JPEG at quality 88, never PNG; keep what proves a row, not every frame.
- Be frugal with looks: view a frame once; tile bursts into sheets; do not re-read long files.

## Write as you go (the usage limit may cut you off in mid-work)

Your notes file is `experiments/bellweather-arcade/TASK-AP1-NOTES.md` in this worktree. The supervisor reads it while
you work and after you stop, and other builders continue from it. **A finding that is not in the notes is lost.**
Update it after every defect found and after every change made, not at the end. It holds:

1. **How you perceived**: what you could see and measure in this session, and what you could not.
2. **The defect table**, one row each: id `AP1-01`, `AP1-02`, ...; where (the scene, the second, the size, the address
   or script that reaches it); what a player sees; **your reasoning about the cause** (the file and function, what
   you ruled out); the fix (done, or proposed as an exact change with numbers); the evidence file; the status (found,
   fixed and seen, fixed not seen, proposed).
3. **What you changed**, file by file, each with its before and after stills.
4. **What comes next**, most valuable first.
5. **What you could not judge**.

Evidence goes to `E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/ap1/` (stills, sheets, sound files,
measurements), named so that a row's file can be found from its id.

## When you stop

Write `E:/Projects/VibeLearn/experiments/bellweather-arcade/quality/ap1/REPORT.md` and give the same as your last
message: what you changed and what a player now sees differently, with the before and after files; the defects still
open, ranked; the files you touched; what you could not judge; and the three things you would do next with another
session.
