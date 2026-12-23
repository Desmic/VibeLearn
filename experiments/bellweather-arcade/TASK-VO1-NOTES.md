# TASK VO1: everybody else's voices

Model: Claude Opus 5.6 (claude-opus-5-6). 23 December 2026. **First part only: nothing acted, nobody has heard anything, no voice file touched.**

## Done
- `src/worlds/first-words-cast-sheet.ts` (nothing in the game imports it), `tools/vo1-sheet.mjs`, `quality/vo1/sheet.md` and `run-plan.md` (both printed by the script).
- `_scratch_review/vo1/listen/index.html`: 1.8 MB, the sound is inside the page, so his download manager finds no file. Never opened in a browser.
- `_scratch_review/vo1/keys/day-<n>-<model>.txt`: clip keys a day. They hold only while text, voice, style and direction stay as they are.
- Order changed after Desmic's "little details we can add later": the big moments first. No build copy and no `vo1-build.sh` were made (supervisor):
  the script reads `src/` directly, or a build with `--root`.

## Numbers
Everybody but Zip: 134 rows: 108 ready, 6 waiting, 17 silent on purpose, 3 with a clip. Main model 45 lines (5 days), Lite 62 (7 days), open model 1.
Zip: 271 rows: 257 ready, 10 waiting, 3 silent, 1 with a clip (the old voice's).
Heard in the game as soon as they are in the pack: the seal, the gardener, the pool, the passers-by. Mira's minute and CT1's town are heard only once wired in (after SP1).

Type check of the whole checkout: 0 errors (23 Dec, 19:41).

## Found
- **VO1-D1** seven people have a voice that does not fit them (cast data, their pictures, and the clips' middle pitch; not heard): `CAST_MOVES`. A slim woman, a bearded
  man, a tall man and two women are cast against their bodies, one man shared a voice with the man beside him, and one walker had two voices.
- **VO1-D2** three lines of the gardener (`EARLY.again`, `first-words-run.ts` 30) were in no list and had no direction. They are on the sheet; the directions are mine.
- **VO1-D3** "Not mine." is the only line on the sheet said two ways. The mend is below.
- Two clips fall silent if the sheet goes in: the reader's "Shh. I'm reading..." (acted again, day 4) and the child's "Shield!" (the old game's).
- Zip's replies to "who am i", "me", "why" and "can you hear me" may speak of the player; "fear", "sadness" and "loneliness" are sad words. Desmic spoke about both today, so these wait for SY1 and the supervisor.

## Choices
- The four lines after the loss: one person each, 4 clips and not 24. The other four greeters look and say nothing.
- The child, the rider, the old woman and the glass man go to the main model, so both allowances are used. If the hosted child sounds like a grown-up: `KID_SPARE`.
- Voices were picked from their one-word descriptions as I remember them.

## Changes to the voice files (for part 2, once VZ1 has landed and the sheet is approved)
1. `tools/voice.mjs`, **the manifest trap, before any request**: after `const clips = {};` add
   `for (const [k, c] of Object.entries(old)) if (!lines.some(l => l.key === k) && existsSync(path.join(DIR, c.file))) clips[k] = c;   // (task VO1) a clip the list does not name stays`
2. `tools/voice.mjs`, **a budget**: `--budget 10` counts every `fetch` in `post()`, repeats included, for each model; at the limit that model is spent (as `e.daily` does now).
3. `tools/voice.mjs`, **tags**: `act()` sends `l.say ?? l.text`. `tools/voice-lines.mjs` writes `say` from `CAST_TAGS` (moved to `first-words-voice.ts`), after `cleanText`. `text` and the key stay as
   they are, so no clip is lost and `src/kit/voice.ts` needs nothing for it. A changed tag needs `--force --keys`. Untried: whether Lite obeys tags or reads them out; check the clip's length against its words.
4. `src/kit/voice.ts`, **a direction for one speaker**: `noteFor(table, shown, speaker?)` looks for `table[speaker + '|' + shown]` first. `keyOf`, `lookedUp` and the lister pass the speaker. No key in use changes.
   `direction(text)` (the face's feeling, from `guide.ts`) has no speaker and goes on by the words.
5. `src/worlds/first-words-voice.ts`: `CAST_NEW` into `FIRST_WORDS_CAST`; the sheet's directions into `FIRST_WORDS_DIRECTION`, with `'Garden-rival|Not mine.'` on its own.
6. `tools/voice-lines.mjs`: collect Mira's and the town's `VOICE_LINES`, the pool, the seal, the gardener's four and the lab's two; the four after-lines by `TOWN_AFTER_BY`, not by six voices. Leave `PLAY_TOWN` out.

## For the owners
- **CT1, `first-words-town.ts` `TOWN_SPEAKERS`:** `chatA: 'Roses'`, `stall: 'folk3'`, `floorA: 'Neighbour'`.
- **`bellweather-lines.ts` `TOWN_VOICES`:** `chatA: 'Roses'`, `chatB: 'Garden-rival'`, `canopy: 'folk0'`, `reader: 'folk1'`, `stroll1: 'Walker'`; and `TOWN_AFTER_BY` moves there.
- **`src/painted-life.ts`:** `Greeter` gets `after?: string`; both places that make one (lines 93 and 158) add `after: TOWN_AFTER_BY[key]`. In the greeting (line 366), once it is after the loss and `g !== miraG`,
  say `g.after` the first time only, and call no `say` for someone without one. CT1's wiring edits the same line, so one hand should do both.
- **SB3, then GT2, `src/lab-scene.ts`:** in `L.lines.forEach`, after `lines.push(p);`:
  `void (window as unknown as { __vlVoice?: { play(who: string, text: string, o?: object): Promise<unknown> } }).__vlVoice?.play(said[i][0], said[i][1]);   // (task VO1)`
- **GT2, `src/first-run.ts` (`src/run/gate.ts` after SP1):** the same call with `who, text` where `F.end.lab` puts up its text (the way without the lab's shot). Neither was tried. Whether they are heard is the supervisor's.

## What others may ask for
- FM1's morning chorus: one saying in eight voices already cast on Lite is eight requests, one day, laid over one another in the mix. It needs the saying's words first.
- SD1's breaths and laughs: a hosted voice may give one as a tag inside a line, untried alone. Zip's come only from the open model, in a hold.

## Next
Wait for the supervisor: the sheet approved, and VZ1 landed. Then the changes above in that order, then day 1. The five older clips without mouth shapes go with the first `lipsync` run.
