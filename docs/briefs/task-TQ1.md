# Task TQ1: every tier the same picture, and a lighter load

23 December 2026. Supervisor: Claude. Owner: Desmic. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules), then `docs/START-HERE.md`. Notes: `experiments/bellweather-arcade/TASK-TQ1-NOTES.md`. Paths below are relative to `experiments/bellweather-arcade`; line numbers are those of the evening of 23 December, so find things by name.

## Why

Desmic, 7 Nov (`docs/STATE.md`): "every other graphics setting should be a scaled down version of high or highest not some different game with entirely different textures etc." And 14 Dec (`docs/DECISIONS-20261210.md`): "don't sacrifice quality for this, we can scale down for phones, please remove all this limits, make the best game possible". High is the showcase and stays as it is; Medium and Low are High drawn cheaper.

The gaps, read in the code and not yet seen in the game (`docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`, "tiers-devices", and two more; search the words in quotes):

- "Low has no glow": no glow, smooth edges or film lens on Low.
- "People, Zip, the Warden" and "The crowd is the same size": every person is full size on every tier, however far away.
- "Low removes whole parts": the great tree's leaves, boats, kites and lanterns are missing on Low.
- "Medium, which every phone gets": no contact shadows, screen strokes or sun shafts.
- "Auto quality rests on": Auto trusts phone readings from before this city existed.
- "waits through the whole load twice": a good laptop on Auto loads, measures, then loads again.
- "The first visit downloads": about 57 MB on Medium, 80 on High from the disk; a host that compresses text would send roughly 45 to 50 and 70.
- "After the graphics come back": the city's shadows and sky reflections are not redrawn.
- "plain subtitles": no such setting, and none for larger lettering. `docs/IN-WORLD-INTERFACE.md`, rule 9, promises the first.
- "The old game is still built": leftover work behind the level, never measured.

## What the player gets, most felt first

1. **A full town that runs lighter.** The same people everywhere. Those far off are drawn from lighter copies and nobody can tell; when the lens comes near, the face is the good one, with no pop.
2. **Low that is the same place.** Lamps glow, edges are smooth, and a close face has its soft background. Then the great tree's leaves and the boats on the wall of water.
3. **A town that comes back lit** after the graphics drop out.
4. **Low sun with rays on Medium**, if the half-size shafts prove affordable.
5. **One wait, not two**, on a good laptop, and a first visit that fetches first what the film needs first.
6. **Plain subtitles and larger lettering** for whoever needs them.

## What exists to build on

