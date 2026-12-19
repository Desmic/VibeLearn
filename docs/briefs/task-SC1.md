# Task SC1: the court as two directed scenes (the morning; he comes)

20 December 2026. Written by Claude (supervisor) for one Opus worker. Replaces brief WC2. City level only.

## Why

Desmic, 20 December, by voice:
- "It is not meant to be a mechanic ... It is meant to be an experience. To be experienced. How would you design a
  movie? How would you direct a movie? So that tell a story visually using pictures and sounds and experience.
  Acting of actors."
- "It's about Zip experiencing the world around it. Through empathy and compassion."
- "focus your energy and also the sub agent's energy more into building the game the story, the world we're trying,
  and the gameplay that we are trying to show. Right now."
- "we spend too much time on testing things. Rather than building it."

What stands in the court today (workers WC1 and GC1, committed): eleven townspeople dressed by pursuit, a court
that is half garden, the Warden's first case with its beats and lines. The supervisor's read: the people are toy
figures whose faces are too small to read and who do not act; the Warden is a small dark spired shape with purple
eyes in a corner; nothing is staged. Zip is now the new model (`src/zip/zip-v3.ts`; his face is a placeholder, a
new head is coming, so stage him from behind and from the side).

## Read first

`docs/DIRECTING.md` (this task is built to it), `docs/THE-STORY.md` section 0 and section 4 (the Warden),
`docs/OPENING-STORYBOARD.md` boards 4 and 7, `docs/briefs/ENVIRONMENT.md` (the 20 December block at its top only),
`experiments/bellweather-arcade/TASK-WC1-NOTES.md`, `TASK-GC1-NOTES.md`, `TASK-ZC1-NOTES.md` (the test hook
`window.__vlZipV3`), and look at paintings 39, 40, 41 and storyboard sheets 50 and 51 in
`experiments/bellweather-arcade/authoring/concepts/out/` (Zip in 39 and 41 is the old one; ignore him there). Say in
your report what you did not read.

## Scene A: morning in the court (before the Warden)

**The feeling to leave:** this place is glad, and I am glad to be in it; and under some of these faces there is
something nobody says.

**The picture:** paintings 39 and 40; storyboard sheet 50, the man with the glass flowers.

Build, in this order:

1. **The film comes in.** When the player slows and stops near a person (walking past does nothing), the camera
   eases in and down to that person's eye-line with Zip's shoulder in frame, the rest of the court softens, and
   the court's sound narrows to that person's own sound. Walking on eases it all back. No prompt, no button, no
   text, no marker over anyone's head. It must feel like a cut a director chose, not a camera mode.
2. **People who act.** Give at least five people in the court a few authored seconds of acting each, looping with
   variation, readable at the close camera and still alive from across the court. Face, hands, weight, breath.
   The acting is data (`src/worlds/`), the player for it is kit (`src/kit/`). The first five:
   - **The man with the glass flowers.** He sets them, perfectly. Stops. His hand stays in the air a moment too
     long. He looks at the lake, not at the flowers.
   - **The two friends at the bench.** One draws breath to say something and does not. The other has noticed and
     looks at their own hands. Then both laugh at once, a little late.
   - **The old woman.** She laughs with the crowd half a beat after it; her hand goes to her chest; she smooths
     her sleeve.
   - **A child.** All question, whole body, pulling at a sleeve, already somewhere else. No weight at all: she is
     the contrast.
   - **Someone back from the wall of water**, still lit up from it, telling it with their arms; then, between two
     breaths, quite still.
   Improve the people themselves as far as the acting needs (larger readable faces, eyes that look at things,
   hands that open and close). Nobody names a feeling in words.
3. **Zip acts too.** Near a person his head and chest turn to them, his patterns of light answer what he is
   standing in front of (drive them through the feelings already built; quiet them at calm, they are too busy),
   his scarf settles. He is the lead actor; he explains nothing.
4. **Each person has a sound**: a hummed phrase, a breath, a working rhythm, made with what `src/kit/soundscape.ts`
   offers or small additions to it. Your runs are muted, so say in your report that you have not heard them.
5. **A kindness lands.** If the level already lets Zip make a thing near a person (`story.offerCreation` and what
   is around it), let the person take it: look at it, laugh, keep it in their hands. Build no new speech system
   for this; if nothing usable exists, leave this item and say so.

**Left unsaid:** what is under the smile. No line, card, count or reward anywhere in this scene.

## Scene B: he comes (the Warden's first case, staged as painting 41)

**The feeling to leave:** a quiet that sounds like kindness. He is not a monster. He is tired.

**The picture:** painting 41, the figure and the light only.

Keep WC1's beats, lines and timing data. Change what is seen and heard:

1. **The Warden himself.** Remove the black spired shape and the purple eyes. He is the tall narrow pale figure of
   painting 41, nearly three metres, cold satin white, a calm mask, a few thin straight red lines, long open
   hands, a vast pale ring rising behind him. Build him in code or from parts in the repo; no generated or
   downloaded models. Desmic: he "represents the dark side of humanity"; asked whether gentle and tired fits that,
   "Yes ... because he is exhausted." So his acting is exhaustion: slow, head a little bowed, hands that open as
   if setting something down, never a raised voice, never a sudden move.
2. **What he does to the court.** Soft threads lift from people's mouths and chests toward him; the glyph at each
   collarbone turns white, one by one; kites hang still; colour leaves the court from its edges inward while Zip,
   Mira and her dome keep theirs. People under him go easy and still: less themselves. It must look nothing like
   the kindness of scene A.
3. **The camera.** Low, behind the crowd, looking up at him; then faces, close enough to read the easing; Mira
   stepping across Zip.
4. **The sound.** He is heard as things going quiet, one at a time, down to a single held note.

## Rules

- **Reuse before you build** (Desmic: "reuse anything that we have built so far. If we can."; "we can keep many of
  the things like clouds and the lighting we have made"). The sky, clouds, light, moods, court, garden, people's
  rigs and dress, face rig, sound kit and camera kit stay and are built on; `docs/WORKFLOWS.md` section 4 lists what
  is kept, re-staged and discarded. Say in your report what you reused.

- The old game is frozen at the git tag `old-game-20261220` and is not kept working. Make the city level the
  default start if that is a small change; otherwise say what it would take. Do not protect anything behind a
  switch.
- **Your checks are only these:** `npx tsc --noEmit` is clean, the build succeeds, the game starts, and you have
  watched each scene on the RTX (844x390, High, muted, one game window at a time, closed when you finish, never
  close a Chrome you did not start). Run no flow test, no `npm run check`, no benchmark, no before-and-after runs.
  Read the frame time once per scene, at the close camera and at the wide one, and report it.
- Lines, looks, acting and timings are data in `src/worlds/`; reusable drawing, camera and sound are kit code in
  `src/kit/`. Do not reword an existing voiced line. New lines only if a scene cannot do without one: short,
  listed in your report.
- Landscape only. Keep every file's line endings. No new dependencies. No git commands that change anything, no
  publish, no downloads, no voice generation, no subagents. Deleting is not permitted on this PC: move, never
  delete. If something here cannot be done, say so and carry on with the rest.

## Hand back

- For each scene: four to six pictures at 844x390 and two at 1920x1080 in
  `experiments/bellweather-arcade/quality/sc1/`, and one true-speed recording of the scene played through in
  `quality/sc1/video/`.
- Notes in `experiments/bellweather-arcade/TASK-SC1-NOTES.md`, kept current so the work can be resumed.
- A final report of fifteen lines at most: what is built for each scene, the frame times, where each scene falls
  short of its picture, what you could not do, and what you have not seen or heard.
