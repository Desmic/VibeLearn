# SY1: talking to him works (23 December 2026)

Worker model: Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-SY1.md`, **first part only**. Nothing of the shared play is changed: the player's
build does not have this until the lines of `tools/probes/sy1-wire.py` land in `src/city/play-making.ts`.

## Files (all new)
- `src/kit/word-body.ts`: the made word as a body that reads (`wordBody`), letters going home (`lettersHome`, `spellAt`), places for followers (`placeFollowers`).
- `src/worlds/first-words-said.ts`: the words, times and new lines (`VOICE_LINES` for the voice worker; the lexicon's are not repeated).
- `src/city/said.ts`: `saidReader` / `readSaid`, a line heard whole. No scene in it.
- `src/city/word-weather.ts`: `buildWordWeather`, the short turns of the sky.
- `src/city/talk.ts`: `buildTalk`, what the reading does in the world, with the play's hands lent to it.
- `tools/probes/sy1-said.mjs` (the table), `sy1-build.sh`, `sy1-wire.py`, `sy1-look.mjs`, `sy1-sheet.py`.

## The lines for `play-making.ts`
`tools/probes/sy1-wire.py` holds them as exact edits against today's `src/city/play.ts` (18). In words, for the split file:
1. build one `talk = buildTalk({...})` beside `later`, lending `spec, kinds, root, camera, world, things, zip, ground, clock, all, last, setLast, bark, later, quietTown, makeCreature, makePainted, another, unmake, act, buildThing, burst`;
2. in `say`, after the ribbon: `if (phase === 'all' && talk.hear(text)) return;` (after the loss the old way stays);
3. `creatureFor(word, kind, colour, seed, as?)` returns `talk.body(...)`; `makeCreature(word, m, as?)` and `makePainted(r, word, m, as?)` take kind, natures and scale from `as` when it is given, and say no line of their own then;
4. `talk.tick(dt)` right before `world.tick(dt, z)`; `talk` in the api; `talk.dispose()`;
5. `tickKinds`: the turning and the "?" of a confused thing only where it has no letters.

## Lines for others
- **Core / dream.ts (QM2):** a line of the quiet class returns in `send` before the play hears of it. `if (r.quiet) { play?.talk?.quiet(); return; }` keeps answers and remarks away for 90 s after it and lets the sky go. Not in my copy: that file is not mine.
- **RD1:** no change to `thing-world.ts` is needed. `placeFollowers` writes `Body.offset` each step; the 1.3 m a follower stops short of its point is laid past it.
- **MU1:** the word "music" plays a two-bar figure on the game's own bell tone (`TUNE` in `talk.ts`) until the score has a tune; `weather`'s `sound(turn, on)` is the hook.
- **TS4:** rain has no sound. The same hook: `sound('rain', true/false)`, 2.2 s in, 13 s, 4.5 s out.
- **MI1 (the page's clock):** an answer, a change of colour and a taking back do not count as a making; bigger and riding count as they do today.
- **ZP1 / ZM1:** `__vlZipV3.react('dance' | 'jump' | 'sing')` is called for his own doings; until those exist only the line is there. Company: he looks at the lens for 3.4 s (`__vlZipLook`).
- **WK1:** remarks on sad words are not used here (sadness, loneliness and the like are made low, without a line). Same for words that can stand for something else (`SOFT`).
- **A made house and the court's walls:** a body gives a radius and a length, nothing more. The placement asks the ground only at the thing's middle, so a wide thing can still reach into a wall. What is left is a test of the whole footprint in `play-place.ts`.

## Where a bright line could meet a farewell that slipped the guard (by class and shape)
1. One plain noun or a sky word alone, first thing said, with a double meaning that is not in `SOFT`.
2. A sentence in the third person made of ordinary nouns, with none of the words of `COMPANY`, `HANDED` or `SAD`: its things are made, the first with its remark.
3. "I want / have / see" and an ordinary noun: read as asking for the thing.
4. Thanks alone, or an exact greeting or endearment: answered. The endearment's answer is one breath.
5. Any of these right after a line the guard kept quiet about, until dream.ts tells the play (above). After a line met with company they are silent for 90 s.
Everything else in the first person that is not plainly asking for a thing gets no words.

## State, 23 December 20:40
**Run:** the table (`_scratch_review/sy1/table.txt`, 160 lines, read from the source). Type check of the wired copy: one error, a missing import in `sy1-wire.py`, mended;
no clean check since, because `trap-place.ts` (TS4) held a syntax error when the build was copied (mended in the checkout by 20:35; in my copy I took out the two marks by hand).
A dry run without a browser (`tools/probes/sy1-dry.mjs`, result `_scratch_review/sy1/dry.txt`): all as wanted, on a stand-in for the play.
(This block is from 20:40. The first look came at 21:54: see the end of the page.)
**Queued:** one logic run (`_scratch_review/sy1/logic1.txt`, ends with "LOGIC done"), the look run at 844x390 (`_scratch_review/sy1/look-844.txt`, ends with "LOOK 844x390 done").
**Next:** read both; look at `quality/sy1/sheet-844.jpg`; mend; then `bash tools/probes/sy1-finish.sh 1920x1080`.

## Faults
"source": written and passing the table or the dry run, not seen in the game. None is closed.
- WK1-D7 (what follows shows one letter), R22: source. Dry run: nine letters of the elephant in order while he walks.
- WK1-R17 (two followers in one another): source. Dry run: 0.73 m between elephant and otter.
- WK1-R19 (scrambled rings), WK1-D5 (still words): source, never drawn.
- WK1-D1, R13 (grammar), R12 (one body, one joke), D3 (the last word taken), D4 and BP1-D7 (no answer), D9 (floating coffin's line): source, in the table.
- WK1-R16: the new sentences go through `fresh`, which does not repeat a line he has said.
- SY1-D1 (open): `trap-place.ts` line 66 had backticks inside a template; it stopped every type check between about 20:01 and 20:35. Somebody has mended it.
- SY1-D2 (open): a follower made of a wide word can take 3 m beside him; on a phone two of them may not fit. To be judged on the 844 sheet.
All stills will depend on WK1's bodies and colours (`bodyOf`), which nobody has seen in play either.

## From the coordinator, evening of 23 December
- Order from here (docs/reviews/AAA-BAR-20261223.md): a readable body first, then "make it red", then hello, the turns of the sky last.
- `src/city/talk.ts` line 118: an earlier version of that line named a colour the letters do not hand out. Replaced; a full type check of the checkout
  (`_scratch_review/sy1/types-checkout.txt`) has nothing in any SY1 file. Its one error is `src/run/wall-way.ts`, `./run-ctx` not found, not mine.
- Grave words (WK1's `graveOf`): letters at the wall's full 1.1 in their own colour, one of them, no size, no glow, no doing; nothing changes one afterwards;
  he makes no remark; the wiring leaves out the burst, the sound of making and Zip's joy for every still word. Source and dry run only.
  Left: `placeWhole` may still make one smaller (WL1).
  **Decided 23 Dec, night (the coordinator):** he is not walked to it; his head stays turned to it until he is walked half a metre away, something else is
  made, or a scene begins. QM1 applies this after the split. So `talk.ts` no longer turns his eyes to the lens for a grave word; it only keeps bright
  answers and remarks away for 90 s. The head itself is QM1's line and is not in my copy.
  **One hand:** `sy1-wire.py` also leaves out the burst, the sound and `tellZip` for every `still` word (a faith, a people too), QM1's rule for grave words
  only. **Settled 24 Dec, 00:27:** QM1's lines in `made()` stay, with the wider test (`alone`); mine are out of the wire. `body()` in `talk.ts` gives the grave body (`full`, `still`).
- **SY1-R1 (from AS1-R33, open): nothing stops Zip at the wall of a made house.** To do after the first part, with AS1's third round: closed ground along the
  house's walls with the door left open, turned with the house, taken away with it when it is taken back or grows. It needs the door's place and
  width from AS1's data. It also answers part of the house and the court's walls.
- After the split: `tools/probes/sy1-split-wire.py` (`--check` writes nothing) puts the same lines into `play-making.ts`, `play-ctx.ts` and `play.ts`. `sy1-build.sh` takes it
  when the checkout has `src/run/run-ctx.ts` (not when `src/run/` exists: that folder was there before the split). Checked 23 Dec: every place found in SP1's split of the
  commit and of the working tree (day-trial1); types clean on the split commit with these lines.

## For LT1 (it has WL2's place in my brief: the level's light, `first-words-look.ts`, later the mood files)
From the source; no still of mine exists yet.
- The letters are unlit (`MeshBasicMaterial`, `toneMapped: false`, colour x 1.25, a dark edge in the letter picture): no light of yours falls on them. What decides
  whether a word reads is the ground and wall behind it, and the bloom.
- So: bloom must not close the holes of e, a, o at 844x390 with a word in full sun; pale and yellow words (light, moon, sun, still ones) need ground that is not as
  pale as they are; a still word has no glow of its own, so in the darkest hour it must stand out by its paleness alone.
- They cast no shadow and take none, so in a low sun they can look laid on the picture. If your plan leans on long shadows, say so: a soft dark spot at the feet is mine or MW1's.
- `word-weather.ts` takes the one slot of `__vlMood.force` for a turn and gives it back with `force(null)`. Your plan under it, in `blend`, is right for me.
  Night is the mood `dusk` (`SKY_TURNS.night`, `first-words-said.ts`), which the film leans on too: tell me if you rename it or make it lighter.
  A turn asked for while another caller holds the slot takes it from them: nobody guards that.

## For MW1 (one mark, one arrival: `made-look.ts`). I make neither
- No mark and no arrival of mine is in `word-body.ts`. (`sprout` letters climb for 3.2 s and `lettersHome` is the way out, not the way in. If your arrival is on a
  sprout, one of the two has to go: take mine out.)
- What must stay legible under the mark: each letter's outline and its holes; the gaps between letters and between words; the first letter's eyes; the feet of a walking
  one, which say it is somebody. At 844x390 a follower's letter is small, so nothing thinner than its dark edge, and nothing drawn across the letters.
- Room for it: under the word (between the feet and the letters), behind it along the lens, or as one sign at the end of the word. Not above: riders stand there.
- The letters move and turn to the lens every step in `lay()`. Hang the mark on `root`, not on a letter; `extent` gives height, radius and length and can change once, when
  the brush face has loaded. Scale `root`, never the letters: `lay()` writes their scale each step. It reads the root's own scale, so an arrival may grow it from near nought.
- `setColour` and `whiten` must reach the mark (made red; emptied by the Warden); `lettersHome` must take it away with the word.
- Still words (graves, illnesses, faiths, peoples): I suggest no mark, and an arrival that is only there, without weight, dust or sound. Yours to propose, the coordinator's to choose.
- **`play-making.ts`: yes, I will be in that file anyway**, in `makeCreature`, `makePainted`, `creatureFor`, `made` and `say` (the 18 edits). Your line can go in with mine.

## The first look, 23 December 21:54 (RTX, 844x390, build b-93fb09060ae1; sheet `quality/sy1/sheet-844.jpg`, stills `_scratch_review/sy1/look-844/`)
**Seen and good:** "elephant" reads standing and walking, on feet, with its eyes; elephant and otter each on its own side of him; the kite turns red where it hangs; "more" makes four;
undo sends the letters off; the cat sits in the boat; hello is answered; the name reads.
**Seen and weak, mended in source, not seen again:** ice cream was nearly white on the pale ground (pale colours are deepened now); the blorptang drowned in its own light and the
name glowed yellow in yellow (the light behind a word is half as strong); the rain was a few thin lines (more, wider, stronger).
**Seen and open:**
- SY1-D3: "church" was placed behind people, small and half hidden. That is the placing (`placeWhole`, WL1), not the letters.
- SY1-D4: one of two red cats came down on the loose page, over the dog.
- SY1-D5 (not mine): the sound device failed on this PC during the run ("AudioContext encountered an error", then "AudioContext is closed" again and again) and one timer in
  `sfx.js` held the page for 10 s. A player whose sound device fails may meet the same stop. `src/sfx.ts` should give up quietly.
- SY1-D6 (not mine): a townsperson's bubble ("Does it bite?") lay over the kite that had just been made.
**Not seen:** bow, night, wind, music and the sad line at their height. The Warden came about 88 s in and the talk ended, as it should; the "NO" lines of that run are this. The probe now
gives the sky, the grave word and the sad line a second morning. The first logic run was stopped in its queue: the look run had answered all of it but the sky.

## For JB1: sy1-split-wire remade at 00:21, 24 December, passes --check
- The script is `tools/probes/sy1-split-wire.py <copy>/src [--check]`, not `sy1-wire.py`: that one is from before the split and says so in its first line.
- Checked against a copy of the checkout's whole `src` taken at 00:21: 18 edits in `play-making.ts`, 2 in `play-ctx.ts`, 6 in `play.ts`, every place found. It keeps QM1's lines for
  grave and still words and only adds to them. Gone: my test round the burst, the sound of making and `tellZip`. Remade: `creatureFor`, `makeCreature`, `t.natures`, his line at a making.
- Types: a run on a copy some minutes older had one error, `src/city/join-place.ts` line 6 asking `first-words-joins.ts` for `JOIN_OAK` (JN1's; the checkout's file no longer asks for it).
  After that run only one line was broken in two (next point); types were not run again.
- `const one`: alone, my half stands on a line of its own under it, so RD1's text is still found after mine. The pair your `jb1-glue.py sy1` looks for is unchanged in the script.
- Look at `jb1-glue.py mw1`: the test round the making sound is QM1's `if (!alone) { ... }` line in `made()` now, not mine.
- Not run: `jb1-glue.py` itself with the remade script.

## Stills and body
All my stills, the two queued looks too, show Zip's older body (v4): both builds are from before 23:53:30, when v5 became the default. The queued build also has my own lines at the
burst, not QM1's, and does not turn his head to a grave word.

## 25 December: fifteen rows of the code review (qa/reviews/code-review-20261225.md; run by claude-opus-5-6)
All fifteen read against the files as they stood: every one was a real fault. What was mended, and where:
- **B2-01** `talk.ts` (`change`, `more`), `join-place.ts` (`recolour`), one line in `play.ts` (`joins`): a joined thing is recoloured on the body it has, because its deed may hold or have changed its parts; each part keeps how light or dark it is, so the hole in "darkstar" stays black. One more of it is built from its row.
- **B1-01** `said.ts` `partsOf`: nothing kept points at a part that was cut off.
- **B1-02** `said.ts`: "make it go" is the play's own `go` (ride). Only a sky is "made to go" away.
- **B1-03** `said.ts` (`There`, `moved`), `talk.ts` (`seat`, `letDown`): "a hat on the cat" finds the cat that stands there. "Put the cat on the boat" makes nothing new.
- **B1-04** `said.ts` `partsOf`: bigger, larger, smaller are sizes when a new thing is named.
- **B1-05** `play-making.ts` `tickKinds` asks `talk.seated`: food set on something stays there and is not eaten.
- **B1-06, B2-02** `word-weather.ts`. **B2-05** `joins/hatch.ts`: every egg opens; the more eggs, the fewer birds in each (one egg 3, two 3 each, five 1 each).
- **B1-07, B2-04** `talk.ts` with `wear` in `play.ts`. **B1-08, B1-10, B2-03** `play-making.ts` `another` and the bridge's resting height (`inner.userData.rest`), read by `talk.ts` and `join-place.ts`.
- **B1-09** `dream/dream.ts` tick: once the line is shut, however it was shut, the recogniser is stopped.
How they were tried: `sy1-said.mjs` (its first group), `sy1-dry.mjs` (its last part), `sy1-mends.mjs` (the running game; the rows are made by the play's test hook `rowOf`, not by the wheel).
Open from 24 December, not touched now: "youre annoying" still makes a creature YOURE.
Runs (Intel chip, 844x390, no page error in any): `_scratch_review/sy1/mends1.txt` (B1-01), `mends2.txt` (B2-01), `mends3.txt` and `mends5.txt` (the rest). In mends3 and mends4 the two NO lines on the mark are my probe's: "car" is letters and carries its mark another way.
Not tried: B1-09 (needs a microphone), a joined thing's hop under a bridge (B2-03), a recoloured thing at the loss (B1-07), a recolour while a deed runs (B2-01).
