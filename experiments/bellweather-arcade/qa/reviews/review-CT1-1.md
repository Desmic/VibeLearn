# CT1: review for landing (24 December 2026)

**Verdict: land-with-notes.** Nothing found blocks it. When it lands, the player gets only a softer shade under walkers and one under Mira. The wants, the gift, the bed and the court after the loss are source files that no committed or working file of the running game starts; they wait for the wiring (JB1's joined build).

Judged by reading only. Nothing was run.

## What I read
- `TASK-CT1-NOTES.md`, `docs/briefs/task-CT1.md`, `_scratch_review/sup/inbox/CT1.txt`, `docs/RESPECT-THE-PLAYER.md`, `TASK-JB1-NOTES.md`, and section 4 of `docs/WORLD-BIBLE.md` where it names the townsfolk.
- Both diffs that carry CT1's mark, whole. The five new files under `src/`, whole.
- `ct1-wire.py`, `ct1-wire-split.py`, `ct1-build.sh`, whole. `ct1-table.mjs`: lines 1-60 and 148-178. `ct1-play.mjs`: lines 1-70. `quality/ct1/table.txt`, whole.
- For the names it uses: `occluders.ts` whole; parts of `real-people.ts`, `townsfolk-rig.ts`, `arrival.ts`, `first-words-court-acting.ts`, `painted-life.ts`, `main.ts`, `first-run.ts`; and the diffs of `real-people.ts`, `clip-library.ts`, `occluders.ts`, `first-words-voice.ts`.

## Files
| File | How to stage | Why |
| --- | --- | --- |
| `src/worlds/bellweather-lines.ts` | whole | Both hunks are CT1's. The added lines without a mark are inside the same comment and list. |
| `src/city/town-life.ts` | whole, new | Acts the data on the bodies already there. Nothing imports it yet. |
| `src/worlds/first-words-town.ts` | whole, new | The data. |
| `src/kit/who-answers.ts` | whole, new | The chooser. Names nobody from this game. |
| `src/kit/open-wave.ts` | whole, new | The bed's wave. Names nothing from this game. |
| `src/kit/foot-shade.ts` | whole, new | The soft shade. `painted-life.ts` needs it. |
| `tools/ct1-table.mjs`, `tools/probes/ct1-build.sh`, `ct1-play.mjs`, `ct1-wire.py`, `ct1-wire-split.py` | whole, new | Tools only. JB1's `jb1-mi1-ct1.py` reads both wire scripts. |
| `TASK-CT1-NOTES.md` | whole | The notes. It is outside the prepared status list, so I do not know whether git has it already. |
| `src/painted-life.ts` | by mark | See below. |

### `src/painted-life.ts`, hunk by hunk
- `@@ -1,4 +1,5 @@`: CT1 (the import).
- `@@ -175,6 +176,8 @@`: **mixed, QM2 and CT1.** `const miraWas ...` is QM2's; the next line, `mira.root.add(contactShade(mira.root.position))`, is CT1's. Neither line needs the other, so they can be separated by line, not by hunk.
- `@@ -319,6 +322,7 @@` and `@@ -400,7 +404,8 @@`: QM2.
- `@@ -414,12 +419,7 @@`: CT1. **Its six removed lines (the old `contactShade` and its two variables) carry no mark and must go with the one added line.** If only the added line is staged, `contactShade` is declared twice and the file does not compile.

The MF2 and TS4 marks in this diff are finding numbers quoted inside QM2's and CT1's lines, not work of those tasks.

## What a commit will hold
No other task's unlanded line is needed to compile, as far as I checked. `RealPerson` with `play`, `over`, `idle`, `motion`, `curl`, `acting`, `overing`; `act`, `bones`, `headTop`; `fearEveryone`; `loadProp`, `propNow`; `COURT_ACTORS`, `LOOKS`; `meets`, `Props`: each is in a file with no diff, or in one whose diff does not add that name.

Others need CT1 first: VO1's `first-words-cast-sheet.ts` (`TOWN_AFTER_HOW`, `TOWN_LINES_ALL`, `TOWN_SPEAKERS`, `TOWN_UNCAST`), IM1's `idle-morning.ts` (`Deed`), JB1's `jb1-mi1-ct1.py`.

Not needed to land, but needed when wired: the hand numbers in `TOWN_HOLD` are for AS3's third-round `loaf.glb` and `watering-can.glb`, both changed and unlanded under `public/props/life/`.

## Does it do what the notes say
- **The solid discs under walkers.** Yes, by reading. `occluders.ts` line 20 skips a mesh whose material is a list, so it no longer resets the shade's opacity to 1. `whole()` still hides the shade with its person. The scene-wide walks I checked in `main.ts` and `first-run.ts` cope with a material list on a person's root.
- **Mira's shade.** It stays invisible until she is about 12 cm from where she first stood and is full at 50 cm.
- **The town, the gift, the bed, the aftermath.** The code matches the notes, apart from the defects below. The notes say themselves that the bed, the singer, `rang()` and `join()` are in no build of CT1's and have not been seen.
- **The new after-the-loss lines are not heard yet.** `painted-life.ts` says them only when `userData.after` is set, and the brief says only the old game sets it.
- **The Bell-singer** is a man of about sixty with the body `tuner`, as the world bible has him.

## Defects
None blocks landing. All but the wire script's are in code the game does not start yet.

1. **fix-next-round** `src/city/town-life.ts` 159-167 (called from `tickHurt`, 265-267). The data promises that after the shell opens people "go back to standing, not to the morning" (`first-words-town.ts` 306-307). `release()` gives each their morning back: their own `act`, repertoire and looping clip. State: about 20 s after the shell opens, the rider can go back to telling his wave with both arms up. This is what the brief set out to end. The notes describe the return as intended, so the comment and the code need one answer.
2. **fix-next-round** `src/worlds/first-words-town.ts` 35 against `src/worlds/bellweather-lines.ts` 39. `stroll1` speaks as `Walker` in the new lines and as `folk1` in the old greetings and the after-loss lines. Once both are voiced, one person has two voices. CT1-D1 names the same fault for `chatB` only.
3. **fix-next-round** `tools/probes/ct1-wire-split.py` 66. It looks for `tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0 }`; the working copy's `play-making.ts` 127 now has `tiny: m.tiny && !grave ...`. Run on today's tree it stops, names the place and writes nothing. `jb1-mi1-ct1.py` corrects the line itself. It lands as a tool only.
4. **nit** `src/city/town-life.ts` 156. Somebody who is out of the picture (taken away for standing before the lens) and sets off gets a new shade that is not hidden with them. A soft dark patch moves on the paving with nobody over it until they come back.
5. **nit** `src/city/town-life.ts` 293 and 300. If the bed never began to open (Mira's page was loose, or he stayed more than 16 m away), `stop()` leaves it shut and `after()` opens it in one frame. If the bed is in the picture then, it is seen to jump.
6. **nit** `src/city/town-life.ts` 70. With `people=kit` on the address the bodies have no `over`, `idle` or `motion`, and `.bind` on the missing one throws. Only that comparison switch reaches it.
7. **nit** `src/worlds/first-words-town.ts` 265-270. Every word of a line is tested against the quiet list, so "christmas tree" or "french toast" is met like a funeral: no answer, nothing unasked for 14 s, no ask for 45 s. The silence is meant for the hard words; these two are ordinary things to say.

## The standing points
- **Respect.** I found no line that explains, praises or instructs. People talk about their own business.
- **Kit and data.** The three kit files name no person or place of the game. The lines are in `src/worlds`.
- **Landscape, buttons.** Nothing here adds a button or a portrait layout.
- **Line endings.** Both diffs show only real changes.
- **Secrets.** None seen in what I read.

## Reworded lines
The eight old `TOWN_AFTER` lines are gone and four new ones stand in their place. By the notes, 41 clips no longer have a line; none was deleted. The four new lines have no clip.

## New facts and lines, for the owner when he plays
They are in the data and the notes. CT1's notes say none is in a story page; I searched `THE-STORY.md` for the singer's facts and found none.
- The Bell-singer lives up on the dark stone over the water with an old bell; the note he has sought for a century is lower than any brought to him. A big thing that rings is that note, and nobody remarks on it. After the loss he holds the bell still. (The century and the one note are the bible's.)
- The child wants a dragon, "not a nice one"; three part-answers and it is standing behind Zip, unseen.
- The rider says his last kite had its own weather, and dares Zip to a bigger one.
- Two gardeners have argued for forty years over whose garden is stranger; their roses argue, or have stopped speaking.
- The old woman takes one small absurd thing, asks it "And what are you for?", and still holds it after the loss.
- The man of the glass flowers says two words all morning: "That's new."
- The gardener opens the bed by the gate with one hand, in one wave; it has stood in bud since dawn; nobody speaks of it.
- The baker makes loaf after loaf and is not satisfied; the gardener says "Can." and has one; the neighbour at the stall says "The usual." and has a cup.
- The dozer wakes answering somebody who has been gone for years.
- After the loss: the baker sits on the ground; the child stands by the old woman; the rider cannot finish his story; `glass` and `friendB` are pale and at ease; the friend asks "Say something."
- People not in the game yet: the made one (a bird sleeps on them), a child of four or five, a bored one of eleven.
- All the new spoken lines are in `first-words-town.ts` (96 to voice, by the notes) and `quality/ct1/lines.md`.

## What I could not verify
- That it compiles. The notes report clean type checks on the worker's copies; I ran none.
- How the new shade looks, on any screen.
- Anything about motion, timing, sound or the bed's wave. Whether the film's last picture shows the bed in flower before it is shut is still open in the notes.
- The hands on the can and the loaf with AS3's newest models.
- Lines 61-147 of `ct1-table.mjs` and lines 71 onward of `ct1-play.mjs`: not read.
- I did not open the picture sheets in `quality/ct1/`.

## Second reader

Read only; nothing was run.

1. `town-life.ts` 166, back to the morning after the shell opens: **holds, and sooner than the review says.** `release()` gives back `act0`, the repertoire and the looping clip. `court-scene.ts` 244 then starts the rider's `TalkHands` again, because gaze is null and `still` is 0 by the step `after` (`run/warden.ts` 216, 225). People are let go one by one from the moment the shell opens (`town-life.ts` 265-266), not all after 20 s.
2. `first-words-town.ts` 35, `stroll1` with two voices: **holds.** `Walker` there, `folk1` in `TOWN_VOICES` (`bellweather-lines.ts` 39).
3. `ct1-wire-split.py` 66: **holds.** The text it wants is gone from `play-making.ts` 127 (QM1's line). It then writes nothing. Tool only.
4. `town-life.ts` 156, a shade with nobody over it: **holds.** `occluders.ts` 95 hides only what was on the body at that moment; `setOff()` can add the shade later.
5. `town-life.ts` 293 and 300, the bed opens in one frame: **holds.** `stop()` finishes only a bed that is `opening`; `after()` finishes a closed one at once.
6. `town-life.ts` 70, `people=kit`: **holds.** The kit's `Townsperson` has no `over`, `idle` or `motion`, so `.bind` throws.
7. `first-words-town.ts` 265-270, "christmas tree", "french toast": **holds.** `isSilent` in `who-answers.ts` 89 tests the word and every other word of the line.

## Staging risks

- `src/painted-life.ts`: by line, not by hunk. In `@@ -175` take only `mira.root.add(contactShade(...))`; `const miraWas` is QM2's. In `@@ -414` the six removed lines carry no mark and must go with the added one, or `contactShade` is declared twice.
- `src/kit/foot-shade.ts` must be in the same commit as `painted-life.ts`, which imports it.
- `src/worlds/bellweather-lines.ts`: whole file. Both hunks are CT1's. The second line of the new comment over `TOWN_AFTER` (line 24) and the removed old lines carry no mark, so staging by mark alone could break the comment or leave the old list in.
- No whole-file line-ending change in either diff. No other task's unlanded name is needed: `occluders.ts` line 20 (skips a material list) is committed text, and the `real-people.ts` diff adds none of the names used here.

## Missed

- **fix-next-round, `src/city/town-life.ts` 143 with `src/worlds/first-words-town.ts` 311.** `act()` clears a person's own performance only when the deed names a clip or arms. The child's deed after the loss names neither. The performance (`first-words-court-acting.ts` 245-262) is laid over `Idle` and runs again, since `still` is 0 and gaze is null. So the child bobs, laughs with both arms up and pulls at the old woman's sleeve, while the data says "does not hop, and does not pull at her". The same gap leaves the man of the glass flowers and the friend who laughs frozen in whatever pose their performance had reached (`court-scene.ts` 236), not "hands at rest at last". Not started by the game yet.
- **nit, `src/city/town-life.ts` 293.** `stop()` puts everybody back at their place in one frame. If the Warden comes while the child runs along the bed (x 7.3, z -.95), the child jumps about 7 m to (2.48, 4.34); anybody a step or two out jumps too. Seen only if they are in the picture.
- **Evidence is older than the source.** `quality/ct1/lines.md` and `table.txt` are of build b-173627abda78. `lines.md` has none of the Bell-singer's six lines ("You haven't got one lower?", "Ask it again when it's grown.", "That's the one next to it.", "Go on. From the stomach.", "It might, if you dropped it.", "No. Nice and quiet, though."). The review says all new lines are on that page; they are not. The page's lines add up to the notes' 96 to voice, so the count today is 102.
- **The picture sheet `after-the-loss-1920x1080.jpg` still shows the hard dark discs** under walkers. It is no evidence for the soft shade, the one thing a player gets from this landing.

New facts: the review's list agrees with the data, apart from the singer's six lines above, which it does not quote. I searched docs/ for five of the new phrases: one hit, in `docs/STATE.md` 71 (a log line, not a story page). The Bell-singer is the body `tuner`, a man of about sixty, as the bible has him. No line I read talks down to the player.

Not verified: that it compiles, and how anything looks, moves or sounds.

Final verdict: **land-with-notes**. Nothing found blocks it; the new faults are in code the game does not start yet.
