# Task SD1: small sounds of living things

23 December 2026. Opus worker. Supervisor: Claude. Owner: Desmic. Read `docs/briefs/SWARM-20261223.md` first (the shared
rules), then `docs/START-HERE.md`. Game paths below are relative to `experiments/bellweather-arcade`. Notes:
`TASK-SD1-NOTES.md` there.

## Why

Desmic, on how the story is told: "tell a story visually using pictures and sounds and experience. Acting of actors. And all
that." (`docs/DIRECTING.md`, 20 Dec, heard by voice.) On 22 Dec, about lines and items that explain too much: "explaining them
in story or visuals/ sounds is good" (`docs/STATE.md`). `docs/DIRECTING.md`, point 5: "Each person has a sound of their
own (a hummed phrase, a breath, a working rhythm)". The bar in START-HERE is "feel: Zelda BotW/TotK", where you know the ground by the feet on it.

Three gaps (full text in `docs/reviews/WHOLE-LEVEL-GAPS-20261223.md`; search the titles):

- "Zip makes no sound with his own body": he glides silently over stone and letters. It is the sound a player would cause most.
- "A made thing is heard once as it arrives and then goes silent": no wingbeat, flutter or trickle while it lives; a ride is
  silent after its first lift.
- "The people's own sounds are three synthesised stand-ins": the close shots of the morning have hiss and beeps where a held
  breath and a late laugh should be.

## What the player gets, most felt first

1. **His feet.** Each step lands when the foot does, no two alike, light for somebody made of motes and yet there. Paving, a
   letter block and a letter bridge sound different; walking and running differ in weight, not only in pace. He stops, and the
   last foot settles.
2. **Alone in the court.** After the loss the town is gone and control comes back in silence. His own steps, the scarf, a breath
   not quite steady: for a few seconds he is all there is to hear. This is the moment to direct; the rest of his sounds serve it.
3. **His scarf and his breath.** Cloth when he turns, stops or stands in wind. Breath where it would mean something: perhaps after a
   run, after the loss, before a word. A suggestion: heard all the time, both would tire.
4. **What he made goes on living.** A bird's wings are heard as it passes, in time with the wings you see; a kite's cloth
   works in the gusts; a watery thing trickles when you stand by it. Near is heard and far is not. Twelve birds are a flock, not
   twelve birds added up. A ride has its own air, or wings, or timber, that follows its speed and ends with it.
5. **The creatures and the people.** A voice and a movement each for the heron, the swifts and the small ground animal; and for
   the townspeople a sound of their work or their body (cloth, a cup, a can being tipped), so a person is heard before they speak.
6. **The close shots.** A real held breath and a late laugh in place of the hiss and beeps.

How sparse, how loud, which creature is funny: yours.

## What exists to build on

- `src/sfx.ts`: `audio()` gives the context and the world's bus (`master`), which fades with a pause; `canSound()` says whether a
  sound asked for now can be heard now (ask it first, or sounds pile up until the first touch). `sfx.made(material)` is the arrival
  sound by `Material`; its cloth, wings and water are a good family for what follows. The helpers `osc` and `shaped` are private.
  Sounds put on the world's bus do not follow the player's Effects volume; `onSetting('volume.effects', 1, fn)` in
  `src/kit/settings.ts` gives it to you, so no edit there is needed for that.
- `src/city/joins/join-sound.ts` (JN1): a whole family made this way outside `sfx.ts`: `voice`, `air`, envelopes. Read it as the pattern.
- `src/kit/soundscape.ts`: `life()` (line 333) has a passer-by's step built as a heel, then the sole. `personSound()` (348) is hum,
  breath, work. `slot()` (650) is the stand-in for a recorded breath or laugh. `quietness` says how far the world has gone quiet.
- `src/kit/voices.ts`: a small formant voice: `laugh`, `wonder`, `murmur`, `taken`. The film's laughs use it; the close shots do not.
  Its makers are generators at 16 kHz, so a longer sound can be made over several frames instead of holding one.
- `src/worlds/first-words-court-acting.ts` (`slots`): seven places, `glass-breath-out`, `friendA-held-breath`, `friendA-late-laugh`,
  `friendB-laugh`, `rider-breath-telling`, `child-laugh-first`, `woman-laugh-late`; lengths and what each is in `TASK-SN1-NOTES.md`,
  "Empty slots". `src/court-scene.ts` (about line 289) already calls `slot` with the id.
