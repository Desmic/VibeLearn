# TASK LS1 notes: lip sync from the recorded lines

Brief: `docs/briefs/task-LS1.md`. Worker: Claude (Opus), 20 Dec 2026, on Desmic's PC (main copy).

## Status

**Done, 20 Dec.** All five steps landed; `npx tsc --noEmit` clean on the real tree; the hookup compiles on a copy.

- [x] 1. `tools/lipsync.mjs` -> `public/voice/mouths.json`: 184 of 184 clips cued (log `_scratch_review/ls1/run1.log`).
      Rerun: `node tools/lipsync.mjs [--jobs 4]` from the game folder; it skips unchanged clips (0.4 s when nothing changed).
- [x] 2. `src/kit/lipsync.ts` (player, generic weights)
- [x] 3. `src/worlds/first-words-mouths.ts` (maps onto Zip, people, townsfolk kit face, Warden; shapes to add)
- [x] 4. `tools/probes/ls1-mouths.html` + `ls1-mouths.mjs` (pictures), `ls1-ease.mjs` (easing over every track),
      `ls1-hookup.mjs` (applies the hookup to a copy); pictures in `quality/ls1/`
- [x] 5. Voice kit addition (`clipNow`, `mouth`, `lips`; loads `mouths.json`), CRLF kept; hookup for the rest below
- [x] Licence `public/kits/LICENSES/rhubarb-lip-sync.txt`

## Decisions

