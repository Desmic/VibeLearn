# Task ZC1: Zip, the new character: model, rig, face, living patterns, crown, scarf and the whole animation set

Build brief, 20 December 2026. Written by Claude (the supervising session) for one dedicated Opus worker, at
Desmic's request: "I just want us to converse on Zip's design so that you can dedicate one agent for creating Zip's
character. And its whole entire animation set. And all that." This is a long task. Keep
`experiments/bellweather-arcade/TASK-ZC1-NOTES.md` current (done, next, measurements, open questions) so that a
restart resumes you; if it exists when you start, audit first and continue.

## Why

On 19 December Desmic looked at Zip beside the made person of painting 40 and said Zip's "proportions, also the legs
of zip and the hip or torso part seems alien". Over that evening he redesigned Zip by voice (all his words are in
`docs/DECISIONS-20261210.md`, the 19 December entries on Zip). What he settled:

- Zip is **made from the made person**: human proportions, a young adult. "Friendlier, more human-like. But also
  with aesthetic quality of technology nanobots."
- The face is "a mixture of feminine and masculine. Not just feminine."
- "glowing patterns that move when he feels something", "One that shifts with each feeling."
- No ears ("It doesn't make sense now"), no heels, no bald head. In place of hair: "something that replaces human
  hair. Something kind of nanotech. Something glowing. Something that is expressive." He chose version 1 of sheet
  48: short swept-back locks sculpted from Zip's own pearl material, tips breaking into cells and motes.
- The chest ring stays as drawn. "the scarf needs to be expressive as well. Like reacting to wind, or movements."
- Today's Zip and the hero model of 18 December are both to be replaced: "That is implicit."
- "slowly zips abilities will get unlocked as we move along in the game. It will be the part of gameplay itself."

The bar: indistinguishable from a top game; feel of Zelda BotW/TotK, beauty of Arcane; the painted look of painting
34. He is the character on screen every second of play: his movement is most of how the game feels.

Claude's own choices, which Desmic may overrule (say so in your notes if one blocks you): the patterns of light are
Zip's Stream showing (`docs/THE-STORY.md` section 3: thought beneath words, made visible); the body is a **cooler
pearl than the sheets show**, clearly a made material, so that he never reads as an unclothed person; he stands
about nine tenths the height of an adult townsperson; the cells are very fine, seen only at edges, joints,
fingertips and where light passes.

## Read first

`docs/START-HERE.md`; `docs/THE-STORY.md` sections 3 and 7; the 19 December Zip entries at the end of
`docs/DECISIONS-20261210.md`. The sheets in `experiments/bellweather-arcade/authoring/concepts/out/`: **46** (body,
turnaround), **45** (the four feelings and their patterns), **48 version 1** (the crown), **49** (the clean front
and back the mesh was generated from; halves in `authoring/concepts/hy3d-in/zip-v3-20261220-*.png`), and
`44-48-zip-redesign-chatgpt-20261219.txt` (what each sheet got wrong). Then `authoring/characters/README.md`,
`docs/CHARACTER-TOOLS-RESEARCH-20261218.md`, and the hero trial you are replacing: `src/zip/zip-hero.ts`,
`src/zip-rig.ts`, `src/zip.ts`, `src/kit/face-rig.ts`, `public/characters/zip-ual-clips.json`, and the notes
`TASK-ZH1-NOTES.md`, `TASK-ZV1-NOTES.md`, `TASK-ZV2-NOTES.md` (Astra's two reviews of the trial's movement and what
was changed: read these closely, the same faults must not come back; note that `simulate()` steps 0.05 s, so judge
speed from true-speed recordings). `tools/CHECKS.md` for budgets and the benchmark. Say what you did not read.

## What to build, in this order (finish and verify each before the next)

### 1. The model (Blender)

The supervisor supplies a generated raw mesh at `authoring/characters/ai/zip-v3/` (raw generations stay out of
git). If it is not there, stop and say so. In Blender (the MCP tools; one Blender is open on this PC and is yours
for this task; save your scene as `authoring/characters/zip-v3/zip-v3.blend` and the build as a script beside it so
the model can be rebuilt):

- Clean it, fix what the generator got wrong against sheets 46 and 49 (hands with four fingers and a thumb, flat
  made feet, straight hips, the face balanced between feminine and masculine), and bring it inside the asset budget.
- **Separate what must move on its own:** the crown locks (six to ten clumps, each able to lift and sway), the
  eyes, lids, brows and mouth, and the chest ring. **Build the scarf as its own piece** (short, persimmon, two
  tails) from the sheets; it is not on the generated mesh.
- Surface: a cool luminous pearl with slightly deeper pearl-grey at the joints, in the game's painted look. Bake
  what the game needs to draw living patterns without a texture per feeling: for example a field that grows
  outward from the chest ring over the body (so a pattern can bloom from it, run up the neck, sink downward or
  race along the limbs) and a mask for where the fine cells show. Choose the encoding; document it.
