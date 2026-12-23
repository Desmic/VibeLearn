# SD1: review for landing (24 December 2026)

**Verdict: land with notes. It must go in together with FS1's lines in `src/sfx.ts` (or after them), or the type check fails.**

Paths below are relative to `experiments/bellweather-arcade` unless they start with `docs/`. Judged by reading only. No program was started.

## What I read

- `TASK-SD1-NOTES.md`, `docs/briefs/task-SD1.md`, `_scratch_review/sd1/report-1.txt`.
- Whole: `src/city/living-sounds.ts`, `src/kit/small-sounds.ts`, `src/worlds/first-words-small-sounds.ts`, both probes, `quality/sd1/LISTEN.txt`, `table-all.txt`, and the pictures `sheet.jpg` and `feet.jpg`. I did not open `morning.jpg` and `alone.jpg`.
- What it leans on: `src/sfx.ts` (whole file and its diff), `src/worlds/first-words-stride.ts`, `src/worlds/first-words-sound.ts`; the relevant lines of `kit/stride.ts`, `kit/settings.ts`, `kit/voices.ts`, `kit/soundscape.ts`, `kit/thing-world.ts`, `kit/made-look.ts`, `city/play.ts`, `city/pool-life.ts`, `city/ground-animal.ts`, and the wire scripts of MU1, MW1, HP1 and WL2.

## Changed known files

None in `src` or `tools`. No line of `INDEX.txt` names SD1, so there are no hunks to split and none that mix tasks.
`docs/briefs/task-SD1.md` is " M" in `status.txt`, but no diff was made for anything under `docs/`. I cannot say what changed in it.

## Files

| file | stage | reason |
|---|---|---|
| `src/kit/small-sounds.ts` | whole | new, all SD1's. Names no person or place of the game. |
| `src/worlds/first-words-small-sounds.ts` | whole | new, all SD1's. Data only. |
| `src/city/living-sounds.ts` | whole, with FS1's `sfx.ts` | new, all SD1's. |
| `tools/probes/sd1-render.mjs`, `tools/probes/sd1-check.py` | whole | new. See D2 for the first. |
| `TASK-SD1-NOTES.md` | whole | SD1's page. It holds one section by FT1. |
| `quality/sd1/sheet.jpg`, `feet.jpg`, `morning.jpg`, `alone.jpg`, `table-all.txt`, `LISTEN.txt` | whole | the evidence the notes name for git. |
| `quality/sd1/*.wav` | keep out | about 57 MB; audio in git is not decided. |
| `quality/sd1/*-log.txt`, `feet-track.json` | keep out | working data by SD1's own notes. |
| `docs/briefs/task-SD1.md` | keep out | no diff to read. |

`status.txt` does not cover `quality/` or the notes, so I assume those files are new to git; I could not check it.
The three source files have LF line endings. No line-ending trouble seen.

## What it needs

- **FS1.** `living-sounds.ts` line 12 imports `onNewSound` from `../sfx` and calls it on line 38 as the file loads. That name is only on an added line of FS1's (`sfx.ts` line 59). `tsconfig.json` takes in every file under `src`, so the type check fails without it even though nothing calls the listener.
- **B7.** `STRIDE_SPEEDS` is in `src/worlds/first-words-stride.ts` with `walk` 1.5 and `run` 4.8. SD1 uses `run` only. It takes nothing from `src/kit/stride.ts` directly.
- Everything else it imports is committed: `audio`, `canSound`, `Material`, `onSetting`, `laugh`, `Made`, `VOICE_RATE`, `Voice`, and `Soundscape` with `quietness`.

Nothing in `src` calls SD1's code yet, so the player hears no difference after this landing. What works only with other tasks:

| piece | waits for |
|---|---|
| `tickLivingSounds` (feet, breath, made things, rides, alone) | the one line in `runSound`, to go in with FT1's walk (MU1's build script has it) |
| `madeSound` with an arrival | MW1's call. The names agree: `lands: a.land, force: a.force, length: a.length` against `arrivalOf` in `kit/made-look.ts` |
| `bellSound` | HP1's wire |
| `creatureSound` | WL2's and IN1's wires |
| `personDoes`, `closeSound` | nobody calls them; no wire found |
| a jump's rise, glide, fall and land | JG1. SD1 has not joined `onMoment`; its own watch on his height makes the landing |
| PB1's turned moment | nothing in SD1's files refers to it |