- **Rhubarb hears the mp3 the game plays, not the master.** The encode (tools/voice.mjs) trims the ends, shortens
  every pause longer than 0.42 s to 0.42 s, and changes tempo for some speakers (Warden 1.15, Narrator 1.08, Lab 1.2), so
  no single offset per clip maps master times to mp3 times. No ffmpeg here, so a headless page decodes each mp3 with
  `decodeAudioData` (the decoder the game uses: the times are the game's own) to 16 kHz PCM; WAVs in
  `_scratch_review/ls1/wav/`.
- No Playwright browser of the matching build is installed (it wants chromium_headless_shell-1243); nothing is installed:
  the tools fall back to the installed Google Chrome, headless, fresh profile (`channel: 'chrome'`).
- Rhubarb 1.14.0's `-q` also silences the JSON on stdout: cues go through `-o` files (`_scratch_review/ls1/cues/`).
- Rerun detection: `mouths.json` carries `src` (10 hex of sha1 over the mp3 bytes and the line's text) per clip.
- Clips in the manifest with no line in lines.json (27 on 20 Dec) are cued from the sound alone (no dialog file).
- Playback: the voice kit records each playing clip's key, start (audio clock) and playback rate; `clipNow` = (currentTime
  − outputLatency − start) × rate, so the Warden's 0.94 and Zip's 1.04 playback stay in step.
- Easing (kit/lipsync.ts): smoothstep from the previous cue's shape over 80 ms (35 ms into A and G, the closures), at most
  70% of the cue's length so even a 30 ms P reaches fully closed; the mouth leads the sound by 40 ms.

- **Rest in the pauses (tool, `restInSilence`, POST 4).** The first pictures showed Rhubarb holding B (teeth together,
  lips apart) through every mid-line pause (the encode caps pauses at 0.42 s, under Rhubarb's own rest length). Where
  the decoded clip is under −40 dBFS for ≥ 0.2 s, cues inside become X, 60 ms kept at each edge, closures (A) kept,
  no piece under 50 ms made or left; cues that round to no length are dropped. Changing POST re-finishes every clip
  from the scratch cues without running Rhubarb again. Rest inside the tracks went 9.8% -> 13.8%.

## Measurements

- Cueing all 184 clips (692 s of audio): 561.5 s on this PC (decode 12.8 s in one headless Chrome page; Rhubarb with
  dialog text, 4 at a time × 2 threads, ~10 s a clip, beside the other workers' jobs). 0 failures. 157 clips had their
  line's text; 27 manifest clips have no line in lines.json and were cued from sound alone.
- `public/voice/mouths.json`: 17,218 bytes (7,740 gzipped); 3,873 cues (A 355, B 1167, C 750, D 141, E 344, F 308,
  G 123, H 113, X 572).
- Easing (`node --no-warnings tools/probes/ls1-ease.mjs`): all 355 closures reach fully closed; the only steep change is
  into a closure (a cue as short as 20 ms is reached in 14 ms: lips shutting on a P are meant to be that fast); vowels
  and the rest move over ~80 ms.
- Proof (`node --no-warnings tools/probes/ls1-mouths.mjs`, headless installed Chrome, audio clock real but nothing
  heard): Mira ac866381 (3.49 s), Warden f2a7dcc3 (3.43 s, played at 0.94), the longest line Zip fac72c7c (11.21 s,
  robot, 1.04). The kit's live loudness lies on the clip's loudness curve when shifted 45–55 ms, and the page's
  `outputLatency` is 48 ms: the analyser hears the sound before the speaker does by exactly that, so `clipNow` (which
  subtracts it) is the heard time to within ~5 ms. The live clock ends at dur − 0.05 s for all three, so the 0.94 and
  1.04 playback rates are allowed for (without them the Warden's would run to 3.64 s). The live mouth() samples lie on
  the eased curves.
- What the pictures show: closures sit on the words' P/B/M ("up", "bell", "been"), G on "for", F on "you", "too",
  "waiting"; the mouth leads the sound by 40 ms; X in the pauses after the fix. Misses: the final P of "Zip!" (unreleased)
  got no closure.

Pictures: `quality/ls1/ls1-1-mira-ac866381.png`, `ls1-2-warden-f2a7dcc3.png`, `ls1-3-zip-fac72c7c.png`,
`ls1-4-mira-ac866381-zoom.png` (first 1.6 s).

## Changes for files that are not mine

What is already in place (mine): `voice.mouth(speaker, out?)` (src/kit/voice.ts) returns the speaker's mouth now as
`MouthWeights` (open, wide, round, closed, teeth) from their playing clip, or null (silent, or a clip with no cues: then
the face keeps following `level()` as before). `voice.clipNow(speaker)` gives `{ key, t }`. The maps are in
`src/worlds/first-words-mouths.ts`; `mapMouth(w, map, out)` in `src/kit/lipsync.ts` lays them on a face. Each change
below is independent: a face without it keeps its loudness flap. Apply in this order; `npx tsc --noEmit` after each.

**Checked:** `node tools/probes/ls1-hookup.mjs <copy>` applies every edit below by exact text to a COPY of src/ (made in
`_scratch_review/ls1/tscheck/`, node_modules a junction to the game's) and the copy type-checks clean (20 Dec, against
the tree as it was then, including AN1's in-progress zip-v3.ts). The real files were not touched. If an anchor has
moved, the script says which.

**1. `src/kit/face-rig.ts` (kit; townsfolk and the people's proxy read it)** — the cue carries the mouth:
```ts
// top, with the other import:
import { mapMouth, type MouthMap, type MouthWeights } from './lipsync';
// replace the FaceCue type and add a map setter beside setFaceCues:
export type FaceCue = (speaker: string) => { talk: number; feel: string | null; mouth?: MouthWeights | null };
let mouthMap: MouthMap | null = null;
/** (LS1) how this game's kit faces take a recorded line's mouth (onto 'open' and 'smile') */
export function setFaceMouthMap(m: MouthMap | null) { mouthMap = m; }
// in interface Face, after talk():
  /** (LS1) the playing line's mouth (kit/lipsync.ts); null: the mouth follows talk()'s loudness */
  mouth(w: MouthWeights | null): void;
// in createFace, beside `let held = …`:
  let lipW: MouthWeights | null = null; const lipOut: Record<string, number> = {};
// in the returned object, after talk(l) {…},:
    mouth(w) { lipW = w; },
// in tick(), replace the two lines `inf[at.open] = …` and `inf[at.smile] = …` with:
      if (lipW && mouthMap) { mapMouth(lipW, mouthMap, lipOut); mouth = lipOut.open ?? 0; }
      inf[at.open] = Math.min(1, cur.open + mouth * (1 - cur.open * .5));
      inf[at.smile] = cur.smile * (1 - mouth * .5) + (lipW && mouthMap ? lipOut.smile ?? 0 : 0);
```

**2. `src/guide.ts` `cue(who)` (lines ~391 and ~397)** — hand the mouth with the loudness:
```ts
    cue(who: string): { talk: number; feel: string | null; mouth?: ReturnType<Voice['mouth']> } {
      return { talk, feel: onCard || age < L.len + 1.5 ? L.feel : null, mouth: voice?.mouth(who) ?? null };
```

**3. `src/main.ts`** — the kit faces' map, and Zip's mouth each frame:
```ts
// imports:
import { setFaceCues, setFaceMouthMap } from './kit/face-rig';
import { KIT_FACE_MOUTH } from './worlds/first-words-mouths';
// beside setFaceCues(...) (line ~881):
setFaceMouthMap(KIT_FACE_MOUTH);
// in the frame, just before `zipRig?.update(dt,zipSpeed,reduced);` (line ~1265):
zipV3?.v3.mouth((window as any).__vlVoice?.mouth('Zip')??null);
```

**4. `src/townsfolk-rig.ts` line 226** — after `face.talk(c?.talk ?? 0); face.feel(c?.feel ?? felt);` add:
```ts
        face.mouth(c?.mouth ?? null);
```

**5. `src/people/real-people.ts` (AN1's area)** — the people's own shapes (open, press, smile):
```ts
// imports:
import { mapMouth } from '../kit/lipsync';
import { PEOPLE_MOUTH } from '../worlds/first-words-mouths';
// beside `const setShape = …` (line ~149):
  const lipOut: Record<string, number> = {};
// at the end of update(), after the two setShape lines (line ~282):
      // (LS1) a recorded line's mouth, shape by shape, over the loudness flap
      if (cue?.mouth && emptyK <= .5) {
        mapMouth(cue.mouth, PEOPLE_MOUTH, lipOut);
        setShape('open', lipOut.open * F.openMax);
        setShape('press', Math.max(lipOut.press, Math.max(0, -sm) * F.press));
        setShape('smile', (sm > 0 ? sm : sm * F.down) + lipOut.smile);
      }
```

**6. `src/zip/zip-v3.ts` (AN1's area)** — open, ee, pucker and press over the feeling's face:
```ts
// imports:
import { mapMouth, type MouthWeights } from '../kit/lipsync';
import { ZIP_MOUTH } from '../worlds/first-words-mouths';
// interface ZipV3Extra, after voice(taken):
  /** (LS1) his playing line's mouth (kit/lipsync.ts), over the feeling's mouth; null: the feeling's alone */
  mouth(w: MouthWeights | null): void;
// beside `let feeling = 'calm', muted = false, …` (line ~277):
  let lipW: MouthWeights | null = null, lipK = 0; const lipOut: Record<string, number> = {};
// in update(), right after the `for (const n of shapeNames) { shapeNow[n] += …; setShape(…); }` line (~347):
    // (LS1) a recorded line's mouth over the feeling's: it eases in as he starts and out when he stops
    lipK += ((lipW && !muted ? 1 : 0) - lipK) * (1 - Math.exp(-dt * 12));
    if (lipW) mapMouth(lipW, ZIP_MOUTH, lipOut);
    if (lipK > .001) for (const n in lipOut) if (n in shapeNow) setShape(n, Math.min(1, shapeNow[n] * (1 - lipK * .6) + lipOut[n] * lipK));
// in `const v3: ZipV3Extra = {`, just before voice(taken) {…},:
    mouth(w) { lipW = w; },
```

**7. `src/warden-figure.ts` + `src/first-run.ts`** — the jaw from his words:
```ts
// warden-figure.ts imports:
import { mapMouth, type MouthWeights } from './kit/lipsync';
import { WARDEN_MOUTH } from './worlds/first-words-mouths';
// beside `let t = 0, open = 0, …, jaw = 0;` (line ~118):
  let lipJaw: number | null = null; const lipOut: Record<string, number> = {};
// in the returned object, after speak(secs) {…},:
    /** (LS1) his jaw from his playing line's mouth; null: the chin's own movement while he speaks */
    mouth(w: MouthWeights | null) { lipJaw = w ? mapMouth(w, WARDEN_MOUTH, lipOut).jaw : null; },
// in tick(), replace the two lines `const jawTo = …` and `jaw += …` with:
      const jawTo = lipJaw != null ? A.jaw.open * lipJaw : spk ? A.jaw.open * (.5 + .5 * Math.sin(t * A.jaw.rate) * Math.sin(t * A.jaw.rate * .37 + 1)) : 0;
      jaw += (Math.max(0, jawTo) - jaw) * (1 - Math.exp(-dt * (lipJaw != null ? 30 : 10)));
// first-run.ts tick(), just before `W?.tick(dt);` (line ~298):
      W?.mouth((window as any).__vlVoice?.mouth('Warden') ?? null);
```
(And wherever else the Warden figure ticks while he speaks, e.g. story.ts's window scene, the same one line.)

**8. Bookkeeping:** `tools/checks.json` should list `tools/lipsync.mjs` (WORKFLOWS section 9: kitcheck fails on an
unlisted tool); `public/kits/LICENSES/README.md` may want a line for `rhubarb-lip-sync.txt`; `docs/WORKFLOWS.md` section
8 should add "after `--encode`/`--reencode`: `node tools/lipsync.mjs`" (it reruns only changed clips).

## Not verified

- Nothing seen on a face: the hookup is not applied, the game was not started, nothing heard (no ears here). The maps'
  gains are read from the shapes' code and Zip's viseme table, not tuned by eye on the RTX.
- Rhubarb's accuracy beyond the three lines drawn; the 27 clips without text are likely a little worse.
- Phones: `outputLatency` is larger on Android and Bluetooth; `clipNow` reads it, not measured there.
- `mouth()` allocates a small object per call when no `out` is passed (guide.cue per speaker per frame): pass a reused
  object if it shows in a profile.
- After any re-encode or new clips: run `node tools/lipsync.mjs` (not yet in WORKFLOWS section 8 or tools/checks.json).
