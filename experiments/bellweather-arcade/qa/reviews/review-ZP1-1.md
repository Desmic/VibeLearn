# ZP1: review for landing (24 December 2026)

**Verdict: land-with-notes.** The two source files compile against committed code by reading, and nothing in the checkout calls them, so landing changes nothing a player sees. Three faults should be mended before or while they are wired in.

By reading only. No program was run.

## What I read and looked at

- `TASK-ZP1-NOTES.md`, the brief, `_scratch_review/zp1/report-1.txt`, and the logs `letgo`, `ring`, `rest844`, `made1080`, `wire-try`, plus `table-2.txt`.
- `src/city/zip-notices.ts` and `src/worlds/first-words-zip-notices.ts`, whole. All eleven `tools/probes/zp1-*` files; the wire script with care.
- The places they lean on: `clip-library.ts`, `zip-v3.ts`, `first-words-stride.ts`, and parts of `play-guesses`, `play-problems`, `play-making`, `play-rows`, `play-loss`, `trap-place`, `run/warden`, `main.ts`.
- All nine JPEG sheets in `quality/zp1/`, and `table.txt`.

## Whose lines

- `zip-notices.ts` shows an FT1 mark in the index. It is one comment on line 17 ("task FT1 decides how fast he moves"), written by ZP1 about where the running speed comes from. The whole file is ZP1's.
- INDEX.txt names ZP1 on no changed known file, so there are no ZP1 hunks to separate and no mixed hunks.
- `docs/briefs/task-ZP1.md` is " M" in status.txt, but no diff of it was put on disk. I cannot say what changed in it.

## Files

| File | Land? | Why |
|---|---|---|
| `src/city/zip-notices.ts` | whole | New, all ZP1. Nothing imports it. Its imports (`useClipFiles`, `ActOpts`, `STRIDE_SPEEDS`) are in files that status.txt does not list, so they are committed as they stand. |
| `src/worlds/first-words-zip-notices.ts` | whole | New, all ZP1. Its only outside import is the type `ClipFile`. |
| `tools/probes/zp1-*` (11 files) | whole | Tools only. |
| `TASK-ZP1-NOTES.md` | whole | The task's own notes. status.txt did not cover this path. |
| `docs/briefs/task-ZP1.md` | keep out | Changed, and its diff was not provided. |
| `quality/zp1/` | not judged | Pictures and tables. Not in the status files. `table.txt` is out of date (below). |

FT1's stride files, which the notes say must land with or before this, are already committed. No unlanded task is needed for it to compile.

## (a) Does it do what the notes claim?

Mostly yes. The answers come from what was made, never from the typed text. Every clip the data names is in a file the listener loads (I matched the names). A grave word gets quiet, and the "still" kind it reads is in committed text. Everything is let go on a hold, a scene, the loss, the page and a ride. The notes are candid about what was not seen. One claim, ZP1-D1, looks wrongly diagnosed.

### ZP1-D1: does he ignore a line that opens with words already on it?

- **For four letters or more, yes.** Line 164 counts a change of at most three letters as typing. A longer jump does not start the clock, so he does not listen.
- **Two gaps.** A line that opens with one to three letters ("a", "cat") counts as typing. So does any line opened within 4 s of the last real key.
- **The original fault was probably the probe's.** In `letgo.log` the pool run says "his say line is open: letter keys are written into it, not walked with". The probe walks with w, a, s, d. He began to listen at 7.28, about 2 s after the probe set off. So somebody was typing: the probe. That is an inference from the log, not proof.
- **The ring check could not fail, for a second reason too.** The notes say an answer was still showing. The check also prints the text on the line, and it printed nothing: the line was empty.
- I found no place in the play files where the pool's line opens with words on it.

### The nine letting-go checks on the new listener

Reading says eight should still pass. `letGo` (line 94) clears the new listening state as well as the eyes, face and body, and `tick` returns early while he is held or a scene runs. The one about giving back somebody else's feeling holds for the case it tests, but not when somebody else has his FACE at that moment (defect 2). They still need to be run.

## (b) Defects

