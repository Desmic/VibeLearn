# Task FW1: the first minute explains itself (26 December 2026)

Model: claude-opus-5-6. Brief: `docs/briefs/task-FW1.md`. Build: `_scratch_review/fw1/game-a`.
Tools: `tools/probes/fw1-build.sh` (whole build), `fw1-src.sh` (only src: compiles aside, swaps when `_scratch_review/fw1/swap-now` exists), `fw1-open.mjs` (one look window that takes orders from a folder and logs when each line, sign, word and shot starts).

## How it is built
- `src/run/first-ask.ts` is the scene (stages beside, runs, waves, waits, comes, asks, looks, line, made, judged, over); its data `src/worlds/first-words-first-ask.ts`. `window.__vlFirstAsk` tells the signs, the thumb, the words, the line and the first shot where it stands. `ask=0` turns all of it off.
- `town-life.ts`: `stage / lead / free / ask / wants / whole / turnNow / answerWhen` let a scene keep somebody where they are and have them ask or answer.
- `dream-air.ts` `airAsks`: the drifting letters' strength and a gust, for any scene.

## For the owner of play-rides.ts
In `free:` (line 98), add in front: `!(window as unknown as { __vlFirstAsk?: { judging: boolean } | null }).__vlFirstAsk?.judging && `
so that nothing offers a ride (the E mark) while the first thing is being judged and for 8 s after. Seen: the E stands over the dragon beside "...He's nice." today.

## What broke on the way, and the mend
- The walking sign showed for a blink before the play began and was then used up: no sign in the off phase.
- "curiosity" turned his face up and away just as he should look at the player: left out of that moment.
- The request's paint stood over the baker, or on Zip's far side: a line now stays nearest its own speaker (first minute only).
- The judging shot hid the child behind Zip (lamp, house), then stood so near that Zip was thinned out: it now looks for a place 1.9 m or more from him with nobody in front of either.
- A dragon made in the first second appeared on the other side from the child: the child runs to where one picture holds both.
- Enter pressed just as the line opened by itself sent an empty line ("I said nothing...") over the child: ignored for .9 s after the scene opens it.

## Where it stands (26 December, 08:40)
Parts 1 to 6 done and seen running. Part 7 (the great dragon behind him) not started.
- Last build `b-92a181986d58` holds everything here and ST1's lens files (own-lens, main, opening-film, first-run's `setLens`). The film, dragon, lamp and house runs at 1920x1080 and 844x390 are from it; so are the starts at `run=warden` and `run=gate`.
- The runs in `quality/fw1/runs-log.txt` (hands off, first second, wrong way, scary dragon, silent word, Mira named, house, never turned, "Don't turn round.") are from this day's earlier builds; not run again on the last one (r1 on b-0f396dd63b5a, r2 and r3 on b-0fa390b73ce9, the whisper run r4 on b-e9e91fbf9be0). Several edits came after r1 to r3: the child running to see, the empty Enter, the whisper allowed from the verdict on, the lens lines, Zip's turn and the shrug's length.
- His look: white and open-mouthed for the first 3 s or so, eyes a little past the lens; as he turns gold he looks into it (dragon run), or beside it (lamp and house runs). Not mended further.
- Once, `run=gate` at 1920 was a white picture 3.5 s in. At 844, 1.5, 5.8 and 12 s in, the gate looked the same with `ask=1` and `ask=0`. The white frame was not looked for with `ask=0`.
- At 844 the harness types with keys, so the signs there show the mouse and Enter; the finger's own signs after the thumb were not seen.
- Lens: the judging shot's planner reads `ownFov(cam)`; the look over his shoulder and the judging shot set no field and keep none. `setLens` is ST1's.

