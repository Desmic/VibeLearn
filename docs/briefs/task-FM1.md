# Task FM1: the town says itself (film)

23 December 2026. Opus worker. Read `docs/briefs/SWARM-20261223.md` first (the shared rules; its 07:00 and 12:30 additions apply to
you). Supervisor: Claude. Owner: Desmic. Notes: `experiments/bellweather-arcade/TASK-FM1-NOTES.md`. Game paths below start at
`experiments/bellweather-arcade/`.

## Why

Desmic on the opening (`docs/OPENING-STORYBOARD.md`): "through the opening scene, make it clear to the player what kind of world they are
trying to inhabit." And on how (20 Dec, `docs/DIRECTING.md`): "How would you direct a movie? So that tell a story visually using
pictures and sounds and experience. Acting of actors. And all that."

The storyboard's board 4 (Claude's draft, his to change) has the moment this task makes: "Then the bells: the whole town says its
morning saying together; people turn to each other as they say it, and for a moment the street is one voice." It was never built. Four gaps:

- **The saying is never seen or heard** (found by two readers). The Warden's longest line is "Every morning you say yourselves
  again so that you will not hear that. I can take it away." A first-time player has never met what he means, so it cannot sting.
- **The town never rings its bells.** `bells()` in `src/film/film-sound.ts` has no caller, and is four sung notes.
- **Any key or touch after 2.5 s throws the whole film away**, without a sign that it will; a returning player is never told they can skip.
- **FS1-R11: the first sight of the city has a straight line across it**, flat peach below and a speckled band above
  (`quality/fs1/after2/handover-1920-film.jpg`, 47 to 47.8 on its page clock).

## What the player gets, most felt first

1. **One voice.** The man has made his glass flowers; the cheer has gone from his face; he is alone with them. Then a bell, and others
   answer. People who were each busy with something lift their heads, find one another's eyes, and say the same few words together, he
   among them. Their faces are alive with it. It is warm and a little overwhelming, and it is over almost at once. The player has seen
   a town do the thing that holds it together, and perhaps what it does for a man who had just begun to wonder. Nobody says so.
   Later, when the Warden offers to take it away, they know what he means.
2. **A town already awake.** As the mist thins and the lens climbs to the court (about 9 to 19 s), there are people living there: the
   morning beginning in small things seen from far off, then nearer. What they do is yours to find. It could prepare the bells.
3. **A clean first sight.** The city comes out of cloud with no line drawn across it.
4. **A film that stays.** A brushed screen or a stray key does nothing lasting. Somebody who wants to go on can, on purpose, and finds out
   how from the picture itself.

What the saying is in the story (`docs/THE-STORY.md`, "Why nobody in town can beat him"): "the town says itself again every morning (the
morning saying; the festival's first line is the one new thing each year)", and the Warden "knows it by heart". `docs/WORLD-BIBLE.md` section 1
still ties the saying to one festival night a year; the story page wins.

A picture you may like or leave: in that same section, things here carry the sentence that made them as a visible grain,
and last while somebody goes on saying it. The place itself could answer the saying: grain waking in walls, rail and paving.

## What exists to build on

- **The film's clock and lens:** `src/opening-film.ts`: `frame()` runs the film, `buildShots()` and `sampleTrack` (`src/film/track.ts`) the lens,
  `holdInput()` calls `skip()` on any `pointerdown` or `keydown` once `t > FILM.skipAfter`. After an early Start the clock begins past 2.5 s,
  so the first touch skips. `skip()` lands just before the hand-over and leaves Zip whole. `window.__vlFilm` has `seek(t)`, `skip()`, `t`, `who()`.
- **The data:** `FILM` in `src/worlds/first-words-film.ts`. Board 4 runs 34 to 44 s: he speaks at 34.8, cheer 37.0, they leave from 38.4, he is alone from
  40.0, asks at 41.2; shot `glass` ends close on his face. The day starts to go at 43.6 (`birth.light.falls`), board 5 starts at 44.0 with
  the town quiet round the pool, and control comes at 63.4. All times are absolute, so added seconds move every later number, the sound's too. The
  supervisor asked HA1 to keep the opening no longer than it was, because a first-time player has not played yet. The saying may
  fit best in the seconds that are there, or as what brings them to the pool. If it needs more, say how many and why.
