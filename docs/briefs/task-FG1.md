# Task FG1: figures stand in the light

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then sections 4 and 5 of `docs/briefs/WAVE3-20261223.md` (the machine tonight, handing back). Notes: `experiments/bellweather-arcade/TASK-FG1-NOTES.md`. Paths below are relative to `experiments/bellweather-arcade`; line numbers are those of the evening of 23 December, so find things by name.

## Why

Desmic, the evening of 23 December (`docs/DECISIONS-20261210.md`, near the end): "also we need to lock in for AAA level graphics, world, feel, art design and gameplay first, little details we can add later".

The gap is Graphics 2 on the lock-in board (`docs/reviews/AAA-BAR-20261223.md`): "Zip and the people do not stand in the light". Zip has a soft spot under him and no real shadow, and no figure darkens in the shade of a wall or the gate. They are in nearly every frame, and "they look placed on top of the picture". See `quality/ct1/quiet-morning-1920x1080.jpg`: strong shade on the paving and the gate, none of it on the people beside it.

## What the player gets, most felt first

1. **Shade falls on people.** Zip walks out of the sun under the gate and the edge of its shade climbs over his body; he goes cool and quiet, then warm again on the far side. Mira, the baker and the talkers stand in the same morning as the wall behind them. A person standing in open sun stays in open sun.
2. **His own shadow walks with him** (High). It is long, because the morning sun is low. It has his legs, his hair and the ends of his scarf, it meets his feet, bends up a wall or a flower bed, and moves when he waves. The player steers a body that is there.
3. **Later, if the time measured allows:** the same moving shadow for the people nearest him.

## What exists to build on

- **The world's kept shadow.** `sun` (`src/main.ts:183`) casts it; the map is redrawn only when asked (`renderer.shadowMap.autoUpdate=false`, 203). `src/main.ts:962-966` asks when Zip is more than 8 m from where it was last centred or the sun has turned, and never in flight. The map is 4096 on High, 2048 on Medium, 1024 on Low (`src/quality.ts`).
- **Who is in it.** Standing people cast into it as they stood at the last redraw. Walkers do not (`src/painted-life.ts:157`): they get `contactShade()`, which is CT1's `footShade` (`src/kit/foot-shade.ts`). Zip does not: `src/main.ts:1194` turns off his `castShadow` and leaves the soft `contact` disc (made at 302).
- **Who reads it.** Not the figures: `m.receiveShadow = false` at `src/people/real-people.ts:228` and `src/zip/zip-v3.ts:304`. `loadZipV5` and the v4 loader build through `loadZipV3`, so that one line serves every Zip. In three (r186) `receiveShadow` is a uniform set per object, so turning it on alone builds no new shader program. The reading that spares a person their own old shadow (below) does change the shader, so it has to be on the material before its program is first compiled, chained after the hooks already there and with its own piece in `customProgramCacheKey`, as `city-shadow.ts` does.
- **The painted turn from sun to shade** is already in every lit material: `installPaintedShading` (`src/painted.ts:131`) reads the shadow amount and turns it into the brush-edged, cool shade. Figures get that look as soon as they receive. `COURT_LIGHT` (`src/painted.ts:110`) is the painted leaf shade under the court's two trees; it touches figures already, so check that the two together do not go too dark there.
- **Figures light themselves a little:** `PEOPLE_LOOK.fill` is .2 (`src/people/people-acting.ts:11`) and Zip v5's is .1 (`src/zip/zip-v5.ts:37`). If shade reads weak on a body, look here before making the shadow stronger, and write the number you want for its owner.
- **A second shadow that already works beside the first: `src/city/city-shadow.ts`.** It draws a depth map with its own camera and an override material, and its `receive(m)` adds the reading to a material's light loop just before the painted turn, at the text `vec3 vlBase = directionalLights[ i ].color;`. Nearly the pattern you need. It leaves the court out on purpose (`CITY_SHADOW.noCast`, `src/worlds/first-words-city.ts:536`).
- **Where a frame is drawn:** `render()` (`src/main.ts:1242`); the passes run inside `drawFrame`, which walks the world once a frame.