- Rig: the shared humanoid skeleton the game's clips already drive, plus fingers enough for an open hand, a fist
  and a point, bones for the crown clumps and the scarf tails, and a face that can show at least calm, joy,
  curiosity, sorrow, courage, fear, surprise, doubt, a blink, and speech shapes.

### 2. In the game, behind `?zip=v3`

Keep today's Zip and `?zip=hero` working until Desmic accepts the new one.
- Load and draw him in the painted look at High, with Medium and Low as the same look drawn cheaper.
- **Feelings as data** (`src/worlds/`): each feeling names its colour, the shape and travel of its pattern, how
  fast it moves, what the crown does and what the face does. A game-agnostic kit module (`src/kit/`) draws them.
  Start with the four of sheet 45 (joy: warm gold and teal blooming from the ring; curiosity: turquoise lines up
  the neck curling by the eyes; sorrow: ink blue, sinking like rain on glass; courage: sharp coral-vermilion along
  arms and jaw) plus calm (the ring and a few thin teal lines) and fear. Changes between feelings flow; they never
  snap. The story must be able to set a feeling in one call.
- **The crown and the scarf act.** Both follow his movement with weight and overlap (a stop, a turn, a landing, a
  fall all read in them), answer wind where the world has wind, and answer feeling (the crown lifts and brightens
  with joy, flattens with sorrow). Kit code, no per-frame allocation.
- **The voice taken.** The story takes his voice early and gives it back: leave a clear hook for how that shows on
  the body (the patterns still run when he cannot speak: that is the point of the Stream).
- **Abilities unlocking.** Do not build abilities. Leave a data slot through which a newly unlocked ability can
  add a pattern, a colour or a small change of form, and show one example working.

### 3. The animation set

Locomotion first, because it is on screen every second: idle (breathing, weight shifts, a look around, two
variants), walk, jog, run, start, stop from a walk and from a run, turn in place, a turn at speed, jump (ready,
rise, top, fall, soft and hard landing), a step up and a step down. Feet plant and do not slide; the pace of the
legs follows his real speed; he leans into turns and settles after stops.

Then acting: reach and catch (high, middle, low), say a word into being (three gestures of different size),
think, listen, greet, point, each feeling as a short body performance, flinch, stumble and recover, voice taken
(mute, hand near the throat), waking on arrival, sit, celebrate. Then riding: board and leave the skiff, stand,
lean left and right, brace; a first surf stance for the wall of water.

Use the game's clip library where a clip is good enough for him, the procedural layer for what must follow play
(leans, look-at, foot planting), and clips keyed in Blender for the rest. Record the source and licence of
anything not made here. The list is the aim, not a limit: if a moment in the first level needs a clip not listed,
add it; if time runs out, stop at a finished locomotion set and a written plan for the rest.

## Constraints

- Another worker (WC1) is editing the city's story now. Until the supervisor tells you WC1 is committed, do not
  edit `src/main.ts`, `src/story.ts`, `src/city/`, `src/worlds/first-words-*.ts` or `tools/`; do the Blender work
  and new files first. Do not start the game or any browser while another flowcheck, playserver or city-check node
  process is running; one game instance at a time, none left running, never close a Chrome you did not start.
- High is the showcase and must not get slower: measure Zip's frame cost before and after with the benchmark's
  GPU-timer column, same views, `nvidia-smi` recorded first. No automatic quality step-downs.
- Rules, art and feelings are data in `src/worlds/`; reusable code is game-agnostic kit in `src/kit/`; `kitcheck`
  must pass. Original design only; nobody modelled on a real person or an existing game's character.
- Landscape only (844x390, 1280x720, 1920x1080). Test runs muted, with `VL_RTX_OFFLINE=1`.
- Keep every file's line endings. No new dependencies. Deleting is not permitted on this PC: move, never delete.
- No git command that changes anything. No downloads, sign-ups, paid generators, publishing or subagents. If a
  constraint cannot be met, stop and report.

## Measure and report

- Before and after: `tsc`, build, `fiximports`, `npm run -s check` (18 run, 18 passed), `kittest` (0 failures),
  the flowcheck (ask the supervisor for the accepted baseline), the benchmark rows.
- Pictures: the model in Blender beside sheets 46 and 49 (front, side, back, face); in the game at High on the RTX
  at 1920x1080 and 844x390, each feeling, from the play camera and close. Look at every picture and say honestly
  where he falls short of the sheets. Save under `experiments/bellweather-arcade/quality/zc1/`.
- Motion cannot be judged from stills. For each finished group of clips, record true-speed video from the play
  camera into `quality/zc1/video/` and list the files in your notes: the supervisor sends them to Astra for review
  and brings back what it finds.
- Report after each of the three parts, fifteen lines at most: what is built, numbers before → after, what the
  pictures show, what is not verified, what you need from the supervisor.