1. **fix-next-round. `src/city/zip-notices.ts` line 164, with `step: 3` in `first-words-zip-notices.ts` line 143.** He does not hear a player who taps words. A tap on a floating word calls `setText` with the whole word (`play-guesses.ts` line 137). Tap "kite" on an empty line: the count goes from 0 to 4, more than 3, so there is no light, no turn of the head and no waiting. Swipe typing and paste do the same. On a phone the tapped words are the main way in (`dream.ts` line 120), so the "he hears the player" part is mostly missing there. This comes from the D1 mend, which may not have been needed.
2. **fix-next-round. `src/city/zip-notices.ts` line 77.** `feel(null)` does nothing while somebody else holds his face, and nothing tries again later. State: he is showing an answer (a star made after the loss turns him white, then gold) and the player pushes the shell, which puts on the face `effort` (`trap-place.ts` line 134). The answer ends during the push. When the push ends, `express(null)` puts back the body's last feeling, which is still ZP1's joy. He stays gold, though hurt, until his next answer or the next time he listens and lets go.
3. **fix-next-round. `tools/probes/zp1-look.mjs` line 73.** The check "a line standing open with words on it" never puts words on the line and never waits for the answer to end. It prints PASS whatever the listener does.
4. **nit. `tools/probes/zp1-finish.sh` line 4.** It makes sheets for `made` and `after` only. The queued runs put the wall and the ride in `place`, so the notes' own finishing step would leave them out.
5. **nit. `quality/zp1/table.txt`.** It shows the old ghost (a small wave). The new one is in `_scratch_review/zp1/table-2.txt`.
6. **nit. `first-words-zip-notices.ts` lines 143 and 147.** `shareSecs` and `near` are read by nothing.

### The wire script

- Known fault (a value read before it is made): not found. The line goes in at `main.ts` 1436. `dream` is set at 1143, and `court`, `title`, `zipRig` and `zipV3` are declared earlier.
- `tell('tried')` is placed before `if (why)`, so it would also fire with no reason. By reading `missing()`, a thing that reaches that line always has one, so it does no harm.
- One of its places (`t = near; }`) is QM1's unlanded text in `play-making.ts`. On the committed tree alone the script stops and writes nothing. It needs QM1's `play-making.ts`.
- It does not tell `voiceBack` or `leaving`. `regained` ends his hurt, so I see no wrong result.

## (c) The owner's points

- **No spoken lines.** Zip says nothing in this task, so there are no lines to list, no clips missing and no words outside the lexicon. The brief's worry about remarks does not apply.
- He explains nothing and takes nothing from the player. No HUD, no cards, no scene ended or advanced.
- **For the owner's eye:** a second rude word gets a doubtful look and a shake of the head (line 46). It could read as telling the player off.
- **For the owner's eye:** he looks at the lens when the player types, and now and then after something good. How far he may know the player is there is still open. The brief allows looks.

## (d) The sheets

- `stage-answers.jpg`: 18 clips on him, three moments each. The chosen ones read clearly; the three thrown out are rightly out. Bears out the notes.
- `stage-hurt-and-habit.jpg`: hurt stance, hurt walk and the hand to his chest, beside runners-up. The hurt stance and SadIdle are nearly alike, as the report says.
- `844-dragon2.jpg`: he turns violet and backs off, ducks, goes white, then gold. Reads at once.
- `844-cat3.jpg`: he turns gold, kneels near the cat and gets up. Reads well.
- `844-flibber4.jpg`: he turns green. The held-out hand can hardly be seen from behind.
- `844-ghost5.jpg`: violet, then green, with a wave I can hardly make out. This is the OLD ghost, not the one in the file now.
- `844-cake6.jpg`: gold, then both arms up when the page is caught.
- `844-grave7.jpg`: he keeps his own colour and stands still. Right.
- `844-hears.jpg`: four frames. No turn of the head can be made out, and the Warden's scene has begun by the last. It does not show that he hears the player.

## Not verified

- Compiling. I matched imports by hand. The task's log says "tsc exit 0" for two wired copies.
- Everything of round two in play: the first-key light, the new ghost, looking round in the middle of an answer, the 12 s of listening.
- The nine letting-go checks on the new listener; ZP1-D1 on a line that really has words on it.
- The wall of water, the ride, a lent word, a failed guess and a way opened: no picture. Nothing at 1920x1080. Both queued runs were still waiting at 02:22, and they hold the older build.
- Every picture is of body v5. Not seen on the other body.
- Microphone, Mira's makings, sound, timing, frame rate, and the memory cost of the six clip files it loads at the start.
- What changed in `docs/briefs/task-ZP1.md`.

No secret was found. No whole-file line-ending change was seen; these are new files with no diff.

## Second reader

By reading only. No program was run.

