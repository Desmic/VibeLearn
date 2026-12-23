# VZ1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing found blocks landing. Every changed hunk is VZ1's own and it depends on no other unlanded task. The code and the clips in `public/voice` must land together. Nobody has listened to any clip.

## What I read
- `TASK-VZ1-NOTES.md`, `docs/briefs/task-VZ1.md`, `authoring/voice/anchors/README.md`.
- Whole diffs: `src/kit/voice.ts`, `src/worlds/first-words-voice.ts`, `tools/voice-lines.mjs`, `tools/voice-open.mjs`, and the current text of all four.
- Whole new files: `tools/voice-open.py`, `tools/probes/vz1-voice.mjs`, `tools/probes/vz1-build.sh`.
- `public/voice/manifest.json` whole; `lines.json` and `mouths.json` by search only.
- The code that uses it: parts of `guide.ts`, `play-loss.ts`, `play-making.ts`, `run/return.ts`, `tools/voice.mjs`.
- By reading only. Nothing was run.

## Files that can be staged whole
| file | why |
|---|---|
| src/kit/voice.ts | Hunks @@ -17, -44, -73, -159, -186, all VZ1's. The 8 unmarked lines are the body of the marked `noteFor`. No game name in the added lines. |
| src/worlds/first-words-voice.ts | Hunks @@ -15, -67, -139, all VZ1's. The one RP1 mark is an old mark on Zip's line, which VZ1 rewrote. The unmarked lines are the body of `ZIP_STARTER`. |
| tools/voice-lines.mjs | Hunks @@ -25, -54, -63, all VZ1's. The 26 unmarked lines are inside the block that is marked at both ends. |
| tools/voice-open.mjs | One hunk, @@ -6, VZ1's. The unmarked lines are its how-to text and the body of the marked `--encode` step. |
| tools/voice-open.py | New, marked VZ1 on line 1. |
| tools/probes/vz1-voice.mjs, tools/probes/vz1-build.sh | New, VZ1's. |
| public/voice: 40 new .mp3 files | I matched all 40 names in `status-public.txt` to Zip's entries in the manifest, one to one. |
| public/voice/manifest.json, mouths.json, lines.json | Changed by VZ1 per its notes. There is no diff of these on disk, so see "Not verified". |
| TASK-VZ1-NOTES.md | The task's notes. It is outside the folders `status.txt` covers, so I do not know its git state. |

No hunk mixes two tasks. The four diffs show no line-ending noise.

**The clips must land with the code.** With only the code, the old hosted voice (Puck) would play without its robot effect. With the new manifest but no .mp3 files, the lines would be silent.

`authoring/voice/` is git-ignored and stays out.

## Dependencies
None. `voice-lines.mjs` imports names from the play, pieces, dream-words, inward, `kit/word-kind` and `kit/utter` files. The first four and `word-kind` are not affected by unlanded lines that add those names; `spaceOf` appears in the `utter.ts` diff only as an unchanged context line. The probe uses calls of `tools/probes/lib/player.mjs` that are not added by its diff.

The other way round: VO1's new `src/worlds/first-words-cast-sheet.ts` imports `noteFor` and `ZIP_STARTER`, so **VO1 needs VZ1**.

## Does it do what the notes say?
As far as reading can tell, yes.
- **The mute.** Clips are refused while the play's phase is `lost` or `words`. `lose()` sets `lost`. `regainSpeech()` calls `regain()`, which sets the phase back to `all` as the seal opens, so the answer at the Gate is allowed.
- **Lines with a word in them.** "A dragon. Never met one..." finds the direction of its template, in the game and in the list tool, by the same function. I looked for listed lines of other speakers that a template could catch by mistake, which would silence them. I found none.
- **Clip count.** The manifest holds 41 clips of Zip's: 40 new and one old (the Gate's answer).

## Defects
1. **Fix next round. The Gate's answer is another person's voice.** `public/voice/manifest.json` line 821: key `cc2e7fc2` still points at the old hosted clip `4d128a3b.mp3`. A player hears voice A all morning, then a different man say "I'll let you know." when Zip's voice comes back. This is the worker's own VZ1-D2. Three takes in voice A exist.
   - The steps at the top of `tools/voice-open.mjs` will not replace it as written: line 35 skips a line that has a clip, and `tools/voice.mjs` line 167 keeps the old clip. It needs `--force` with `--only Zip`.
