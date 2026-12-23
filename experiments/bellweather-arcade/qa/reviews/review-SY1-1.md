# SY1: review for landing (24 December 2026)

**Verdict: land with notes, and only together with WK1.** The five source files do not compile against the committed tree without WK1's unlanded lines. Nothing in the checkout calls them, so landing them changes nothing for a player. The faults on grave words (D1 to D5) should be mended before the wire script is run into a build anybody plays.

## What I read and looked at
- Whole: the notes, the brief, `said.ts`, `talk.ts`, `word-weather.ts`, `word-body.ts`, `first-words-said.ts`, `sy1-split-wire.py`, `sy1-wire.py`, and the other SY1 probes.
- The diffs of `play-making.ts`, `utter.ts`, `first-words-lexicon.ts`, `letter-creature.ts`.
- The parts of `dream.ts`, `play.ts`, `play-page.ts`, `thing-world.ts` and the lexicon that this work touches; the guard's list.
- SY1's own records: `table.txt`, `dry.txt`, `look2-844.txt`, `look2-1920.txt`, `report-1.txt`, `types-checkout.txt`, `types-split.txt`.
- Both sheets in `quality/sy1/`.
- Nothing was run.

## What a player can say, and what he does (once wired)
- A thing or a sentence of things: up to four, each with its own number and colour, one on another.
- "Make it red", "bigger", "more", "a blue one", "turn it into a dragon": the last thing changes.
- "Undo", or a thing's name: it goes back into his hand as letters.
- Rain, night, wind, music: a short turn of the sky.
- Dance, sing, jump: only a line today, until his body has the movements.
- A greeting or a newcomer's question: a fixed answer.
- A name: it stands there and he says it.
- Something sad or about oneself: he looks at the speaker and says nothing.

**Fixed answers.** Yes, SY1 adds a table: `ANSWERS` (16 rows), `NOTHING_THERE`, `TAKEN_BACK`, `SORROW`, `DOINGS` in `first-words-said.ts`. It is matched on the exact line. The files call it fixed lines and nothing presents it as the next-word model (`src/kit/ngram.ts` is not used or touched). No puzzle reads it. The lexicon's `REPLIES`, already committed, is the same kind of table. Whether Zip should answer typed talk from fixed lines at all is the owner's to judge.

**The guard comes first.** `dream.ts` line 197 returns on a quiet line before the play hears it, and `readSaid` asks `guardOf` in its first statement (`said.ts` 137). No SY1 path answers a line before the guard has read it. Two gaps remain, see D6.

## Files
| File | Whose | Decision |
|---|---|---|
| `src/city/said.ts`, `src/city/talk.ts`, `src/city/word-weather.ts`, `src/worlds/first-words-said.ts` | all SY1 | whole, with WK1 |
| `src/kit/word-body.ts` | all SY1 | whole, with WK1. Kit rule kept: no person or place of the game, imports only three and a kit file |
| `tools/probes/sy1-split-wire.py`, `sy1-said.mjs`, `sy1-dry.mjs`, `sy1-look.mjs`, `sy1-sheet.py`, `sy1-build.sh`, `sy1-finish.sh` | all SY1 | whole, tools only |
| `TASK-SY1-NOTES.md` | SY1 | whole. The status lists do not cover this folder, so I could not see whether git knows it |
| `tools/probes/sy1-wire.py` | SY1 | keep out: its first line says it cannot run on today's checkout |
| `src/city/play-making.ts` | QM1, WK1, WL1, others | keep out |

**`play-making.ts`.** Three added lines name SY1, in hunks `@@ -164,7 +172,9 @@` (two lines) and `@@ -174,12 +184,21 @@` (one). They are QM1's lines, marked "QM1, WK1, SY1"; SY1's notes say its own version was taken out. Both hunks also hold other QM1 and WK1 lines. Nothing here can be staged for SY1 alone.

## Depends on WK1
- `graveOf` (added lines of `first-words-lexicon.ts`): imported by `said.ts` line 8 and `talk.ts` line 12.
- `still` in `CreatureOpts` (added lines of `letter-creature.ts`): passed by `word-body.ts` line 35.
- `guardOf`, `readWords`, `spaceOf` are committed already. `guardOver` is not used by SY1.
- The wire script also needs QM1's added lines in `play-making.ts` (`isGrave`, the `still` argument, `alone`). The files themselves do not.

## The wire script
Read for a value used before it is made. `buildTalk` goes in right after `later` in `play.ts`. `kinds`, `root`, `world`, `things`, `g`, `clock`, `phase`, `bark` and `fx` are all made above that place, and the names on `$` are read only when called. I found no fault of the JB1-D1 kind. It refuses any folder outside `_scratch_review`.

