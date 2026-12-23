# Task MI1: a minute with Mira before the Warden

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-MI1.md`. Build copy: `_scratch_review/mi1/game-a` (its `node_modules` and `public` are links: never remove it recursively).

## The morning's clock (23 Dec, `docs/briefs/MORNING-CLOCK-20261223.md`)
- `src/run/morning-clock.ts` (no scene in it), its numbers in `src/worlds/first-words-morning-clock.ts` (`MORNING`, `MORNING_BEFORE_TOWN`, `COME`) until `src/worlds/first-words-run.ts` is free: then they replace its `come`.
- Its table: `node --experimental-strip-types tools/probes/mi1-clock-table.mjs > quality/mi1/clock-table.txt`.
- For CT1: `morning(dt)` in the wiring passes `askAt`, `answerAt`, `turnAt`, `want` as null; hand them in there. `__vlMira.hush` is true while the town answers with gestures only. When `MORNING_BEFORE_TOWN` goes, the numbers are 84 and 110.
- For the owner of `tools/wholerun.mjs` and `tools/probes/fx1-wholerun23.mjs`: Mira now leaves at 0:45 to 1:15 (`__vlMira.state.stage`), the page goes only after her game, and the Warden comes only on her last line. A run that wants him should wait for `window.__vlMira.state.last === 'whole'` (up to 240 s of play), then type three letters (nothing else brings him since 23 Dec 14:35); one that wants the page should wait for the stage `chase`. `__vlRun.clock.why` says why he came.

## Nobody loses Mira by sitting still (Desmic, 23 Dec, 14:35; build b-d7cd787bdac7)
- `COME` is `{ typed, half, free }`. The Warden comes by letters or by a making, both the player's, under her last line. "sna", the 14 s of silence, 5:30 and the morning without her are gone.
- The clock comes first in line for one more reason: a sentence already on the line when hers is finished lands whole and never calls him, also when he taps something meanwhile (the random players found that hole).
- Mira's file: a lost request is asked again five times, 4 s apart (`src/people/real-people.ts`, in the wiring). After that `ready` stays false and only a console line says so. **For the owner of the loading and failure card:** show that as a failed load.
- Under her last line a thing stands behind her on the open side now, not in front (at 844 it was half out of the picture).

### For IM1 (the idle morning): what to read
`window.__vlRun.clock`, each frame, or `clock.facts` inside `src/run/morning.ts`. Reading changes nothing.
| Name | Meaning |
| --- | --- |
| `idle` | s in which the player truly did nothing: stood still, wheel shut, not riding, no letter changed, nothing made, acted on or gathered. Back to 0 at the first of these. It stands still while a townsperson's close lens is on. Asks, townspeople's turns and Mira's makings do not reset it |
| `floor` | true while Mira has the floor (her line hanging to the wind; the catch to the page given). `__vlMira.hush` is the wider one: no new voice |
| `hanging` | s her last line has stood whole and waited; `null` when it is not there |
- While her last line hangs and he stands still, her lens is on (from behind Zip's shoulder to her): whoever comes into the picture comes into that one. The open ground is behind her to the left, where a thing he makes would also go.
- What IM1 makes must be marked as not his: `__vlPlay.hers(() => ...)`. An unmarked making would call the Warden.

## Resume here
- Files: `src/worlds/first-words-mira.ts` (words, times), `src/kit/air-writing.ts` (a line written in the air), `src/city/mira-welcome.ts` (the scene), `tools/probes/mi1-build.sh` (copies the tree, wires the copy, builds), `tools/probes/mi1-map.mjs`, `mi1-logic.mjs`, `mi1-look.mjs`.
- The checkout is not wired, except the one line in `src/dream/dream.ts` (QM2). The wiring is `tools/probes/mi1-wire.py`, run on a copy only; see "After the split".

## The scene
She leaves the rail with a line half written ("a dozen"), stops by him, adds "tiny" and leaves it hanging. Any word finishes it: twelve small ones come, she takes one onto her shoulder. Swap: he starts one, she finishes it "...and its mother." Her letter blows out of her hand; the page chase is the game's own. She takes the page back, reads to where it stops, folds it. They look at the lake while the mother drifts off over it. She gives him the page to hold and hangs one more line; the Warden's coming cuts it.

## Lines
| Who | Line | Clip |
| --- | --- | --- |
| Mira | I’m Mira. Don’t think. Finish it. | none |
| Mira | Ha! Mine! | yes (recorded before) |
| Mira | Now you start one. | none |
| Mira | One is plenty. (her own name put in the gap) | none |
| Mira | A kite only flies as long as somebody… | none |
| Mira | Nearly done. | none |
| Mira | Hold on to it for me. | none |

Directions for the voice worker: `VOICE_LINES` in `src/worlds/first-words-mira.ts`. Written in the air, not spoken: "a dozen tiny", "…and its mother." / "…and their mother.", "one very patient".

## Wiring, for the owners (exact text: `tools/probes/mi1-wire.py`; nothing of it is in the checkout)
**`src/first-run.ts`** (after SP1: `src/run/morning.ts`, MI1's): build the scene in `start()` when `from` is empty; each frame of `play`: `welcome.tick(dt)`, then `morning(dt)`, which tells the clock plain facts and does what it says (`setOut`, `stays`, `hang`, `down`, `startWord`, `bringPage`, `come`). `come(why)` first calls `welcome.release(<the letters on the line>)`, which returns the cut word, and `play.stopHalf()`. In the scene `welcome.tick` goes on; at the step `come` (1.4 s) `welcome.cut()` and `play.settleHalf()`. `thingsAt` and the old test go. `typed` falls back to the cut word, so the drain has hers too. `lean` returns `welcome.lens` in `play`.
**`src/city/play.ts`** (after SP1 the page's part is MI1's in `play-page.ts`, the settling AF1's in `play-loss.ts`): `loosePage(from?)`; the page does not go by itself while `__vlMira.keeps`; the sheet on the ground reads her unfinished line; `his` (made, acts, said, rows: counted, his only); `hers(f)`: what f makes is another's: no count, no first shot, no `onMade`, the town is not told; `rowWords`; `bringPage(to)`; `falls`/`bare` (nothing stands: it comes down into the hands); `caught()` without a catcher; `stopHalf`, `settleHalf`, `halves`; `settle` and `lose` pass over a half-grown thing. `engine.read('kite day! ...')` still has the old text (it feeds his word model, so it is the owner's to decide).
**For the owner of `src/painted-life.ts`:** while `userData.welcoming`, no first wave from the rail.
**For the owner of `src/main.ts`:** the dream line's `free` refuses to open while any shot is on. Her lens is a lean, not a scene: `__vlMira.lens` is let through. Without this line Enter does nothing while her line hangs.

## Found on the RTX (look3, build b-39866d44c031) and mended in the copy (build b-d57b396cfd7e)
- At the cut the camera pulled back and her white line glowed too hard to read: her lens now stays until the cut, and the letters keep their dark edge.
- The thing stopped .3 s into its growing did not read (a glow, no shape, behind a planter): it is now held part drawn and pale. `src/kit/compile.ts` gets `hold(at, color)`, `src/dream/dream.ts` leaves the drawing on the thing (`userData.drawing`). For their owners: both edits are in `mi1-wire.py`.
- A passer-by said "Is it staying?" into the stillness: the town's delayed barks look for the scene now.
- A player who made three things and then only watched left her standing silent for 100 s (1920): her line now also hangs once he has been still for `lull` (30 s) after the page is given. This is not on the clock page.
- Her own things and the page, with nothing done: caught unaided once in three runs (11 s, look3); twice it was brought at about 27 s (logic6, `silent` and `first`).

## Faults
| Id | Where | What | Build, evidence | State |
| --- | --- | --- | --- | --- |
| MI1-D1 | `src/main.ts` `free` | Enter does nothing during any lean | b-0502853f8964, `_scratch_review/mi1/logic2.log` | mended in the copy |
| MI1-D2 | `src/city/play.ts` `engine.read('kite day!...')` | disagrees with the sheet's new words | read in the code | mended in the wiring |
| MI1-D3 | the quiet lens at 1920 | a lamp post stood in it | look1 | closed |
| MI1-D4 | the page lens | Mira is not in it (faded, too near) | b-98fd39dc553b, `quality/mi1/page-1920.jpg` | mended: she is in the picture while she reads, both sizes (`round2-reads-*`) |
| MI1-D5 | the clock's `acts` | she stands silent up to 100 s | b-39866d44c031, `_scratch_review/mi1/look3b.log` | mended |
| MI1-D6 | the lit words of the wheel | they stand behind her last line and touch it ("goose", "kite" at "patient") while the word line is open | b-d57b396cfd7e, `quality/mi1/wheel-over-line-1920.jpg`; again in b-d7cd787bdac7, `silent-waits-1920.jpg` ("kite") | open; matters more now that her line waits for minutes |
| MI1-D7 | a thing made under her last line | made far off, hidden by people; at 844 not in sight at all | b-50cb756c19e8, `quality/mi1/cut-tapped-844.jpg` | mended for painted things and things of letters, seen at both sizes (`round2-cut-*`) |
| MI1-D8 | the half-made thing at 844 | its drawn lines run together into white beads: a pale shape, not plainly a dragon (at 1920 it is) | b-d7cd787bdac7, `quality/mi1/cut-tapped-844.jpg` | better, not closed: at 844 it reads as a white winged creature; its lines still run into beads (`round2-stopped-close.jpg`) |
| MI1-D9 | the half-made thing in the Warden's shot | part of it stands cut off at the right edge at 844 | b-d7cd787bdac7, `quality/mi1/cut-tapped-844.jpg`, last two pictures | mended: gone from his first shot in all four cuts (`round2-cut-painted-*`, `round2-cut-letters-*`) |
| MI1-D10 | `src/people/real-people.ts` | a person's file that cannot be loaded at all shows nowhere, only a console line | read in the code | mended in the wiring; the screen seen at both sizes (`round2-lost-*`) |
| MI1-D11 | the wiring, `beside` in `src/city/play-making.ts` | a grave word made under her last line is made smaller | read in the wired text, 24 Dec | mended in both scripts, 24 Dec; type-checked, not seen |
| MI1-D12 | `src/city/mira-welcome.ts`, `inPicture` and `release` | he had walked to the bells and looked away: at the cut her line runs off the right edge ("one very patient d") and she is not in the picture | b-b77f21edf98f, 1920, `quality/mi1/round2-cut-typed-1920.jpg`, second picture (844 is good) | the line: mended 24 Dec, not seen in play. Mira out of the picture: open, waits for the joined build at 1920; see "MI1-D12, for the ledger" |
| MI1-D13 | a townsperson's two lines while her last line hangs | "See the tower on the horizon?" stands on "patient" after a drag | b-b77f21edf98f, 844, `quality/mi1/round2-keys-844.jpg`, third picture | open; CT1's |
| MI1-D14 | the shot of the first thing he makes, after a long wait | the lens stands outside the terrace wall: Zip, Mira and the bird are not to be found in it | b-b77f21edf98f, 1920, `quality/mi1/round2-wait-1920.jpg`, last two pictures (844 is good) | open; CM2's |
| MI1-D15 | `src/run/morning-clock.ts`, line 101 to 103 | after `free` the 20 s of rest are skipped: her line came down for his first word at 452.6 and was being written again by 456.7 | b-b77f21edf98f, `_scratch_review/mi1/look9-1920.log` (end of `long`) | mended 24 Dec, by the table; not played |
| MI1-D16 | the Warden's first shot | a flat dark red disc passes beside his face; it looks like a leaf of the red tree near the lens | b-b77f21edf98f, `round2-cut-typed-1920.jpg` (fourth picture), `round2-cut-letters-1920.jpg`, `-844.jpg` | open; PT1's and WL2's |

## Seen
- look4 (b-d57b396cfd7e): typed cut good at both sizes, `quality/mi1/cut-typed-844.jpg`, `cut-typed-1920.jpg`: her line stands white and readable, both of them in the picture, for the whole 1.4 s. Tapped: the line good, the stopped thing only a white glare.
- b-50cb756c19e8 stops the thing as a pale shaded lower half with its drawn lines above (no glow). look5 looks at it, and at the page coming down with nothing standing (`bare`).
- Nothing done, control to cut: `quality/mi1/silent-strip-844-1.jpg` to `-3.jpg` (b-39866d44c031, before the lens stayed).
- The far figure (14, -4, 120) is in no picture from control to the cut: he is behind the lens at every stage logged (`_scratch_review/mi1/look3.log`).
- look5 (b-50cb756c19e8): the stopped dragon is a pale drawn mesh and reads as unfinished, but the play had put it 10 m off, behind the lamp-woman and the cloud (1920) or wholly out of sight (844). Now what is made under her last line stands beside her, on the open side, at most 1.5 m high (`__vlMira.beside`, read in `city/play.ts` by the wiring).
- logic6 (b-50cb756c19e8), all eight cases: 65 asked, 65 held.
- The page with nothing standing: `quality/mi1/page-falls-844.jpg`. It wanders 20 s, then comes down past the tree to her hands in about 7 s; small in a wide picture.
- The wiring is 43 edits in six files: `first-run.ts` 9, `city/play.ts` 21, `painted-life.ts` 1, `main.ts` 1, `kit/compile.ts` 10, `dream/dream.ts` 1 (see `mi1-wire.py` for the count of the day).
- Tapped cut before `beside`: `quality/mi1/cut-tapped-844.jpg` (thing out of sight), `cut-tapped-1920.jpg` and `-close.jpg` (the pale drawn dragon behind the lamp-woman).

- b-8f4d5f4915b7 (look6, logic7): the dragon came into view but low and far left, over the seated old man. Moved behind her since.
- b-d7cd787bdac7 (look7, both sizes, RTX): the tapped cut, `quality/mi1/cut-tapped-844.jpg`, `cut-tapped-1920.jpg`; the player who does nothing, `silent-waits-844-1.jpg`, `-2.jpg`, `silent-waits-1920.jpg`: her line whole for 50 s, both in the picture. The older `silent-strip-844-*` end in the Warden and are out of date.
- logic8 (b-d7cd787bdac7; `silent`, `stopped`, `tapped`): 53 asked, 53 held. Five minutes of nothing under her line: nobody came, line whole, `idle` 446.6, `hanging` 282.3; then his first word landed whole.
- Random players (`_scratch_review/mi1/fuzz.mjs`, "6,000", see the correction of 24 Dec; 15 minutes each): 3,544 met him, all in their own making (2,507 growing, 1,037 letters; 122.6 s to 356.3 s). 2,456 never did: 1,037 did nothing at all, 1,419 stopped before her last line. None who typed or made under it was left without him.
- Wiring now: 45 edits in seven files (`city/play.ts` 22, `people/real-people.ts` 1, the rest as above).

## The landing review's round (23 Dec, from 17:15)
### Every way the Warden can be called, and why one who did not mean it cannot
He comes only while her last line stands whole, and never on the first word or on a sentence already begun.
| What happens | Why it calls nobody |
| --- | --- |
| Her scene opens the word line and he answers nothing | an empty line is shut at the end of `listen()` and before her last line is written (one he opened himself in the last 3 s is left to him) |
| W, A, S or D held down on an open line | the first repeat of the key clears what it wrote and gives the key to the game: he walks. Only when nothing but those four letters stands on the line |
| W, A, D tapped | a line made only of w, a, s, d is not writing (`COME.walk`). They are not refused on the line itself, or "snake" and "apple" could never be typed: that is the one departure from the order. "was" or "saw" call him when sent, as a making |
| A key leaned on (repeat) | repeats are not counted as letters he struck (`hand`) |
| A paste, or a word put in whole | counts as at most one struck letter; it must be sent, and is then a making |
| The microphone hears the room | it puts text on the line without a struck letter; nothing is made until he sends it |
| A tap that lands on a lit word | puts the word on the line only; sending it is a second tap or Enter |
| A tap on "bigger", "many", or a ride | not a making (was one until this round: the clock counted acts) |
| A thing Mira or a townsperson makes | made inside `hers(...)`: not counted. It depends on whoever makes it using `hers` |
| A thing of his still growing when her line lands | the growing must have begun after the line stood whole; the sentence he was in lands whole |

One is left, and it is SB3's: with Ghosts on, one tap on a ghost sends its word at once (`src/city/play.ts`, `row === 'g'`), so a tap that lands there by mistake is a making.

### New facts for SB3 (nothing edited there)
- `window.__vlMira.box`: `{ x0, y0, x1, y1 }` in window px while her writing stands in the air, else null. To be read where the fan's words are placed and where act words are placed, both in the fan loop of `src/city/play.ts`, beside the boxes of town speech.
- `window.__vlMira.reads`: true while her page is open and she reads. Then no lit words and no act words in the picture.
- The prompt "say anything..." (stills-8) is drawn by `src/kit/say-line.ts`: its look is SB3's. Her writing now keeps above that line (`sayGround.box`).

### For IM1
`idle`, `floor`, `hanging` and `__vlPlay.hers` keep their names and meanings. `hers` now also leaves his own last thing as the one "bigger" and "ride" act on.

### Music and voices (brief-8), by the code
`src/worlds/first-words-sound.ts`: cue `mira-first` plays the theme "follow-my-lights", arrangement "warm", in key, once, at her first heard line. A line without a clip does not reach the sound (`src/guide.ts` returns first), so today it would start at "Ha! Mine!", her only voiced line, and not when she arrives. **Nobody has heard it: every run was muted.**

### The rows, one by one (what was seen of each stands under "Seen this round")
| Row | What was done |
| --- | --- |
| MI1-R1 | the empty line is shut twice; a held walking key walks; the clock counts only struck letters that are not all w, a, s, d |
| MI1-R3 | `hush = false` before `loosePage` in `blow()` |
| MI1-D10 | after five retries one `console.error` with the file's name; her scene calls `couldNotLoad()` once (`window.__vlPeopleLost`, a set of names, is how it knows) |
| MI1-R2 | a drag of over 8 px lets every lens of hers go; back after 5 s without one (`looks` in `src/worlds/first-words-mira.ts`) |
| MI1-D4 | over her shoulder to the page from further back (2.4 s), then from beside, then her face with the sheet in her hands as the line stops. While her lens is on she is marked as its subject and is not thinned out |
| MI1-R4 | `makeCreature` reads `beside` too; both fit a spanning thing to 1.3 m by 1.9 m; one of letters stops near its size |
| MI1-D8 | the half-drawn thing keeps its lines and its filled part, without the points |
| MI1-D9, MI1-R6 | at the cut it is put aside and hidden until the loss; a word that came whole leaves its first half on her line, and the drain has it |
| MI1-R9 | her writing lifts itself over his open line |
| MI1-R5 | `hers` gives his last thing back; one of hers that he rides stops drifting |
| MI1-D2 | both `engine.read` places read what stands on the page |
| MI1-R7 | the wire script marks every line it writes or changes |
| MI1-D6, R10, R11, R12 | SB3's; the two facts are above |
| MI1-R8, R13 | music above; sheets `quality/mi1/round2-*` |

### Seen this round
- b-900e4c7c3416, `_scratch_review/mi1/logic10.log` (cases keys, others, letters, lost): 29 asked, 29 held, played without Escape. Zip's line about the page is asked, voiced and shown (`logic10/keys/timeline.txt`, 73.5). The lost screen came up (`logic10/lost`).
- That run showed the thing of letters as a speck and a remark of Zip's flashing into the stillness: both changed after it, in b-b77f21edf98f, not seen yet.
- Random players, "6,000" (see the correction of 24 Dec): 0 broken. 1,365 met him in a growing thing, 2,773 by letters; 1,862 never did (1,355 did nothing, 506 stopped before her last line, 1 changed the line without a letter that counts).
- To know: between two builds a mistyped process id made `taskkill` ask for process 0 and its tree. Windows refused each one and nothing was ended. The local server on 8062 was not running when looked at afterwards (19:30); whether it was before is not known.

## The three runs of the night (read 24 Dec, 01:15 to 01:30; build b-b77f21edf98f, before the split)
### logic12 (844, Intel chip): 117 asked, 104 held
- All 13 that failed are in `tapped`, and the machine spoiled it: the picture stood still at 13.28 s of play for about four minutes, the graphics were lost and came back after 83 s. The probe's words then fell in the wrong stages, and her last line was still waiting for its 20 s when the probe gave up. So `tapped` proves nothing this time. (It held in logic8; a making calling him is also held in `letters` here, and seen in look9 at both sizes.)
- Held, the other twelve cases: nobody comes for W, A, S, D, a leaned key, a whole word put in, a paste, the microphone, a tap on a lit word, "bigger", another's making or a ride; three letters or a growing thing do call him; five minutes of nothing call nobody; the first word lands whole; a name brings her at once; turned down, she lets the game go; the page comes with nothing standing; the lost screen.
- Not run: `own`, a row off the wheel under her last line, a grave word under it, anything of the split files, the town's people.
### look9: the sheets, `quality/mi1/round2-<name>-844.jpg` and `-1920.jpg`
| Sheet | Shows | Weak |
| --- | --- | --- |
| `reads` | she is in the picture from the second still to the end, face and page | in the first still she is behind Zip; writing shows faintly on the side of the page turned to us |
| `cut-painted` | the stopped dragon beside her, both in the picture; his first shot free of it | beads at 844; at 1920 the bell he made stands before it; his own star on its frame looks like a fire in the Warden's shot |
| `cut-letters` | "zorble", pale, with eyes, readable at both sizes; his first shot free of it | D16 |
| `cut-typed` | 844: line and both of them | 1920: D12 |
| `stopped-close` (one file) | the four stopped things enlarged | |
| `wait` | five minutes: line whole, both there, the town moves; then his first word | D14 at 1920; nothing says he can speak |
| `keys` | W, A, D and a drag call nobody; the line follows the view | D13 |
| `comes`, `till` | she comes with "a dozen", twelve umbrellas, their mother, the wind | lit words touch her line (D6) |
| `wind` | the page leaves her hand | |
| `lost` | "The game could not load." and "Try again" | |
### The four questions
1. Is she in the picture while she reads? Yes, but for about the first second.
2. Can the stopped thing be read at 844? Of letters: yes. Painted: as a white winged creature, yes; as finely drawn, no.
3. Is the Warden's first shot free of it? Yes, in all four.
4. With the empty line shut, does anything show that he can speak? In effect no. The mote after "patient" is lost against the pale cliff in her lens, at both sizes; it shows only when he looks elsewhere.

## Two mends after the joined build (24 Dec)
24 Dec: joined build 1 (b-0d357857aa24, 01:16) does NOT hold these two mends (MI1-D15, the line half of MI1-D12); build 2 is made from a fresh copy of the checkout and will.
- **MI1-D15**, `src/run/morning-clock.ts` line 103: once her line has come down for his first word it rests 20 s, also after 4:00. Table (`quality/mi1/clock-table.txt`; both halves of it give the same rows):

| Player | Before: line back, Warden | After: line back, Warden |
| --- | --- | --- |
| silent past 4:00, one word at 4:07, one more 5 s later | 4:10, **4:13** | 4:27, never (the second word lands whole at 4:13) |
| silent past 4:00, then a word every 8 s from 4:07 | 4:10, 4:16 | 4:27, 4:32 |
| silent until her last line, then wakes | 3:08, 3:17 | the same |

- Every other player in the table: no change.
- Random players, 6,000: the Warden within 20 s of the first word for 1,155 before, 0 after. 1,431 never met him: 900 did nothing, 515 stopped before her last line, 16 touched the line and were still in a sentence, or had stopped, at 15 minutes.
- **Correction:** the earlier random runs ("6,000 players", 23 Dec) used a number generator that falls into a short loop, so they were far fewer different players than said. It is replaced; now 6,000 of 6,000 differ.
- **MI1-D12, the line**, `src/city/mira-welcome.ts` (`inPicture`, and `tick` after `release`) and `src/kit/air-writing.ts` (`span`): the whole line is kept in, by its own two ends, until the cut. Checked without the game (`_scratch_review/mi1/line-check.mjs`: the game's own function with a turning camera, five turns at each size): before, it ran out in five of ten; after, in none.
- Type check with both, wired copy: 0 errors (`src-check/tsc3.log`).

### MI1-D12, for the ledger: Mira out of the picture
`src/city/mira-welcome.ts`, `tickLens`: her lens is on only while she is nearer to him than 6.5 m. At 1920 he stood at (.7, -2.1) at the cut; she stands at about (-1.41, 4.15) (her place in logic12; the look log does not say it), so 6.6 m: the lens was off, and `release` holds it only if it was on (`held`). The play's own camera had the picture, turned the way he had looked. At 844 he stood at (0, -.2), 4.6 m: the lens was on, and she was in it. While the line hangs she does not follow him (`stay()` waits in `while (hangs) yield`). Two ways to mend it, neither made: she comes along while her line hangs, or the lens is let on from further.

## Open (24 Dec)
- D6, D8, D12 to D16 above.
- MW1's half-made thing now stops as pale, unpainted light (type-checked only). To be judged in the joined build's stills: beside `round2-stopped-close.jpg`, does it still read as the thing at 844, and does it stand off the pale paving?
- Raw stills in `_scratch_review/mi1/`: deleting waits for Desmic's word. `src-check` and `src-head` there are copies of `src`; the `node_modules` in `src-check` is a link.

## A return to the game (SV1's "For MI1"): what I would need
Nothing of this is built. Today the morning starts from its top.
- From SV1: `$.takeMorning()` as described; its `mira` (`rail`, `chase`, `back`, `given`, `hanging`) says enough about her.
- From QM1 (`play-making.ts`): what `hersMakes` makes marked `hers: true` in `__vlPlay.things`; what is put back made inside `hersMakes`, before the clock's first tick.
- From the page's part: its state set before her scene begins: `waiting` for `chase`, `caught` for the other three (as `keeping.ts` already says it).
- Mine to write: `from` in `morningClock` (own, his, done, leaves, given, hung; `made`, `acts`, `said` from 0), and four ways into her scene: the top, `blow()`, `after()`, `stay()`. She must wait for her model and be stood beside him, not walk from the rail. For `hanging` the clock hangs the line itself; his own line starts empty, so a reload calls nobody.
- Lost by it, and I would leave it so: her twelve, the mother and the one on her shoulder. A reload in the middle of her game starts at the top, so she says her name twice.

## For QM2 (`src/dream/dream.ts`)
One line, MI1's. What it must read (the comment is free):
```ts
compile: (obj, word) => { const c = compileObject(obj, compileLook, { word }); obj.userData.drawing = c; compiling.push(c); },
```
Read in the checkout on 24 Dec, line 494: it is in, and right. With MW1's `how` it becomes the joined line in `docs/reviews/JOIN-LIST-20261223.md`, section 0.

## After the split (24 Dec): the wiring
- `tools/probes/mi1-wire.py <copy>/src [--check]` names the new files. It holds MI1's lines alone and writes nothing unless every place is there.
- The texts for `run/` and `city/` are the ones JB1 had already joined in `tools/probes/jb1-mi1-ct1.py`, less CT1's and JN1's halves. **For a copy that has CT1 too, run JB1's script and not this one.** JB1's reads five blocks out of this file (painted-life, main, kit/compile, dream, real-people): keep their form.
- `makeRow` in `src/city/play-rows.ts` is not in it (MI1's and CT1's one line goes in by JB1's script). With this script alone a row off the wheel is not counted as his.
- Checked on a copy of the checkout's `src` taken between 00:10 and 00:22 on 24 Dec (`_scratch_review/mi1/src-check`, its `node_modules` is a link): all 56 places found with `--check`; then wired, and the type check has 0 errors (`src-check/tsc.log`). Nothing was built or played from it.
- Again on the checkout's `src` of 24 Dec, 01:17, with D11 mended: 56 places, wired, 0 type errors (`src-check/tsc2.log`).
- **On the last commit alone (HEAD) it does not go in:** the passer-by line in `play.ts` and both places in `play-making.ts` need QM1's unlanded lines; `drawing` in `dream.ts` is QM2's unlanded line. `mira-welcome.ts` also needs `sayGround` (`src/kit/say-line.ts`, SB3) and `couldNotLoad` (`src/lost-screen.ts`, UI1), neither committed.
- JB1's script on the same copy, `--check`: every one of MI1's places is there. It stops at one text of CT1's in `src/city/play-making.ts`: `tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0 }` now reads `tiny: m.tiny && !grave /* (task QM1, WK1) */ ? 1 : 0, big: base > 2 ? 1 : 0 }`.
- **MI1-D11, mended 24 Dec in both scripts (`BYC`, the creature line only; a painted thing has no `grave`):** a grave word (death, grief) made under her last line is fitted to 1.3 m by 1.9 m like everything there, against QM1's rule that such a word is never made smaller. The mend is `k: grave ? 1 : Math.min(...)` in the creature line, in this script's `BY` and in JB1's.
- The old script, for the four old files: `_scratch_review/mi1/mi1-wire-old-four-files.py`. `mi1-build.sh` now builds without the makeRow line: use the joined build.

## The case "own", and a sign that is only an idea
- `own` in `tools/probes/mi1-logic.mjs`: a line he opened himself less than 3 s before her last line comes stays open. Written after `logic12` had started, so **never run**.
- **Proposed, not built:** with his empty line shut, perhaps nothing shows that he can speak. What stands there today: a pale mote breathing after "patient", where the next word would go (part of every line she leaves open, `src/kit/air-writing.ts`). The smallest sign in the world itself would be that mote taking his letters' colour and swelling slowly, only while her last line stands whole and his line is shut; a tap on it opens his line. No code for that exists, and there is no `?sign=0`. To be decided after the look9 sheets. Not a story fact: keep it out of the story pages.

## Shots for the joined run (JB1)
Address: the first level with `film=0` (as `mi1-look.mjs` opens it). Each at 844x390 and at 1920x1080, `VL_LOOK=1`.
| Case (`mi1-look.mjs`) | Steps | Stills wanted |
| --- | --- | --- |
| `typed` | bird; Mira; lamp; goose; kite for the page if it still flies; bell, cloud, star; under her last line W held, W A D tapped, a drag, then "dra" typed | `reads-0..6` (is she in the picture), `hangs`, `w-held`, `w-a-d`, `drag`, `after-drag`, `cut-0..6` |
| `tapped` | the same to her last line, then "dragon" sent | `word-stands`, `cut-0..6` (does the stopped thing read; is his first shot free of it) |
| `letters` | the same, then "zorble" sent | `cut-0..6` |
| `long` | nothing done; five minutes under her last line; then "bird" | `comes-*`, `reads-*`, `wait-0..5` (does anything show that he can speak), `word-0`, `word-1` |
| `lost` | her model's file refused | `lost` |

Moments that matter most, after the night's runs:
- `typed` at 1920, `cut-0`: her whole line and Mira in the picture after he walked off (D12).
- `tapped`, `cut-0`, both sizes: the stopped thing as pale light (MW1).
- `long` at 1920, `word-0`, `word-1`: Zip, Mira and the bird in the picture (D14).
- `typed` at 844, `drag`: no town speech on her line (D13).
- under her last line, "grief" sent: it stands at full size (D11).

- Logic, on the Intel chip, build 2: `tapped` again (it failed on 24 Dec on a frozen machine). From the game folder: `VL_CHIP=intel node tools/probes/mi1-logic.mjs <build 2>/out ../../_scratch_review/mi1/logic-b2 tapped,first,own,keys`. (`first` plays the first word under her line, but before 4:00, so not D15 itself.)

New with the town in: whether a townsperson's want is let go as her last line hangs, and nobody speaks while she reads. And on the Intel chip, `mi1-logic.mjs` with `own` and `keys`, plus a row off the wheel under her last line (it must call him: the joined `makeRow` line).