- **The people:** `buildFilmCast()` in `src/film/cast.ts`: `crowd` (14 seeds), `man` (`buildRealPerson('elder', ...)`), `place()`, `once()`, and in `tick()` the
  `if (b === 4)` block. A person has `play`, `idle`, `lookAt`, `feel`, `saying`. Recorded clips that fit: `ConvA`, `ConvB`, `ShrugOpen` (`cmuTalk`, already loaded).
  By 40 s the eight round the tower are walking off to the west behind him, and `held4` has started a held note of 6 s: the
  storyboard's "one held note under the man's breath", which the bells can break. The cast's tick hides all its people at every frame and shows only
  the current board's, so nobody of the cast is there before 19 s; the court's own people may be. Look at who is there already before adding.
  Recorded stances stand turned from their own front; `readStance`/`facing` take that back. `faces()` hides a crowd member whose face is in the shot
  already. New people and things belong under the cast's `root` before its warm-up at the end of `buildFilmCast`, or their first picture stalls. For
  distance there are light copies, `public/characters/<who>-far.glb` (AS4; read `TASK-AS4-NOTES.md` for where they fail).
- **The bells:** five hang in the court by the arcade: `Bell0` to `Bell4` in the group `bell-frame` (`kit-bell-frame` is only the posts and the beam).
  `src/story.ts` already swings them with `createSwingers` (`src/kit/swing.ts`), whose strike sounds `sfx.bell`; its tick sets their whole rotation each
  frame, so a swing of yours has to come after it or go on a parent. Three more hang in the great tree as decor (`OA_TREE_BELLS` in `src/worlds/first-words-city.ts`; groups named `oa-bell`).
  Find them by name in the scene and swing them from your file. While the lens is more than 32 m from the court's middle, `court-place.ts`
  does not draw the tree's bells or the tiny people on the galleries (`OA_FAR` in `first-words-city.ts`): that is nearly all of the climb, so what is to be
  seen from afar has to be your own.
- **Sound:** `src/kit/voices.ts` (`murmur`, `laugh`, `wonder`: people without words, no clips); `voice()` and `glass()` inside `filmSound()` show the film's own way
  (they are private to it); `audio()` and `canSound()` from `src/sfx.ts`. MU1's `chime` and `choir` in `src/kit/instruments.ts` (`createMadeBank`,
  `playMade`) can be called; that file has not landed and may still change. MU1's thread: the film sings E G A and leaves out the C until Zip's voice
  returns. `bells()` as written sings the C. Made voices take time to work out, so `ahead()` in `film-sound.ts` makes them one at a time while the sky is up;
  a chorus worked out at the moment it sounds would hold the picture.
- **The line (a lead worked out from the numbers, not looked at in the game):** the cloud sea here lies from y -122 to -60 (`CITY_SEA`). The shot `rise`
  starts at y -76 and passes -60 at about 12.8 s, so while the mist thins (gone at 12.6) the lens is still inside the cloud. In `src/kit/cloud-sea.ts` the haze
  that hides the horizon is only drawn when the lens is above the tops (`if (ro.y > uTop) far = ...`). The true horizon falls at roughly 77 to 82% of the way
  down the picture from 10 to 11.4 s, where the line is. After a long load the mist begins to thin at 8.5 s, not 9.6 (`AFTER_WAIT` in `src/opening-film.ts`), and
  FS1's picture is of that case, so the line shows longer there. The same crossing may be FZ1-D4 in `qa/found-20261222.md`: the sky jumps from yellow to blue at about 13 s.
- **Tools:** `tools/probes/ha1-stage.mjs` plays the film's cast on a bare floor in software, with no card and no queue: good for blocking and acting.
  `ha1-scout.mjs` tries lenses, `ha1-film.mjs` takes stills at given film times, `ha1-build.sh` is the build, `mi1-wire.py` is a wire script to copy
  (it runs after the build script has copied `src/` and before it compiles). Make your own `fm1-` copies: the build writes into HA1's folder and the film and scout
  probes queue under HA1's name. The stage has no court, so no bells or galleries, and no sound. Start a film run at 33 s or earlier for board 4: a seek fires no cue it jumps over.

## What starts now and what waits

**Now, in new files, seen through your own build copy** (`_scratch_review/fm1/game-a`; the wire script edits that copy only):

- Parts 1 and 2 as data and one entry, `buildTownSaying(...)`, with a tick on the film's clock and a clean end for a skip or a seek. Its
  lenses, times and people are in your data file. The wire script puts its shots among `FILM.shots` and calls it from the cast's tick.