## Defects
None stops the landing, because nothing calls this code yet. "Next round" means before wiring.

- **D1, next round. A grave word can be made to dance.** `said.ts` 181 and `talk.ts` 154, 131-135. Say "funeral", then "make it dance": the reading is a doing of the last thing, and `tickDoing` hops and sways the word for 7 s. `change` tests `graveOf`; the doing does not.
- **D2, next round. "More" makes three more of a grave word.** `talk.ts` 111. Say "cancer", then "more": `n` is 3 (`MORE.some`), the test asks for more than 3, so three copies come, each with a burst and a pop. The notes say one of them, never changed.
- **D3, next round. A joke line about a grave word.** `said.ts` 155, `talk.ts` 121. Say "cancer"; after 70 s say "undo"; 25 s later say "sad". The 90 s of quiet are over and the thing went less than 40 s ago, so he says "Cancer. …I liked that one."
- **D4, next round. A grave word can wear a hat.** `said.ts` 214, `talk.ts` 76. Say "funeral", then "give it a hat": the hat is set on the word.
- **D5, next round. Taking a grave word back is cheerful.** `talk.ts` 117-128. Say "funeral", then "undo": sparks, a pop, and the first time "I've kept the letters."
- **D6, next round. Nothing tells the talk of a quiet line.** `talk.ts` 158 has `quiet()`, but neither `dream.ts` nor `sy1-split-wire.py` calls it. After a line of self-harm, "hello" gets the bright answer at once. The notes say so and give the line. `guardOver`, for a phrase split over two lines, has no caller in `dream.ts` or in SY1's files either.
- **D7, next round. An insult is taken for a name.** `said.ts` 56 and 145. "Everyone calls me stupid" fits the naming pattern. "stupid" is of the kind `blocks` in the lexicon, not sad and not still, and no `COMPANY` pattern holds "calls". It stands there as "Stupid" and he greets it with a line from `NAME_LINES`. The same for "dumb", "idiot" and "loser".
- **D8, next round. The wrong thing dances.** `said.ts` 181, `talk.ts` 154. Make a cat, then a dog, then say "make the cat dance": the reading checks that the cat is there but carries no name, so the dog dances.
- **D9, nit. "Hello Zip" is not greeted.** `said.ts` 53 and 150. "Hello" is stripped first, so he answers "That's me. I'm using it." The table shows it for "hi zip!".
- **D10, nit. The notes are behind the evidence.** They call the bow, night, wind, music and grave word not seen. The second look run ended at 02:11 and `sheet2-844.jpg` exists; nobody has written down what it shows.

## The sheets
- `sheet-844.jpg` bears out the notes: the elephant reads standing and walking, elephant and otter stand on two sides, the kite turns red and becomes four, letters leave on "undo", the cat sits in the boat, hello and a name are answered. Ice cream is nearly white and the church is lost behind people, as the notes say. The last row and a half shows the Warden, not the sky.
- `sheet2-844.jpg` (not in the notes): rain is now plain to see and ice cream is a readable pink. But "otter" and "Zorvath" are huge and cut by the picture's edge or by Zip, "funeral" is cut off at the left edge, no bow can be seen in the still named for it, night is only a little darker, and I can make out no petals in the wind still. The stills of the church, the flower and the puzzled word do not show the word. The run's log says yes to each step, because it asks the state, not the picture.

## New lines of Zip's, no clips made
See the structured result. The notes say none were acted. I did not search the voice pack.

## Not verified
- That the files compile: I read names only. SY1's own checks were clean, on a tree that held WK1's lines.
- Anything at 1920x1080: that run was still waiting at 02:21.
- Speed, sound, and how the play feels.
- D7 in play: I read the whole guard list and found no row that stops "everyone calls me stupid", but did not run the guard on it.
- That the wire script still finds its places today; the notes' last check was at 00:21.

No secret was found in the files I read. SY1's source files are all new, so line endings raise no question of a rewritten file.

## Second reader

Read by eye only; nothing was run. Code paths are under `experiments/bellweather-arcade/src`.

