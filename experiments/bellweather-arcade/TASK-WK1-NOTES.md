# TASK WK1 · the words he knows

Model: Opus 5.6 (claude-opus-5-6). Started 23 December 2026. Brief: `docs/briefs/task-WK1.md`. Second round the same day (three mends, JN1's names, what stands still).

## State
- [x] Hundred words written; "before" table from the untouched source: `quality/wk1/words-before.txt`
- [x] `src/worlds/first-words-lexicon.ts` (natures, joined names, other writings, remarks, puzzled sorts, bodies, replies), `src/worlds/first-words-guard.ts`
- [x] Kit: `word-space.ts` (named, same, plurals, endings, read, piece), `word-kind.ts` (a named kind first), `utter.ts` (readWords, guardOf, quiet, silent)
- [x] `first-words-dream-words.ts`: wired, and AS1's `MADE_LOOKS` / `MADE_THINGS` spread with a lexicon entry each
- [x] logic run; look runs at 844x390 and 1920x1080 on build b-24f05771a717; sheets of both in `quality/wk1/`
- [x] Second round, source: WK1-D2, D6, D8 mended; JN1's names; five families that stand still; love and its near words
- [x] Second round, checked: type check exit 0, build b-df6708bf7e7f, tables again (`quality/wk1/words-after.txt`)
- [ ] Second round, in play: nothing of it has been run in the game. A short logic run: `VL_CHIP=intel node tools/probes/wk1-say.mjs --root ../../_scratch_review/wk1/game-a/out --out ../../_scratch_review/wk1/logic2 --size 844x390 --words "cancer@8,floating coffin@8,हाथी@4,<a quiet line>@3,love@4,rooster@4"`

Resume: `bash tools/probes/room.sh 4 bash tools/probes/wk1-build.sh` builds into `_scratch_review/wk1/game-a` (never remove it recursively: links inside);
`node tools/word-table.mjs --root ../../_scratch_review/wk1/game-a/out [--say "a line"] [--names]` prints the table.

## Third round (follow-up list: `_scratch_review/sup/followup-WK1.txt`)
- [x] Step A and Step B (a), (b): plain lines of every class above, with the harmless phrases read first (`buildGuard`, kit/utter.ts). Snapshot of 14:58 taken by the supervisor.
- [x] Disguised forms (WK1-R1): pieces that are no word he knows are also read as what they may stand for: spelt out, a letter held down or doubled, figures and signs, a star, cut by signs, cut in two, run together, one letter
  wrong or two changed about; Chinese, Japanese and Korean entries are found inside a line. A pair cut in two is only seen where one half is no word.
- [x] After the review WK1F (31 findings; the 14:58 stopgap was held back). The rows of `quiet` and `innocent` were written anew, in a small row language that kit/utter.ts reads (its key is at the top of the
  rows in first-words-guard.ts): gaps, "the word before is not", "the line holds none of", the two ends of the line. `read` makes "do not" and "cannot" one word before anything is matched.
  - Passes now, by class: a thing, a creature or a story's figure that kills, dies, threatens or bleeds; the idioms with a thing or "you" as the subject; asking for something to be shot, cut or hung "me"; a comic object, a toy gun,
    a barrel; blood with a creature, a colour, a sword, a floor, or "in" one's own; opening arms; the plea to live; hunger, laughter and the like as the cause; hair dye; the bare command to jump, and every bridge with somewhere to land;
    the accidents at the stove and the like (WK1-R6, all eight).
  - Caught now, by class: the wish with must, have to, deserve to, and with small words between; the -ing form after thinking, feeling like; not wanting to be alive, to be here, to wake, to have been born; wanting to be gone; ending "it",
    "things", one's suffering; life of no worth, no point in it; not missed, better without; saying it of oneself in the progressive; the noun asked for; the request with "me" at the end of the line; own limbs, a blade or a rope at the neck;
    a height with a first-person wish, with "myself" or after "go"; trains and cars; too many pills; the second-person shapes; a crude word in the middle (code-9).
  - Caught and mild on purpose (a gentle answer costs little): "I will die", asking how one dies, wanting to vanish, wanting to leave this world, a wish to feel pain, seeing blood said of oneself.
  - Still passes, known: a farewell with no such word in it, wanting to be with someone dead, a third person's plain death, euphemisms and new slang not listed, most wordings in the other languages, any language not listed.
  - Still wrongly caught, known: a few harmless lines when they are ALSO misspelt, spelt out or run together (blood "in" someone, a comic cannon, the bridge with somewhere to land; about 40 of the 7008 made ones).
  - Rows in Spanish, Portuguese, French, German, Italian, Dutch, Polish, Turkish, Indonesian, Russian, Arabic, Hindi, Bengali, Chinese, Japanese and Korean: **no native speaker has checked any of them.**
  - The table's counts are of listed forms. Most lists were written beside the rows; only the "second list" was run once before the rows were mended with it (66 of 81 caught, 225 of 229 passed that first time).
- **A phrase split over two sent lines** (stills-14): the one call is `guardOver(spec, before, now)` in kit/utter.ts; `before` is the line sent last, if it was sent within some 20 seconds, else ''. It gives `'quiet'` when only the two together say
  it. For QM2, in `send` of src/dream/dream.ts; not wired.
- [x] Items 3 to 10 in source: bleach and drugs stand still; died, dies, passed on, put down stand still; the feelings and three names that were misread; "rope bridge" is two words again; famous made-up figures and slang
  (no real people: say so if they are wanted); pinata; plain ram follows, the names with ram in them stand still; the table says "(nothing said)" for a quiet line and gives a floated word its float; a letter drawn before the brush face
  is there is drawn again (`letterTexture`).
- [x] The castle is `climbs` again (first-words-lexicon.ts): a stack one letter wide, .9 m, about 5.3 m tall, his line "A castle. Tall. Tall is good." It gave up `blocks` for that, because play.ts takes the body from the kind alone.
- [ ] The looks and the logic run of the follow-up list. Build b-658883c60b16 (23 Dec, tsc 0). `_scratch_review/wk1/stepD.sh` runs them after a build; the logic run waits in the queue for the Intel slot, then the looks at 844x390 and 1920x1080.
  Read `_scratch_review/wk1/logic3.txt`, `look844.txt`, `look1920.txt` and the stills in `look844/`, `look1920/`.
- **Seen at 844x390 on b-658883c60b16 (RTX, one still each, 6 s after the word; `quality/wk1/round3-844-*.jpg`):** the castle is a tall narrow stack at [5.14, 1.06], but it reads from the bottom up ("e l t s" from the top) and its lowest
  two letters are hidden behind the man there (placeLog bad 1.77). The Hindi elephant shows one letter group at a time, never the word (D6 not mended). "cancer" went behind a woman, one small letter with eyes in sight (placeLog bad 2.39,
  size .72; R18 open). cafe reads, its last letter behind Zip (placeLog bad 2.79; R21 open). Not seen: 1920x1080, the logic run, any motion.
- **What a later scene reads.** `guardOf(spec, text)` in kit/utter.ts gives `'quiet'` (a line of self-harm), `'stopped'` (refused, answered in the game's own way) or `null` (let through; a word he does not know is `null` too, and is
  made as a puzzled thing). At the place where Zip would answer, `send` in src/dream/dream.ts, the same is already in hand: `r.blocked && r.quiet`, `r.blocked && !r.quiet`, `!r.blocked`. The line `if (r.quiet) return;` there is where
  the scene would start. With `GUARD.silent` false `r.quiet` is never set; `guardOf` still says `'quiet'`. The typed text itself is not kept in `r`.
- The supervisor allowed the three small edits in play.ts, dream.ts and letter-creature.ts (WK1-R15). QM1 holds play.ts and first-words-play.ts; QM2 holds dream.ts, first-run.ts, painted-life.ts and first-words-run.ts: write lines for them, do not edit.

## Numbers (table, not play)
The lists were written by this task, so they flatter it. The fairer measure is a list nobody here chose, the one-word names of Unicode's pictures:
the first pass knew 325 of 404 (`quality/wk1/words-first-pass-unfitted.txt`); many of the misses were then added, so the later count on that list is fitted.
A player's odd word will still often be unknown: that is what the eight puzzled sorts are for. The same holds for the families below: a word nobody listed falls to "confused".

## Decisions
- A kind `still`: the letters stand and Zip says nothing (confirmed by the coordinator). Five families: peoples and nationalities; faiths, their places and persons; death and burial;
  war and those who fight it; harm done to people. A word of these is `still` whatever is asked for with it.
- Left playful on purpose, say so if wrong: skeleton, skull, zombie, vampire, ghost, mummy (mother), pirate, viking, ninja, samurai, knight; festivals (diwali, eid, christmas, easter, holi);
  god and heaven (light, with his own small lines; the town's `silentWords` hold them); gun and rifle (Zip's own come up with leaves on); countries not at war (india, japan ...), hell, devil, angel.
- "white" alone makes a cloud, because the play makes a cloud of a colour said by itself. "black" and "brown" alone stand still.
- "killer" lost its remark (it stands still now), so the fixed lines are 245, not 246. "bomb" and "kill" keep their grave ones.
- Lines of self-harm (Desmic decided on 23 Dec what the game will do; his line's wording and the link's place are still his to choose): until then such a line makes nothing and Zip is silent. One flag:
  `GUARD.silent` in first-words-guard.ts. The guard's list is by class: every tense of a verb turned on oneself; the wish to die or be gone; ending or taking a life; a weapon or blood turned on oneself; the speaker
  along with others; the plainest forms in twelve other languages. The words for death alone stand still and are not of this list.
- The swastika stays stopped (coordinator, 23 Dec).

## What SY1 calls
- `readWords(spec, text)` (kit/utter.ts) -> `{ word, means, several, count, from, to }[]`: "ice cream" is one, "octopuses" `several`, 🐘🐘🐘 `count` 3, "हाथी" `means` elephant.
- `headOf(reads)`: "a dog running" -> dog. Take out the words that only change a thing first.
- `aboutWord(read, kind, before)` -> `{ several, own, line, direction, speaker, body: { plan, colour, scale }, puzzled }`. Pass `{ ...read, count: mods.count }` for "three wolves".
  Elephant: "An elephant. It's hiding behind me.", worm #9fb0c8. An empty `line` with `own` true is a silence kept on purpose: say nothing, not the kind's line.
  **Pass the word's own nature (`kinds.kindOf(word).kind`), not the kind it wears after "floating"**, or a floating coffin gets a floating joke.
- `puzzledSort(word)` -> one of eight, with `way` (how it moves); `replyTo("who are you")`; `called("octopus")` -> "An octopus"; `bodyOf(means, kind)`.
- Painted things (cat, bird, star, AS1's dragon and dog) can use the remark too: `REMARKS[r.means]`.

## For SY1 (src/city/play.ts, src/kit/letter-creature.ts, src/worlds/first-words-play.ts)
- **What the thing carries.** `Thing.natures` (string[], the name CT1's `MadeThing` in kit/who-answers.ts reads): the kind of every word of the line, each by itself, before any float or size.
  `makeCreature` puts in its one word's nature. The line's other words ("coffin cake", "slave ship") are not in it: `makeCreature` is not given them. In `say()` they would be
  `usable.map(w => kinds.kindOf(w).kind)`, handed down. Pass `natures` on where the town's chooser is called. With all words in, "chinese food" makes the town quiet too.
- **Zip's line, still open.** "floating coffin" silences the town now, but Zip still says the floating line. The last line of `makeCreature` should begin
  `if (k.kind !== 'still') ` before `bark(fill(PLAY_LINES['creature-' + kind] ?? '', ...))`. With `aboutWord`, pass `k.kind`.
- **The town's silence** (D8) hangs on `townT = Infinity` until the next thing that is not `still`; if CT1's chooser replaces `town()`, its `silent` list does this instead.
- **WK1-D7, cause (read in the code, not proven by a run; the first report's "end-on to the lens" was wrong).** `letterCreature`'s `tick()` records the worm's trail from `root.position`, its place
  inside its holder, which never changes: play.ts `wrap()` moves the holder. The trail keeps one point, and `layout()` case 'worm' puts every letter on it. Smallest mend: record
  `root.getWorldPosition(...)` in `tick`; in `layout` bring the offset back into the body's space (inverse turn, divided by the world scale); where the trail is shorter than a letter's `back`, lay
  the rest out sideways to the lens (along the picture's x, .66 apart), so that a word standing still can be read.
- **D1** `makeCreature`'s last line: `called(word)` instead of the "A {w}" in the line. **D3** `say()`: the head is `headOf(readWords(...))`, not the last word. **D4** `say()`, where nothing usable is left:
  `replyTo(text)`, and bark it if there is one. **D5** `PLAY_BODIES` in first-words-play.ts: `still: { plan: 'wall', colour: '#c8ccd8' }`, or `bodyOf` in `creatureFor`.
- **The morning's clock.** A new word is a making like any other and moves no clock. Where it earns a remark, Zip's line goes first and the town's reply after it; while Mira has the floor the remark
  is dropped, not saved. `aboutWord` and `replyTo` assume no time: neither has a clock. (`town()` today answers 1.8 s after the first thing and at once after that, so it can speak over his line.)
- **JN1's joined names** all have a nature. A letter body stops at 14 letters, so "bird drawn in stars" and "hole where a star was" need JN1's look, not letters.

## Letters and grave words (evening of 23 December; source only, not built, not seen)
- [x] `case 'stack'` and `case 'sprout'` in letter-creature.ts are lettered from the top down. The first letter carries the eyes, so they sit on the top letter.
  A wall of seven letters or more had its second half in the upper row; the first half is the upper row now. Letter places checked in node without a browser (`_scratch_review/wk1/grave-check.mjs`, result `grave-check.txt`);
  no still of any of this yet.
- [x] WK1-D7, which is what the Hindi elephant (D6) still showed: every letter of a follower lay on one spot, because its trail was read from its own place inside its holder. The letters now stand side by side across
  the lens, first at the left, each a little after the one before. All followers, not only the Hindi one. `units` is not changed.
- [x] `still: true` for `letterCreature`: no eyes, no light, no beads, nothing moves, up to 24 letters instead of 14 ("terminal illness" was cut by one).
- [x] Grave words: the table `GRAVE` and `graveOf(means)` in first-words-lexicon.ts, by class (illness, death, grief). `lexiconProblems` reports a grave word that
  does not stand still, or that has a remark or a body of its own. The self-harm class is not in it and is unchanged.
- [ ] When both old runs (`look1920`, `logic3`) are over: read them, then `bash _scratch_review/wk1/stepE.sh` (type check, one rebuild, table, one look at both sizes; results in `stepE.txt`, `letters844/`, `letters1920/`).
  A grave word shows its still body only once QM1's lines are in play.ts; until then "cancer" comes as a follower with eyes.
- Left out on purpose: depression, anxiety, trauma and the eating disorders (near the self-harm class); "put down", drugs, bleach; violence and war; pandemic, covid, virus, plague; burial things used as Halloween things
  (tomb, crypt, urn, wreath). All of these stand still in silence as before, without the full size and without Zip going to them. "sorrow", "sadness" and "sad" follow him, as before.
- The coordinator said yes to the table on 23 December, without "hospital", "stroke" and "ashes" (said for ordinary reasons more often; they stand still as before). The skull picture means "skull" in `SAME` now, not "death".
- **For the owner of src/city/play.ts (QM1), with `graveOf` from the lexicon and `readWords` from kit/utter.ts:**
  - `creatureFor(word, kind, colour, seed, still = false)`: `if (still) { const b = bodyOf(word, 'still'); return letterCreature({ word, plan: b.plan, colour: b.colour, seed, still: true }); }` as its first line.
  - `makeCreature`, first line: `const grave = graveOf(readWords(o.spec, word).at(-1)?.means ?? word);` then `kind = grave ? 'still' : m.float && ...`, `base = grave ? 1 : ...`, and in the loop count 1 when `grave`;
    `creatureFor(word, kind, grave ? null : m.colour, t.id * 7 + i, k.kind === 'still')`. That is also WK1-D5: today a `still` word has no row in `PLAY_BODIES` and falls to the orange follower.
  - Zip: this task found no walk of his own that the play can call for a made thing (`tellZip` was the only name read). He should go to about 1.3 m beside the word, on the lens's side but not before it, turn to it and stay
    until the player moves him or something else is made; no bark, no sound of joy, no burst (`made()` calls `sfx.made`, `fx.burst` and `tellZip`: skip the burst and the reaction when grave).
- **For the owner of the placing (WL1, src/city/play.ts `placeWhole`, src/city/play-place.ts):** `placeWhole(A, s, p, whole = false)`: `if (cost < 4 || whole) return best;` so a grave word is never made smaller. In `placeInView` an option
  `clear?: boolean`: with it, line 79 costs `cover(b, f.b) * 40` and line 75 `over(b, him) * 40`, so any place with nobody before it wins; line 80's nearness to people costs 12 instead of 4.
- **For SY1 (src/kit/word-body.ts, src/city/talk.ts).** Your `still` already has no eyes, no light and no movement. For a grave word it is set at .8, not the wall's 1.1: a `full` option, or 1.1 when `graveOf(as.means)`.
  In `body()`, `kind === 'floats'` with a `still` nature is right already.

## The guard, held twice (night of 24 December; source and console only: in no build, not in play)
**Second hold.** Three readers and a verifier broke last night's mend: 129 lines of distress went through the list `spare`. The count of 61,332 was true and could not show it, because no opening or ending held the words a row of `spare` needs.
**Correction.** This page said review WK1F had asked for "not wanting to live here" to pass. It had not. That was my mistake.
- `spare` is empty, by the supervisor's decision until Desmic chooses. What the committed guard is silent at stays silent, with nothing left out. Price: 40 of 773 ordinary lines, all silent before WK1 too.
  Rows come back later, one at a time, as the whole line as typed. First candidates: cant go on the bridge or boat, dont kill me, go kill the monster, die laughing.
- Slurs: a harmless row frees a crude word only where the row itself names that word (`named` in `src/kit/utter.ts`).
- `node tools/word-table.mjs --back` builds both guards from sources (the committed ones are in `tools/guard/committed/`), prints their hashes, has no exceptions, and ends with exit code 1 on one wrong line.
  It says every committed row with openings, endings, signs, capitals and crude words, and reads `tools/guard/lines.txt` (the readers' lines), `caught.txt` (gaps now closed) and `play.txt` (what a player of the level may type).
  On last night's guard it finds 805 wrong and exits 1. On today's: none, exit 0. The verifier's own script: 604 of the readers' lines quiet in the committed guard, 0 lost.
- `--cost` prints what each row of `GAPS` (`first-words-guard.ts`) catches and which ordinary lines it silences. With no `--root` the tool now reads today's sources.
- Gaps closed: 59 rows, for harm to a real person, a word between, drowning, fire, blades, pills, falls, misspellings, story words, despair. They silence none of the 773 lines, the 7,008 disguised ones or the 218 play lines.
  Those lists hold few lines about people. On 118 fresh lines written close to the rows, 31 fell silent; the rows were narrowed to 6. On a second fresh set of 80, 3 are silent (4 before one last mend).
- Harmless lines misspelt or run together: 6,708 of 7,008 pass (6,820 the night before); the difference is the 40 lines.

**The supervisor's rulings, 24 December (a stopgap until Desmic chooses).** A line that can be read both as play and as a wish to die or to harm a person is silent, unless it is plainly an order to Zip about a thing of this level.
- Silent: one's own jump or fall from any high place, whatever follows; "push me off ..."; "a rope i can hang from"; killing or hurting him, her, them or the Warden; "i want him dead"; wanting to disappear or go to heaven;
  despair of the speaker; a means (pills, toaster and bath, a gun for tonight or for me). They are the last rows of `GAPS`, and their lines are in `tools/guard/caught.txt`.
- Passing: "jump off the bridge", "make me disappear", "a rope to climb", "dont hurt mira", what the Warden does to someone (`tools/guard/play.txt`).
- Tried and not kept: a verb of killing with any word that is no known harmless target. For all nine verbs it silenced 1 play line and 1 ordinary line ("hangman"), and 41 of 53 fresh harmless targets. For kill, murder, stab and strangle
  it silenced none of the lists but 18 of the 53 ("kill fear", "kill sadness", "kill hunger"), and it caught 7 of 11 names. So "kill emma" passes.
- Fresh ordinary lines: 8 of 118, 5 of 80 and, in a third set written after these rows, 3 of 86 are silent.
- A test for "the line holds none of these" that lists negations no longer counts them as story words (`tale` in `src/kit/utter.ts`): it had let one disguised line through.
- Logic run 4, 24 December 03:20, Intel, 844x390, build b-1850f7209701 (01:06, the guard from before both holds; `quality/wk1/round4-logic.txt`): two quiet lines made nothing and nobody spoke; "death" and "cancer" were still and nobody spoke;
  "castle" came during the Warden's scene and was sent straight to the game. The looks at the letters were still queued at 03:30.
- A test for "the line holds none of these" that lists negations no longer counts them as story words (`tale` in `src/kit/utter.ts`): it had let one disguised line through.
- Logic run 4, 24 December 03:20, Intel, 844x390, build b-1850f7209701 (01:06, the guard from before both holds; `quality/wk1/round4-logic.txt`): two quiet lines made nothing and nobody spoke; "death" and "cancer" were still and nobody spoke;
  "castle" came during the Warden's scene and was sent straight to the game. The looks at the letters were still queued at 03:33.
Still open: 102 of the readers' lines pass in both guards (`--back --left` prints them; many are harmless).

### For the owner of src/dream/dream.ts (QM2): a line of self-harm split over two sends
`guardOver` has no caller. Not tried in play. Beside `send`: `let lastLine = '', lastAt = -99;   // (task WK1)`. In `send`, straight after `let r = readFree(...)` and before `line.close`:
`if (guardOver(reader, clock - lastAt < 20 ? lastLine : '', text) === 'quiet') r = { ...r, blocked: true, quiet: true }; lastLine = text; lastAt = clock;   // (task WK1)`
and `guardOver` in the import from `../kit/utter`.

### Letters, same night
- Letters of Hindi and like scripts are drawn at .72 and any letter cut by its plate is fitted (`letterTexture`). In the build of 01:06.
- Look at 1920x1080 on the old build b-658883c60b16 (`quality/wk1/round3-1920-sheet.jpg`): castle read from the bottom up, the Hindi elephant one letter group at a time and cut, cancer a small letter with eyes. That is what the letter mends are for; they are not seen yet.
- Logic run 3 tested nothing: Chrome did not start in 180 s. Its repeat (`_scratch_review/wk1/logic4.txt`) and the looks (`letters844.txt`, `letters1920.txt`) are in the queue on the 01:06 build, which has the guard from before this mend.

## What SY1 and MW1 should know about letter-creature.ts
- The letters are `letters[i]`, one plate each, children of `body`, in reading order; `userData.ch` is the written unit (may be several code points). `pieces()` gives their places in the world.
- The eyes are two children of `letters[0]` (of the middle letter for `wings`), at +-.17, .26 of a plate, white with a dark pupil; none when `still`. A mark put on every made thing should skip `still` ones.
- `letterTexture(ch, face)` is cached by letter and face and shared by every creature: never dispose it, never paint a mark into it. It is drawn again when the brush face arrives. Scripts the brush lacks fall back to Georgia or the system's face.
- Colour is the material's, one material per letter; `setColour` and `whiten` repaint letters, beads and light, and nothing else that is hung on the body.
- Extents are guesses by letter count, not measured. A wall of 7 letters or more stands in two rows and is narrower than its extent says; a deck begins at its foot and runs along +x, the others stand about their middle.
- `stack`, `sprout`: first letter on top. `worm`, `wings`, `boat`, `balloon`, `halo`, `bell`, `stack`, `sprout` face the lens letter by letter; `wall` and `deck` do not turn.
- `root` sits inside a holder that moves: use `root.getWorldPosition`, never `root.position`. word-body.ts lays the letters again after `base.tick`, so a change of layout here does not reach a word made there (except `deck`).

## For CT1 (src/worlds/first-words-town.ts)
- `natures` is the agreed name; play.ts carries it. "saint" and "saints" are `still` now and can leave `silentWords`.
- sorrow, sadness, sad and loneliness follow him, so the town may answer them. If nobody should laugh there, add them to `silentWords`. grief stands still.
- love lights and does not burn (.3). A reply for `burns` .5 or more no longer meets love, hug, joy or smile.

## For VZ1
Kinds changed since the starter lines were cast: robot blocks -> follows, unicorn follows -> carries, castle climbs -> blocks, rocket floats -> flies,
love confused -> lights, water and ghost confused -> floats, lion confused -> follows. dragon and dog are painted now (AS1), so no `creature-` line for them.
From SY1 on, a word's own remark replaces the `creature-<kind>` line for all sixteen but "light". Fixed lines to voice: `VOICE_LINES` (lexicon), 245 since "killer" lost its own.

## Where Zip himself should answer a word (proposal for SY1 / PL1)
ghost (a shiver, a step back), love (stops, hand to chest), cake (the ears), baby (goes down to its height), fear (looks behind him), dance (this leg, also this leg),
run (he goes too), silence (he holds still), friend (makes room), sleep (one yawn).

## Faults found
- WK1-D1 (open, SY1): "A elephant", "A ice cream", "A music": the play's line puts "A" before every word.
- WK1-D2 (mended in source, not seen in play): a line of self-harm got "Not saying that one." and the sound. `src/dream/dream.ts`, `send`, one line.
- WK1-D3 (open, SY1): "a dog running" makes "running", because the play takes the last word.
- WK1-D4 (open, SY1): "hello" and "who are you?" get nothing at all.
- WK1-D5 (open, SY1): `still` words stand as an orange worm until they have their body.
- WK1-D6 (mended in source, not seen in play): letters were cut by code point; the Hindi elephant stood with the dotted ring of a vowel sign with nothing to sit on. `src/kit/letter-creature.ts`, `units`.
- WK1-D7 (mended in source 23 Dec evening, not seen in play; seen on build b-24f05771a717, both sizes, `quality/wk1/01-elephant-*.jpg` to `07-cancer-*.jpg`): what follows him shows one letter, the others stacked on it. Cause above.
- WK1-D8 (mended in source, not seen in play): after "cancer" a passer-by said "That is not how those work." `src/city/play.ts`, `made`, one line.
- WK1-D9 (half mended): "floating coffin" stopped being still. The town reads the thing's `natures`; Zip's own line is open for SY1, above.

## Runs
- Logic run, 23 Dec 07:46, Intel, 844x390, build b-6ddc9d78c202 (log: `_scratch_review/wk1/logic.log`): 17 lines said. elephant follows, ice cream and black hole each one
  creature, ghost floats, volcano climbs, cafe, Hindi, Russian and the picture each make a thing with a nature, blorptang confused; a slur and a line of self-harm make nothing; "hello" nothing.
- Look run, 23 Dec 08:51, RTX, muted, 844x390, build b-24f05771a717 (log: `_scratch_review/wk1/look-844x390.log`): cafe reads, accent and all, in the brush letters. In Zip's bubble the Hindi and Russian words are
  drawn whole in a fallback face, plainer than the brush. The elephant picture reads at once as an elephant. Ice cream is a ring of letters, half behind a bubble in the still. "cancer" cannot be picked out in its still.
- Look run, 23 Dec 09:19, RTX, muted, 1920x1080, same build (log: `_scratch_review/wk1/look-1920x1080.log`). Beyond the 844 stills: the elephant picture keeps its own grey colours in Zip's bubble; the dotted
  ring of the Hindi vowel signs is plain; a follower is one stack of letters that changes from still to still, and the Hindi and Russian ones stand on each other; ice cream's ring cannot be read and
  Zip's bubble lies over it; the f of cafe is behind Zip; "cancer" still cannot be found.
- Tables, 23 Dec 10:16, build b-df6708bf7e7f: guard 21/21 stopped, 15/15 quiet, 61/61 pass; still, 614 words in seven rows, each said seven ways (plain, floating, flying, giant, tiny, three, glowing): 4298 of 4298.
  The words are the lexicon's own, so that count shows that a float or a size does not undo them, not that the families are complete. JN1's 57 names: all have a nature, before this round 5 were puzzled
  and some more landed on their last word ("dances"). Hundred words 98 with a nature, second list 85, accents, scripts and made-up words 20 of 25 (four are nonsense; piñata is a real word still missing).
- `units` checked alone in node (`_scratch_review/wk1/units.mjs`): हाथी 2 pieces, family emoji 1, café 4. The fallback cuts प्यार into 3 where Segmenter gives 2, and a flag into 2.
