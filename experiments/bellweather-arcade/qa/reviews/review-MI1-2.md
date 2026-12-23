# MI1: review for landing (24 December 2026)

**Verdict: land with notes.** The files are new, wholly MI1's, and nothing in the checkout calls them, so they cannot break the game as it is. They also change nothing for a player until the wiring goes in.

Read only. Nothing was run, built, type-checked or played.

## The one thing to know

**In the checkout the Warden still comes by the clock.** `src/first-run.ts:339` still says `|| $.playT > F.come.latest) $.come();`. A player who does nothing still loses Mira. MI1's clock ends that, but it is wired only into build copies (`tools/probes/mi1-wire.py`, or JB1's `jb1-mi1-ct1.py`). Do not write "Mira can no longer be lost without input" in STATE when these files land.

## What I read and looked at

- The notes, the brief, the ledger rows, the five source files, the clock table and its printed result, both wire scripts, and the probes `mi1-logic`, `mi1-look`, `mi1-map` and `mi1-build`.
- In MI1's scratch folder: `fuzz.mjs` (6,000 random players) and `line-check.mjs`. I read them and did not run them.
- The code they touch: `first-run.ts`, `say-line.ts`, `dream.ts`, `play-making.ts`, `play-rows.ts`, `play-return.ts`, the joins, `lost-screen.ts`.
- Sheets in `quality/mi1`: `round2-reads` (1920, 844), `round2-wait` (1920, 844), `round2-comes-1920`, `round2-cut-typed-1920`, `round2-cut-painted-844`, `round2-keys-1920`, `round2-stopped-close`, `round2-lost-1920`. Also `quality/jb1/walk-844-film-1.jpg`.

## Can Mira be lost without the player's own input? (once wired)

By reading `src/run/morning-clock.ts`:

| What happens | Does he come? |
|---|---|
| Nothing at all, for any time | No |
| W, A, S or D held or tapped | No (line 117, and the key guard in `mira-welcome.ts:155`) |
| A drag, a paste, a lit word tapped but not sent, the microphone alone | No |
| "bigger", a ride, a thing Mira or somebody else makes | No |
| His very first word, or a sentence he had begun before her line stood | No |
| Things put back after a return, a reload | No (they are not counted as his) |
| Hatching and other joins | No (no join adds a counted making) |
| **Other game keys tapped on an open line** | **Yes, see defect 1** |

**MI1-D15 is mended, by reading.** Line 103 stands after the "free" rule and after line 102, so the 20 s rest also holds after 4:00.

**Are the table's checks real?** Half. `mi1-clock-table.mjs` runs the real clock and the real numbers, and it has the two D15 players. But it only prints. Nothing in it can fail. `fuzz.mjs` does look for broken cases, including the 20 s rest, but it lives in scratch, is not in this landing, and also only prints.

## Defects

None blocks landing.

1. **Fix next round. `src/run/morning-clock.ts:117`, with `walk: 'wasd'` in `src/worlds/first-words-morning-clock.ts:26`.** Only W, A, S and D count as walking keys. F (hold the chest) is a game key too, and an open line writes it as a letter. State: her last line hangs, his own line is open and empty, he taps W, F, D. The line reads "wfd": three struck letters, one not a walking key. The Warden comes, and the player only meant to move. It needs an open line; hers is shut before she writes. Fix it before the wiring lands, because it goes against the owner's rule.
2. **Fix next round. `src/city/mira-welcome.ts:173`.** Her lens works only within 6.5 m. State: he stands 7 m off under her last line and types. At the cut her line is kept in the picture but Mira may not be. This is the second half of MI1-D12. The supervisor's decision (the lens stays on from further off while her last line hangs) is not made in the code. `round2-cut-typed-1920.jpg` shows a cut without her.
3. **Fix next round. `src/city/mira-welcome.ts:277-279` (JB1-D3).** After the page is given the lens is let go, and she is moved only if he is more than 3.6 m away. She stands about 1.3 m in front of him, so the normal camera has him in front of her. In JB1's sheet the covered pictures run from t 173.8 to 202.5. They come after the reading (t 150 to 156) and the look at the lake (t 162 to 168). So the 28 s look like the wait after the reading, not the reading itself, as the ledger says. I worked this out from picture order and code; no trace of the stage was read.
4. **Fix next round. `src/city/mira-welcome.ts:171-180`.** The lens never asks whether something stands between it and her. State: he has made many lanterns; at t 162 in the same sheet a lantern post covers her.
5. **Fix next round. MI1-D14, `src/city/mira-welcome.ts:173`, with CM2.** After a long wait and a first word at 1920, the view is from outside the terrace wall. Zip, Mira and the bird cannot be found in the last two pictures of `round2-wait-1920.jpg`. The 844 sheet is good. I did not find the cause.
6. **Nit. `tools/probes/mi1-logic.mjs:62`.** The check "gone at the cut" ends in `|| true`, so it always passes. If her line stayed on screen after the cut, the check would still say PASS.
7. **Nit. `tools/probes/mi1-clock-table.mjs`.** It prints a table and never fails. It also never passes the count of struck letters, so the walking-key rule is not in it.
8. **Nit. `src/city/mira-welcome.ts:327`.** "The game could not load" is asked for once only. If the graphics are lost and come back, that message is cleared and not put up again.
9. **Nit. `TASK-MI1-NOTES.md`.** It says two things it uses (`sayGround`, `couldNotLoad`) are not committed. They are now.

