# TASK CT1: the town is people

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-CT1.md`. The two parts land together. Build copy:
`_scratch_review/ct1/game-a` (its `node_modules` and `public` are links: never remove it recursively).

## Resume here
- **24 Dec 00:00, the checkout is split.** Files others compile go into the checkout in one write, after they type-check in my copy (`_scratch_review/ct1/singer.py` is the pattern: builds the next state in `game-a/split-check`, wires, checks, then writes). Between 22:21 and 22:52 on 23 Dec a half-made
  `town-life.ts` of mine broke other people's checks. The wiring is `ct1-wire-split.py` (the old `ct1-wire.py` is only where it reads some lines from). Result of the last trial on today's `src`: `_scratch_review/ct1/singer.txt`.
- **24 Dec, build b-2cc3ee9e7dc3 in `game-a`** (today's `src`, wired; type check clean): the first with the bed, `rang()`, `join()` and the singer. Nobody has run it or seen them.
  - **The table on it:** 57 words, 102 lines to voice, 156 deeds (39 a face and a look alone, 13 would gain by a clip nobody has recorded), 27 people after the loss; 67 hard words said in 469 ways, 0 answered; no faults in the data.
  - The table showed the singer telling a kite and a balloon "Go on. From the stomach." (whatever flies counts as alive in the play). They now get "No. Nice and quiet, though." (`note-paper`). Type-checked, put in after that build: `table.txt` still shows the old answers for these, and the next table will count one deed and perhaps one line more.
  - The wiring's makeRow line follows QM1's `grave` (`scale: grave ? 1 : m.scale`); without that the first build of the night stopped with one place not found. `jb1-mi1-ct1.py` changes the old wording of that line: with the new one it has nothing to change there.
- Build (copies the tree, wires the copy, builds): `bash tools/probes/room.sh 4 bash tools/probes/ct1-build.sh`
- The table and the data's checks: `node tools/ct1-table.mjs --root ../../_scratch_review/ct1/game-a/out` (writes `quality/ct1/table.txt`, `mornings.txt`, `lines.md`, `aftermath.txt`)
- What it does: `VL_CHIP=intel node tools/probes/ct1-play.mjs ../../_scratch_review/ct1/game-a/out ../../_scratch_review/ct1/logic`
- Looks: `VL_LOOK=1 node tools/probes/ct1-play.mjs ../../_scratch_review/ct1/game-a/out ../../_scratch_review/ct1/look-844 844x390` and the same at `1920x1080` (a last argument picks cases: talker,gift,hands,far,quiet,silence,held,after)
- The checkout is not wired. The wiring is `tools/probes/ct1-wire.py` (after the split `ct1-wire-split.py`), run on the copy only.
- The bed is looked at in the joined run ("Shots for the joined run"), not by a ticket of mine.
- **24 Dec 02:09, both queued runs have ended** (b-173627abda78): look at 1920x1080 15 of 16 held, logic at 844x390 14 of 16. No run of mine is waiting.
  - **Loaf: good.** On both forearms, held to her, out, back; "Bread!", "No."; gone without her (`hands-1920x1080.jpg`). **Can: good, from about 10 m** (`can-far-crop-1920x1080.jpg`): handle in her closed hand, upright, water from the spout, nothing left after. Not yet seen from close by.
  - **Gift** (`gift-1920x1080.jpg`): the tiny house reads well and sits before her chest, but no hand closes on it: one arm is out, the other hangs. That is as well as today's clips hold it. The tiny castle is still a thin green column of letters over her shoulder; readable, not handsome.
  - The one miss at 1920 (`hands: a can`, also in the logic run) is the probe's: the lens held from the loaf's shot turned the stick's directions round and he walked off south. Mended (`walk` lets the lens go first); not run since.
  - The other miss (logic, `word`): the castle was made at 10.4 s, while the baker still had her "No." to say. The old woman's line comes only once, so it is not spent under another voice, and she let the castle be; the next small thing she would take. Meant so. The probe should make it in a quiet moment.

## Files
- `src/kit/open-wave.ts`: the bed's wave. `src/kit/foot-shade.ts`: the soft dark under a walker.
- `src/kit/who-answers.ts`: the chooser (no scene, no names). `src/worlds/first-words-town.ts`: the data. `src/city/town-life.ts`: acts it on the bodies already there.
- `src/worlds/bellweather-lines.ts`: `TOWN_AFTER` 8 lines to 4, `TOWN_AFTER_HOW`.
- `tools/ct1-table.mjs`, `tools/probes/ct1-build.sh`, `ct1-wire.py`, `ct1-play.mjs`.

## How a body is borrowed (`town-life.ts`)
While somebody acts, `play`, `over`, `idle` and `motion` asked of them by their owner are remembered, not done; `userData.directed` has the look and the face;
afterwards they get their own clip and place back. One who sits plays a clip with the arms alone. `userData.town` is set meanwhile.

## Decisions (the coordinator's, 23 Dec)
- Mira's clock (`docs/briefs/MORNING-CLOCK-20261223.md`) reads `town.facts`: `{ askAt, answerAt, turnAt, want: { asked, answered } | null }`, in the same seconds and names as
  `MorningFacts` in `src/run/morning-clock.ts`. While she has the floor (`hush`) nothing is said, nothing new asked, no gift taken, no line spent that comes once.
- An ask is let go after 40 s in which the town could speak, or when he is 1.35 times the asker's reach away. Added by CT1: one that was answered is let go the same way, from its last answer.
- "big" is read from the scale he said (`facts.scale`, 1.5 and up). `facts.big` stays as it is.
- The old woman keeps the gift after the loss. "And what are you for?" is not pointed at.

## Words nobody here jokes about
A made thing carries `natures`: the kind of every word of its line by itself, before a float or a size. Agreed with WK1 (`Thing.natures`). WK1's holds only the head word's; `ct1-wire.py` passes every word of the line, so "coffin cake" is quiet too (and so is "chinese food"). One `still` among
them and nobody does anything; for 14 s nobody does anything unasked, for 45 s nobody asks for anything. `silentWords` in the data (`QUIET`) is a second list, written when WK1's lacked many of them (slave, hijab, grave, mosque);
WK1 has since added five families, and it was not trimmed against them. sorrow, sadness, sad and loneliness are on it: WK1 lets them follow him, and nobody should tell one "It’s got your walk." A word nobody has sorted (`known: false`)
is never odd, never a gift, and gets a look or a gesture, not a line. That costs something: "flumph" no longer makes anyone laugh.

## The review of the first part (26 findings, `_scratch_review/sup/review-CT1.json`)
| Finding | Now |
| --- | --- |
| R-code-5, R-brief-1, R-brief-6 dark words | mended (above); the table tool tries every word of a list plain, floated, tiny, giant, by the dozen, glowing and with a dog, alone and with each ask open |
| R-code-1 an ask that never lapses | mended |
| R-code-2, R-code-3 things that come once are spent unheard | mended: never chosen while their words cannot be heard |
| R-code-4, R-brief-2, R-stills-4 two at once | mended: the chooser knows until when the last line runs; an answer or a gift waits up to 2.6 s for it, anything else is done without words; lines of one reply are spaced; a thing and its act within .5 s get one answer |
| R-code-8, R-brief-3, R-stills-1, R-stills-3 the same line again | mended: a line's words are not heard again for 150 s (the gesture may come); three different answers for things that live, and the third settles it; two more answers for the rider; "Give it a minute." only for what does not fly |
| R-code-6, R-brief-7 "bigger kite" | mended in the copy: the scale is a fact, and an act beside a thing is done to it after it is made. "enormous" and "gigantic" do too (table, build b-04ebb7bc1053; an earlier note here said they did not, and was wrong) |
| R-stills-2, R-brief-4 scary dragons, wild answers | mended: "…Put him back.", "That’s his MUM.", "Do they come in my size?" |
| R-stills-5 the table | mended: the whole town is there in the wants' tables too |
| R-code-7 a whale in two hands | mended by the finding's second way: it is seen to shrink on its way into her hands. A standing castle or an elephant is refused by weight and height; a FLYING whale or cow still goes to her, since a float takes its weight away. Kept on purpose |
| R-stills-10 "love" | a gesture of its own, no line, nobody else in it |
| R-stills-6, R-stills-7 gestures nobody can act | rewritten to what a clip, a face, a look or a few steps can show; those that would gain by a new clip say `needs` in the data and "needs a clip" in `lines.md`. Touching happens only near (`near`) |
| R-stills-8 her hand on the child's head | taken out: no clip. She looks down at the child and moves her head, no (in the data, `with`) |
| R-brief-5 the garden pair | moved to (5.0, -1.75) and (6.0, -1.6), on the paving at the edge of the east bed (x 4.6 to 7.85, z -6.13 to -2.31), by the way to the rail; the ask is heard from 9 m. A first try at z -2.9 stood them IN the bed |
| R-stills-9 one voice, four people | the dozer, the west walker have parts of their own to cast; the one on the ground and the stall no longer share with the friends (below) |
| R-brief-8 directions | `TOWN_AFTER_HOW` spread into `FIRST_WORDS_DIRECTION` (wiring below), and the four lines are in `VOICE_LINES` for each of their voices |

## For the owners (exact text: `tools/probes/ct1-wire.py`; nothing of it is in the checkout)
- **`src/first-run.ts`**: build the town in `start()` where `onMade` is set (it takes the place of `court().offer`); `made`, `acted`; `tick(dt, playT, { hush, ask })` in `play`; `stop()` at `come`; `after()` at the step
  `after`; ticked on through `scene` and `after`; `opened()` when the shell is open. `hush` is Mira's floor, `ask` false while the page is loose. When her last line hangs: `town.drop()`. The `__ct1` switches are the probe's: leave them out.
- **`src/story.ts`**: hands over the baker and the child with the net (`more`).
- **`src/city/play.ts`**: `townThing`, `onMade(at, thing)`, `onActed(thing, act)`, `facts.scale`, `saidWords`, an act beside a thing, and its own passers-by quiet while the town is on.
- **`src/painted-life.ts`**: `GONE` at the rim, not the sky (CT1-D3); a stroller or one of the pair is left alone while `userData.town`; the old greetings ask `__vlTown.quiet` first.
- **`src/people/town-people.ts`**: the garden pair's new places, spread from `TOWN_MOVES` in `first-words-town.ts` (never typed twice: a second copy in the wiring is how they stayed in the bed for one build more). When AS4's models are in and `TownWho` knows them: `COURT_CAST.woman` becomes `{ who: 'thistle', tint: 0, size: 1 }`, and `madeone` (`lichen`), `littlekid` (`puffin`),
  `bigkid` (`heron`) come in at the places in `TOWN_NEW`. Not done in the copy either: the files do not exist yet. `thistle`'s front pocket can hold the gift instead of her hand.
- **`src/worlds/first-words-voice.ts`** (VZ1): `...TOWN_AFTER_HOW` in `FIRST_WORDS_DIRECTION`; `tools/voice-lines.mjs` does not read `VOICE_LINES` of the town yet.
- Props: AS3's `loaf.glb` and `watering-can.glb`. Every number of theirs is in `TOWN_HOLD` (`first-words-town.ts`), from AS3's third round. The cup is a small shape built in code: nobody has made one.
- **MI1** (`mi1-wire.py`, `morning(dt)`): `askAt`, `answerAt`, `turnAt`, `want` come from `town.facts`, same names. Mine reads `__vlMira.hush`. The two wirings have not been in one build; both touch the same lines of `first-run.ts` where the Warden is sent, so whoever joins them does it by hand.
- Zip (SY1, ZP1): `TOWN_ZIP`, seven moments where his body answers and he says nothing.

## Voices
Nine speakers need a voice of their own: Rider, OldWoman, GlassMan, Garden-rival, Sleeper (the dozer), Walker (the west walker), MadeOne, BigKid, LittleKid (who each is: `TOWN_UNCAST`). Still shared: folk2 by the one on the ground
and the one on the stone seat; folk3 by the friend who laughs and the east walker (who says nothing now); folk0 by the rose grower and the north walker. All lines with directions: `VOICE_LINES`, `quality/ct1/lines.md`. "Bread!" keeps its clip.

## Clips the rewording of TOWN_AFTER leaves without a line (41, all `town:after`; none deleted)
All of them are the eight old lines by folk0, folk1, folk2, folk3, Gardener and Neighbour:
883e91a8 73a78c94 011343bc ee55b9a8 d5a41edc | 379f8b07 bbc8cbdb 9af732e3 4c6c8307 c7f3b083 | ff0eae59 0c08f675 1b6e90bd 6525d659 06322c5d 786c5f1d | 69a2f283 263a66af a9248477 8145aa83 7aae2a97 d7595ad7 |
899d9b2e 694c5442 0f906baa e3ff432e | 3a73e63a f3f76dd6 840be8ee e7e15e3a 90a6690e b09a1c4e | b7d0a6ae f7551b1a d7b56a22 de125eae | da4a1566 a497e162 d349a79a 5332fd66 58b92dba (.mp3)

## Faults
- CT1-D1 (open, voices): `chatB` is a broad bearded man and speaks with the Gardener's voice, a woman's, in his old lines (`TOWN_LINES`).
- CT1-D2 (mended in the copy, owner of play.ts): "big kite" and "bigger kite" did not count as big.
- CT1-D3 (mended in the copy, owner of painted-life.ts): after the loss people look up at a point in the sky, from the time of the ship.

- CT1-D4 (mended, wiring for the owner of painted-life.ts): shut in with him 29 s after the loss, a stroller said "See the tower on the horizon? Gran called it the listening tower." (b-04ebb7bc1053, 844x390,
  `look-844/after/s-14-west`). `root.userData.after`, which picks the after-loss lines, was not set there; the wiring also asks `__vlTown.hurting`, and nobody passes the time of day until the shell opens.

## What the first look run found that the table could not (b-04ebb7bc1053, 844x390, 23 Dec 11:23)
- The rider's dare was spoken 2 s after the kite that should have answered it. Now what nobody has yet opened their mouth to say is withdrawn when he makes something, and may come later (`withdraw`).
- "Bread!" twice in 25 s. The later loaves count from the one before (60 s), and the second has only "…Closer."
- After the loss the rose grower, the rival and the stall went on in the morning's talking clips: no clip in the data now means they stop.
- The first line after the loss came about 9 s after control returned; `TOWN_HURT.still` is 16 s now (counted from the step `after`, which is earlier than control).
- Two of the probe's own checks could not fail ("nothing said yet", the garden pair's ground). Both rewritten.

## What the second look run found (b-033a4af922ab, both sizes, 23 Dec 12:08 to 12:22; stopped at 844x390 once 1920x1080 had shown it)
- She took the gift with her back to him, and it was sunk in her forearm. `toHim` turns the body to him; it stands upright on her open hand, .34 m (was .2).
- The garden pair stood in the flower bed (above).
- After the loss the pair went on in `ConvA` and `ConvB`, their own idles: a body with no clip in the data now plays `Idle`.
- The gift, after three more looks (b-2e9f5b209369, b-07e71e4e38cf, b-25b9abcd6470): it hung behind her shoulder where the clip takes her hand, then at her chin, since a painted thing has its point at its foot and a word at its middle. Now it is measured as it leaves the ground, and its underside stands at her palms: before her while she shows it to him (`toHim`), on her hand after. A painted thing is .36 m, a word .62 m long (`keepSize`, `keepLong`). A word that is only letters stays hard to read on her dark dress; a tiny house reads well.
- One of the two at the rail went back to `WaitArms` after the loss, at 1920x1080 only (b-2e9f5b209369): `RailIdle` is one of their own morning's pieces, so the body went on to the next by chance. While the loss has them nobody's repertoire runs; they have it back when it lets them go.
- QM1 (WK1-R2) changed the line after my anchor in `play.ts` `act()`, 23 Dec 13:31; the wiring stopped and said so, and now asks for `const t = lastMade!;` alone.
- Right as they were: the dare met by the bigger kite, "Bread!" once, no greeting inside the shell, the baker on the paving with the loaf beside her.

- The gift again (b-8f812b15b9ca, both sizes, 17:12 to 17:31). At 844x390 the tiny castle found its free ground farther off and she did not take it: she takes a tiny thing from 6.5 m now (was 4.6). A castle is still only its letters, stacked and flat:
  turned the way she is, it was a green line in the air to a lens beside her. A flat word in her hands turns to the lens (`facing`; so `buildTownLife` wants `camera`, in the wiring's line for `first-run.ts`).

- The first close look at the loaf and the can (b-d063c3ea034c's successor, 18:50, 1920x1080): the baker stood before the lens and was taken out of the picture (`occluders.ts` `whole`), and **her loaf hung in the air without her**. What somebody holds is not
  on them when that list is made, so it is now shown only while their body is (`shown`: loaf, can, water, gift). The can was not seen: his say line had swallowed the walk's letters and he never came near her. The probe now walks until he is there (`walk`), and sets its lens by the way a person faces (`before`).
- The talker's morning once more (b-c4167e2a7ce8, both sizes): the castle is taken at both. From the side it was a thin column of letters as high as her face, smaller than the tiny house; a word that stands one letter on another keeps more of its size and is held .12 m lower now.
- `look9` and the logic run beside it (hands, far) never got to the hands: `walk` in the probe called itself. Mended; the gift has its own two cases now (`gift`, a thing with a painted body; `word`, one that is only letters), with the lens beside her.
- Wiring mended twice on 23 Dec (evening): `play.ts` `act()` chooses its thing in two steps since QM1, so the town is told after the choice; `painted-life.ts` has a new first line in the strollers' loop (QM2). To try every text without a build: copy the six files to a folder under `_scratch_review` and run `ct1-wire.py` on it.

## From other tasks' reviews (`_scratch_review/sup/inbox/CT1.txt`, 23 Dec)
- AS3's third round, whole (AS3-R7, R10, R17, R20, R21, R24, R26): `TOWN_HOLD` has the numbers, `town-life.ts` `give`, `carry`, `pour`, `letGo` use them. The can's arm, elbow and hand are set in `q.p.act`, so a body that is not posed gets no second
  turn; how much it tips, and when the water runs, is read from how far ahead her wrist is, not from a clock; the deed is as long as the clip (3.6 s); fingers and arm let go in one place; the loaf lies .018 m above the finger bones, held to her, out a little, back.
  Judged by AS3 in Blender stills; **in the game not yet seen from close by**.
- AS1-R20 (remarks that do not fit the thing): answered by the wiring, nothing more to build. `PLAY_TOWN` is random and is silent once the town is there (`play.ts` `town()`); the answers in `first-words-town.ts` go by what the thing is. Checked: nothing about eyes, a bite or
  feeding is said of a thing that does not live or eat.
- TS4-R17, the solid navy discs under walkers: everything under a person is taken into the fade of people (`occluders.ts` `collectFaders`), which sets the material's opacity to 1 each frame and writes over the alpha. New `src/kit/foot-shade.ts`: a
  soft round picture whose material is given as a list, which that code leaves alone. `contactShade()` in `src/painted-life.ts` uses it (**changed in the checkout**, my own block and one import).
- MF2-D3, a shadow left behind: Mira has the shade too, seen only once she is away from where she first stood (one line in `painted-life.ts`, in the checkout); so has everybody the town's life moves (`setOff`). Others whom a scene moves
  (the Warden's scene, `first-run.ts`) do not: `root.add(footShade({ from: root.position }))` from `kit/foot-shade` is all it takes. The old drawn shadow still lies where they stood: nobody redraws the shadow map.
- WK1's natures: read since the first part (`natures`, above). AS4's names: only in the notes and `TOWN_NEW`; Lichen's "moves only the eyes" is a slow turn of the head.

## Joining with MI1 (the coordinator does it by hand, after the split of the four big files)
- **Leave out** the two edits of the old condition for the Warden's coming in `first-run.ts` (`ct1-wire.py`: the second half of the edit at `if ((caught && playT > F.come.earliest`, and the whole edit at `playT > F.come.latest) come()`). They only held him back for a probe
  (`__ct1.wait`), and beside MI1's clock they would bring him at 4:30 on a player who does nothing. **Keep** `town?.tick(...)`, beside MI1's lines. `ct1-play.mjs` then needs MI1's own way to hold him back: it sets `window.__ct1.wait` on opening a run.
- **After the split: `tools/probes/ct1-wire-split.py <copy>/src [--check]`.** Looks for every place first, names all that are missing, and writes nothing unless all are there. The files the split leaves alone take their lines from `ct1-wire.py`.
  Where things went: `more` and `townLife` in `run/run-ctx.ts`; the town is built and ticked in `first-run.ts`; stopped and hurt in `run/warden.ts`; what the town is told of a thing (`townThing`, `saidWords`) in `city/play-making.ts`; the slots in `city/play-ctx.ts`
  and `city/play.ts`; one line in `city/play-rows.ts`. The two edits that only hold the Warden back for a probe are left out by themselves, and said so, when MI1's clock has replaced that line.
- Tried 23 Dec 22:25 on today's `src` with SP1's 29 split files laid over it (`_scratch_review/ct1/split-try.py`, tree in `game-a/split-check`): all 39 places found, the type check clean. Not built and not run. SP1's tree is the committed one, so a line of the four files that another task has changed since could still stop it, and it will say which.
- `ct1-build.sh` chooses the split version when `src/run/run-ctx.ts` exists. (Not when `src/run/` does: that folder is there already, with `morning-clock.ts` and two others.)

## The bed that opens (built 23 Dec night; nobody has seen it)
- `src/kit/open-wave.ts` (new, no game content): takes instances that already stand, closes them small and green, opens them in one wave from a point. **The bed was not empty** as the proposal said: it is planted all over
  (`court-paint.ts` `paintBeds`). So nothing is added: its own flowers stand in bud from the start of the play and end exactly as they were painted. It costs no new draw.
- Data: `TOWN_BED` and the turn `make-bed` in `first-words-town.ts`. From 14 s, once, before other turns (`pull`), never while an ask is open (`clear`), he within 16 m. The gardener walks over in front of the gate (about 6.5 m), holds
  a hand out low over the corner; the front goes at 2 m/s, about three seconds. The child gets there first, runs along the edge with it and jumps. The rose grower turns round to it; the rival folds his arms. No line.
- HP1's stone: the front goes round its foot (`round`: 6.7, -3.6, r 1, read off `HIGH_FORM`). Flowers HP1 takes out of the bed at build stay out. If the stone moves, change `round`.
- The bed closes as the play begins. **If the film's last picture shows it in flower, it will be seen to jump shut: to be watched once with the film on.** At the Warden an opening one is finished; after the loss it is open whatever happened, so nobody is left with a green bed.
- She will not be called away before it has opened (`begin` refuses); the words of an answer of hers are still said as she walks.
- Found on the way and mended: whoever took a few steps to a thing and then had only the arms to do (the child asking, the baker at a fire) went on walking on the spot under them.
- The probe's cases: `bed` (from where he wakes) and `bedclose`. They also print what of the two ways cannot be walked: the stone bowl before the gate is not in any data I found.
- The shade sail waits until the wave has been seen.

## For HP1
**Yes, the Bell-singer lives up there, at your spot, with the old bell.** I have no stronger place. In the data they are `singer`.
- **He is a man** (settled by the supervisor, 24 Dec): the bible's and your seed 38's, wiry, about sixty, a white beard braided once. The lines name nobody, so "they" stays in the descriptions of what he does.
- **His body: `tuner`** (`buildRealPerson('tuner', ...)`). It was made for this very person, when the bible still called him the Bell-tuner: lean, white hair, the long beard braided once, coral shawl, cream robe. Nobody in the court wears it now. Looked at in AS4's Blender sheets
  (`quality/as4/tuner-close.jpg`, `tuner-poses.jpg`), not on the stone. What is wrong with it:
  - His face is stern at rest, and `smile` hardly changes it; `open` hardly opens the mouth. He will not be seen to laugh, nor to sing from in front. So: his head in the bell or his back to the lens while he sings, and the hand and the tilt of the head do the rest.
  - He looks nearer seventy than sixty. Closed lids are flat and paler than the skin (it shows only close up, and he listens with his eyes shut).
  - A coral shawl against dark stone will read from below, but the rider in the court is also a white-haired old man: `CASTING.oldMenPerShot` allows one in a composed shot besides the glass man.
  - Not a new body; none is ordered.
- **Hand them over once the body stands:** `window.__vlTown?.join('singer', person)` (a `RealPerson`; at `(12.35, -2.35)`). The town begins with the run, after the court: call it when both are there. Not joined: nobody asks and nothing breaks. Do not put them in `more` as well.
- **Their day:** head in the bell's mouth, one long low note, listening until it has quite gone. Nothing they do is for him.
- **When he arrives:** they take their head out, see him and move over to make room. "You haven't got one lower?" That is the want (`note`): one note, for a century, and it is lower than anything anybody has brought.
- **What he can bring:** anything that rings gets "That's the one next to it."; a tiny one "Ask it again when it's grown."; something alive "Go on. From the stomach."; something heavy "It might, if you dropped it."; the rest "No. Nice and quiet, though." A BIG thing that rings meets it, and
  then nobody says a word: a hand to the chest until the sound has gone, and some time after. Not one of the townspeople cheers.
- **When he rings the old bell:** `window.__vlTown?.rang()` from your `onRing`. The singer does not stop him: eyes shut, listens to the end. Below, the dozer starts awake, the friend who laughs stops to listen, the child waves up with both arms, the baker shades her eyes. Bodies only, at most every 12 s, nothing while Mira has the floor or after the loss.
- **Your three lines:** I would leave out "Everyone asks what it's for. It's for *that*." It explains, and the old woman has the question "And what are you for?" to herself. "Ha! They'll have heard that at the school." is a good one; I left it out only because ringing it is met without words.
- **After the loss:** a palm held to the bronze, so that it will not sound.
- **The wave** goes round your foot as it now stands (x 5.9 to 7.5, z -4.4 to -2.8; `TOWN_BED.round` 6.7, -3.6, r 1) and closes behind it. I add no flowers: they are the bed's own. Those at (6.7, -2.5), where the climb starts, are `court-paint.ts`'s; only its owner can keep them low. The child runs along z -.95, x 3.55 to 7.3; the garden pair stand at (5.0, -1.75) and (6.0, -1.6).

## Shots for the joined run (JB1)
Ask for them in one go per size, from the game folder; `<build>` is the joined build's folder. The second line is the one with the film on. Each log ends `N asked, M held`.
```text
VL_LOOK=1 node tools/probes/ct1-play.mjs <build>/out <out>/1920x1080 1920x1080 bed,bedclose,bedfilm,hands
VL_LOOK=1 node tools/probes/ct1-play.mjs <build>/out <out>/844x390 844x390 bed,bedclose
```
- Address: the probe sets it (`film=0`, for `bedfilm` `film=1`). Nothing is said and he does not move; the bed opens about 20 s into play. Clear of the Warden's coming and, as the clock stands, of Mira's.
- `bed/`: `00-in-bud`, `01-way-0..3`, `02-wave-0..8`, `03-open`, `04-after`, `05-home`, by the game's own lens. Does he see it from where he wakes? Does the green bed spoil the first view?
- `bedclose/`: the same from a lens at (2.6, 2.3, 2.2). Does the front run away from her hand, round the stone, with the child beside it? Does anybody walk through the stone bowl before the gate? (The log's line "not walkable on her way" says where.)
- `hands/`: `02-can-0..4`: the can from close by, the one thing of mine nobody has seen near.
- `bedfilm/`: `film-0..5` are the film's last pictures (written over in turn: go by the times), `play-0..9` the hand-over. **If the bed is in flower in the one and shut in the other within one unbroken picture, it is a fault:** give it to me; the bed must then close under the film's last cut.

## New story facts, for the supervisor's list to Desmic (in no story page)
- The Bell-singer (the bible's) has lived for a century up on the dark stone over the water, singing one note into an old bell, looking for one that is lower. (That the bell-singer has been after one note for a century is the bible's already; the stone, the bell's age and "lower" are new.)
- If Zip makes something big enough that rings, it is the note, and nobody remarks on it.
- After the loss they hold the bell still.

## From the join list (`docs/reviews/JOIN-LIST-20261223.md`)
- JB1 writes the one script; my copy keeps `ct1-wire-split.py`. On the makeRow line both tasks' code stays. Left out: both `__ct1` edits. A8: `onActed` is wanted under `!hers` too. `saidWords` must be set in `talk` as well (SY1).
- AF1 moves the step `after` to 61.2 s: `TOWN_HURT.still` (16 s, counted from that step) has to be looked at again in the joined build. `ct1-play.mjs` needs MI1's way to hold the Warden back.
- The first clip worth recording is two hands holding something small. Not now: it costs credits, and those are Desmic's to release. Until then the hands hold it as well as the clips allow, and the sheets say so.

## The second larger act, and the first as it was proposed ( "read across the court with no words")
- **Shade.** The two friends on the benches are hot. One draws the shape of it with both arms, slowly, side to side; a sail as wide as six people comes up out of the paving between the masts, fills, and its shadow crosses the whole court. Everybody it passes over looks up, one after
  another. It stays for the morning, and after the loss it hangs grey and slack: the same thing tells both halves. Needs: a cloth of some 7 m (the kit has cloth), a shadow drawn on the paving (the shadow map is still), one clip of drawing something large in the air.
- **The bed.** The gardener stands at the empty stretch of the east bed, says nothing we hear, and opens her hand low over it: it flowers away from her in one wave, 6 m in three seconds, and the child runs along the edge to keep up with the front of it. Needs: flowers as instances that
  grow by distance from her hand; the clips are there (`Watering`, `Run`). The cheaper of the two, and it is seen from the gate.
- Both begin without him, once, in the first minute, within sight of where he stands, and neither is explained.

## For QM2
Nothing outside my own block was needed in `src/painted-life.ts`.

## Clips that do not fit what they act (seen in the stills)
- The old woman holding a thing: `ReachOut` is one arm held out to somebody, not two hands under something. The thing stands before her and the hands do not close on it. Wanted: a clip of two hands holding something small, looking down at it.
- The child asking uses gestures of a grown body made small. The baker's `SitFloor` is a rest, not a sinking down. Those that would gain by a clip nobody has recorded: 13, marked `needs` in the data.
- Everybody is still in the stand-in bodies; AS4's old woman, made person and two children are not in the game.

## Not seen, not heard
Sound was never judged: every run was muted, and the new lines have no clip (96 to voice). Motion was judged from strips of stills only. Mira's real scene has never run in one build with this. `watering-can` in the gardener's hands was not looked at up close.

## For Desmic, one day
Whether loved things keep their colour after the loss is open; the data says only that she holds it.