They are safe to land as code nothing calls, once `onNewSound` is there.

## Does the game ever wait on the sound device?

Not through SD1. There is no `await` and no `new AudioContext` in its three source files. `sounds()` asks `canSound()` first, which is false until a context exists and runs or is waking, and only then `audio()`. It never makes the first context, and it has no input handler. The breaths and laughs are worked out in slices, one a tick.

"For FS1" in the notes says the stop probably came from making a context in `sfx.ts`. That advice is overtaken: FS1's present lines ask the device through a silent audio element first. Whether that cures FS1-D5 is FS1's to show.

## Sound files and licences

SD1 loads no sound file. Every sound is made in code. There is no third-party sound and no licence to record.

## Defects

- **D1, blocks landing alone.** `src/city/living-sounds.ts` line 12 (and 38): imports `onNewSound`, which committed `sfx.ts` lacks. Committed without FS1's `sfx.ts` lines, `tsc` fails. Cured by landing FS1 with it.
- **D2, next round.** `tools/probes/sd1-render.mjs` line 62: the page replaces `AudioContext` with a plain function that has no `setSinkId`. With FS1's lines, `sfx.ts` line 71 then returns no context until a silent audio element has played after a touch. The headless page has no touch. So `flock`, `feet`, `morning` and `alone` would render as silence, and the script would still end well and write over the evidence. `singles` is not affected. Mend it before the promised new render.
- **D3, next round.** `src/city/living-sounds.ts` line 205: the bell's rest is measured on `clock`, which only `tickLivingSounds` moves. If HP1's wire lands before the tick line, the first ring sounds and every later one is dropped (0 - 0 is under .35 s). In the same state his place stays at the world's origin, so the bell and WL2's creatures get the wrong loudness, and the phone's buzz of an arrival (line 199) never comes. Wire the tick first or together.
- **D4, small.** `src/worlds/first-words-small-sounds.ts` lines 82 to 96: IN1's pool also calls `fish` with `nibble`, `leap` and `splash`. `CREATURES` has no `fish`, so the leaping fish is silent.
- **D5, small.** `src/city/living-sounds.ts` line 36: each new sound context adds another `volume.effects` listener, and `onSetting` offers no way to take one off. After several lost devices, old nodes are kept alive. Rare.
- **D6, small.** `src/worlds/first-words-small-sounds.ts` line 3 points to `quality/sd1/table.txt`. The file is `table-all.txt`.

## Claims against the code

- The three changes FT1 asked for are in: steps weighed by `run`, carried above `run + 1.2`, `BODY.run` 3.4.
- The feet picture agrees with the notes: every stride of the walk and the run has a mark. It was made at 1.42 and 3.15 m/s on level ground, before the new speeds. It proves nothing about 4.8 m/s, slopes or the new body.
- The renders hold no bell and no arrival by weight. The notes say so.

## New facts for the owner

No spoken line was added or reworded. Invented sounds that say something about the world:

- Zip breathes audibly: shaken after the loss, winded after a long run, and a breath before a word.
- Motes settle with each of his steps.
- Each letter block has its own slight pitch underfoot.
- The empty court gives his steps back after the loss, until his voice returns.
- The bell on the high stone is old brass, a little out of round, with a low A.
- The ground animal is "far too small for how offended it is"; the heron is dry when looked at.

## Not verified

- Nobody has heard any of this.
- The type check was not run by me. The worker reports types only for the last round.
- The listener has not been seen in the real game by SD1. Its cost per frame is not measured. MU1's notes mention a check of it in a build copy; I did not read those logs.
- Whether a step can sound in the air at the top of JG1's jump: the rule is silent while he falls, not while he rises.
- What changed in `docs/briefs/task-SD1.md`.
- No key, token or email address was seen in the files I read.

## Second reader

Judged by reading only. No program was started. Paths are relative to `experiments/bellweather-arcade`.