- The bells and the wordless chorus, complete without any recorded voice.
- The saying's words: a few candidates, short, in your data file, with the one you would choose first. Also `VOICE_LINES`
  (`{ speaker, text, direction }[]`) for several people of the town saying it, so it can be acted later. Changing it should be one edit.
- Part 3: the cause confirmed and a mend tried (the lens's keys are the likeliest place).
- Part 4: the deliberate skip as a small kit file, and its mark, tried through the wire script. The storyboard's idea is a hold. When the graphics
  are lost the touch goes back to the page (`stopped()` in `src/opening-film.ts`), which your version keeps. While the film runs, only the picture and the film's own
  `layer` (`src/film/lab-first.ts`) are visible. Several probes call `__vlFilm.skip()`, so that call stays; `ha1-skip.mjs` skips with a tap and will need the hold.

Then stop and report, with the exact edits each held file needs. What the supervisor can judge at that point: the list under "What to show", all of it from
your own build copy.

**Waits, until the supervisor says so:**

- `src/film/cast.ts` and `src/worlds/first-words-film.ts`: after **HA1** lands. Parts 1 to 3 go in.
- `src/opening-film.ts`, `src/film/lab-first.ts`, `src/film/film-sound.ts`: after **FS1** lands. Part 4 and the sound go in.
- The acted chorus: after the supervisor has chosen the words and the voice worker has made the clips.

Nothing here waits for the split (SP1).

## Files

- **Yours, new:** `src/film/town-saying.ts`, `src/film/saying-sound.ts`, `src/worlds/first-words-saying.ts`, `src/kit/hold-to-pass.ts`, `tools/probes/fm1-*`,
  `quality/fm1/`, `TASK-FM1-NOTES.md`, and your build copy `_scratch_review/fm1/`.
- **Yours after the landings above:** `src/film/cast.ts`, `src/film/lab-first.ts`, `src/film/film-sound.ts`, `src/opening-film.ts`, and `FILM` in
  `src/worlds/first-words-film.ts` (`LAB_END` in the same file is GT2's; you take turns on it).
- **Read and call, do not edit:** `src/zip/` (ZM1), `src/people/` (MF2, CT1), `src/city/` (WL1 and others), `src/kit/instruments.ts` and `src/worlds/first-words-score.ts`,
  `first-words-sound.ts` (MU1), `src/kit/voice.ts`, `src/worlds/first-words-voice.ts` and `public/voice/` (VZ1), `src/sfx.ts` (FS1), `src/main.ts` (one package at a
  time). `src/kit/cloud-sea.ts` is not yours either (no owner is named for it): if the line is better mended there, write the exact change for the supervisor.

## Decided already, and not yours to decide

- The supervisor chooses the saying's words from your candidates. Until then the wordless chorus stands.
- The Warden's line stays as it is; it is voiced.
- HA1's arrival (44 s on) keeps its staging. The blank cream just after the wait (FS1-R15) is FS1's. The flickering slab and the thin broken lines on the
  paving (HA1-D4, HA1-R25) are WL1's.
- If Zip should ever react to a memory of the saying, note where and to what; his reactions are not edited here.
- Whether the film is right is Desmic's verdict.

## What to show

- From the software stage, before any look: one sheet of the saying's blocking and faces.
- One full look run per size, 844x390 and 1920x1080, on the RTX, muted: a sheet from 9 to 19 s (the line gone, the town awake, the sky at 13 s) and a sheet from 34 to
  46 s (the man, the bells, the voice, the quiet after). Put today's picture of the first city beside yours.
- On the logic lane (`VL_CHIP=intel`): a tap, a short key press and Escape leave the film running; the deliberate skip ends with Zip whole and control given.
- The candidate words, as a short list with your first choice.
- The sound as a short file from an offline render, with its levels.
- Say plainly what was not seen or heard: nobody has listened to the film yet (the pass with Astra is the supervisor's and still to come), and stills do not show
  whether voices and mouths feel together.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **Passing a scene on purpose.** FM1 makes `src/kit/hold-to-pass.ts`, entry `holdToPass(...)`, with no game content. SV1
  uses the same one for scenes already seen; HN1 lets a pad's button drive it. Until FM1 has reported, SV1 and HN1 plan for
  it and do not write a second one.

If something in this brief cannot be done as written, stop and report instead of working around it.
