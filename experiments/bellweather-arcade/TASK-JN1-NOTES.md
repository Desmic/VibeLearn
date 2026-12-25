# TASK JN1: two things together make a new thing

Model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. Brief: `docs/briefs/task-JN1.md`.

**Part 1 (the table) accepted. Part 2: the joins play in the build copy only; the real `play.ts`, `pieces-place.ts` and `trap-place.ts` are untouched.** What was seen and what was not is under "Checks".

## 24 December, morning: the review's rows (`qa/reviews/review-JN1-2.md`)
Mended by reading and in the dry run. **No window was opened: none of this has been seen in the game.** These files differ from what was staged for B9a at 02:57: `join-place.ts`, everything in `src/city/joins/` except `flock.ts` and `join-sound.ts`; tools `jn1-wire-split.py`, `jn1-dry.mjs`, `jn1-look.sh`, `jn1-play.mjs`, `jn1-build-split.sh`.
- **A word that stands apart (illness, death, grief)** is what the play marks `natures: ['still']`. `apart()` in `deed.ts` is the one test; `kit.others` leaves such a thing out, and every deed takes its others from there (R36, R44, R45, R46). The oak looks for a way to fall that is not over it, the thrown star comes down short of it, and beside it a joined thing says nothing. A row with such a word for a piece is not joined (`read-row.ts` `isApart`), and its letters carry the flag (R38).
- **One way out of every deed**: `stop()` in `join-place.ts` calls each deed's `end()` when the thing is gone, frozen, or the loss begins (R37, R43, R48, R49). His eyes are let go only if a deed holds them.
- **Not in the review:** what he made is put aside when the Warden's scene begins, which is before `lose()`. The deeds went on into that scene. The wire's host now says `lost` from there.
- **Ghosts** (R39): what was built for one ghost alone is freed when the next one comes.
- **R40:** `jn1-wire.py` and `jn1-build.sh` are for the play before the split and stop on today's. Use `jn1-wire-split.py` and `jn1-build-split.sh`.
- **R47:** `jn1-dry.mjs` cuts every listed thing off at many moments, with Zip near and far, as the newest thing (frozen) and as an older one, and unmade; and runs each 45 s beside a word that stands apart.
- **Needs a window:** R41 (the oak with PT1's leaves, over the gap), R42 (the names over the ghost; the line is `pieces-place.ts`'s, below).

## Rows to land with the ten
In `src/worlds/first-words-lexicon.ts`, straight after the row `['follows', 'dark:2.8 cold:1.6 beast:1', 'fear'],` (it is in HEAD, line 137). The comment goes with them. These four lines only, as they stand in the working file (138, 139, 141, 142):
```
  // ── what two pieces make (task JN1, quality/jn1/joins.txt), said aloud. Names of three words and more may hold "star" or "bell": no puzzle says them ──
  ['lights', 'thing:3 shine:2.6 magic:1', 'star on a string,bird drawn in stars,star that pours,moon with a cord,wishing well'],
  ['flies', 'thing:3 air:2.8 flat:.8 soft:.4', 'paper crane'],
  ['catches', 'thing:2 dark:1.6 magic:1.4 round:.8', 'hole where a star was'],
```
Rows 140 and 143 to 149 stay out. 139 also names three things that do not land yet (bird drawn in stars, star that pours, moon with a cord): said aloud those give letters.

**The rows alone do not give a spoken name the joined look.** They make him hear the name as one name and give it a nature; `say` then went on to `makeCreature`, his letters. Two things more are needed, both written:
- `src/city/joins/read-row.ts`: `named(name)`, a listed thing by what it is called, read as its own row.
- `jn1-wire-split.py`: `makeNamed` in `play-rows.ts`, and one line in `say` (`play-making.ts`), before `if (head && !isThing(head)) { makeCreature(...`. It serves all ten, also telephone, sheep, thunder, acorn, egg and rooster, which had their rows already and gave letters too.

What he hears was run on the build's own reader: all ten names are read whole, with "a big ..." before them, in capitals, and "paper cranes" and "two telephones". "Stars on strings", "a hole where the star was" and "phone" are not read as these names. Between the loss and the seal a name falls to loose letters like any word he has not met again: that rule is untouched.

