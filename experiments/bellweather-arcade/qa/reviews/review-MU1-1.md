# MU1: review for landing (24 December 2026)

**Verdict: land with notes.** Nothing in the game imports the score yet, so landing changes nothing a player hears. Two defects below should be mended before it is wired. Judged by reading only; nothing was run and nothing was heard.

## Read
- Whole: `TASK-MU1-NOTES.md`, `docs/briefs/task-MU1.md`, the diffs of `src/kit/instruments.ts` and `src/sfx.ts`, `src/kit/score.ts`, `src/worlds/first-words-score.ts`, all seven `tools/probes/mu1-*` files.
- In part, to check what the score reads: `src/kit/soundscape.ts`, `src/worlds/first-words-sound.ts`, `src/first-run.ts`, `src/run/warden.ts` (diff), `return.ts`, `resume.ts`, `src/city/play.ts`, `seal-place.ts`, `inward-place.ts`, HP1's notes, `_scratch_review/mu1/logic3/score.txt`, the first 60 lines of `_scratch_review/mu1/three.log` (and a search of the rest).

## Files
| file | how | reason |
|---|---|---|
| `src/kit/instruments.ts` | whole | one hunk, `@@ -172,3 +172,127 @@`, all MU1: 123 marked lines and one empty line; nothing removed |
| `src/kit/score.ts`, `src/worlds/first-words-score.ts` | whole, new | "(task MU1: the whole file)" |
| `tools/probes/mu1-build.sh`, `mu1-living.mjs`, `mu1-living.py`, `mu1-logic.mjs`, `mu1-lost.mjs`, `mu1-render.mjs`, `mu1-small.mjs` | whole, new | the task's tools |
| `TASK-MU1-NOTES.md` | whole | in the notes' own landing list; outside `status.txt`, so its git state was not seen |
| `quality/mu1/*.jpg`, `*.txt` (seven each) | whole | pictures and numbers; present in the folder; also outside `status.txt` |
| `src/sfx.ts` | **keep out of MU1** | see below |
| `quality/mu1/*.ogg` (seven, 9.4 MB) | **keep out** | waits for the owner |
| `quality/mu1/*.wav` (seven, 155 MB) | **keep out** | no ignore rule was found for them, so never add the folder as a whole |

**`src/sfx.ts` has no line of MU1's.** The three "MU1" marks are `(task FS1, MU1-D2)`: FS1's work, naming a defect MU1 found. All of its hunks are FS1's. MU1's sources do not import `sfx.ts`.

## The special points
- **The .ogg files absent:** fine. No source file of the score names or fetches a sound file. Every sound is computed.
- **Kit rule:** kept. `score.ts` and `instruments.ts` name nobody and no place of this game. The pieces are data in `src/worlds`.
- **HP1's longer gap (up to 5 s):** nothing here assumes the old gap. The music leaves once, when the phase becomes `scene` (`first-words-score.ts:279`), and no later step is timed from it. A later Warden means a longer silence. HP1's lines are not in the source files I searched; I read its plan only.
- **Never waiting on the sound device:** kept. `choose` returns while there is no music bus (line 257), sounds are worked out on a timer, and nothing awaits the device. If the context is replaced and the soundscape keeps the old one, the score is silent and does not hold the game.
- **What a commit will hold:** the only imports are `./instruments`, `../kit/score` and the type `Soundscape`. `musicTap`, `held`, `playingTheme` and `themeState` are in `soundscape.ts`, which has no diff, so they are committed. No other task is needed.

## Defects (none blocks landing)
1. **Fix next round, before wiring. `src/worlds/first-words-score.ts:261`, `279`, `291`: a player who continues a kept game after the Warden gets a silent pool.** The first `prepare` asks only for the morning and her page. The pool's and the seal's sounds are asked for only in the phase `scene`, the word's and the wall's only as the seal starts. SV1's Continue (`src/run/resume.ts`, `leaves()`) goes straight to `after`. State: continue between the loss and the pool, then open the pool: its glass, low-string, string, bow, choir and chime notes have no sound and are dropped. The same holds for the seal, and for the word and the wall if he continues past the seal. Felt and harp notes sound only where the morning or her page already asked for that root. Mend: ask for what the present phase needs. Neither the score nor SV1's Continue is called yet.
2. **Fix next round. `src/kit/instruments.ts:232-241`: the spectrum of a held sound is built in one go, before the first `yield`.** The 3 ms slice in `step` cannot cut it. For a low `strings` note (root near 65 Hz) I count about 150 partials and some 400,000 bins, each with an exponential, a sine and a cosine. My estimate is 20 to 30 ms at a stroke on a PC and several times that on a phone. When wired, line 279 asks for these just as the Warden's scene begins, so a held picture is likely there. Estimated, not measured. Mend: `yield` every few partials.
3. **Nit. `src/kit/instruments.ts:179`** says "A few MB". The task's own numbers give 18.3 MB for the morning and 27.8 MB for the whole walk, and the bank never lets a sound go. Matters for phones.
4. **Nit. `tools/probes/mu1-build.sh:34-38`, `mu1-lost.mjs:25`** need SD1's `src/city/living-sounds.ts`, which is still a new file. Until it lands, a wired copy made from the committed tree will not compile. The game itself does not need it.
5. **Nit. `tools/probes/mu1-lost.mjs:44-45`**, `--how closed`: the second half needs `renew()` in the soundscape, which by the notes exists only in the task's build copy. On the checkout it tests the untold case twice.