2. **Fix next round. Seven lines before the loss are silent among voiced ones** (VZ1-D1). Example: say "dragon" and he speaks; then "bigger" shows "Bigger. BIGGER." with no sound. The words light, sun and fire are silent too, and so is any made-up thing outside the starter words.
3. **Fix next round. The voice's anchor is only on this PC.** `authoring/voice/anchors/Zip.pt` is git-ignored (`.gitignore` line 35). If that folder is lost, no further line can be acted in the same voice. It is about 0.32 MB: keep a copy somewhere safe.
4. **Nit. The licence is not in the shipped licence list.** `public/kits/LICENSES/README.md` has no row for the voice model (Qwen3-TTS VoiceDesign, Apache 2.0 per the anchor's README). The README that records it is git-ignored.
5. **Nit. A clip can start just after his voice is taken.** `src/kit/voice.ts` line 104 checks the mute, then line 108 waits for the clip to decode. If the Warden takes his voice in that moment, `quiet('Zip')` finds nothing playing yet and the clip then starts. The window is very short.
6. **Nit. The Gate's miss lines can no longer be listed for acting.** `tools/voice-open.mjs` line 34 now drops every `unvoiced` line. `voice-lines.mjs` line 101 marks the Gate's miss lines `unvoiced` only "until their clips are made". Reword one, and `voice-open.mjs --only Gate` will not offer it. These lines belong to the old game.
7. **Nit. The probe can go blind and then report silence.** `tools/probes/vz1-voice.mjs` line 13 reads `V.heard.at(-1).level` while a clip plays, but line 16 empties `V.heard` after each word. If a clip is still playing at that moment, the watcher stops with an error. It happened in the worker's run (`_scratch_review/vz1/probe/words/log.txt` line 19), and every word after that reads "NOTHING said". The worker used the game's own trace instead, which does show pizza, castle, car, ride, rocket and ghost playing. The run past the loss (`joke`) has no such error.
8. **Nit. Two old comments are now wrong.** `src/worlds/first-words-voice.ts` line 122 says a robot effect follows `ZIP_CLARITY`, and lines 284 to 286 say the voiced thoughts are listed for acting. They are now listed as not acted.

## Standing points
- **Reworded lines:** none. The two new entries, "Not saying that one." and "I said nothing. Nothing happened. Fair.", are acting directions for lines that already exist.
- **New spoken lines or story facts:** none. The starter lines are existing lines with a word filled in.
- **A real person?** No. The source is recorded: a written description only, in his cast entry, with no recording or name given to the model (anchor README).
- **Secrets:** none seen in the files read, and a search of the `tools/voice*` files for common key shapes found none.
- **Effect on the old game:** 14 old hosted clips of Zip's left the manifest, so those lines are now silent there. Their files stay.

## Not verified
- How any clip sounds: whether it is one person throughout, whether the words are right, whether the acting fits. The notes say the pitch wanders (95 Hz to about 300 Hz).
- That the types and the build pass on what the commit will hold.
- That only Zip's entries changed in `manifest.json` and `mouths.json`, and their line endings. No diff was made of them.
- That all 40 clips have mouth shapes. I looked up seven of the 40 and found them.
- In the game, by the worker's own account: the wheel's lines, the other page catches and the say line's own lines were not seen to play. The mute was tried only by lookup, never with a voiced line met after the loss.

## Second reader

Read only, with one slip: I started one empty Bash command (`true`) by mistake, against the rules of this step. It read and changed nothing.

1. **The Gate's answer is the old voice: holds.** `public/voice/manifest.json` line 821 points key `cc2e7fc2` at `4d128a3b.mp3`. `voice-open.mjs` line 35 skips a line whose key is in the manifest, so the written steps leave it.
2. **Seven silent lines before the loss: holds, and it is worse than written.** See "Missed" 1: eight more starter words are silent in what the commit will hold.
3. **The anchor is only on this PC: holds.** `.gitignore` line 35 leaves out `authoring/voice/`. `Zip.pt`, `Zip.wav` and `Zip.likeness.json` are there on disk.
4. **No licence row: holds.** `public/kits/LICENSES/README.md` has one voice-related row, for Rhubarb. Nothing names Qwen3-TTS.
5. **A clip can start just after the loss: holds.** `src/kit/voice.ts` line 104 checks the mute, line 108 waits, nothing checks again. The worker's trace shows clips starting up to 423 ms after they were asked for, on a slow run.
6. **The Gate's miss lines are never offered: holds.** `voice-lines.mjs` line 101 always writes `unvoiced: true`; `voice-open.mjs` line 34 drops those.
7. **The probe goes blind: holds.** Line 16 empties the list, line 13 then reads the last entry of an empty list. The error is in `words/log.txt` line 19.
8. **Two old comments are wrong: holds.** `first-words-voice.ts` line 122 and lines 284 to 286. `fx: 'robot'` is gone from Zip, and the 14 thoughts are now listed as not acted.

## Staging risks
- The four diffs (`src/kit/voice.ts`, `src/worlds/first-words-voice.ts`, `tools/voice-lines.mjs`, `tools/voice-open.mjs`) hold VZ1's lines only. The one RP1 mark is old. No line-ending noise. They can go whole.
- `voice-open.py`, `vz1-voice.mjs`, `vz1-build.sh`: new, VZ1's, no secret seen.
- Imports: every name used is in committed text. No other task has to land first. VO1 needs VZ1.
- `manifest.json`, `mouths.json`, `lines.json`: changed, with no diff on disk. I could not check that only Zip's entries changed, or their line endings. Look at `git diff --stat` for them before staging.
- The 40 new .mp3 files match `status-public.txt` and must land with the manifest and the code. All 40 have mouth shapes in `mouths.json` (I looked up every one; the first reader had seven).

## Missed
1. **Eight of the new clips can no longer play. Fix next round, not a hold.** `public/voice/lines.json` and the clips come from build b-ccc3c37875bc (23 Dec, 01:15 UTC). WK1 was committed about five hours later. It gives words a kind by name (`src/worlds/first-words-lexicon.ts`; `src/kit/word-kind.ts` lines 42 and 43), so Zip now says another sentence for them. A clip is found by its exact words, so the line shows with no sound.

   | word | clip made for | kind now (lexicon line) | what he says now |
   |---|---|---|---|
   | robot | blocks | follows (91) | "A robot! It likes me..." |
   | unicorn | follows | carries (23) | "A unicorn. I could sit on that." |
   | rocket | floats | flies (89) | "A rocket. Never met one..." |
   | love | confused | lights (129) | "A love. It shines..." |
   | water | confused | floats (68) | "A water! It floats..." |
   | ghost | confused | floats (41) | "A ghost! It floats..." |
   | lion | confused | follows (16) | "A lion! It likes me..." |
   | castle | climbs | blocks in committed text; climbs again only with WK1's unlanded line 151 | "A castle. It is mostly in the way." |

   With light, sun and fire, which have no clip, only 5 of the 16 starter words speak: dragon, dog, pizza, horse, car. Castle makes six once WK1's new lines land.
2. **So the evidence is older than the code.** The worker's trace shows castle, rocket and ghost playing, but on the build before WK1. "41 of 48 lines found" only says that a clip exists for a listed line, not that the game still says that line. The state paragraph must not present these as working now.
3. **The mend:** build again, run `tools/voice-lines.mjs` again, act the changed lines with the anchor, then encode with `--only Zip`, which drops the eight unused clips from the manifest. SY1's own remarks for these words may replace the sentences, so settle that first.
- Reworded voiced lines by VZ1 itself: none.
- Nobody modelled on a real person: the source is recorded (the `desc` in the cast entry, committed; the fuller note is git-ignored).
- Not checked: how any clip sounds, types, the build.

**Final verdict: land with notes. Nothing breaks, but correct the state paragraph: 8 of the 16 starter words' clips went stale when WK1 landed.**