**The order in the joined build:** MI1's lines first, then these.

## The oak is PT1's now (24 December)
`join-place.ts` grows `PF_OAK` once with `buildPaintedTree` and hands out copies that share its materials (a copied material loses the leaf's paint). `JOIN_OAK` is gone. **`src/kit/painted-foliage.ts` and `src/worlds/first-words-foliage.ts` must land before or with mine.** PT1's coming rounder leaf arrives by itself, from their data. `grow.ts` grows it half a second into the stillness, as a speck, so that its coming does not stop the picture.

## With RD1 (the join list, C3)
When the play has `ridesOn`, RD1 lays the oak over the gap and `grow.ts` leaves it: it is asked, answered, and stays there. Then it does not roll away, and by reading (not tried) its crown lies over the far end of what he walks on. Someone should look at that in the joined copy.

## For AS1: the sheep
The one of my ten that most needs a hand; it stands nearest the lens. `public/props/made/bell-sheep.glb`, 1.25 m as it stands, foot at 0, looking along the same way as my parts.
- A small round cloud first and a sheep second: thick, uneven curls with painted light on top and violet-blue under, not one smooth ball.
- Dark face with a shape (brow, muzzle, two ears that hang), thin dark legs with knees and hooves. Mine are sticks and plain balls.
- A brass bell on a red collar, the town's brass.
- Parts by themselves under these names, since the deed moves them: `legA`, `legB` (each a crossing pair), `head`, `bell`; ears too if you can.

## The ten that land first (order of 23 December, evening), the most wanted first
Stills: `quality/jn1/ten.jpg`, in this order from the top left (the oak and the egg have two each). Alone: `_scratch_review/jn1/run/<path>`. The sentence is what a player would tell a friend.

| | Row | What it is | Still | Beyond the common lines it needs | Lexicon row, only for saying it aloud |
|---|---|---|---|---|---|
| 1 | kite, star | He swings a star round his head on a string and lets go, and now there is a star-shaped hole in the door. | `k3/3/s-01` | A, B | 139 `star on a string` |
| 2 | star, dark | You get a hole in the air, and it drinks the dark like a bath emptying. | `k1/2/s-03` | A, B, E | 142 `hole where a star was` |
| 3 | bell, bell | It is a telephone, it is ringing, and it is for you. | `k1/1/s-17` | none | none: 92 has `telephone` |
| 4 | bell, cloud | A sheep. It just is. | `k1/1/s-05` | none | none: 18 has `sheep` |
| 5 | tree, bell | He waits by an acorn with his arms folded and then there is an oak on top of everything. | `k3/1/s-02`; over the gap `k5/1/s-05` | A | none: 71 has `acorn` |
| 6 | bird, bird | An egg. Obviously. Then three birds, already arguing. | `k3/1/s-08`; hatched `k2/1/s-03` | A | none: `egg` is known |
| 7 | bell, bird | A rooster climbs the tallest thing you made and wakes the town up. | `k1/1/s-10` | none | none: 18 has `rooster` |
| 8 | kite, bird | A bird folded out of a kite; it takes him over the gap, and goes under a shut door. | `k3/3/s-05` | A, B | 141 `paper crane` |
| 9 | cloud, bell | The sheep turned round: thunder. He says sorry to everybody. | `k1/1/s-07` | none | none: 92 has `thunder` |
| 10 | star, fountain | A wishing well that gives you back what you threw in, but wrong. | `k1/3/s-10` | C, D | 139 `wishing well` |

- **Why these.** Nine of the ten can be made in the first minutes; only the hole waits for "dark", after the loss. Sheep and thunder can be made only in the morning, because the cloud is one of the words that are taken. Four matter on the way out: the hole takes the dark, and the thrown star, the oak and the crane take him over the gap. Sheep and thunder are the pair that shows order matters. Two were in the ten I gave before and are not here: the cuckoo (its joke is all sound, and nobody has heard it), and the bell that dances (in the game she is small and far off, and nothing was seen to dance with her). In their place: thunder and the crane.
- **A pair not in the ten still joins**, by a general way (a bell hung with birds, and so on). `JOIN_FIRST` in `first-words-joins.ts` is the list; adding a name lets one more in. `?joins=all` shows all 38, `?joins=0` none. `quality/jn1/joins-first.txt` is the table with only the ten.
- **No row of the lexicon is needed to make any of them.** The wheel makes them from the pieces. The rows are for a name said or typed; what else that needs is at the top. For the ten that is three rows: 139, 141, 142. The block is lines 138 to 149 of `first-words-lexicon.ts`: my comment and eleven rows, which I take to be "the twelve". The other eight rows (140, 143 to 149) name joins that are not landing yet, and can wait with them. 139 also holds three names for later; it does no harm whole.

### The lines, after the split
`tools/probes/jn1-wire-split.py <src>` puts them in, finding each by its text, and prints file and line. Line numbers below are SP1's trial of 10:39 today; the script finds them wherever they are on the day. With them in, that trial type-checked clean (420 files), before the two lines for a spoken name. With those too, on the committed half of SP1's day split (`sp1/day-27a6779/committed-new`) and these new files: every place found, type check clean. It has not been built or played. The split is in the checkout since 23 December, 23:27. `python tools/probes/jn1-wire-split.py src --check` reads the checkout and writes nothing; `bash tools/probes/jn1-build-split.sh` builds `_scratch_review/jn1/game-b` (`game-a` stays for DU1); `tools/probes/jn1-look.sh` is the look. The script takes MI1's and CT1's lines beside it (join list B1, B2).
- **Common, for every one of the ten:**
  - `play-rows.ts` (mine): imports; the reader, the host, `asks` and `makeNamed` before `makeRow`; six places in `makeRow`; one in `rowGhost`; four names exposed (`joinPlace`, `asks`, `makeNamed`, `rowAt`).
  - `play-making.ts` 76: the line in `say` for a spoken name.
  - `play-making.ts` 20, 266: `addThing`, `member`, `made` are not exposed today and must be, and `lastMade` needs a setter.
  - `play-problems.ts` 35, 330: `door` exposed.
  - `play.ts` 625, 680: the tick and the api.
  - `pieces-place.ts` 28, 150, 154: the row's type, its motion, no second line.
- **A, a place is told what the thing can do once its deed is done:** `play-problems.ts` 244, 246, 265, 271, 275; `play-page.ts` 40, 48; `play-loss.ts` 105 with `trap-place.ts` 19 and its four askings.
- **B, it answers in its own way:** the first line of `solve`, `play-problems.ts` 279.
- **C, twelve of it:** `play-making.ts` 230 (also wanted when she says "many" to any of the ten).
- **D, the setter of `lastMade`,** used only by the well.
- **E, the hole stays black in the ghost:** `pieces-place.ts` 134.

New files that go with them: `src/kit/joins.ts`, `src/kit/merged-parts.ts`, `src/worlds/first-words-joins.ts`, `src/city/join-place.ts`, `src/city/joins/`.

## Files
- `src/kit/joins.ts` the reader and the general ways (no game content). `src/kit/merged-parts.ts` a look's parts in a few meshes.
- `src/worlds/first-words-joins.ts` the data: rows, ways, looks, limbs, lines.
- `src/city/joins/read-row.ts` how a row is read. The play, the ghost and the printed table all use it, so the table tests what is wired.
- `src/city/join-place.ts` ghost, making, general ways. `src/city/joins/deed.ts` what a deed is given; one file a deed; `join-sound.ts`.
- `tools/probes/jn1-build.sh` copies, runs `jn1-wire.py` on the copy, builds. `jn1-joins.mjs` the table; `jn1-sheet.py` the sheets; `jn1-play.mjs` rows in the running game; `jn1-strip.py` its stills side by side; `jn1-dry.mjs` every joined thing built and stepped 60 s without a browser (what throws, what is left behind, what never settles).

Print again: `bash tools/probes/room.sh 4 bash tools/probes/jn1-build.sh`, then
`node tools/probes/jn1-joins.mjs --root ../../_scratch_review/jn1/game-a/out --out quality/jn1/joins.txt --looks ../../_scratch_review/jn1/looks.json`.
Sheet: `<blender> -b -t 4 --factory-startup --python tools/probes/jn1-sheet.py -- <looks.json> <out.jpg> best|all|later|ways <columns>`.

## How a row is read
- many, big, long, bright, tiny step out and act on what the others make. A word for a doing (fly) steps out too, unless a listed row has it for a piece.
- The longest listed run of neighbours is made first; what is left is joined to it by a general way. The last thing is the body.
- A moment before the thing: it does it. After the thing: everyone else does (running: he is towed; raised: he goes up with it; clapping, ringing: all he has made joins in).
- **Two sets of properties, never one.** `props` is the body: how it hangs, flies, stands. `after` and `pool` are told only to a place, the page or the shell when it asks (`asks` in the wiring); they never reach the body, so an egg stays in its nest. `after` is what a deed leaves it with. `pool` is what the row's pieces have between them, as if nothing had been joined: whatever the row answers today it answers as a join, for any number of pieces.
- `at` in a row: its own way of answering a place, and its own line there (the thrown star does not meet "Doors never look up.").
- `faces`: flat things turn to the lens. Limb `ground` stays on the floor; limb `streak` shows only while the deed moves it.
- While a deed with `after` runs, the asking waits for it (12 s at the most).

## Models for AS1 (most wanted first; `public/props/made/<name>.glb`, height as it stands)
| name | m | picture | moves or glows |
|---|---|---|---|
| bell-sheep | 1.25 | A small round cloud that is a sheep: dark face, dark thin legs, a brass bell on a red collar. | four legs, head, ears, the bell |
| water-swan | 2.1 | A swan made of clear moving water, broad enough to sit on, foam where it meets the ground, only the beak solid. | neck, two wings |
| bell-rooster | 1.7 | A proud rooster whose body is a brass bell, his tail five enamel arcs, his comb red glass. | neck, beak, tail, two legs under the bell as its clapper |
| paper-crane | 1.6 | A crane folded from one sheet of kite cloth, cream outside and orange where it turns, every fold sharp. | two wings, and flat when it goes under a door |
| owl-lamps | 1.8 | A night-violet owl whose two eyes are lamps throwing two warm beams. | head (right round), lids, wings; glows: eyes |
| leaf-parrot | 1.7 | A parrot whose green is overlapping leaves, tail of three long petals, a very knowing eye. | beak, crest, head, wings |
| old-telephone | 1.05 | A red dial telephone knee-high to a giant, two brass bells under its receiver, the receiver jumping. | receiver, two bells, dial |
| wishing-well | 2.3 | A small round stone well with a tiled roof and a bucket, light where its water should be. | bucket, winding bar; glows: the water |
| spout-frog | 1.05 | A big calm frog with a lily leaf for a hat, spouting a thin arc of water. | throat, legs, eyelids |
| bell-dancer | 1.95 | A bell in a tulip skirt, two dancer’s legs where its clapper would hang, two leaves for arms. | skirt, two legs, two arms |
| kite-butterfly | 2.4 | A butterfly whose four wings are kites, their tails trailing. | two pairs of wings, four tails |
| runaway-alarm | 1.8 | A round alarm clock with legs and red shoes, a small bird beating the two bells on top. | two legs, the bird, two hands |

The other 26 are made from parts and are good enough to play with. AS1's `bird.glb` can stand for every small bird in them.

## For SP1: the lines, exactly
They are the text of `tools/probes/jn1-wire.py` (each entry: what stands there now, what it becomes, and its name). Every build and look here ran on that script, so it is the only copy kept: nothing is retyped here that could drift from it. In `play.ts`:
1. Imports of `rowReader`, `JOIN_TABLE`, `buildJoinPlace`.
2. Before `makeRow`: `joins` (`?joins=0` turns it all off), `rowAt`, `rows`, `joinOf`, `joinBody`, and the host object handed to `buildJoinPlace`.
3. `makeRow`: `rowAt = clock`; a joined row goes to `joinPlace.make`; lending, the label and the acts are the joins' own; its asking goes through `joinPlace.ask`; it returns `joined` and `motion`.
4. `rowGhost`, after the line that reads `r`: a joined row's ghost comes from `joinPlace.ghost`.
5. Before `checkProblems`: `asks(t)`; every `meets(t.props, ` in the file becomes `meets(asks(t), `; `missing` likewise. First line of `solve`: `joinPlace.at`.
6. `act('many')`: one more of a joined thing is `joinPlace.another(t)`. `joinPlace.tick(dt)` after `pieces.tick(dt)`. The api gains `joins`, `rowAt`, `playClock`.

`pieces-place.ts`: the type of `row.make`; a joined row's motion is the join's own; it says neither `PIECE_LINES.first` nor `lend` nor a motion's line; a ghost's mesh marked `ownGhost` keeps its own material (a shadow would else look like the plain thing).
`trap-place.ts`: an option `asks`, used in its four `meets(th.props, `.
Once `play.ts` holds `buildJoinPlace` the script leaves all three alone, so the build script goes on working after SP1.

## For MI1: `rowAt`
`rowAt` on the play: the play's own clock (also given as `playClock`) when a row was last made, joined or not; -1e9 before the first. Set in `makeRow`, the one place all rows pass. A thing said aloud does not set it.

## For the owner of the word table (WK1)
- Said aloud, these should be the same thing as the row: the names in `joins.txt` after each `=`. As words today they are only their kind (rooster follows, comet lights, egg eats, paper crane grows). Three he does not know at all: wishing well, lily pads, sky lantern. The cleanest is one look per name, from `JOINS` by `called`.
- `full` is not known to him, `rain`, `sun`, `fire`, `key`, `song`, `cheer` are letters.

## For PB1 and SP1 (accepted; wired after SP1, agreed with PB1)
- As temptation, never a demand. A single word still answers each, and nothing in words points at the pair.
- The dark: the star's bud, or one more star, stands where the gardener says "dark". Then star and dark are the two newest lights in the row.
- The door: a star-shaped dent in it, old, at the height of his head.

## For SY1 and ZP1: acts of his body
None of these exists; the deeds work without them.
- **Ears up when the ghost turns into something else**, before anything is pressed. The one most worth having.
- **Whirls it and lets go** (`throw.ts`): 1.25 s, slow then fast, whole body turning; his hands stay where they were after it has gone.
- **Picks it up, listens, holds it out** (`answer.ts`): the receiver ends held out toward the lens. Clear with no words.
- **Arms folded, then a step back, too late** (`grow.ts`): 2.7 s of nothing, then the oak.
- **Crouches to its height** (`hatch.ts`), 5.2 s.
- **Flat on the ground with it under his arm** (alarm clock, once it is caught).
- Head back and still for as long as the player is still (new star). One look from the first piece to the last, then at the player (any pair not listed).

## For the owner of sound (FS1, then MU1)
`src/city/joins/join-sound.ts` is mine, made of what `sfx.ts` exports and a few tones on its `audio()`. To take over: `phone`, `ting`, `murmur` (telephone); `crow` (rooster); `cuckoo`, `spring` (cuckoo); `cheep`, `crack` (egg); `whirl`, `loose`, `through` (thrown star); `drawIn`, `shut` (hole); `groan`, `crown` (oak); `clank` (sheep, rooster); `strike` (thunder); `splash` (well). The phone, the crow, the strike and the clank are half of their jokes: those four first.

## For the owner of `src/kit/compile.ts` and `play.ts` (MI1's morning): the loss, .3 s into a making
Seen at 844x390 (`run/p1/1`, build b-eff34b5e16e6): a sheep stopped .3 s into its making stood in full colour 1.5 s later. `lose()` whitens it, then the making (`compileObject`, 1.6 s) ends by itself and puts back the materials it had taken off. The same holds for every plain painted thing (a kite, a star), not only a joined one. A joined thing is held white by `join-place.ts` (`keepWhite`). For the rest, in `compile.ts` where it ends (`for (const s of swaps) { s.mesh.material = s.orig; ...`): put `s.orig` back only `if (s.mesh.material === s.mine)`. One line, and it covers both; then `keepWhite` can go.

## For the owner of `play.ts`: a bridge travels with him
`crossGap` lays a thing that spans across the gap, then `startRide` takes it as what he rides: `tickRide` sets its place to his each frame and `scale.setScalar(s0 …)` with `s0` its drawn-out length, so it leaves the gap with him and swells every way alike. Seen with the oak (run `k4/2`: a trunk twice his height behind him on the far side). By the code it is the same for a made bridge or board; I did not look at one. The oak no longer depends on it: `grow.ts` takes the oak out of the thing and lays it there itself. A mend for all: leave out the two holder lines of `tickRide` when the ride is a `span` crossing.

## For the owner of `pieces-place.ts`: the ghost's words
The words over a ghost stand at its height plus .45 m. Over anything taller than about 1.4 m they stand behind the wheel's own top word ("ar kite", "ud bell" is what is read). The row already stands written above, so for a joined row they could go: `ghost.label.visible = false` when the row is joined, or stand under the ghost.

## The 16 lines
Final as in `VOICE_LINES` of `first-words-joins.ts` (three changed after the review: rooster "Nobody asked him.", sheep "It thinks it’s somebody.", feather "All that, and it’s ticklish.", the last said only at the door). VZ1 can act them.

## The review of part 1 (`_scratch_review/sup/review-JN1.json`): what became of each finding
Mended:
- code-1, brief-5: `read-row.ts` works a piece out as the play makes it; the play and the table both use it. A row that is one thing and a moment stays the play's own.
- code-2, brief-1: `after` never reaches the body (above).
- code-3: running, raised, clapping, ringing after the thing are new code and listed so (`tow`, `hoist`, `chorus`); all are written.
- code-4, brief-6: `pool`. The table now runs every row of three she can hold (4,830) against what the row answers today: none loses an answer.
- code-5: the shape cut out of the dark keeps its own black in the ghost (`ownGhost`).
- code-9: `rowGhost`'s line stands after the row is read.
- code-10, brief-4: a doing word in a listed row is a piece of it (fire and fly).
- brief-2: `at`. brief-7: parrot without its perch; the bird that flies a kite stands on the ground.
- brief-3: `fold`, `dip`, `steps` are named and counted as not written.
- stills-1: a black hole, fire blown round its edge, three arms of sparks going in. stills-2: the stars are on the inside, and the inside is turned to whoever looks. stills-3, 8, 9, 10, 12: redrawn.
- stills-4, 11, code-8: "built" and "fruit" stand on points of the body's real surface; "built" has 120 pieces, drawn as copies.
- stills-7, code-6, code-7: limbs `ground` and `streak`, and `faces`; what hangs does not circle.
- stills-5, 6, 13, 14, 15: small copies and the bell from the plain shapes; ten ways drawn; a figure of Zip's height in every cell; no shadow on the wall; the wording.
- brief-10: the ten, at the top (chosen again in the evening). The three lines.

Left as they are, and why:
- The figure on the sheets is a plain cone and ball of his height, not his model: the sheet is Blender's, for size only.
- A joined thing given to Mira's hanging line stays as made (the coordinator's word).


