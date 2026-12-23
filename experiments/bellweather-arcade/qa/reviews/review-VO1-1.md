# VO1: review for landing (24 December 2026)

**Verdict: land with notes.** The cast sheet and its tool are paper: nothing in the game imports them, no voice was made, no voice file was touched by VO1. The sheet compiles only beside MI1's and JN1's data files, so it lands with or after those. Keep `public/voice/lines.json` out; it is VZ1's.

## What I read
- Notes, brief, `first-words-cast-sheet.ts` whole, `tools/vo1-sheet.mjs` whole, `quality/vo1/run-plan.md` whole, `quality/vo1/sheet.md` lines 1 to 215 (all of everybody but Zip down to the first silent rows; not Zip's table).
- What the sheet imports: `kit/voice.ts` (to line 200), `first-words-voice.ts`, `first-words-town.ts`, `bellweather-lines.ts`, `first-words-mira.ts`, `first-words-run-early.ts`; parts of the inward, joins, film, run, play and pieces data.
- `public/voice/lines.json`, the keys in `public/voice/manifest.json`, `tools/voice-lines.mjs`, parts of `tools/voice.mjs`; WORLD-BIBLE section 4; VZ1's and CT1's notes by search.
- There are no picture sheets for this task.

## Files
| File | Decision | Reason |
| --- | --- | --- |
| `src/worlds/first-words-cast-sheet.ts` | land whole, with MI1's and JN1's files | new, all VO1's; imported by nothing |
| `tools/vo1-sheet.mjs` | land whole | new, all VO1's; reads local files, calls no service, holds no key |
| `TASK-VO1-NOTES.md` | land whole | VO1's notes |
| `quality/vo1/sheet.md`, `quality/vo1/run-plan.md` | may land; out of date | printed 23 Dec, before the Bell-singer's lines (D1) |
| `public/voice/lines.json` | keep out | not VO1's; see below |
| `_scratch_review/vo1/` | keep out | listening page and key lists; scratch |

No known file in INDEX.txt carries a VO1 mark, so there are no hunks to split. There is no wire script.

## Does it compile against the committed tree?
Two imports are not committed yet:
- `first-words-cast-sheet.ts` line 11 takes `MIRA_SAYS` and `VOICE_LINES` from `./first-words-mira` (new file, **MI1**). That file imports nothing.
- line 20 takes `JOIN_LATER` and `VOICE_LINES` from `./first-words-joins` (new file, **JN1**), which needs `src/kit/joins.ts` (new, JN1).

The other names exist in files with no unlanded change, or outside the changed lines (lexicon: WK1; play-making and play-problems: QM1). QM1's new `alive` list in `PLAY_TOWN` changes nothing here: the sheet flattens the lists and drops repeats.

## The question about lines.json
1. **Not VO1's doing.** VO1's notes say no voice file was touched. VZ1's notes (line 58) say "`lines.json` from build b-ccc3c37875bc". It also carries VZ1's own fields (`order`, `unvoiced`, `starter`).
2. **Where the longer directions live.** In `src/worlds/first-words-voice.ts`, `FIRST_WORDS_DIRECTION`, lines 231 to 245, marked LX1 and RP1. That file has no unlanded change, so **they are already committed.**
3. **So holding lines.json back does not save those clips.** The game looks clips up with that table (`main.ts` line 1010, `kit/voice.ts` line 88) and never reads lines.json; only tools do. I find 13 lines by people other than Zip that have a direction and no clip under their present key. They are silent in the committed game now:
   - folk0: "Welcome, arrival!...", "Mira was up all night...", "Mira's writing this year's first line."
   - folk1: "See the tower on the horizon?...", "It hears everybody, she said...."
   - folk2: "It only says one thing...."
   - folk3: "There was one before you....", "Never asked anyone a single question.", "That bell plays one tune...."
   - Gardener: "Mind the lilies....", "Heard the old one answered someone yesterday."
   - Neighbour: "Its maker let the Old Bridge go...."
   - Gate: "What are you after?"

   I take these to be the 13 meant. Older clips are still in the manifest under keys the list no longer names, ten of them for the same five town speakers. I cannot tell by reading which old clip has which words.
4. **To hear them again:** act the 12 town lines (all on days 4 and 5 of VO1's Lite plan) and settle the Gate's voice, or take those directions out of the table until then. VO1's plan gives nine of the twelve a different voice, so approve the casting first.
5. **Before lines.json lands or `tools/voice.mjs` runs:** list it again, because it still holds the town's old after-the-loss lines ("All those eyes..."), which CT1 has replaced. And put in VO1's manifest mend first: `voice.mjs` line 163 rebuilds the manifest from lines.json alone and would drop every clip the list does not name.

## What VO1's own sheet would silence, if wired in
Two clips, as its notes say: the reader's "Shh. I'm reading about the first words ever sent." (key 95e04ccb) and the child's "Shield!" (57f6eaaa; the old game's). Both keys are in the manifest today. Re-voice the first before the casting goes in.

## Defects
- **D1, fix next round.** `first-words-cast-sheet.ts` line 33: `CAST_NEW` has no `BellSinger`. CT1's committed `first-words-town.ts` (lines 35, 48, 122 to 132, 243) has given him a speaker and six different lines. They reach the sheet as "ready" with no voice. Run today, `tools/vo1-sheet.mjs` would print "no cast entry" six times and leave with 1, and the run plan would leave his lines out. The cast entry should be a wiry man of about sixty, hoarse and warm (CT1's words, and the bible's age). His rows should wait for his body.
- **D2, fix next round.** Line 54 gives chatB to a bearded man, but line 111 still hands him the old direction for "Heard the old one answered someone yesterday.": "lowering **her** voice over a bit of news **she** only half believes" (`first-words-voice.ts` line 236; `sheet.md` row 54). Acted on day 4, he is directed as a woman. It has no clip, so mending the direction costs nothing.
- **D3, fix next round.** The notes' list for the owners leaves out `first-words-idle-morning.ts` line 48 (IM1, committed), where chatA is still `folk0`. If the moves in `CAST_MOVES` go in as listed, the rose grower speaks as Roses in the town and as a man in the idle morning.
- **D4, nit.** Line 35 makes `Kid` six years old. The bible's Kid is 8, with a petal net, and the same speaker name also says her "Shield!". CT1's square has both a `child` and a `kid` with the net. Either say eight or give the two children two names.
- **D5, nit.** Line 1 says "every line of the first level that nobody can hear yet". The newer lists (IM1, SY1, RD1, PB1, IN1, FM1 and others) are not in it, as the brief ordered. The heading should say so.

## The cast against the world bible
- Rider fits the Wind-player (lean, looks seventy, plays hard). MadeOne fits the Made One (began as a machine, moss, round-voiced). Baker unchanged. The Bell-singer is missing (D1). The Kid's age differs (D4).
- Nobody is described as, or modelled on, a real person.

## New facts and lines
No new spoken line. VO1 settled that the Sleeper and the Walker are women, that the child is six, and that the rose grower is slim and elegant. It wrote four directions (the gardener's three later lines, the reader's "Shh."). It also proposes that only four of the greeters speak after the loss.

## Not verified
- That it compiles today: the notes' type check is of 23 December 19:41, before later landings.
- That the tool runs, and its counts today.
- How any voice sounds. The hosted voices were picked from memory of one-word descriptions; nobody has heard them for these people.
- The listening page: VO1 never opened it in a browser, and I did not open it.
- The bodies behind `CAST_MOVES`: I saw which model each person has, not the models.
- Which old clip holds which old words, and what the committed lines.json says (its diff was not among the files).
- Whether git already knows the files in `quality/vo1/` and the notes: the status lists did not cover them.
- Line endings.

No key, token or address found in the files read.

## Second reader

By reading only; nothing was run. Paths are from `experiments/bellweather-arcade/`.

- **D1, no BellSinger entry: holds.** `CAST_NEW` (cast-sheet lines 33-47) and `FIRST_WORDS_CAST` have no such name. `first-words-town.ts` line 35 maps `singer` to it. He has one asking line and five different answers (lines 126-131, 243), so six rows. `NEW` (line 94) leaves him out, so they come out as ready. The tool prints six WRONG lines and leaves with 1; it is only the written plan that says nothing about him.
- **D2, chatB directed as a woman: holds.** Sheet line 111 gives a moved person `PASSING[t] || said(t)`. `PASSING` holds only the reader's line, so chatB gets `first-words-voice.ts` line 236, "lowering her voice ... she only half believes". Row 54 of `sheet.md` shows it. Key b60b04c1 is not in the manifest, so a mend silences nothing.
- **D3, the idle morning is left out of the moves: holds, and is wider.** `first-words-idle-morning.ts` line 48 still has `chatA: 'folk0'`. The same file also writes chatA as a man (line 102 "a man with a gate", line 112 "Two men look him over", line 172 "man to statue", line 175 "he nearly bows"). VO1 makes that person a slim woman. Its owner has words to settle as well as the voice.
- **D4, the child is six: holds, as a nit.** WORLD-BIBLE line 598: the Kid is 8, with a petal net. In CT1's square the one with the net is `kid`, who says nothing, and the speaker is `child`. So six may be right for the child, but both use the speaker name `Kid`, which also owns the old "Shield!".
- **D5, the heading claims every line: holds, as a nit.** Line 1 says "Every line of the first level that nobody can hear yet". The brief (line 143) ordered the newer lists left out.

## The special points

- `lines.json` is not VO1's doing, as the first reader says. The longer directions are in `src/worlds/first-words-voice.ts` lines 231-245. That file has no diff, so they are committed already.
- I looked up 12 of the 13 silent lines by the key `lines.json` gives (11 town lines and the Gate's). None is in `manifest.json`. The key of the thirteenth (folk2, "It only says one thing...") I did not look up. So holding `lines.json` back saves no clip.
- `voice.mjs` lines 163-172 do rebuild the manifest from `lines.json` alone. VO1's mend must go in before that tool acts or encodes anything.
- No real person is named or described. No key or address found in VO1's files.

## Staging risks

- `src/worlds/first-words-cast-sheet.ts`: does not compile without MI1's `first-words-mira.ts` and JN1's `first-words-joins.ts` with `src/kit/joins.ts`. The other names it imports are in committed text. `kit/made-things.ts`, which JN1's file also needs, is not listed as new or changed, so it is committed. The file is CRLF throughout.
- `tools/vo1-sheet.mjs`: stops at load without the same files. It then leaves with 1 until D1 is mended. It reads `lines.json`, so its notes on clips that fall silent depend on which copy is there.
- `quality/vo1/sheet.md` and `run-plan.md`: out of date (D1, and IN1's lines below). Do not act from them.
- `public/voice/lines.json`: keep out.

## Missed

1. **Two pool lines in the plan are about to be reworded.** `tools/probes/in1-wire.py` lines 68-69 change the lily to "At night, a bee, a frog, a frog, a…" and the reed to "Boat rocks. Reeds lean to the boat."; IN1's notes (lines 78-79) say this is the default, by the supervisor's decision of 24 December. VO1's plan acts the OLD words on day 2 (`run-plan.md` line 50) and day 3 (line 67), and `sheet.md` rows 40 and 43 call them ready. Followed as printed, two hosted requests go on lines heard only with `?guesses=1`.
2. **After IN1's wiring those two rows have no direction.** `first-words-voice.ts` lines 268 and 271 are keyed by the old words, so `said(t)` at cast-sheet line 108 gives an empty direction and the tool reports "no direction" twice. Two directions must be written with the new words.
3. **The idle morning calls the rose grower a man** (see D3): `first-words-idle-morning.ts` lines 102, 112, 172, 175.

Not verified: the type check today, the tool's run, how any voice sounds, the bodies themselves, and the committed text of `lines.json`.

Final verdict: land with notes, together with or after MI1's and JN1's data files; no line is to be acted from the printed plan until it is printed again.