## Second round (26 December, 09:30)
Readers' rows, picture rows P1 to P8, Astra's rows 17 to 20. All edits are in the tree and compile. Scratch tools in `_scratch_review/fw1`: `go.sh`, `pic.mjs` (one word at one size), `set.mjs` (must reach Mira), `touch.mjs`, `stuck.mjs`, `pf3.mjs`.
- Later starts: `asksHere()` in first-ask.ts: the asking, its Mira times and the held signs exist only without `run`, `pf2`, `pf3`, `ag1`, `beat`, `bench` in the address (and never on Continue).
- P5/WORDS-6: the baker's early turn is gone. LATER-2: the pad's X itself counts as having opened the line.
- `run=gate` white picture: the Gate's own fade, same with `ask=0` (2 runs each, `quality/fw1/gate-start-1920.jpg`).
- The verdict is framed when the making's own shot lets go and turns after the thing made (own field through setLens).
- Builds: before b-92a181986d58; b-4abad0cd6ee2 (1920 stills); b-f393b95fae0b (844 dragon and touch run); after that the child's line may no longer lie over their own body, and the pointer sign stands by the first word.
Next: look at b-f393b95fae0b at 1920 and pf3 starts, rebuild, closing runs, sheets, hand back.

### Round 2, done (26 December, 11:45), last build b-77d302d9135e
Sheets: `quality/fw1/round2-*.jpg`; times: end of `quality/fw1/runs-log.txt`. Found and mended on the way:
- early.ts set the "keep out" circle back to nothing every frame, so strollers walked through these pictures: `keepClear` now runs after `tickEarly`.
- A dragon further than 12 m from the child got no verdict: `sees: 30` on that want.
- The verdict is framed from near where the making's shot ends, follows what flies, and is framed again if the child is hidden when they speak.
- floorB wears tint 3 (AS1226-13). Every other model is already in the court.
Open: at 1920 from the film's end the dragon is still small in the verdict; after the scene the usual words can lie over the line and its keyboard mark on a phone. Part 7 not started.

## Third round (26 December, 12:00; model claude-opus-5-6)

Coordinator's six rows, then seven of `qa/reviews/review-FW1-first-minute-2.md`. All edits are in the tree.

- W1226-FW1-01: `settleFan` (play-guesses.ts) keeps every word off his line, its marks (24 px for a finger) and his chest (40 px): up, down or aside; the line no longer runs from the words (hud-world.ts `rects`). A tap on the line, its marks or his chest never takes a word (`sayGround.taps`, dream.ts).
- W1226-FW1-03, -02: `seeBoth` counts how large the child and the thing are drawn (`near`, `nearKid`, times the field), that their face can be seen (`face`), and that Zip hides them neither here nor a step on (`steps`). Zip may stand half out (`whole`).
- pf3=seal and the other starts after the loss: no Mira (`pastMorning`). W1226-JB1-12: `onlySteps`, with .42 s for a held letter when others stand already. W1226-FW1 red dragon: `sees: 30` was in already.
- STARTS-1 and -2: one rule at the top of `start()` in first-run.ts. STUCK-1 (`see.far`), STUCK-3 (finish), REST-1 (dream.ts), REST-2 (`walks`), REST-3 (play-guesses.ts).
- At 1920 the dragon is small because play.ts makes the first thing 9 m off (at 844 about 3 m): `placeFor`, `one`. Trial in the build copy only: `near1`.
- Tools: `sim.mjs` (the real seeBoth on what a run recorded), `pay.mjs`, `saves.mjs`, `far2.mjs`, `touch2.mjs`, `keys.mjs`.

### Round 3, done (26 December, 14:55; claude-opus-5-6)
Sheet: `quality/fw1/round3-before-after.jpg`. Runs: end of `quality/fw1/runs-log.txt`. Last build b-aaa0a77a9193 plus two lines patched into the copy; the source has them, no full build made since.
- Added after the list above: `him` in the plan (he is in the picture or not, settled once), `his: .8` (his scarf lay over the child's face at 1920), spots beside and behind him in `goAndSee` (dragon over the pond: the child had nowhere to go).
- Needed from play.ts for W1226-FW1-02: `placeFor`, `one`. See the third picture row, left: the trial.
- Not seen: item 4 at 844; item 5 at 844; a red dragon further than 12 m; the walk from the recording's own place (PICT-2).
Next, round 4 (not begun): PICT-2 from the recording's place, AP1-01, AP1-02, AP1-07b (`qa/reviews/review-astra-rows-traced-1.md`, second reader's mends first), Zip bent out of the picture after "bigger" (JB1, 196 to 198 s), a passer-by answering the fierce dragon in the child's place.