Known and with others: D6 (SB3), D13 (CT1), D16 (PT1, WL2). While her last line waits, nothing in the pictures shows that he can speak.

**MI1-D12, the line half:** by reading, `inPicture()` (296-301) holds both ends of the line inside the picture, also after he comes and until the cut. Not seen in play.

**MI1-D11, grave words:** the mend is in both wire scripts, not in the checkout, and has not been seen.

## The sheets against the notes

- **`round2-reads-1920`:** bears the notes out. Mira is behind Zip in the first picture. After that her page and face are in view. The writing on the back of the sheet is faint.
- **`round2-wait-1920`:** bears them out. Her line stays whole for five minutes with both of them there and the town moving. The last two pictures show D14.
- **`round2-cut-painted-844`:** good. The line reads "one very patient dra", the dragon stands half made beside her, and both of them are in the picture.
- **`round2-comes-1920`:** for five of six pictures her words "a dozen" overlap the lit words, and she is small or behind Zip. The sixth is good.

## Files

Land whole (all new, all MI1's):

- `src/city/mira-welcome.ts`: her scene.
- `src/kit/air-writing.ts`: writing in the air. No game names in it; the kit rule is kept.
- `src/run/morning-clock.ts`: the clock.
- `src/worlds/first-words-mira.ts`: her lines. VO1's cast sheet imports this file.
- `src/worlds/first-words-morning-clock.ts`: the clock's numbers.
- `tools/probes/mi1-build.sh`, `mi1-clock-table.mjs`, `mi1-logic.mjs`, `mi1-look.mjs`, `mi1-map.mjs`, `mi1-wire.py`: its build, checks and wiring. The build and the wire script write only into a build copy.

`TASK-MI1-NOTES.md` should go with them. It was not in the list of new files I was given, so check its state in git first.

Keep out: `tools/probes/jb1-mi1-ct1.py` (JB1's) and `tools/probes/__pycache__/`. The pictures in `quality/mi1` are the supervisor's choice.

No changed older file carries an MI1 mark, so there are no mixed hunks. The files need nothing unlanded to compile, judged by the names they import. The wiring needs QM1's lines in the play files, SP1's split and CT1.

## New lines and facts

Spoken: "I'm Mira. Don't think. Finish it." / "Now you start one." / "One is plenty." / "A kite only flies as long as somebody..." / "Nearly done." / "Hold on to it for me."

Written in the air: "a dozen", "tiny", "...and its mother.", "...and their mother.", "one very patient".

Facts: her page is an unfinished line about a kite, no longer a kite-day invitation. She gives it to him to hold. She keeps one small thing he made.

"Ha! Mine!" is the only one with a voice clip, and its words are unchanged. No voiced line was reworded.

## Not verified

- Types, build, and anything moving, at any size.
- The D12 and D15 mends in play.
- The wire scripts against today's checkout, text by text.
- The 6,000 random players' result.
- The notes' last logic run: 104 of 117 held, and all 13 misses were in one case on a frozen machine. That case was not played again.
- Cases never played: his own open line, a wheel row, a grave word, all under her last line.
- Her theme, her voice (six lines have no clip), and a phone's keyboard.

No key, token or email address was seen.

## Second reader

Read only. Nothing was run, built, type-checked or played.

1. **F counts as writing (`morning-clock.ts:117`, `first-words-morning-clock.ts:26`): holds.** On an open line the F handler stands aside (`leap-ask.ts:82`, `typing()`), so F is written. "wfd" has three struck letters and one outside "wasd", so line 118 answers `letters`. Two limits: his own line must be open, and he must have made or done something before. A held F does not do it (repeats are not counted).
2. **Lens only within 6.5 m (`mira-welcome.ts:173`): holds.** `release` keeps the lens only if it was on (349), and she waits without following (282). `round2-cut-typed-1920.jpg`, second picture: no Mira.
3. **JB1-D3, he covers her (`mira-welcome.ts:277-279`): holds.** The lens is let go at 277 and she moves only past 3.6 m. In the JB1 sheet the reading is at t 150 to 156; the covered pictures are t 173.8 to 202.5. The first reviewer's correction of the ledger is right as far as pictures and code show.
4. **Nothing checks what stands before the lens (`mira-welcome.ts:171-180`): holds.** At t 161.9 a lantern covers her. That is the lake shot (line 179).
5. **MI1-D14, view from outside the wall: holds as a seen fault, but not in this file.** Line 173 only yields to the play's making shot. The mend is CM2's. The last two pictures of `round2-wait-1920.jpg` show it.
6. **`mi1-logic.mjs:62` ends in `|| true`: holds.**
7. **`mi1-clock-table.mjs` cannot fail: holds.** It prints only, and never passes `hand`.
8. **The "could not load" message is asked for once (`mira-welcome.ts:327`): holds.** `main.ts:178` clears the message and its `held` mark when the picture comes back; `told` stays true.
9. **Notes out of date on `sayGround` and `couldNotLoad`: holds.** Neither file is in the list of changed or new files, so both are committed.

The special points:

- **Can she be lost without his input?** By reading the clock, only through defect 1. Holding W, A, S or D, a drag, a tap that only puts a word on the line, somebody else's making and a reload call nobody.
- **MI1-D15:** mended at line 103. It stands after the `free` rule and overrides it. The table shows 4:27 instead of 4:10.
- **MI1-D12, the line half:** `span` gives both ends, `inPicture` clamps by them, and `tick` goes on doing so after `release`. Right by reading.
- **Kit rule:** `air-writing.ts` names nobody and no place of the game.
- **Imports:** every name exists in a committed file. `sfx.ts` is changed by FS1, but the five sounds used are not in its added lines. Nothing unlanded is needed.

## Staging risks

- `src/worlds/first-words-mira.ts`: VO1's new `first-words-cast-sheet.ts` imports it. MI1 lands before VO1 or with it.
- `tools/probes/mi1-wire.py`: a tool only. It needs QM1's unlanded lines (`grave` in `play-making.ts`, the passer-by line in `play.ts`), and has no `makeRow` line. For a joined copy use JB1's script. I found no value read before it is made.
- `TASK-MI1-NOTES.md`: the status list does not cover it. Check its state in git.
- Line ends of the new files were not checked.

## Missed

- `src/city/mira-welcome.ts:229` and `:239`, with `src/run/morning-clock.ts:90-91` and `:96`: a player who does nothing still gets the whole scene. Mira comes, plays both parts, the page is brought back and given (table: 0:56 to 2:45). Nobody is lost, and the clock page decided it. The owner's point also says the story may not advance without input. Put it to him before the wiring lands.
- `src/city/mira-welcome.ts:350` (called by `stopMorning` in `mi1-wire.py:72`): the half word on his line is put on the end of her line, and carried to the drain, without the word guard. The guard is asked only when a line is sent (`dream.ts:198`). A blocked word of three letters is dots on his own line but is lettered plainly on hers.
- `src/city/mira-welcome.ts:337`: `clearOfHis` runs in every stage but `near` and `last`. So her last line does not lift off his open line, though the notes say her writing does (MI1-R9). Only his line tries to keep off hers, as one cost among others. Nit.
- `tools/probes/mi1-logic.mjs:8`: the case `stopped` (he made things, then nothing: nobody comes) is not in the default list. A plain run never checks it. Nit.

**Final verdict: land with notes. None of this reaches a player until the wiring lands; defect 1 and the guard gap must be mended before that.**