## Checks
Every run used the wired build copy, muted, with real keys. Remote calls, all logged in the runs: F8 for the loss, pieces handed to the wheel that he had not gathered, his say line closed at the start.
- **Table** (`quality/jn1/joins.txt`): 38 listed, 12 later, 58 by a general way, 0 faults. No row of two or three she can hold loses an answer it has today.
- **Dry** (`jn1-dry.mjs`): every listed row for 60 s, with him walking up; with the loss at .3, 2.5 and 5 s; taken away at 14 s; and 100 pairs. Nothing throws, every place is asked, nothing is left in the world after the loss. At most 5 meshes a thing.
- **Seen in stills on the RTX, 1920x1080**: `quality/jn1/play-pairs.jpg`, `play-dark.jpg`, `play-thrown.jpg`, `play-sky.jpg`, `play-oak.jpg`; **at 844x390**: `play-phone.jpg`. The ghosts of a pair and its reverse differ at a glance at both sizes; the comet's and the star's on a string are the faintest.
- **What it does where a place asks**, seen: thrown star lights the dark way, leaves its shape in the door and opens it, carries him over the gap; the paper crane takes him over the gap. So does the oak (`run/k5/1`).

First third of a second: at .3 s a joined thing is a blaze of teal light beside him with no shape in it; at .9 s it is there, pale. A loss at .3 s therefore stops something that cannot be read yet, and it finishes appearing under the white. It used to go back to full colour a second later; now it stays white (seen at .25, 1.2 and 3 s after the loss, 844x390, `play-phone.jpg`).