**The trap in the first part.** A standing person who simply reads the kept map is darkened by their own old shadow in it, and it swims as they breathe and turn. One way out: read the map from a point moved toward the sun by a little more than a body's thickness (the morning sun is about 27 degrees up, so roughly a metre along the ray), so that their own body is behind the reading and the wall is still in front. The sun's shadow camera is orthographic, so that move changes only the depth compared: it is a larger bias for figures alone, in metres over the shadow camera's far minus near (`far` depends on the look, `src/main.ts:245`). three's own bias belongs to the light and would move the ground's shadows too, so it needs a line in the figure's shader. Another is a second kept map without people. The first is cheaper and loses only shade from things within that metre. Try it first; the choice is yours.

**Two ways to the second part.** (a) A small map of its own round Zip, drawn each frame and read by the ground and by figures, as `city-shadow.ts` does. three cannot clone a render target's picture through `ShaderLib` uniforms, so hand the uniforms to each material, as `receive` does, before the programs are compiled (`src/main.ts:1191` and `1215`). (b) Keep the world's map as a clean copy and, each frame, lay Zip's depth over it only where he is: every surface that reads the sun's shadow then has his, water included, with the same softness and no new shader. Pick by picture and cost, and say why.

**Easy to break:**
- `castShadow` on Zip's pieces must stay off for the kept map, or the next redraw prints a second Zip on the ground. `src/zip/zip-body.ts:102-107` remembers and restores those flags when he comes apart and together, so choose what the live shadow draws by the piece, not by the flag. When he is scattered into motes, his shadow should thin with him.
- `fadeZipNear` (`src/main.ts:501`) swaps his materials for dithered clones the first time the lens comes close, and he keeps them. The figures' own `clone` (`keepOnClone`, `src/zip/zip-v3.ts:187`, `src/people/real-people.ts:107`) carries `onBeforeCompile` and the cache key over as they stand at that moment, so hook the material when it is made. A material without it loses your reading there. His shadow should not dither with him.
- `seenBy` (`src/people/real-people.ts:298`) takes a person's distance from whichever camera drew them last, through `onBeforeRender`. When the nearest people get moving shadows, a draw by your shadow camera would overwrite it; three's own shadow pass does not call it.
- The kept map can lag a turning sun by half a second. Use the same direction it was last drawn with, or his shadow and the wall's will disagree.
- After a graphics loss (`src/main.ts:170`) your map has to be drawn again.

## What starts now, and what waits

**Now, without touching a file in other hands:**

1. `src/kit/live-shadow.ts`, with no game content in it: the entry `liveShadow(...)` for the moving shadow, and a second small one for the reading of the kept shadow, called where a figure's mesh is made (say `standInLight(mesh)`: it turns `receiveShadow` on and hooks the material), so that each owner really has one line to put in. It takes the sun it is given and never keeps an angle of its own.
2. `tools/probes/fg1-wire.py` (pattern: `zp1-wire.py`, exact marked edits that stop if a text is not found once) and `tools/probes/fg1-build.sh` (pattern: `mi1-build.sh`: one fixed copy, built over in place, wired before the build). The wire puts your lines for `src/main.ts`, `real-people.ts` and `zip-v3.ts` into the copy only.
3. Part 1 seen in the copy, then part 2, both with `zip=v5`, the body Desmic chose. One look run at each size, with everything in it. Put a switch on the address for each part, so before and after come from one build.
4. The timing probe, written and ready (pattern: `tools/probes/an4-time.mjs`, started by `an4-run.sh`; its GPU timer is the part you need): the court on High, same view, with neither part, with part 1, with both. It runs with the game alone on the card, `node tools/lock.mjs timing fg1 -- <command>`. That stops everybody's look runs, so say in your report that it is ready; the supervisor names the moment.

Then stop and report, with the exact lines for each owner in it.

**Later, on the supervisor's word:**

- The line in `src/zip/zip-v3.ts`: after ZM1 lands (ZP1 has `src/zip/` next).
- The line in `src/people/real-people.ts`: after MF2 lands. TQ1 is waiting for the same file.
- The lines in `src/main.ts` (make it, tick it before the passes, thin the `contact` disc while the live shadow is on): your turn comes after FT1, JG1 and HN1, and before TQ1 and SV1. LT1's one line goes in with yours (last section).
- Shadows for the nearest people: after the timed run. The Warden (`src/warden-figure.ts:126`, neither casts nor receives) is AF1's: write what you would do.