## Round 4, 26 Dec from 15:00 (task FW1), model claude-opus-5-6
What was changed (every line marked):
- `src/city/play.ts` placeFor: the first thing of all stands near him at every screen shape (2.6 m for what flies, 4.4 m for what stands), and what flies does not hang over the water. Line of the making's shot: with no nearer picture of the thing to go to, the judging's picture begins at once (AP1-02).
- `src/run/first-ask.ts` seeBoth: the thing is measured (half its width, its height, its circle, one wingbeat); walls and the stall before it or the child cost; Zip and it stand side by side, his raised arm counted; he is not larger than the picture can hold; all three in one picture unless no place holds them. PICT-2: a place at his back cost a flat 6 and skipped every other cost, so it was often the cheapest: that was the fault, seen again from the recording's own place. The lens may stand over the runnel. It does not go past anybody's face.
- `src/city/town-life.ts` drawn(): the one a scene's lens is on is never taken out as somebody in the way (the child vanished from their own picture at 2.6 m).
- `src/hud-world.ts`: with what they judge over their head, the child's line goes beside the head.
- `src/city/play-guesses.ts` settleFan (AP1-07b): a row on another row may go aside, does not slide through it, and does not hop to its other side.
- `src/kit/who-answers.ts`: a want let go unmet is still answered by its own person when the thing that meets it comes, and that answer waits up to twice as long for the voice before it (a passer-by answered the fierce dragon). Checked in node on the built modules: after 60 s, and with somebody speaking for 4 s, the child answers.
- `src/city/zip-notices.ts`: with the lens within 4.1 m his start (a deep crouch) is played as a step back.
- `tools/probes/fw1-src.sh`: compiles into a clean folder. Its older way had copied `src` into itself 16 deep in game-a, and that made each build take ten minutes; it takes one to three now. That nest (game-a/out/src/src and game-a/new) is mine and can go with the build copy.

Seen on the RTX, High (look runs; film=0, so NOT from the film's real end):
- b-d28493ba3a21, 1920x1080: "dragon", "scary dragon", and "dragon" from (-1.2, 2.3), where the recording stood. b-716078017625: 1920x1080 "scary dragon", "house", "dragon" from the recording's place; 844x390 "dragon", "scary dragon", "house"; the offered words round a full turn at both sizes. Both builds are full compiles; first-ask.js had one line added for the probe (window.__see).
- Sheets: quality/fw1/round4-before-after.jpg (top row before, then after; bottom: house, the words before and after), quality/fw1/round4-844.jpg.
- Offered words over each other while turning, counted from logged centres and guessed word widths: 1920 before 45 of 2160 pairs, after 0 of 1008 (one guessed word only on offer then); 844 after 1 of 1704, for one sample of about .2 s, while the view turned.
Not seen: Zip's step back at "bigger" with the lens near him (my probe's lens stood 5 m off, so his old start played, whole in the picture); a passer-by's case in the running game (node only); any of it from the film's end; a tree and AP1-02 only on earlier builds of this round.
Known: the lens travels far (about 8 m) from the recording's place and one person was large before it on the way (M20 s-10, N84 s-10); the small golden animal walks into the foreground; with a dragon low over the child the line can touch its belly (M20 s-04).
Probe: _scratch_review/fw1/r4.mjs (r4c.mjs), sim4.mjs (the lens's choice, offline).
Next: the four not seen, then part 7 stays parked.

## Round 5 (26 Dec, from 16:54; model claude-opus-5-6)

**From the film's real end (1920x1080, RTX High, film=1, b-716078017625 = round 4's source; `_scratch_review/fw1/out-R5a`):** "dragon" said at the child's asking: the making whole (s-01), the child turned to Zip with "…He's nice." at 31 s, Zip, the child and the dragon in one picture (s-03). 33 s later "a fierce dragon", the want long past its 40 s: the child answers it ("…Put him back.", s-05 and said.txt 64.6): the passer-by mend runs. "bigger" with the lens drawn in to 3.0 m: he steps back (clip BackAway), whole head to foot in every still (s-07 to s-12).