- **D1 holds.** `src/city/living-sounds.ts` 12 and 38 use `onNewSound`. In `src/sfx.ts` that name is only on an added line of FS1's diff (line 59). `tsconfig.json` takes in all of `src/**/*.ts`. Cured by landing FS1's `sfx.ts` with it or before it.
- **D2 holds.** `tools/probes/sd1-render.mjs` 62 puts a plain function in place of `AudioContext`, so `SINKS` (`sfx.ts` 30) is false. Headless Chrome's name still matches `Chrome/`. With no touch, `ensure()` returns null at line 71, so `canSound()` stays false. The listener makes no sound and the wav is written anyway. `singles` does not use `sfx.ts` and is safe.
- **D3 holds.** `clock` moves only in `tickLivingSounds` (line 185). First ring: 0 - (-9) passes. Second: 0 - 0 is under .35 and returns. `zipAt` stays at the origin, and `later()` is only emptied by the tick, so the buzz never comes.
- **D4 holds, once wired.** `src/city/pool-life.ts` 86, 94 and 246 report `fish` leap, splash and nibble. `CREATURES` has no `fish`; `creatureSound` returns quietly. No crash. I found no wire script of IN1's that joins the two yet.
- **D5 holds, rare.** `sounds()` adds an `onSetting` listener for each new set of nodes; `src/kit/settings.ts` 22 has no way to take one off. In Chrome the context is normally moved, not replaced.
- **D6 holds.** The comment names `table.txt`; the folder has `table-all.txt`.

### Imports of the files to land

- `kit/small-sounds.ts`: `VOICE_RATE`, `Made` from `kit/voices.ts`. Both exist; that file is unchanged against the commit.
- `worlds/first-words-small-sounds.ts`: types from `kit/small-sounds`, `kit/voices`, `sfx` (`Material`). All there.
- `city/living-sounds.ts`: `audio`, `canSound`, `Material` are committed; `onNewSound` is FS1's; `onSetting`, `laugh`, `Soundscape` (with `quietness`) are committed; `STRIDE_SPEEDS` is in `worlds/first-words-stride.ts` (B7) with `walk` 1.5 and `run` 4.8. Nothing is taken from `kit/stride.ts` directly.
- `tools/probes/sd1-render.mjs`: `tools/lib/offline-chrome.mjs` exists and is not listed as new or changed.
- None of the three source files is imported by the rest of `src`.

### The special points

- **Waiting on the sound device.** No SD1 code waits on it. There is no `await`, no `new AudioContext` and no input handler. The frame loop asks `canSound()` first, so it never makes the first context. The device check is all in FS1's lines.
- **Sounds and licences.** SD1 loads no sound file. All of it is made in code. No licence is missing.
- **Pieces that wait for others.** `tickLivingSounds` (FT1's wire), `madeSound` with an arrival (MW1), `bellSound` (HP1), `creatureSound` (WL2, IN1), JG1's leap. MW1's wire passes `lands`, `force`, `length`, which matches `Arrives`. Nothing refers to PB1's turned moment. They land as code nothing calls.

## Staging risks

- `src/sfx.ts` (FS1's, needed here): take the whole diff. `tools/landing/stage.py` cuts with `-U0` and leaves out hunks with no mark. Three FS1 lines have none on them: the `if (v)` line of `holdSound`, `showWorld`, and the `visibilitychange` line. Left behind, they still call `ctx.resume()` directly and go round FS1's wait for the device. I saw no other task's code in this diff; the MU1 names there are defect numbers.
- `quality/sd1/`: add the six named files one by one. `.gitignore` does not cover the wav files, so adding the folder would take in about 57 MB.
- `quality/sd1/LISTEN.txt` tells the reader to play wav files that will not be in git, and the renders are older than the code. Say so in the commit or the state page.
- `docs/briefs/task-SD1.md`: changed, no diff to read. Keep it out of this commit.
- No whole-file line-ending change: all SD1 files are new, so there is no diff to spoil.

## Missed

- **Next round.** `src/city/living-sounds.ts` 97 with `src/kit/small-sounds.ts` 72: a foot shifting while he stands is nearly as loud as a walking step. Its weight is about .1, a walk's about .23, but the level is .62 + .5 x weight, so the thump differs by only about 2 dB. `morning.jpg` shows such marks while he stands still (about 12.8, 21.7, 22.3, 25.3 and 32.2 s). Once wired, a player who stands still hears single footsteps.
- **Next round.** `tools/probes/sd1-render.mjs` 76: the probe's run is still 3.15 m/s. `BODY.run` is now 3.4 and full weight is at 4.8. A new render would never count him as running: no running scarf, no "ran" stop, and a step weight of about .52. Mend this together with D2.
- Nothing I found should hold the landing beyond D1.
- Not checked: the type check itself, how any of it sounds, the cost per frame in the real game, and whether `quality/sd1` is new to git.

**Final verdict: land with notes, together with or after FS1's whole `src/sfx.ts`.**