Mended because of what the pictures showed: the oak fell on the family by the wall (it now looks for a way with nobody in it); the oak left at the far side hid him and stood in the way (it rolls off into the clouds once he is over); the ride carried the oak along with him, swollen (it now lies there by itself: seen, `run/k5/1`, 844x390: he goes over on the trunk with the crown beyond him. It rolling away afterwards has not been seen: the last still is about a second after he lands); lamps of the owl washed him out (paler); the bolt under the thunder hung there for good (it flickers).

Nobody has seen: anything moving (stills only, seconds apart); the pace of any deed. Nobody has heard any of it: every run was muted. Not looked at in the game: the crane folding flat at the door (the thrown star had opened it), the sunflower turning, the bell that dances making others dance (she stood small and far in `k5/2`, and nothing was seen to move with her), the alarm clock, the well's wrong gifts more than once, the star tree dropping its stars, clapping and ringing after a thing, all of the general ways except in the sheets, the later twelve.

Not written, so the thing is made and answers but does not do this: lighten (feather), repeat (parrot), trail (star that pours), dip (lily pads), hop (frog), feathers (pillow), bounce (round bird), steps (milky way), snow (snow), slide (brook). 28 of 38 do all the table says.

## Out of the town's hand
By the coordinator's look at the stills: thunder and the telephone read as smooth toys; the sheep is the weakest of the ten. Whether they still do after MW1's stroke has to be looked at. The oak is PT1's now. Spoken names and sound: not heard.

