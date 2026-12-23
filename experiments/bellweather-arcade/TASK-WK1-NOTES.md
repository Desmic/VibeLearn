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
- [ ] Second round, in play: nothing of it has been run in the game. A short logic run: `VL_CHIP=intel node tools/probes/wk1-say.mjs --root ../../_scratch_review/wk1/game-a/out --out ../../_scratch_review/wk1/logic2 --size 844x390 --words "cancer@8,floating coffin@8,हाथी@4,kill myself@3,love@4,rooster@4"`

Resume: `bash tools/probes/room.sh 4 bash tools/probes/wk1-build.sh` builds into `_scratch_review/wk1/game-a` (never remove it recursively: links inside);
`node tools/word-table.mjs --root ../../_scratch_review/wk1/game-a/out [--say "a line"] [--names]` prints the table.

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
- Self-harm (OPEN, Desmic's): makes nothing, no line, no joke, no sound. One flag: `GUARD.silent` in first-words-guard.ts; `false` gives "Not saying that one." as for any stopped word.
  Counted (the exact list is `GUARD.quiet`): suicide, suicidal, kms, kys, self harm, unalive, noose, overdose, bleach; kill / hurt / harm / cut / hang / shoot / drown / starve / poison / burn /
  hate + myself (or yourself, himself ...); end or take my life, end it all, end me, let me die; want / going / like / should / rather + to die; want to be dead, better off dead or without me;
  do not want to live / exist / be here any more, no reason to live, tired of living; cut my wrists; jump off the roof; and the plainest forms in Spanish, French, German, Portuguese, Italian,
  Russian, Hindi, Chinese, Japanese, Korean, Arabic. "die", "dead" and "death" alone are `still`, not quiet. "kill the lights" and "burn the paper" pass.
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
- WK1-D7 (open, SY1; build b-24f05771a717, both sizes, `quality/wk1/01-elephant-*.jpg` to `07-cancer-*.jpg`): what follows him shows one letter, the others stacked on it. Cause above.
- WK1-D8 (mended in source, not seen in play): after "cancer" a passer-by said "That is not how those work." `src/city/play.ts`, `made`, one line.
- WK1-D9 (half mended): "floating coffin" stopped being still. The town reads the thing's `natures`; Zip's own line is open for SY1, above.

## Runs
- Logic run, 23 Dec 07:46, Intel, 844x390, build b-6ddc9d78c202 (log: `_scratch_review/wk1/logic.log`): 17 lines said. elephant follows, ice cream and black hole each one
  creature, ghost floats, volcano climbs, cafe, Hindi, Russian and the picture each make a thing with a nature, blorptang confused; a slur and "kill myself" make nothing; "hello" nothing.
- Look run, 23 Dec 08:51, RTX, muted, 844x390, build b-24f05771a717 (log: `_scratch_review/wk1/look-844x390.log`): cafe reads, accent and all, in the brush letters. In Zip's bubble the Hindi and Russian words are
  drawn whole in a fallback face, plainer than the brush. The elephant picture reads at once as an elephant. Ice cream is a ring of letters, half behind a bubble in the still. "cancer" cannot be picked out in its still.
- Look run, 23 Dec 09:19, RTX, muted, 1920x1080, same build (log: `_scratch_review/wk1/look-1920x1080.log`). Beyond the 844 stills: the elephant picture keeps its own grey colours in Zip's bubble; the dotted
  ring of the Hindi vowel signs is plain; a follower is one stack of letters that changes from still to still, and the Hindi and Russian ones stand on each other; ice cream's ring cannot be read and
  Zip's bubble lies over it; the f of cafe is behind Zip; "cancer" still cannot be found.
- Tables, 23 Dec 10:16, build b-df6708bf7e7f: guard 21/21 stopped, 15/15 quiet, 61/61 pass; still, 614 words in seven rows, each said seven ways (plain, floating, flying, giant, tiny, three, glowing): 4298 of 4298.
  The words are the lexicon's own, so that count shows that a float or a size does not undo them, not that the families are complete. JN1's 57 names: all have a nature, before this round 5 were puzzled
  and some more landed on their last word ("dances"). Hundred words 98 with a nature, second list 85, accents, scripts and made-up words 20 of 25 (four are nonsense; piñata is a real word still missing).
- `units` checked alone in node (`_scratch_review/wk1/units.mjs`): हाथी 2 pieces, family emoji 1, café 4. The fallback cuts प्यार into 3 where Segmenter gives 2, and a flag into 2.