- `src/worlds/first-words-sound.ts`: `runSound(s, dt)` runs every tick after Zip has moved, and returns early in the title and film.
  `RUN_SOUND.back` is the 1.4 s of silence as control returns. `materialOf(word, kind)` says what a thing is made of.
- Where his feet are: `window.__vlDebug.zipRig` has `bones` (`FootL`, `FootR`) and `root`. The same names serve the present body and
  ZM1's new one (`?zip=v5`). Read the contact from the bones, not from a timer: his clips change pace, and scenes walk him too.
- The play, `window.__vlPlay`: `world.bodies` is the live list (`src/kit/thing-world.ts`, `Body`: `obj`, `kind`, `props`, `radius`,
  `speed`, `mode`, `frozen`); `world.gust` (above 0 while a gust blows); `riding`, `hopping`, `standing` (his height on a letter
  block, or null). `speed` is 0 while a body's mode is `owned` (held, ridden, crossing): take a ride's speed from how far his `root`
  has moved since the last tick. What the loss turned white is `frozen` and should be silent.
- Which word a body is: `Body` does not say. `things` has `word`, `kind` and `at` (the first member's place, rounded to 1 cm), but
  builds a new list at each call, so read it when `bodies` changes, not every frame. Match `at` to `obj.position` in that same
  tick; the other members of a flock share the very same `props` object as the first. (A thing made of letters also has a group
  named `letters-<word>` somewhere under its `obj`.)
- Wings beat in two ways, each on a clock you cannot reach: letters (`src/kit/letter-creature.ts`, case `wings`,
  `sin(t * 8)`) and painted models with named parts (`WingL`, `WingR`; for the dragon `Wing1L` and on; `src/worlds/first-words-made.ts`,
  their `hz` and `goHz`). Read the wing itself, as you read the feet: a
  named part's `rotation.x`, an outer letter's height.
- Already sounding, so not twice: a heavy thing's landing (`onLand`) and a puff of air at each gust when something light is about
  (`onGust`, both in `play.ts`), the hop's knock per stone, pieces set to run, ring or clap (`src/city/pieces-place.ts`), a
  ringing thing, JN1's joined things, the water under LW1's wall ride (`src/city/wall-ride.ts`, `sound`).
- AS3's creatures are models only, not yet in the game (`public/props/life/`). `TASK-AS3-NOTES.md` has the times: the heron's beak
  meets the water at 2.27 s of `Fish`, `Hop` is .5 s, `Fly` .267 s.
- Hearing without ears: `tools/probes/mu1-render.mjs` plays the real modules into an offline context in a small headless page and
  writes a WAV, a picture and numbers (length, peak, LUFS). Copy it to `sd1-render.mjs`. Its header tells of a trap in the older
  `sn2-lab.mjs`: what has been disconnected is missing from the file. `sn2-tap.js` records the running game.

## What starts now and what waits

**Now, without a file in other hands:**

- The sounds themselves (parts 1 to 5, and seven breaths and laughs from `voices.ts` for part 6), each rendered to a short file.
- The listener that plays them, with one entry, `tickLivingSounds(dt, s)`: it reads his feet, the things and the ride as above.
  To see it at work, wire its one call into your build copy only, by script (pattern: the Python part of `tools/probes/mu1-build.sh`).
- A mixed minute: the morning's court with the town's bed, his walk, three made things and a flock; and the first twenty seconds after the loss.
- One run on the logic lane (`VL_CHIP=intel`) of the wired copy, writing each foot's height beside the step it caused. Log the step
  the listener decided on, whether or not the browser would sound it. Frames are few on that chip: it shows that each footfall
  has its step, not how tightly the two sit together.

Stop and report there.

**Waits:**

- The one line in `runSound` that calls you: `src/worlds/first-words-sound.ts` is MU1's until its score has landed. Hand over
  the exact line and its place: `runSound` returns early in the title and the film, so a call after those returns stops being
  ticked there, and a ride's air or a trickle then needs its own way to end. MU1's own line goes in at the top of the same function
  (`tools/probes/mu1-build.sh`). `materialOf` lives there too: take it as an argument, or mind the circle of imports.
- `src/sfx.ts`: after FS1 has landed, and only if something belongs there.
- `slot()` and `personSound()` in `src/kit/soundscape.ts`: after TS4 has landed. Recorded breaths and laughs may come from VO1 and
  would replace yours, id for id.
- Final weight and timing of his feet: after ZM1's body is the one in play.
- Things and rides by announcement (`made`, `rideBegan`, `rideEnded`, `lost`; `docs/briefs/task-SP1.md`): when the supervisor says
  the split has landed. RD1 will change how rides move; lean on nothing of theirs but where he is.
- The townspeople in place: after CT1 has landed (`src/city/town-life.ts`). Until then their sounds are files; give each a named call.
- The creatures in place: when IN1 (heron) and WL2 (swifts, ground animal) have put them in. Give each a named call they can make.

## Files

Mark what you write `(task SD1)`. **Yours, new:** `src/kit/small-sounds.ts` (the makers; no game content), `src/worlds/first-words-small-sounds.ts` (which ground,
thing, creature or person sounds like what, and how loud), `src/city/living-sounds.ts` (the listener), `tools/probes/sd1-*`,
`quality/sd1/`, `TASK-SD1-NOTES.md`, and the build copy `_scratch_review/sd1/`.

**Yours later:** `src/sfx.ts` (after FS1), `src/kit/soundscape.ts` (after TS4).

**Read only:** everything named above. Whose: `src/zip/` ZM1; `src/worlds/first-words-sound.ts`, `src/kit/score.ts`, `instruments.ts`,
`src/worlds/first-words-score.ts` MU1; `src/film/` HA1 and FS1; `src/city/joins/` JN1; `src/city/town-life.ts` CT1; `src/court-scene.ts` MF2 and
CM2; `src/city/wall-ride*.ts` LW1; `src/kit/voices.ts` nobody today, call it; `src/city/play.ts`, `src/first-run.ts` and their data QM1 and QM2, then SP1;
`src/main.ts` UI1 and CM2, then SV1.

## Decided already, and not yours to decide

- In this task everything is made in code; nothing is downloaded or generated outside. Whether recorded breaths replace yours later
  is the supervisor's, with VO1.
- Nobody here can hear. Runs are muted, and only Desmic and Astra listen. Show a sound by its file, length and loudness, and write
  plainly that it was not heard.
- To know: LW1-D4. Four of LW1's logs (`l5`, `k3`, `k4`, `k10`) have the browser's audio device error, probably the busy PC. FS1 met the
  same (FS1-D3), and `sfx.ts` now asks for the sound again; nobody has seen that work. If your run meets it, note the build
  and whether sound came back.
- Suggestions: the planner asks to keep the silence after the loss, which was praised; let his steps be heard in it rather than fill
  it. Speech in the game measures -19 to -17 LUFS and the morning's music about -33, which gives you a scale.
- Where Zip should react to a sound (a swift lands and he goes still), note it for ZP1.
- No question of the owner's is open in this package.

## What to show

- `quality/sd1/`: one short file per sound, the two mixed takes, and a table: name, length, peak, LUFS, what it should feel like.
- For the feet: his foot heights over ten seconds of walking, running and stopping, with the steps marked on them (one JPEG).
- For a flock: loudness of one, three and twelve birds.
- A listening note for Astra of at most a page: which file first, and what you most doubt.
- No stills at 844x390 or 1920x1080 are needed: nothing in the picture changes.
- `npx tsc --noEmit` clean and the wired copy built.
- Say plainly: nothing was heard; whether the steps feel joined to his feet, whether they tire over ten minutes, and how a phone's
  speaker carries them are not known.

## Shared with other packages

Each point stands in the same words in the other brief it names.

- **The creatures' sounds.** SD1 makes `creatureSound(who, what, at)` in `src/city/living-sounds.ts`: heron `strike`,
  `look`; swift `pass`, `land`, `scatter`; animal `hop`, `startle`. IN1's `pool-life.ts` (heron) and WL2's `swifts.ts` and
  `ground-animal.ts` each take an optional `onSound(who, what, at)` and call it at those moments, so nobody waits; the two
  are joined when both have landed.
- **The sounds of a jump.** JG1's `src/kit/leap.ts` takes an optional `onMoment(what, hard)` with `rise`, `glide`, `fall` and
  `land` (`hard` from 0 to 1). SD1 makes the sounds in `src/kit/small-sounds.ts` (its `land` is there already) and joins them in
  `src/city/living-sounds.ts` when both have landed. One landing makes one sound: SD1's own watch on his height gives way to `land`.

If something in this brief cannot be done as written, stop and report instead of working around it.
