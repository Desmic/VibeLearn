# Task SN1 notes: the sound of the first level, and the morning staged for the eye

Brief: `docs/briefs/task-SN1.md`. Worker: Opus, on Desmic's PC (E:\Projects\VibeLearn, main), 20 Dec 2026.
Build, don't test: tsc, build, watch/measure on the RTX at 844x390, muted, one window (lock `_scratch_review/gamelock`).

## Read
- Brief; ENVIRONMENT 20 Dec block; DIRECTING; TASK-AV1-NOTES (all); TASK-SC2-NOTES; first-run.ts; first-words-run.ts.

## Done
1. **Hearing without ears.** `tools/probes/sn1listen.mjs --scene warden|morning|cues` (RTX Chrome, `--mute-audio`): every
   node connected to the destination is also fed to a recorder; writes `quality/sn1/<scene>-<tag>.wav` (mono 48 kHz),
   `.json` and `.txt` (per second dBFS RMS, peak, spectral centroid, named events: sfx calls as `asked>played`, the bed's
   bird / splash / life-* / bed-chime / person-* / held-note / sustain-* / slot:*, the run's steps).
   Run: `VL_RTX_OFFLINE=1 VL_QUALITY=high VL_DRAW=always node tools/probes/sn1listen.mjs --scene warden --viewport 844x390 --input touch --tag <t>`
   `capture=1` turns the soundscape off (main.ts 908): the probe never uses it. `sfx.ts` logs to `__vlSfxLog` and exposes
   `window.__vlSfx`; `kit/soundscape.ts` logs to `__vlSoundLog` (only when a probe sets them).
   `tools/probes/sn1stops.mjs` takes pictures of the three stops at named moments of the performances.
2. **The Warden takes the sound away** (`kit/soundscape.ts`, director in `worlds/first-words-sound.ts` `runSound`, reading
   `window.__vlRun`): quiet order birds .02, splashes .14, people about .26, chimes .38, far water .5, wind .62, music .72
   (each over .1 of the run's quiet, which rises at 1/5.5 per s from 'stop'); the held note enters at .6 under the last of
   the wind (level .006, -53 dBFS) and sinks 3 semitones and 6 dB over 24 s; the director floors the quiet so it never
   comes back during the scene; at take/drain the note gives way to a thin line (1975 Hz pair, ~-67); at 'give' a warm
   tone (220 Hz triangle + fifth + octave below, lowpassed, ~-50), cut 15 ms-fast 1.2 s after 'gone'; at 'free' one
   splash, 1.4 s later the bed back trimmed to .55 rising to .85 over 75 s; at phase 'end' the outdoor bed cut in .6 s
   and a low room tone (brown noise < 170 Hz). In the scene, chime -> swell, hum -> hum(.45), and fanfare/cadence/catch/
   bell/chord/run/kept are silent (sfx.route).
3. **Made things** (`sfx.ts`): `made(material)` cloth/glass/wood/wings/water/stone/light/thing, `knock`, `latch`, `lift`,
   `cadence` (3 felt figures in turn, never the same twice running, a second within 5 s left out), `kept` (a word read:
   one low note), `swell`; `tick` (word arriving) moved to a 620-800 Hz round tock (birds are 2.4-6 kHz).
   `sfx.route(fn)` re-voices calls by name; the game's router (first-words-sound.ts) maps play.ts's `chime` at a new
   thing -> `made(materialOf(word, kind))`, other chimes -> `kept`, `fanfare` -> latch (if a door was latched) + `cadence`,
   `whoosh` at the start of a ride on an air thing -> `lift`, the letters' `boing` -> silence; each letter block knocks
   as it lands (the director reads `__vlPlay.blocks`). `MADE_MATERIAL` / `materialOf` in first-words-sound.ts.
4. **People in the morning** (no voices): bed gains `splash` (pool splashes) and `life` (steps on stone, a cup set down,
   cloth shaken, a door far off), stopped in order under the Warden; the court dips 4.4 dB at a stop (was 8.3); the glass
   worker's 'work' is now a soft brush of a stem into soil and, every other time, one low glass touch (1.2 kHz, 18 ms
   attack) instead of the 2.4-3.3 kHz double ping; the slots (below) rest the person's sound for their length.
5. **The morning staged** (`court-scene.ts`, `first-words-court-acting.ts`): per actor `lens` (side, lift, aim, mix: the
   close shot moved to one side of Zip and aimed toward the hands/flowers/the other), `rest` faces (plain, quiet, inward,
   set, asking, fond: not one round smile), own laughs (chuckle, beam, softLaugh), `follows` (friendB in step with
   friendA; child and woman with the rider), the friends restaged (A draws breath and holds it 1.2-4.4 s, B laughs at
   2.6, A smiles late and smaller at 5.6), the child moved to [2.2, 4.68] (the woman's sleeve within reach).

## Empty slots for the voice session (recorded breath or laugh; none exists yet; the court leaves room)
| id | who / where | at (s into their loop) | length |
|---|---|---|---|
| glass-breath-out | glass-flower man, court pool's west bed [-3.9, 4.25] | 8.2 (the hand comes back) | 1.4 s breath out |
| friendA-held-breath | friend A by the bench [-4.75, 6.95] | 1.2 (draws breath, holds) | 3.0 s in-breath, held, no release |
| friendA-late-laugh | friend A | 5.6 | 1.2 s small late laugh |
| friendB-laugh | friend B [-3.85, 7.3] | 2.6 | 1.6 s laugh from inside |
| rider-breath-telling | rider [3.35, 4.0] | 0.8 (arms up, telling it) | 1.0 s quick breath |
| child-laugh-first | child [2.2, 4.68] | 3.8 | 1.1 s laugh, all of it |
| woman-laugh-late | old woman [1.85, 4.25] | 4.4 | 1.4 s soft laugh, half a beat late |
The slot fires (`soundscape.slot(id, secs)`, logged `slot:<id>`) when the film is on someone within 2.6 m.

## Call sites for the supervisor (the router makes all of these work now; these make it explicit)
- `src/city/play.ts:202` (made): `sfx.chime();` -> `sfx.made(materialOf(t.word, t.kind));` and add
  `import { materialOf } from '../worlds/first-words-sound';`
- `src/city/play.ts:604` (solve): `sfx.fanfare();` -> `if (how === 'latch' || how === 'slip') sfx.latch(); sfx.cadence();`
- `src/city/play.ts:278` (many): `sfx.fanfare();` -> `sfx.made(materialOf(t.word, t.kind));`
- `src/city/play.ts:225` (letters fall): `sfx.boing();` -> delete (each block knocks as it lands; better still, the
  landing in `kit/letter-blocks.ts` could call an `onLand(v)` -> `sfx.knock(v)` and the director's polling be removed)
- `src/city/play.ts:297` (ride): `sfx.whoosh();` -> `if (air) sfx.lift(); else sfx.whoosh();`
- `src/city/play.ts:447` (a word met): `sfx.chime();` -> `sfx.kept();`
- `src/first-run.ts:155` (dome): `sfx.chime();` -> `sfx.swell();`; `src/first-run.ts:133`: `sfx.hum?.(1.2);` -> `sfx.hum(.45);`
- `src/city/inward-place.ts:161`, `src/city/seal-place.ts:84` and `:108`: `sfx.fanfare();` -> `sfx.cadence();`

## Numbers (RTX 3060 Laptop, Chrome, 844x390, High, voices=0, device muted)
Before (`quality/sn1/warden-before.txt`): morning -42; after 'stop' -44 -> -49; held note in at 8.4 s, **-35 dBFS from the
question (9.4) to 'fall' (46.6)**; dome chime -33/-30; after control -41..-44 (as loud as the morning).
After 1 (`warden-after1.txt`): -41 -> -49 over 'stop'..'come'; question **-58**; -55 -> -58 sinking; dome swell -39 (too
loud: lowered); words leave **-65..-70** (thin line); give: warm -50; 1.2 s after 'gone' -67; free: splash, then
-46..-50 (4-8 dB under the morning).
Morning (`morning-before/after1.txt`): bed -42..-47 with splashes and people about; glass stop -50..-52 (was -48..-53).
Cues (`cues-after1.txt`, attack ms / centroid Hz): cloth 2/5177 (too bright, quiet: fixed), glass 2/2653, wood 3/723,
wings 155/1672, water 3/5523 (fixed), stone 2/220, light 145/1897, latch 1/12252, lift 396/3526, cadence 211/~850,
tick 4/965, kept 11/1573.

## Next
- Re-measure after the volume fixes (cloth, wings, water, knock, swell); clean 'before' cue table with `noroute`.
- Pictures of the three stops (sn1stops.mjs), choose each lens side, check the child's hand on the sleeve.

## Final pass (20 Dec, about 12:10)

- Re-measured after the volume fixes (quality/sn1/warden-after2.txt, cues-after2.txt, morning-after2.txt). Warden: morning -42, ask -56, question to dome -55 sinking to -58.4 (before: -35 steady), dome swell -54/-51 (was -33/-30 chime), take/drain/refuse -64..-69 with the thin line, give/fall warm tone -50, cut at gone+1.2 s to -67, free: splash first, then the bed -49..-46 (morning -42). Morning mean -45.8 per second.
- Cues after fixes: cloth -47.6 (was -51), wings -43.9 (was -49), water -45.3 centroid 4697, swell -52.4 centroid 660 (was -39). Old routed sounds for comparison (noroute): chime -27.8, fanfare -31.1 attack 530, boing -26.9.
- The lens: the first pictures showed no change because the probe seeked to the moment without running a frame under a new lens (fixed: steps .3 s first). Chosen by pictures (quality/sn1/stops/*-try-*-t3.png): glass side 2.6 lift .6 mix .55; friends side -1.3 lift .25; rider/child/woman side -1.6 lift .25. Final pictures: quality/sn1/stops/*-final.png.
- Child's sleeve keys changed to the left hand toward the woman (UpperArmL/LowerArmL, Chest y +.45, Head y +.55).
- court-scene.ts exposes `data` (the actors' data, for the probe's --try).
- tsc at the end: one error in src/people/real-people.ts (not mine, someone mid-edit); none in my files. Build ok.

## Seen at the stops (RTX 844x390, High)
- Glass: his face in profile and the hand taking the flower down to the row of glass flowers read; Zip at the left, the kite stand out of frame. Faces at this size are small: the smile reads, the eyes do not.
- Friends: the one at the flowers with her head down (held breath) and the other turned, smiling a beat later, both read; at 2.9 s Zip glows bright white in the foreground (his own light, not mine) and covers part of the second friend.
- Child: woman, child and Zip all in frame, woman's face clear; the child stands partly behind her skirt, so the hand on the sleeve does not read as contact yet. The rider is cut at the right edge.