## Files

- **Yours, all new:** `src/kit/live-shadow.ts`, `tools/probes/fg1-*`, `quality/fg1/`, `TASK-FG1-NOTES.md`, the build copy `_scratch_review/fg1/game-a`.
- **Read, never edit:** `src/main.ts` (whoever has the turn), `src/people/` (MF2), `src/zip/` (ZM1, then ZP1), `src/painted.ts`, `src/quality.ts` and `src/city/city-shadow.ts` (TQ1, at work on all three now: if your reading hangs on the text `vec3 vlBase`, tell TQ1 in your notes), `src/painted-life.ts` (QM2, CT1), `src/kit/foot-shade.ts` (CT1), `src/worlds/first-words-moods.ts` and `src/kit/sky-mood.ts` (LT1), the city and court files (WL1). A change you need there goes in your notes as an exact line, under its owner.

## Decided already, and not yours to decide

- Supervisor: reading the kept shadow comes first, the moving shadow second, for Zip alone and on High.
- "High is the showcase and never gets worse for phones' sake. Medium and Low are High drawn cheaper" (`docs/START-HERE.md`, section 3). So part 1 is meant for every tier, and the soft spot stays under Zip where the moving shadow is not drawn.
- Where the sun stands, its colour and how deep the shade goes over the level are LT1's (`docs/briefs/task-LT1.md`). Tell LT1 in your notes how dark a face gets in shade: people have to stay readable in a talk.
- How soft or crisp Zip's shadow is, and how it thins away from his feet, is your eye's work. Painting 34 is the agreed look.

## What to show

- JPEG sheets in `quality/fg1/`, at 844x390 and 1920x1080, before and after from the same spots:
  - Zip crossing the gate's shade, five or six stills in a row, with the shade line on his body;
  - a standing group in open sun (nobody darkened by their own old shadow) and people in a wall's shade, one face close;
  - Zip under the court's tree, where the painted leaf shade is as well;
  - his moving shadow: standing, walking, waving, and falling across a flower bed or a wall.
- The timed table once that run has been given: milliseconds on the GPU timer for the three cases, and what the lock's log said about the processor.
- Say plainly what was not seen: true motion (shimmer or crawling at the shadow's edge shows only moving), Medium and Low on a real phone, any place past the court you did not visit, and that all of it came from a wired copy.

## Shared with other packages

Each point stands in the same words in the briefs it names.

- **The sun may move.** LT1 decides where the sun stands and may turn it at the hand-over. FG1's shadow, GP1's painted shade and PT1's light through the leaves take the sun's direction from outside (the mood's
  `sunDir`), and none keeps an angle of its own. FR1's shore takes its haze and hour from the wall's own `uHazeCol` and `uLight`, so a quieter wall quiets the shore too. GP1 keeps how dark each part of the ground is as plain
  numbers in `src/worlds/first-words-ground.ts`, for LT1 to set.
- **LT1's one line in `src/main.ts`.** LT1 writes the line that starts `buildLightPlan(...)`; FG1 puts it in during its own turn (FT1, JG1, HN1, FG1, TQ1, SV1), if LT1's files are in the checkout by then. If not, TQ1 does in the next turn.
- **Zip's shadow on the painted ground.** GP1's ground receives shadows (`receiveShadow`, a lit material that goes through `installPaintedShading`), so FG1's moving shadow can fall on it. If FG1 chooses the way that hooks each
  material, FG1 names the call and GP1's ground material is given to it like any other; the other way needs nothing from GP1.
- **One quiet window.** Timed runs stop everybody's looks, so JB1, FG1 and TQ1 share the window the supervisor names: JB1 first, then FG1's three cases, then TQ1's. JB1 makes `tools/probes/feel-frames.mjs`, which takes extra address settings and a
  single place. FG1 uses it if it is there, and otherwise its own `fg1-` probe.

If something in this brief cannot be done as written, stop and report instead of working around it.