## Do the notes hold?
Yes, as far as reading shows. The six wiring places they name are still in `first-words-sound.ts`, and none has been edited. They say plainly that nobody has heard the music. The queued run (`three.log`) shows no finished result.

## New facts of the story
No new spoken lines, no reworded lines. Meanings the music gives, for the owner to know:
- Mira has a tune of her own; after the loss it is remembered without its last note.
- A second page of hers, further on, is answered by its first three notes.
- At the seal he holds one note and climbs to the one under the last; the last comes with his voice.

## Not verified
- How any of it sounds, on any speaker.
- The farther trace, the pool, the seal, his voice and the Gate being chosen in the real game (the notes say so too).
- The type check: the notes report it clean at 00:02 on the wired copy; I did not run it.
- The cost of making the sounds on a phone, and defect 2's time.
- Whether the WAVs are ignored by a rule elsewhere: I searched only the two `.gitignore` files.
- Line endings of the new files: `score.ts` seems to have LF endings (a search for CR found none); the others were not checked. The `instruments.ts` diff shows only the added block, so its endings are sound.
- No key, token or address was seen in the files read.

## Second reader

By reading only (24 December 2026). Nothing was run, nothing was heard, no picture was opened.

1. **Holds.** `src/worlds/first-words-score.ts:261, 279, 291`. A score first made in the phase `after` prepares only the morning, her page and the farther trace. The pool's and seal's sounds are asked for only in `scene`, the word's and the wall's only as the seal starts. `playMade` drops a note whose sound is not in the bank. SV1's Continue (`src/run/resume.ts:39, 47`) does go straight to `after`. It is wider than the review says: the same happens without Continue if the sound first comes up after the Warden's scene, since `choose` returns while there is no music bus. Nothing calls the score today, so it does not block.
2. **Holds.** `src/kit/instruments.ts:234-241`. The whole spectrum loop runs before the first `yield`. By my own count the lowest `strings` root (about 62 Hz) has some 160 partials and 420,000 bins, each visited twice. The time is an estimate, not a measurement. The morning has held sounds too, so the same stroke can come at the first `prepare`, not only at the scene.
3. **Holds (nit).** `src/kit/instruments.ts:179` says "A few MB". The renders say 18.3 MB for the morning and 27.8 MB for the walk (`quality/mu1/walk.txt`), and nothing is ever removed from the bank.
4. **Holds (nit).** `tools/probes/mu1-build.sh:36` and `tools/probes/mu1-lost.mjs:25` import SD1's `src/city/living-sounds.ts`, still a new file. Tools only.
5. **Holds (nit).** `tools/probes/mu1-lost.mjs:44-45`. The checkout's `soundscape.ts` has no `renew`, so "told" puts `undefined` back and repeats the untold case.

## Staging risks

- `src/sfx.ts`: three added lines carry the text "MU1" as `(task FS1, MU1-D2)`. Staging by the mark MU1 would take pieces of FS1's work. Leave the file out of MU1.
- `quality/mu1/`: name the 14 `.jpg` and `.txt` files one by one. No ignore rule covers the 7 `.wav` or the 7 `.ogg` in either `.gitignore`.
- `src/kit/instruments.ts`: safe whole. One hunk at the end, 124 added, 0 removed, all MU1's. No line-ending change.
- New files: the seven tools have LF endings, no CR found. `score.ts` imports only names from MU1's own block in `instruments.ts`. `first-words-score.ts` imports `score.ts` and the type `Soundscape`; `soundscape.ts` is not in the changed list, so `musicTap`, `held`, `playingTheme` and `themeState` are committed. No other task is needed for the game to compile.

## Missed

- `tools/probes/mu1-render.mjs:66`: the walk's script has the scene's times typed in by hand (`come: 1.4`, `ask: 5.2` and so on). This is the one place that assumes the old gap. Once HP1's longer wait is in, the walk take no longer shows the real level. The game code times nothing from the Warden's appearance.
- `src/worlds/first-words-score.ts:251`: `resetScore()` has no caller, and the wiring list in the notes does not name one. If a second run ever starts without a page reload, her page, the farther trace and his four notes will not play again (`pageAt` stays 0, `farDone` and `wordDone` stay true). I did not establish whether the game has such a restart. Settle it at wiring.
- `src/worlds/first-words-score.ts:297-299`: after the seal is `won` the ring stays open about 7 s. If the pool does not count as solved, the pool piece starts there, in the quiet before his voice. In ordinary play the pool is solved by then. It can happen after Continue: `src/city/play-return.ts:52-53` sets `ghostsOn` even when the pool's `restore` is absent, and `inward-place.ts` has no `restore` today. For wiring, not for landing.
- `tools/probes/mu1-lost.mjs`: both ways of losing the sound test FS1's recovery in `src/sfx.ts`, which is not committed. On the committed `sfx.ts` the result says nothing about it. A note only.

The special points otherwise hold. No source file names or loads an `.ogg`; every sound is computed. The kit files name nothing of this game. Nothing waits on the sound device. No secret was seen in the files read.

**Final verdict: land with notes.** Nothing imports the score yet; mend defects 1 and 2 and settle the wiring points above before it is switched on.