The rows of the sweep by kind (`qa/reviews/review-generalize-1.md`, FW1): probe `_scratch_review/fw1/g1.mjs`, numbers before in `G1x.log`.
Before (b-716078017625, logic lane): "bigger" with nothing standing = a look at the lens and the 90 s hush; "undo" twice = nothing at all (its own line lost to that hush); "many" with twelve standing = no kite moves, no look; "bigger" to a dog = 10 m, again = 17 m, 1.2 m from him (a goose 10.9 m and 20 m, he stood 10 m inside its reach); a flower in a gust went through the bed and into the wall; "twelve cakes" = a row 3.85 m long from his hand.
Mended, each line marked (task FW1, G-<row>):
- G-LENS-2 first-run.ts `faceV` keeps.
- G-ANSWER-3, -9, -2 talk.ts `lookRound` (one side, the other, the player; up for a sky; a small hum; no line, no hush), `stir` (they hop, he looks at them), said.ts ("bigger" with nothing there is an answer, not company), play-guesses.ts ("many" is not offered at twelve).
- G-GIVEWAY-1 `PLAY_ACT_LOOK.followerTo` 2.8 m in play-making.ts, said again it draws itself up; kit/thing-world.ts backs it off him.
- G-GIVEWAY-2 kit/thing-world.ts `open`, `step`, `trail` (what follows goes the way he went when the straight way is shut; it goes straight over only when 9 m behind or after standing caught 1.5 s), the gust stops at the edge.
- G-GIVEWAY-9 (I was in the file) three cakes go with him, the rest are eaten where they stand.
Not taken: G-ANSWER-5, -6, G-GIVEWAY-3 (not looked at running).
Slip: a build killed with its shell came back late and ran beside the next one: a look run (R5c) met a half-copied file and was stopped (nothing seen). One build at a time, started with nohup.
After, seen and measured (`_scratch_review/fw1`: R5b 1920 High b-be7df5eac5a4, R5d 844 High b-e70729486b18, logic lane G1z, G1v; sheets `quality/fw1/round5-film-end-1920.jpg`, `quality/fw1/round5-rows.jpg`): "bigger", "undo", "stop the rain", "ride" with nothing there = he looks one way, the other, then at the player, 2.6 s, no hush (and the "undo" line is heard again, once); "many" again = all twelve hop .7 m, he looks; dog told "bigger" twice 2.5 m tall and stays so (goose 2.3 m), beside him; drag of 1.2 rad in the held picture: before, it let go turned by 1.0 rad (57 degrees); now his view as it was; a dog held back behind the bed: before 15 of 204 frames through it, now 0, there in 1.5 s.
The gust's first mend failed in the running game: the edge of the shut ground shifts by a centimetre now and then, a flower lying against it was then "inside" and free to go on. What has once stood on open ground now never steps onto shut (`stoodOpen`). Offline cases of the follower (big, held, somebody at the corner, he leapt the bed, starts in a bed): `game-a/tw3.mjs`.
Where else the same kinds can still occur: LENS-2 run/wall-way.ts's own shot literal (ST4's). ANSWER: a bare "stop" with nothing to stop still gives the look at the lens and the 90 s hush (said.ts); after the loss a line of only little words (G-ANSWER-5). GIVEWAY: a thing that is slid to a new place (`slide` in play.ts, makeWay) goes in a straight line over beds; a follower made huge by its own line ("a giant dog") has no cap; what floats or flies is asked nothing.
Seen on the way, not mended: food keeps its full size in his hand, a cake is a metre wide and hides him from the lens (`out-R5d/s-01`).
Last build b-65c3485f1732 (logic lane G1u): the flower lies at the bed's edge (x -2.0) through five gusts, before it went 8 m on into the wall; the dog goes round the bed, 0 frames in it. Round 5 done 18:33; the gust and the follower's last form not looked at on the RTX (Astra's window).