- **D1 holds.** A grave word can be made to dance. `said.ts` 181 reads "make it dance" as a doing of the last thing. `talk.ts` 154 sets it and `tickDoing` (131-135) skips only frozen things.
- **D2 holds.** "More" copies a grave word. Plain "more" gives n = 3 (`said.ts` 187, `MORE.some`); `talk.ts` 111 refuses only above 3.
- **D3 holds.** `takeBack` (`talk.ts` 121) records any word as gone and `said.ts` 155 does not test it. The line is an ill-fitting remark ("Cancer. …I liked that one."), not a joke, and needs the timing the review gives.
- **D4 holds.** "Give it a hat" reaches `said.ts` 214 with "it" seen and a worn thing. SY1's own table shows the hat put on the last thing (for a cat). `talk.ts` 76 does not test for a grave word.
- **D5 holds.** `takeBack` (`talk.ts` 117-123) has a burst, a scatter sound and a pop for every word, and the first one speaks `TAKEN_BACK`.
- **D6 holds.** `dream.ts` 197 returns on a quiet line without telling the play. No file in `src` calls the talk's `quiet()`. `guardOver` is only defined (`utter.ts` 404), never called.
- **D7 holds.** "stupid", "idiot", "dumb" and "loser" are in the `blocks` row at lexicon line 175, so neither sad nor still. No `COMPANY` pattern holds "calls". The guard's rows with "stupid" (56, 60, 163, 182) do not fit the line, by reading.
- **D8 holds.** `said.ts` 181 checks that the named thing stands there but returns only `who: 'last'`; `talk.ts` 154 uses the last thing made.
- **D9 holds (nit).** `said.ts` 150 looks up the stripped line ("zip") before the whole one. SY1's table, lines 7-9, shows it.
- **D10 holds (nit).** The look run ended ("LOOK 844x390 done") and the notes still say bow, night, wind, music and the grave word were not seen.

## Staging risks

- `src/city/said.ts`, `src/city/talk.ts`: import `graveOf`, which exists only in WK1's added lines of `first-words-lexicon.ts`. They must land with WK1 or after it.
- `src/kit/word-body.ts`: passes `still` to `letterCreature`; that field exists only in WK1's added lines of `letter-creature.ts`. Same rule. `talk.ts` needs this file.
- `src/city/word-weather.ts`, `src/worlds/first-words-said.ts`: compile alone, by reading. No use without the others.
- `src/city/play-making.ts`: stage nothing for SY1. Its three lines naming SY1 are QM1's, in mixed hunks.
- `tools/probes/sy1-build.sh`: names `sy1-wire.py` at line 13 as the choice before the split. With that file kept out nothing breaks today, because `src/run/run-ctx.ts` is the sign that picks the new script. The notes still point to the old script at lines 4, 12 and 15.
- Other names the new files import (`guardOf`, `readWords`, `spaceOf`, `hash`, `aboutWord`, `called`, `headOf`, `replyTo`, `bodyOf`, `puzzledSort`, `seatOf`, `letterTexture`, the sound names, `blow`, `offset`) are not on added lines of any diff I read, or sit in files with no diff.
- All five source files are new and wholly SY1's. No line-ending question. Kit rule kept in `word-body.ts`: no person or place of the game.

## Missed

None of these stops the landing, since nothing calls the code. All belong before the wiring.

- `src/city/said.ts` 132: for a grave word `doing` is cleared but `on` is not. "A funeral with a hat" puts a hat on it in one line (113), and "a coffin on a boat" sets it on the boat. This is a second way into D4.
- `src/city/talk.ts` 66: "turn it into a cake" after "funeral" bursts 16 sparks on the grave word and swaps it for a cake. `change()` refuses a grave word; this path goes through `make()` and does not.
- `src/city/talk.ts` 127: the first take-back speaks "I've kept the letters." without asking whether he is in his 90 s of quiet. Make a kite, say a line about oneself that he meets without a word, then "undo": he speaks at once. `readSaid` keeps its own lines quiet there; this line is added after it.
- `src/city/talk.ts` 95 and 154: the only test is `graveOf` (illness, death, grief). Other words that only stand there (a faith, a people, "refugee", "war") can be recoloured, made to dance, tripled by "more" and given a hat.

Fixed answers: `ANSWERS` and its neighbours are an exact-match table, stated openly as fixed lines. Nothing presents it as the next-word model and no puzzle reads it. The guard is asked first in `readSaid` (137) and in `dream.ts` (197). The review's list of new lines is complete against `first-words-said.ts`.

The sheet `sheet2-844.jpg`: I see what the review says. "otter" and "funeral" are cut by the edge, "Zorvath" is behind Zip, no bow is visible, and wind shows no clear petals.

Not verified: compiling, sound, speed, 1920x1080, and whether git knows the notes file.

**Final verdict: land with notes, only together with WK1 or after it; mend D1 to D8 and the four points above before the wire script goes into a build anybody plays.**
