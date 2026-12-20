# Task SN1: the sound of the first level, and the morning staged for the player's eye

20 December 2026. Supervisor: Claude. Read `docs/briefs/ENVIRONMENT.md` (its 20 December block: build, don't test),
`docs/DIRECTING.md` (sound is one of the four ways the story is told), then in full
`experiments/bellweather-arcade/TASK-AV1-NOTES.md`: an outside reviewer (Astra) played the merged build, captured its
sound to file and listened. This task answers its points 4 and 9 and the sound half of 5 and 10. Its recordings are
in `quality/av1/*.wav` (court, people, pool, seal, route, outcome) with the stills beside them.

## Why

Desmic: "Live RTX gameplay and audio verification, is paramount"; the story is told "like a really good movie". What
the reviewer heard:

- The Warden's scene gets LOUDER when it should empty: "By the question, the air has gone but the scene has got
  LOUDER. 34-69 sits near -35 dBFS RMS in one-second windows versus about -42 before and -47 in the dip"; "That steady
  tone lasts through several cuts, long enough to sound like equipment left on"; "A conspicuously cheerful three-note
  chime at 52 over the held note breaks the spell near the dome"; "No comparable audible change as words leave or Mira
  volunteers."
- Everything made sounds the same: "almost the same bright flourish again ... Clear success signal, little clue what
  material or animal arrived"; "the same ascending figure plus a ringing chord marks several different solves";
  "the bird and word sounds are too similar"; "I missed the sound of individual blocks meeting stone"; "I didn't hear
  a distinct latch or a lift into flight."
- The morning has no people in it: "I cannot locate separate splashes or people laughing back"; "the same spaced high
  double ping repeats sharply enough to sound like an alert"; "No clear breathing or human laugh."
- The end: "wind grows broad and stays audible all the way under the black lab card. The picture cuts indoors but my
  ears are still outside."
- The morning's pictures: "Cannot see the row being planted or follow his eyes to the lake. In glass.png Zip blocks
  the contact"; "The two friends ... lean together and tip their heads down at much the same time. I read a shared
  secret, missed a held breath or delayed laugh"; "I lose the child's hand and any sleeve pull behind Zip"; "the same
  round smile across different poses makes it harder to tell who is enjoying what."

## What to build, in order; finish and check each part before the next

1. **A way to hear without ears.** A probe that plays a scene on the RTX (muted at the device, as the reviewer did:
   tap the game's master output before the device, write a mono 48 kHz WAV) and prints, per second, the level
   (dBFS RMS) and a rough brightness (spectral centroid), and for each sound event its name and time. Run it on the
   Warden's scene and on a minute of the morning BEFORE you change anything and keep the numbers.
2. **The Warden takes the sound away.** The curve to hit, measured with your probe: the morning bed about where it
   is; when he comes, birds, water and people stop one after another (not a fade of everything at once); his note
   enters under the level of the bed it replaces and sinks, so that by his question the scene is at least 8 dB
   quieter than the morning, and when the words leave it is near silence with one thin high line; no cheerful cue
   anywhere in his scene (the dome's rise is a soft low swell, not a chime); when Mira offers herself a single warm
   tone answers and is cut off when she goes. After control returns the bed comes back thin, lower than the morning,
   one small water sound first. The lab's two lines at the very end are indoors: the outdoor bed is cut before them
   (a low room tone at most).
3. **Made things sound like what they are.** One cue per kind of material, short and distinct in attack and
   brightness (cloth snaps and flutters; glass rings; wood knocks; wings beat; water splashes; a letter block meets
   stone with a dull knock; a latch clicks; a lift into flight rises). A solved problem gets one small cadence, never
   twice in a row, and not the same figure as a made thing. The bird sounds of the bed and the word sounds must not
   share a register.
4. **People in the morning's sound, without voices.** No voice generation is allowed in this task and no human
   voice is to be faked with a synthesiser. What you can do: the three stops' sounds made softer and each its own
   (the "alert" double ping at the second stop replaced), room left around each (the bed dips a little at a stop),
   and named, empty slots where a recorded breath or laugh will go (id, place, length), listed in your notes for the
   voice session.
5. **The morning staged for the eye** (`src/court-scene.ts`, `src/worlds/first-words-court-acting.ts`): at each of
   the three stops the lens goes to one side of Zip so the contact is seen (the glass flower leaving the hand; the
   child's hand on the sleeve), away from the kite stand; the two friends' reactions are staggered (one holds a
   breath, the other laughs a beat later); the faces differ (not one round smile on everyone: use what the
   people's faces can already do). Watch each stop on the RTX at 844x390 and say what still cannot be read.

## Rules

- Yours: `src/sfx.ts`, `src/kit/soundscape.ts`, `src/kit/instruments.ts`, `src/kit/peal.ts`,
  `src/worlds/first-words-sound.ts`, `src/worlds/first-words-themes.ts`, `src/court-scene.ts`,
  `src/worlds/first-words-court-acting.ts`, your probe in `tools/probes/`, `TASK-SN1-NOTES.md`, files in
  `quality/sn1/`.
- Not yours: `src/first-run.ts`, `src/city/**`, `src/main.ts`, `src/story.ts` (a worker is in the play and the run),
  `src/warden-figure.ts`, `public/characters/**` (a worker is putting the Warden's new model in), `src/zip/**`.
  Keep every existing `sfx.` name working. Where a call site in a file that is not yours must change (a different
  cue, a new argument, a new call), do not edit it: write the exact file, line and replacement in your notes under
  "Call sites for the supervisor", and make your side work the moment that line is changed. Where you can reach the
  same result from your own files (the run announces its steps through `window.__vlRun` and the painted town's cues:
  read SC2's notes), do that instead.
- No flow test, no check suite, no benchmark. `npx tsc --noEmit` clean, `bash tools/build.sh`, start, watch and
  measure on the RTX at 844x390 landscape, device muted, one window. The game window is shared:
  `mkdir E:/Projects/VibeLearn/_scratch_review/gamelock` before a browser (wait if it exists; never move a lock you
  did not take), release by `mv` to `_scratch_review/gamelock-done-<time>-sn1` when your browser is closed.
- No git changes. No voice generation. No downloads. No subagents. Never delete files on this PC. Keep line endings.
- Say plainly what numbers cannot tell you (whether it is beautiful); the outside reviewer will listen again.

## Report

At most 25 lines: the level curve of the Warden's scene before and after (same probe), the cues you made and how
they differ in numbers, the call sites the supervisor must change, what you saw at the three stops, what is next.