- **The lighter copies (AS4).** `public/characters/<who>-low.glb` and `-far.glb` for twelve townspeople, the elder and the Warden, with `lighter.json` (triangles, pictures, `farFrom`). Nothing loads them. Read "For TQ1" in `TASK-AS4-NOTES.md`. A low copy keeps every face shape; a far one has no shapes, no normal map and, for the elder, no separate eyes. AS4 is remaking some, so load by name and expect newer files. Mira has none (MF2's); Zip's are ZM1's.
- **The people's loader**, `src/people/real-people.ts`: `files`, `loadFile` (148-153) and `madeGeo` (154) are kept by person only; `preloadPeople` (167); `buildRealPerson` (170) makes the skeleton from the rig, so copies can share it. `seenBy` already reads the camera's distance at each draw. `PEOPLE_LOD` thins only how often bones move.
- **Which copy.** Choose by how many pixels tall the person is drawn, not by the name of the screen: a zoom then brings the nearer copy, and a dense phone screen is counted. Height, distance, the lens's `fov` and the drawn picture's height give it. `src/main.ts`'s `adaptRes` changes the resolution while playing, so leave a margin between going lighter and coming back.
- **The distances are only a start.** `lighter.json`'s two columns disagree in pixels: with the sheets' 56-degree lens, a 1.65 m person at the townspeople's phone distances is about 25 to 50 pixels tall, and at their 1920x1080 distances about 56 to 93. Every 24 and 30 m is an estimate (AS4-D8). The weaver's and the baker's 18 m are too near (AS4-R8, AS4-R5); AS4 has since written 24 for both in `authoring/characters/people/lighter/far-distances.json`, which `lighter.json` did not carry yet this evening. The far child loses the smile (AS4-R4).
- **Swapping someone on screen** has traps: the near-lens fade clones their materials (`src/occluders.ts`), and the cloth tint and draining colour are uniforms shared per person. Other cameras may also draw them (check the pool's mirror), and should not choose the copy.
- **The tiers**, `src/quality.ts`: `TIERS` (48), `quality()` (88), `autoBenchmark()` (122). Low's row already has `finish`, `fxaa` and a cheap glow, but `post: false` leaves them unused. The address can turn each on today: `quality=low&post=1`, `quality=medium&shafts=1` (also `ao=`, `paint=`, `glowscale=`).
- **The picture's last passes:** `createPaintedPost` in `src/painted.ts` (352), whose `liteShafts` gathers rays at half size without the contact shadow; `ShaftPass` and `FinishPass` in `src/kit/finish.ts`. The painted strokes need the contact shadow's depth.
- **After a graphics loss:** the handler in `src/main.ts` (170) now redraws the sky's reflection and the sun's shadow (UI1). Still kept: the maps of `cityShadow` (`src/city/city-shadow.ts`) and `skyProbe` (`src/city/gen-probe.ts`), whose `tick` returns while its `key` is unchanged. Both are handed the renderer (`cityShadow` only in its `tick`), so each can hear `webglcontextrestored` itself. Forgetting the key is not enough: `src/main.ts` draws a picture as soon as the graphics are back, before the city ticks, and with the pause card open the city does not tick until play goes on. So keep the last sun, mood and root and redraw at once. `tools/probes/ui1-lost.mjs` shows how to force a loss (its scenes `back` and `cardback`).
- **Drawing tools:** `tools/probes/ts-hook.mjs` lets node import the game's `.ts` data; `jn1-wire.py` and `zn1-build.sh` (both in `tools/probes/`) are patterns for a wire script and a build script; build over your one copy in place, where ZN1 took a fresh label each time.

## What starts now, and what waits

**Now, without touching a file in other hands** (3 and 4 are what a player gets from this part; 1 can be seen only in your wired copy, and 2 is a printed table):

1. **The chooser**, `src/kit/copy-by-size.ts`, entry `copyBySize`: pixels tall and the copy worn now, in; the copy to wear, out. No game content in it. The thresholds go in `src/people/people-copies.ts`. To see it at work, wire it into your build copy only, with `tools/probes/tq1-wire.py`.
2. **The table**, `tools/probes/tq1-tiers.mjs`: what each tier draws differently today, read from the code and printed. The numbers come from `src/quality.ts` and `src/worlds/first-words-city.ts` (`CITY_TIERS`, `CITY_GEN_TEX`, `CITY_LANTERNS`, `CITY_SHADOW`, the `from:` rows); the branches from wherever the tier is asked (`src/main.ts`, `src/city/city.ts`, `src/city/court-place.ts`, `src/court-garden.ts`, `src/zip/zip-v5.ts` and others: search `tier`, `gfx.` and `quality()`). Say for each row whether a player would see it, and whose file it is.
3. **The city's light after a loss**, in `src/city/city-shadow.ts` and `src/city/gen-probe.ts`. Nobody holds them.
4. **Low's glow, edges and lens.** Compare Low as it is, Low with `post=1`, and High. If it is the same picture, turn it on in Low's row. Auto never gives Low, so only a player who picks it meets the change; say plainly that its cost on a phone is unmeasured. Every logic run (`VL_CHIP=intel`) plays Low too, so all the workers' checks would draw the glow on the Intel chip: say so in your report when you turn it on, so the supervisor can choose the moment or have those runs add `post=0`.

Then stop and report.

**Later, each on the supervisor's word:**

- **The copies in the game** (`src/people/real-people.ts`): after MF2 lands. The Warden's (`src/warden-figure.ts`, its loader at 115): after AF1, which owns that file now, and AS4's second round. The low and far elder and Warden need both sides of their cloth drawn, or a look from behind with arms raised (AS4-R3; `quality/as4/elder-onesided.jpg` and `warden-onesided.jpg` may already answer part of it): today the game draws only the front (`real-people.ts:226`, `warden-figure.ts:105`). Look too at the foot of the Warden's robe (AS4-R1), the lights in his hood (AS4-R2) and the low townspeople close up (AS4-D1).
- **Every timed number:** when the supervisor gives a quiet window with the game alone on the card. About twenty workers share it now, so take none before, and never one from a look run. Then follow `docs/START-HERE.md` section 6 and `tools/probes/README.md`, "Two kinds of hold"; `an4-time.mjs` and `pm2-time.mjs` are patterns. To time:
  - the court with full and with lighter people: is about 7,000 triangles light enough?
  - Low with its glow, and Medium with shafts, before Medium changes;
  - Zip v5 (`zip=v5`) on High on the RTX (ZM1-R4: Low v5 has 72,815 triangles, today's Zip 52,515);
  - "twelve dragons", and "dragon" then "many", on High and Low (AS1-R4). Twelve are 792 draws, and all are traced in one frame. Likely mends: keep each shape's merged corners and edges in `src/kit/compile.ts`, start one copy a frame (the loop is in `makePainted`, SY1's after the split), and later join each part's materials;
  - the ride on the wall of water, on every tier (LW1; never measured; `wallride=1` opens it until it is wired into the story);
  - the old game's leftovers: a number first, then a judgement whether it is worth doing.
- **A real phone:** Zip v5 on Low and Medium before it becomes the default (ZM1-R4), and whether Medium holds. Desmic opens the level with `play-phone.cmd`. The game's own frame-rate test (Settings) stands in views chosen for the old game (`src/worlds/first-words-bench.ts`), so prepare something that measures this level.
- **`src/main.ts`:** after SV1, then HN1. The single wait (the measuring at 1542-1544; measuring before the city is built is one way), staged voice loading (`voice.preloadAll`, 1009) and the settings rows. `src/title-first.ts` is SV1's: agree the title's part with it.
- **Staged motion files:** `src/people/clip-library.ts` after ZM1; the eight files asked for at once in `src/painted-life.ts:73` after CT1 and QM2; `src/kit/voice.ts` after VZ1, then VO1.
- **Subtitles and lettering:** `src/kit/air-letters.ts` after SB3 and UI1. "A setting restores plain subtitles for anyone who needs them (the lab's console draws them)" is the page's idea of it; the two settings rows go in with your turn at `src/main.ts`.
- **The tree and the boats on Low** (`src/city/court-place.ts` 69, 308, 358; `CITY_TIERS`): WL1's files, then WL2's. Write the exact lines in your notes for WL2.

## Files

- **Yours now:** `src/quality.ts`, `src/painted.ts`, `src/kit/finish.ts`, `src/city/city-shadow.ts`, `src/city/gen-probe.ts`. New: `src/kit/copy-by-size.ts`, `src/people/people-copies.ts`, `tools/probes/tq1-*`, `quality/tq1/`, `TASK-TQ1-NOTES.md`; the build copy `_scratch_review/tq1/game-a`.
- **Yours when the supervisor says so:** `src/people/real-people.ts`, `src/warden-figure.ts`, `src/kit/compile.ts`, `src/people/clip-library.ts`, `src/kit/voice.ts`, `src/kit/air-letters.ts`, `src/main.ts`.
- **Read, never edit:** everything else. In particular the city and court files (WL1, then WL2), `src/city/play.ts` (QM1, then the split), `src/warden-figure.ts` until AF1 is done, `src/story.ts`, `src/title-first.ts` (SV1), `src/zip/` (ZM1), and the models with `lighter.json` (AS4: a fault in a copy goes in your notes for it).

## Decided already, and not yours to decide

- High does not get worse. "No automatic quality step-downs." (`docs/START-HERE.md`, section 3)
- Supervisor: about 7,000 triangles for a low townsperson is accepted until you have measured.
- A tier may do less of a thing; it should not look like another game. Where that line falls is your eye's work: say what you chose.
- Desmic's: whether Zip v5 becomes the default, his verdict on his phones, and whether Auto may ever start a weak phone on Low.

## What to show

- The tier table, as printed.
- At each size (844x390 and 1920x1080) two look runs, each full of stills, as JPEG sheets. Changing the tier means loading the page again, so one run cannot hold everything:
  - the tiers: the first view, a close face, and a lamp or the Warden's light, on High, Medium, Medium with `shafts=1`, Low, and Low with `post=1`;
  - the court from the wired copy: full people beside chosen copies, still and walking, from the front and behind, with the pixels at which each changed. The forced loss below goes in this run.
- The town before a forced loss and in the first picture after it, once in play and once with the pause card open. The logic lane can show that both maps are rebuilt; how they look needs the RTX.
- Say plainly what was not seen: any speed, any phone, anything judged only from a wired copy.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Many copies of one thing (AS1-R4).** If TQ1's timing asks for it, TQ1 writes the change to the loop in `makePainted`;
  SY1 puts it into `play-making.ts`.
- **The great tree's leaves and the boats on Low.** TQ1 writes the exact lines; WL2 puts them into `src/city/court-place.ts`
  and the city's data when those are its own.
- **`src/main.ts` goes SV1, HN1, TQ1, JG1,** each on the supervisor's word. JG1 is the fourth turn: TQ1 says in its report when it is done
  with the file.

If something in this brief cannot be done as written, stop and report instead of working around it.