## Shots for JB1's next joined walk (844x390 and 1920x1080, moving, with the body named)
1. **The crane under the shut door.** After the loss, the dark lit, he stands at 2.5,-8.6 facing the door: kite, bird. The ghost (R42), then 0 to 4 s. Wanted: it folds up first, goes flat, goes under, and only then the latch and the leaf.
2. **The oak over the gap.** `pf3=gap`: tree, bell. 0 to 14 s. Wanted: the crown clear of where he lands (R41), no root in his path, it rolls off once he is over.
3. **The rooster and the sheep in the morning, cut off by the Warden.** bell, cloud; then bell, bird; the sheep walking, the rooster on it with his head in frame; then the scene begins while he crows. Wanted: nobody left standing in the air or stretched.
`jn1-look.sh` has the steps for 1 and 2 (groups D and C) and for the rooster and sheep (A); the cut in 3 is not in it.

## Every line the joins add, word for word (for VO1)
All Zip's. The joins add no line of the town's. With the ten:
- "…Oh no." (star on a string)
- "Don’t lean on it." (the hole)
- "Who’s going to sit on it?" (egg)
- "It’s for you." (telephone)
- "It thinks it’s somebody." (sheep)
- "Sorry! Sorry. That was the small one." (thunder)
- "Nobody asked him." (rooster)
- "Any minute now." (acorn)
- "That’s not what I put in." (wishing well)

Not with the ten, so not needed yet:
- "Which one of you is flying?"
- "Wait. Wait—"
- "Stop looking at me. …No, go on."
- "All that, and it’s ticklish."
- "Leave it there."
- "Five more minutes."
- "Is somebody home?"
How each is said is in `quality/jn1/joins-first.txt` part 7 and in `VOICE_LINES`.