1. **Holds.** A tapped word is not heard. `play-guesses.ts` 137 sets the whole word on the line. "kite" goes 0 to 4, more than `step: 3`, so `zip-notices.ts` 164 never starts the clock. A tapped three-letter word ("cat", "sun") on an empty line is heard; as a second word it is not (a space is added). Tapping a bead of the last sentence (line 132) is missed as well. The microphone is not affected: the wire passes `listening` apart.
2. **Holds.** The mend for ZP1-D1 is partial. One to three letters on opening, or an opening within 4 s of a real key, still count as typing. I found no place in the play that opens the line with words on it, so it is a small one.
3. **Holds.** `feel(null)` returns early while `theirs.face` is true and `own.feel` stays true. The shell's `express(null)` (`trap-place.ts` 130) then puts back the body's last feeling (`zip-v3.ts` 517-526), which is ZP1's joy. It ends with his next look of any kind, a plain glance included, not only a full answer.
4. **Holds.** The ring check cannot fail. `ring.log` line 127 prints no text after the check: the line was empty. The notes admit it is unproven.
5. **Holds.** `zp1-finish.sh` line 4 loops over `made after`; `zp1-run2.sh` puts the wall and the ride in `place`.
6. **Holds.** `table.txt` line 24 still says WaveSmall for the ghost.
7. **Holds.** `shareSecs` and `near` are read by nothing in the listener.

## Staging risks

- `src/city/zip-notices.ts`: all ZP1's. The FT1 mark is a comment on line 17. Its imports (`clip-library`, `zip-motion`, `first-words-stride`) are committed and unchanged. No unlanded task is needed.
- `src/worlds/first-words-zip-notices.ts`: all ZP1's. One type import, committed.
- `tools/probes/zp1-wire.py`: needs QM1's added line in `play-making.ts` (`t = near; }   // (task QM1, QM1-R2)`). On the committed tree it stops and writes nothing. No value is read before it is made, by reading.
- `tools/probes/zp1-look.mjs`: uses only `openGame` and `takeLock`, both there before the unlanded change to `lib/player.mjs`.
- `docs/briefs/task-ZP1.md`: changed, no diff on disk. I read its whole present text: it is ZP1's brief and holds no secret. Which lines are new I cannot say. Look at the diff before staging.
- `quality/zp1/table.err`: an error log. Do not stage it with the pictures.
- No whole-file line-ending change can be seen: these are new files with no diff.

## Missed

1. **fix-next-round. `src/city/zip-notices.ts` lines 83 and 95: a second making loses his making gesture (body v5).** `made()` calls `tellZip` (`play-making.ts` 189), which starts the cast clip at once and straight on the motion (`zip-v3.ts` 363), so the listener's front does not see it. The wire tells `made` a line later (190). `show()` then calls `endAct`, because `own.act` is still the last answer's clip, and that sends `act(null)`: the cast that began in the same frame is stopped. Input: say "kite", and say "cat" 3 to 6 s later. He does not cast for the cat, and stands about 1.6 s before he kneels. The runs waited for quiet between words, so no picture could show it.
2. **fix-next-round. `src/worlds/first-words-zip-notices.ts` line 104 with `zip-notices.ts` line 161: beside a flower he often does not get up properly.** The kneel is cut at .1 + 3.8 = 3.9 s and the rise is at 4 s. The guard wants the gap under .1 s, but it is checked before `N.t` moves on, so it sees .1 plus up to one frame. The cut then wins, `own.act` is empty, and `rise: true` skips KneelUp. He is blended from kneeling to standing. At a steady 60 frames a second this is the usual case. 317 words get this answer. The other three kneels (company, pet, smaller) have no gap and are right. `secs: 3.9` mends it.
3. **For the owner's eye. `src/worlds/first-words-zip-notices.ts` line 123:** at a guess that does nothing he looks down, sad, for about 3 s, twice in a run. It could read as the player having let him down. The brief asks for it ("a guess fails and he feels it").
4. **nit. `tools/probes/zp1-run2.sh` line 2:** the comment offers `made844`; the script has no such case and would only print "made844 ended 0".

The special points:
- Zip has no lines here, so none is without a clip and none leaves the lexicon.
- He explains nothing.
- Letting go: `letGo` clears the new listening state, and a hold, a scene, the page and a ride all call it. I agree that eight of the nine checks should pass, and the ninth for its tested case only. They have not run.
- `wire-try.log` says tsc exit 0 for both wired copies. I did not check it myself.

## Final verdict

**land-with-notes**: nothing calls these files yet and they need no unlanded task to compile; mend defects 1 and 3 and the first two missed ones before the listener is wired in.
