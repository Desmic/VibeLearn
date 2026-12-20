# Task FL2: the opening film re-shot in the rebuilt place, with the new Zip and the new people

20 to 21 December 2026, night. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build,
don't test), `docs/OPENING-STORYBOARD.md`, `docs/DIRECTING.md`, `docs/THE-STORY.md` section 0,
`experiments/bellweather-arcade/TASK-FL1-NOTES.md` (all of it: what was built, what each board still lacked),
and the "what changed" parts of `TASK-OA1-NOTES.md` (the place), `TASK-ZC5-NOTES.md` (Zip v4: his face, expressions,
reactions) and `TASK-PM3-NOTES.md` and `TASK-AN3-NOTES.md` (the people and their recorded motion). Look at paintings
`authoring/concepts/out/39-arrival-court-chatgpt-20261219.png` and `34-wind-print-habitat-chatgpt-20261217.png`, and
the storyboard's picture sheets 50 and 51.

## Why

Desmic, 20 Dec: the opening "is to be animated"; the bar is "as close to a AAA game as we can get"; "It's like a
really good movie"; and of the opening area: "Give the sense of beauty, scale, wonder. That we are trying to
achieve." The film is the player's first minute. It was shot (FL1) before the place was rebuilt round the wall of
water, before Zip had a real face, and before the crowd were real people with recorded motion. Its lenses now look
at a different place: some shots got better by accident, some now show the wrong thing. This task re-shoots it so
every board is a frame worth pausing on, and so the film hands over to play as one piece.

## What to build, in order; finish and watch each board before the next

0. **Look first.** Play the film as it stands on the RTX (844x390, High, muted), a still every second, and write in
   your notes, board by board, what each shot now shows against the storyboard. That list is the work.
1. **Board 2, the arrival** (the point of light, the mist, the city): the lens should discover the place the
   paintings show: the wall of water rising and bending overhead with the town on it, the lake at its foot with
   boats, the hanging isles, the court as a garden with the great red tree. Scale by something small against
   something vast (a boat, a kite, people at the rail). The level has its own wall now (`src/kit/lake-wall.ts`,
   placed by OA1's `court-place.ts`); the film's own separate wall, if it still draws one, must not double it:
   one wall, the level's, seen from the film's lens. A true dawn leaning to morning, not flat noon.
2. **Board 3, saying makes things** (her word "across", the bridge, the carriers): her mouth and the word must read
   at the lens used (come closer on the word, or let the word be seen leaving her), then the wide shot of the
   bridge growing over the lake or the cloud, whichever is the truer picture now. The people in the court are the
   real cast with recorded idles: use them, do not hide them.
3. **Board 4, the old man and his tower**: his face carries it already; the tower should not be a mass that blocks
   the frame; the crowd's cheer is recorded motion now (AN3: four cheers): frame it so it is seen.
4. **Board 5, the making of Zip**: the light gathers from water, trees and people in streams one can follow with
   the eye (FL1: "reads as sparse motes"), the town dims as it gives and warms as he forms; then his face. Zip v4
   has eyes with lids, a mouth and seven expressions: the film's best close-up is his eyes opening (lids from
   closed, a breath, `wonder`), held long enough to be felt. The child ties his scarf: her hands at his neck in
   frame, him standing still and looking down at her (FL1: caught mid-stride), a small smile, then he looks up and
   out at the place. Find and remove the 1.7 s hitch AN2 and PM3 saw in this board (a file fetched or a shader
   compiled on first use: load or warm it earlier, during board 1's black).
5. **The hand-over**: the last film lens eases into the game's own play camera behind Zip with no cut, no pop of
   the interface, his first view composed (the wall on the right third, the tree on the left, the path ahead),
   input given the moment the move ends. Tap-to-skip still lands in the same composed view.
6. **Frame time**: the film's boards ran at a median 20.8 ms, p95 28 to 35 ms (FL1). Find the two heaviest moments
   and bring them toward 16.7 ms without removing what is seen.

## Rules

- Yours: `src/opening-film.ts`, `src/film/track.ts`, `src/film/set-pieces.ts`, `src/film/film-sound.ts`,
  `src/worlds/first-words-film.ts`, `tools/probes/fl2-*` (new; start from `fl1-look.mjs` and `fl1-film.mjs`),
  `TASK-FL2-NOTES.md`, `quality/fl2/`.
- **Two other workers are active** in this working copy: OA1 (`src/city/**`, `src/kit/lake-wall.ts`,
  `src/worlds/first-words-city.ts`, court kit and garden data, `authoring/place/**`, `public/props/place/**`) is in a
  fourth pass on the place (clearing the old lower town out of the lake, boats, the tree's canopy, warmer paving and
  banners): the place will keep changing a little under your lenses, so compose by what is there when you shoot and
  re-check your boards at the end. AN4 (`src/people/**`, `src/painted-life.ts`, `src/court-scene.ts`,
  `src/film/cast.ts`, `src/film/gathering.ts`, `src/worlds/first-words-court-acting.ts`) is on the people. If a board
  needs a change in `cast.ts` or `gathering.ts` (who stands where, who cheers, the gathering light's streams), write
  exactly what you need in your notes under "For AN4" and tell the supervisor in your report; if AN4 has finished by
  then (its `TASK-AN4-NOTES.md` says done), the supervisor will pass the files to you. Zip (`src/zip/**`) is not
  being worked on now: call him through what he exposes (`window.__vlZipV3`: express, feel, react, look, state); do
  not edit his files. If you need the level's wall to take a film option (a lens-dependent fade, say), ask the same
  way; do not edit `lake-wall.ts`.
- Not yours: `src/story.ts`, `src/first-run.ts`, `src/main.ts` (if the hand-over needs one small edit there, re-read
  the file just before, make it small and whole, and name it in your report).
- Sound: you cannot hear. Keep the film's sound cues in step with any timing you change (`film-sound.ts`), change
  nothing else in it, and list every timing change for the listening review.
- Nothing is downloaded, installed or generated; no calls to Meshy or any outside service.
- The film rule holds: the inner story is told by camera, acting, sound and light, never by a meter or a caption.
  No flow test, no check suite, no benchmark suite. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch.
  The game window lock is shared by three workers: `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` (wait and
  retry if it exists; never move a lock you did not take; hold it only while a build or a browser of yours runs),
  release by `mv` to `_scratch_review/gamelock-done-<time>-fl2`. Close every browser you opened. Muted, landscape
  844x390, High, on the RTX; also one pass of stills at 1920x1080.
- No git changes. No subagents. Never delete files on this PC (drive C: is nearly full: temporary files go under
  `E:/Projects/VibeLearn/_scratch_review/fl2/`). Keep line endings.
- Look at every still and recording you take: a film is judged moving, at true speed; say what you judged from
  stills only. If a constraint cannot be met, stop and report; do not work around it.

## Report

At most 30 lines: board by board, what the shot shows now and the one frame of each you would put on a poster (file
names); the hitch's cause; frame time before and after; every timing change; what you need from AN4 or OA1; what
still falls short of "a really good movie", hardest first.
