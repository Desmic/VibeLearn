# Readers over the first minute as rebuilt (FW1)

26 December 2026, written by the supervisor at 08:54. Three readers (Opus) went over FW1's change (the child asks, his line waits, one thing at a time), each from one angle: a player left with nothing or a level that cannot go on (STUCK), the words in the picture and who speaks them (WORDS), and what the shared code now does later in the level (LATER). A second reader then tried to refute each finding from the code (workflow `read-fw1-first-minute`, run `wf_53ea478c-a77`). 12 findings; verdicts in the table. All by reading the working files (FW1's change is not landed): nothing here was seen on the running game. The rows go back to the builder.

| id | severity | what a player meets | second reader |
|---|---|---|---|
| STUCK-1 | stops the level | **If nothing is made while the child's scene runs, the sign for opening his line never comes again, not even under Mira's last line** | confirmed |
| LATER-1 | would notice | **The sign for opening his line never comes for a player who made nothing before the child's scene ended, not even under Mira's last line** | confirmed |
| LATER-2 | would notice | **With a pad, opening the line with X is never counted, so the X sign keeps coming back through the level and the hold-to-talk sign never comes** | confirmed |
| WORDS-1 | would notice | **"Scary dragon", the obvious answer to the child's request, gets "…He's nice." and never "…Put him back."** | confirmed |
| WORDS-2 | would notice | **If nothing was made before Mira has the floor, the sign for opening his line never comes again in the whole level** | confirmed |
| WORDS-3 | would notice | **The request hangs between the child and the baker at 1920, and nearly on Zip at 844** | confirmed |
| WORDS-5 | would notice | **The three words on offer lie on the bright stream and across passers-by; "bridge" can hardly be read** | confirmed |
| WORDS-6 | would notice | **The baker's "No." is the only line in the air while the walking sign is up, and it holds the child's request back** | confirmed |
| STUCK-2 | might notice | **With a gamepad, opening the line is never counted as learned, so its sign keeps coming back all level** | confirmed |
| WORDS-4 | might notice | **At 844x390 "say anything…" opens over the child's head, right under the child's own line** | confirmed |
| WORDS-7 | might notice | **The town starts "The usual." while the player has his line open for his second word, so it lies over Zip's own line** | confirmed |
| WORDS-8 | might notice | **At 844x390 the dragon is cut off by the top of the picture while the child judges it** | confirmed |

## STUCK-1: If nothing is made while the child's scene runs, the sign for opening his line never comes again, not even under Mira's last line

**Severity:** stops the level. **Second reader:** confirmed.

**When it happens.** The scene goes to 'over' with madeAt still -1. Ways there: (a) He does nothing for the first minute. The builder's own hands-off run shows it: the line opens at 21.3 s, the stage is 'over' at 59.8 s and Mira speaks at 60.7 s. (b) He keeps walking, or stands where the child finds no way to him, until 60 s. The 'waits' stage then calls finish(), and his line has never opened at all. (c) The first thing he says is "Mira": she takes the word, nothing is made, and her floor ends the scene. (d) The child is not found within 4 s of the time to run. Anything he makes after that no longer counts, because madeAt is only set while the stage is not 'over'.

**What the player meets.** His line is shut and no Enter key (or finger on his chest) is ever shown for opening it, for the rest of the level. In way (b) he has never seen the line, so from 60 s until Mira's game opens it (she sets out from 84 s if he keeps moving) nothing tells him he can say a word. After Mira's game her code shuts his empty line. Then her last line hangs, and only his own making brings the Warden. The old 14 s reminder sign for exactly that moment is blocked too, so a player who has not found Enter by himself waits there for good. In the old opening the sign came whenever the line was shut.

**Proof (first reader).** hand-signs.ts:110 early(): `case 'say': return A.shut || A.answered`. The loop at line 119 needs early(id) also for the repeat `id === 'say' && waits > WAITING.sign`; HEAD line 112 had no such gate. first-ask.ts: `get shut() { return stage === 'line' && opened && shutFor > .8 }` and `get answered() { return stage === 'judged' || stage === 'over' && madeAt >= 0 }`. In tick(), `p.his.made > 0 && madeAt < 0 && stage !== 'over'` is the only place madeAt is set. `if (stage !== 'over' && stage !== 'judged' && (M?.floor || M?.hush)) finish()` and `if (t > A.last) { finish(); break; }` both reach 'over' with nothing made. `on` is always true and window.__vlFirstAsk is never cleared, so the gate holds in every later phase. mira-welcome.ts listen() ends with shutEmpty(), and shutEmpty() runs again before her last line. morning-clock.ts brings the Warden only on letters typed or a making under that line. Builder's log: quality/fw1/runs-log.txt, handsoff: 'ask over' at 59.9, 'I'm Mira...' at 60.7.

**Where.** `src/hand-signs.ts` line 110

**Smallest mend (first reader).** In early(): `case 'say': return A.shut || A.answered || A.over;`. wants('say') already keeps it away while Mira has the floor.

**Second reader.** I followed it through the working files and found no guard.

The gate: early('say') in hand-signs.ts:110 is `A.shut || A.answered`. In first-ask.ts, `shut` needs stage 'line', and `answered` needs 'judged', or 'over' with madeAt >= 0. madeAt is set only while stage !== 'over'.

Three ways reach 'over' with madeAt at -1:
- finish() when Mira has the floor or hush.
- finish() in 'waits'/'comes' once t > A.last (60 s). This is the player who keeps walking.
- `to('over')` when the child cannot be staged 4 s after runAt.

The gate never lifts: window.__vlFirstAsk is only ever assigned the page and is never cleared. `on` is always true, and end() also leaves the stage at 'over'. The loop at line 119 ANDs early(id) with everything, including the repeat for `id === 'say' && waits > WAITING.sign`. HEAD had no such gate, so the sign came back 14 s into Mira's last line.

The moment is real. The builder's hands-off log has the line open at 21.3 s, 'over' at 59.81 s with nothing made, and Mira at 60.2 s. Her listen() ends in shutEmpty(), and shutEmpty() runs again before WR.last. After that the clock brings the Warden only on typed letters or a making, and her line hangs 'however long'.

In the walker's case p.openLine() is never called, because the scene opens the line only in stage 'line'. first-run.ts:328 drops the old timed opening when asks is on. So he gets no line and no sign until Mira's listen().

One softening: under her last line the breathing ring on Zip's chest and his looks at the player still come, because wait() is not gated. A player who tries Enter or taps his chest gets through. Only the explicit key or finger sign is missing, so it stops the level only for someone who has not found that alone.

**Mend after the second reading.** The proposed mend is right and is the smallest: `case 'say': return A.shut || A.answered || A.over;`. wants('say') still requires w === 'walk', canSay and Mira without the floor or hush. Under her last line it also requires waits > 14, so the sign does not come too early.

## LATER-1: The sign for opening his line never comes for a player who made nothing before the child's scene ended, not even under Mira's last line

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** Route A (hands off): the child asks, the scene opens the line, and the player says nothing. From 45 s Mira comes (30 s in which nothing stirred). When she takes the floor the scene finishes with nothing made. She opens and shuts his empty line twice, gives the page, and her last line hangs. His line is shut and the level waits for his word.
Route B (wanderer): he keeps moving, never standing still .7 s after 16 s and never within 2.8 m of the child. At 60 s the scene lets go. His line has never been opened for him and nothing says how. With `ask=0` it still opens by itself at about 3.7 s.
Route C: after A or B he says his first word on the line Mira opened. For every later word nobody has shown him Enter, a tap on the chest or X.

**What the player meets.** Mira's unfinished line stands in the air, Zip's chest breathes and he looks at the player, and no Enter key or tapping finger ever appears. Before this change that sign came after 14 s of waiting there, by a special rule, even for somebody who had already sent a word. The Warden comes only when the player makes something, so a player who does not find Enter by himself stays there. The silent newcomer and the wanderer, the people the task is for, are the ones who lose it.

**Proof (first reader).** src/hand-signs.ts:110 `early()`: `if (!A?.on) return true; ... case 'say': return A.shut || A.answered;`. Line 119 requires `early(id)` for every sign, so it also blocks the older exception `id === 'say' && waits > WAITING.sign`.
src/run/first-ask.ts: `on` is always true and `window.__vlFirstAsk` is never cleared, also not by `end()`. `shut` is true only while `stage === 'line'`. `answered` is `stage === 'judged' || stage === 'over' && madeAt >= 0`. `madeAt` is set only under `if (p.his.made > 0 && madeAt < 0 && stage !== 'over')`. So once the stage is 'over' with nothing made, both stay false for the rest of the level, whatever he makes later.
The ways to 'over' with nothing made: `if (stage !== 'over' && stage !== 'judged' && (M?.floor || M?.hush)) finish()`; `if (t > A.last) { finish(); break; }` in 'waits'/'comes' (A.last = 60); and `if (!here && t > runAt + 4) to('over')`.
src/run/morning-clock.ts: with nothing done (`!done`) no reason holds her last line back, so it hangs. `newMade` or typed letters are what bring the Warden.

**Where.** `src/hand-signs.ts` line 110

**Smallest mend (first reader).** In `early()`: `case 'say': return A.shut || A.answered || A.over;`. `wants('say')` still keeps it away while Mira has the floor and for the first 14 s of her last line.

**Second reader.** Every step holds in the working files. hand-signs.ts:119 needs early(id) for every sign, including the older exception `id === 'say' && waits > WAITING.sign`. hand-signs.ts:110 gives `case 'say': return A.shut || A.answered`. window.__vlFirstAsk is set at first-ask.ts:154 and never cleared: first-run.ts:364 calls ask.end() and nulls only the local variable, and `on` always returns true. `shut` needs stage 'line'. `answered` needs 'judged', or 'over' with madeAt >= 0, and madeAt is not set once the stage is 'over'. So 'over' with nothing made keeps the sign away for the rest of the level.

Route A: the silent player's empty line does not count as stirring, so Mira leaves the rail by `lull` (30 s, from 45 s). When she takes the floor (M.floor/hush) finish() runs with madeAt = -1. Her listen() opens his line and then shutEmpty() closes it, twice. After the page is given, morning-clock hangs her last line (`!free && done` is false with nothing done). Nothing after that opens his line: mira-welcome.ts:265, inside listen(), is her only openLine call. Only the breath and the look remain, and the Warden needs typed letters or a making.

Route B: `t > A.last` (60 s) in 'waits' calls finish() with the line never opened for him.

Route C: a word sent on Mira's line no longer finishes 'say' (line 39), madeAt stays -1, so the sign never comes. Before the change, HEAD line 112 showed it with wants() alone. A player who finds Enter or the chest by himself is not stuck, so 'would notice' is fair.

**Mend after the second reading.** The proposed mend is right: `case 'say': return A.shut || A.answered || A.over;`. `over` already includes the second half of `answered`. wants('say') still keeps the sign away while Mira has the floor and for the first 14 s of her last line. In route B it comes about 1.2 s after the scene lets go.

## LATER-2: With a pad, opening the line with X is never counted, so the X sign keeps coming back through the level and the hold-to-talk sign never comes

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** A player with a gamepad on a fresh start taps X to open the line, now or at any later time, and sends words. From the answer to his first thing onward, whenever he walks with the line shut, the X sign stands by him for 14 s, goes for 22 s and returns.

**What the player meets.** The sign for something he has done many times keeps returning until the end of the level. It has no limit on how often it shows, unlike `move` and `look`. The RB hold-to-talk sign, which waits for `say` to be learned, never appears for him. Before the change the first word sent ended the sign for good. Keys, mouse and touch are not affected.

**Proof (first reader).** src/hands.ts:161 (release of the pad's X): `if (from === 'walk' && w === 'walk') dream()!.open(true)`.
src/dream/dream.ts:410 `open: (touch = false) => openLine(touch)` does not raise `handOpens`. It is raised only at :137 (Enter) and :159 (a tap on his chest), though its comment at :112 says "a key, a tap, a pad".
src/hand-signs.ts:39: while `__vlFirstAsk.on` is true, and it stays true for the whole level, a sent word no longer does `finish('say')`; only `handOpens > 0` does.
`SIGN_TIMES.most` holds only `move` and `look`, so `gone('say')` returns `clock + TM.away` (22 s) every time. `case 'talk'` needs `done.has('say')`.

**Where.** `src/dream/dream.ts` line 410

**Smallest mend (first reader).** Count it where the pad comes in: `open: (touch = false) => { const ok = openLine(touch); if (ok) handOpens++; return ok; },`. Only src/hands.ts calls it: the X tap, and the held talk button or key. If a held Tab should not count as knowing Enter, raise the count for the X tap alone.

**Second reader.** The pad's X tap ends at hands.ts:161, `if (from === 'walk' && w === 'walk') dream()!.open(true)`. That is dream.ts:410 `open: (touch = false) => openLine(touch)`, which does not raise handOpens. Only dream.ts:137 (a real Enter key) and :159 (a pointer on his chest) raise it. The made Space that X also sends drives only the chest hold in pieces-place.ts:286 and does not open the line. hand-signs.ts:39 skips finish('say') on a sent word while __vlFirstAsk.on is true, which lasts the whole level, and waits for handOpens > 0. Nothing else calls finish('say').

So for a pad on a fresh start, once `answered` is true, the X sign comes whenever wants('say') holds (walking, line shut, canSay, Mira not on the floor). It stays 14 s and returns after 22 s: SIGN_TIMES.most has only move and look, so gone('say') is always clock + 22. The 'talk' sign needs done.has('say') and never comes, unless he once opens the line by Enter or a click on the chest. Before the change the first word sent ended the sign. The brief also says a pad's opening counts as learned (task-FW1.md:63). Only gamepad players on a fresh start meet it.

**Mend after the second reading.** Count only the X tap, in src/hands.ts:161: `if (from === 'walk' && w === 'walk') { if (dream()!.open(true)) signs?.finish('say'); }`. `finish` is already on the object buildHandSigns returns. Raising handOpens inside `open` would also count a held Tab or RB (startTalk calls d.open(true)), so a player who only held Tab would never be shown Enter.

## WORDS-1: "Scary dragon", the obvious answer to the child's request, gets "…He's nice." and never "…Put him back."

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** The child asks "Can you do a dragon? Not a nice one." and the player says "scary dragon" (or evil, angry, horrible: any word of FIERCE), first or later in the morning.

**What the player meets.** He does exactly what was asked and the child answers as if he had said plain "dragon". The request reads as not understood, and the joke the scene is built on cannot be earned this way. "tiny dragon" does work, because it is read from size, not from the words.

**Proof (first reader).** The builder's own run shows it. In quality/fw1/runs-log.txt (scary.txt) the probe types "scary dragon" (the still out-r2/s-01-scary0 shows those words leaving the line). The town's log says made dragon, reply "dragon-first", want "dragon", said "…He's nice.".

Cause: src/worlds/first-words-town.ts:62, `dragon-fierce`, needs `also: FIERCE`, the line's other words. `also` is filled from `saidWords` (src/city/play-making.ts:77). `saidWords = usable` stands at line 102, but line 92, `if ($.phase === 'all' && $.talk.hear(text)) return;`, leaves first. In the morning `hear` makes the thing itself and returns true (src/city/talk.ts:160 on, case 'make'), so `saidWords` stays [].

I ran only the chooser (kit/who-answers.ts with the town's data) outside the game: also=['scary'] gives dragon-fierce, also=[] gives dragon-first.

The fault is older than FW1 (task SY1's early return). FW1 makes this request the first thing in the game, and its brief promises "A scary one: '…Put him back.'".

**Where.** `src/city/play-making.ts` line 92

**Smallest mend (first reader).** Set the words before that return. On the line above 92: `if ($.phase === 'all') saidWords = content;` (`content` is already worked out). play-making.ts is outside FW1's files, so it goes to its owner. Then say "scary dragon" once and look for "…Put him back.".

**Second reader.** Followed step by step. In phase 'all', sayLine leaves at play-making.ts:92 because talk.hear returns true for 'make' (talk.ts case 'make'), and saidWords is only set at line 102. talk.make calls makePainted in the same breath, made() calls onMade(townThing(t)) at line 254, and townThing takes `also` from the still empty saidWords. who-answers.ts about() then fails `dragon-fierce` on `also` and falls to `dragon-first`. In the morning only play-rows.ts:64 (the wheel) sets saidWords. The builder's scary.txt log shows reply dragon-first, '…He's nice.'. The fault predates FW1, but the new request makes it the most likely first try. The same empty list also disables the town's rule of silence for the line's other words (isSilent reads natures and also).

**Mend after the second reading.** The proposed line is right and is the smallest: before line 92, `if ($.phase === 'all' && !hers) saidWords = content;`. It also restores `natures` and `also` for the silence rule, so check one plain two-word line ("red dragon") as well as "scary dragon".

## WORDS-2: If nothing was made before Mira has the floor, the sign for opening his line never comes again in the whole level

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** The player makes nothing before Mira takes the floor (hands off, only walking about, or only saying words that make nothing), or before the request lapses at 60 s. Mira came at 60 to 65 s in the builder's hands-off and wrong-way runs. After her page is given and her last line hangs, his line is shut and the player must open it himself.

**What the player meets.** No Enter, and no finger on his chest. Before this change the sign came 14 s under Mira's last line even for somebody who had already used it. This is the player who most needs it: the game has opened every line for him so far, and the Warden comes only through a making of his own.

**Proof (first reader).** src/hand-signs.ts:110, `early('say')` returns `A.shut || A.answered`.
- `shut` needs `stage === 'line'` (first-ask.ts:150).
- `answered` is `stage === 'judged' || stage === 'over' && madeAt >= 0` (first-ask.ts:151).
- `madeAt` is set only while `stage !== 'over'` (first-ask.ts:116), and Mira's floor or `t > A.last` calls finish(), which sets 'over'.

So with nothing made by then both stay false for good, even after he makes things later. `window.__vlFirstAsk` is never cleared and `on` is always true, so the gate stays through the level. The exception for Mira's last line, `id === 'say' && waits > WAITING.sign`, is still in the loop but is ANDed with `early(id)`.

With `ask=0`, a later start or a resumed game there is no page, so those are not affected.

**Where.** `src/hand-signs.ts` line 110

**Smallest mend (first reader).** `case 'say': return A.shut || A.answered || A.over;`. `wants('say')` already holds it back while she has the floor and until 14 s under her last line.

**Second reader.** hand-signs.ts:119 ANDs everything with early(id). For 'say' that is A.shut || A.answered. `shut` needs stage 'line'. `answered` needs 'judged', or 'over' with madeAt >= 0, and madeAt is only set while stage is not 'over' (first-ask.ts tick). finish() sets 'over' at Mira's floor/hush or after 60 s. end() does not clear window.__vlFirstAsk and `on` is always true, so with nothing made by then the sign is shut out for good, including the `waits > WAITING.sign` case under Mira's last line. What remains then is the breathing hoop on his chest and his look (wait()), with no key or finger shown. A player who has already opened the line by hand has learnt it, so it hurts only those for whom the game opened every line.

**Mend after the second reading.** As proposed: `case 'say': return A.shut || A.answered || A.over;`. wants('say') already blocks it while Mira has hush or floor and until 14 s under her last line, and done.has('say') stops it for whoever has opened the line himself.

## WORDS-3: The request hangs between the child and the baker at 1920, and nearly on Zip at 844

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** Every run, from the moment the lens comes in over his shoulder (about 10 s, stage 'looks') until the line dries.

**What the player meets.** At 1920x1080 "Can you do a dragon? Not a nice one." starts to the right of Zip's head and runs over the child to the head of the woman in red. At 844x390 its middle is over Zip, so it reads as his. The first purpose of the game is put in the wrong mouth.

**Proof (first reader).** Stills: after-1920-dragon.jpg 04 and 05 (the line ends over the baker). after-844-lamp-house.jpg 10 and 16 (its middle is about 15 px from Zip's and about 65 px from the child's on the sheet).

Why, in src/hud-world.ts plan():
1. The FW1 rule (line 459) charges .6 only when the line's middle is nearer the other person, `Math.abs(cx - m) < own + 12`. A line whose middle is 13 px nearer the child than the baker is free, though it covers both heads.
2. The same clause exempts Zip (`!(zf && zf.x1 > r.x0 && zf.x0 < r.x1)`). For him it asks only that the middle is on the child's side of his middle, by any amount.
3. The pull to the speaker's own middle is weak (`* u * .35`, about .03 for 100 px at 1080), while standing over Zip's head costs .5 (line 455). At 1920 that pushes a one-row line off Zip and so toward the baker.
4. The line is about 270 px wide on an 895 px picture, and a speaker who is in the picture always gets `S.wide = 1` (line 294). One row cannot stand over the child without reaching a neighbour.

When the child is off screen or behind the lens, `at.seen` is false: the FW1 rule is off and the line goes to the edge on the child's side. That is right.

**Where.** `src/hud-world.ts` line 459

**Smallest mend (first reader).** Letter it in two short rows over the child: at line 294 give `S.wide` about .5 when `q.who === 'Kid'` and `__vlFirstAsk.over === false`. In the FW1 rule add a real pull to the speaker's own middle, for example `c += own * u * 3`, for all lines while `over === false`. Look again at both sizes in the shoulder picture.

**Second reader.** The stills show it. after-1920-dragon 04 and 05: the line runs from right of Zip's head to over the baker, its middle about 85 px from the child and about 103 from the baker on the sheet, so the test at hud-world.ts:459 (`Math.abs(cx - m) < own + 12`) does not fire. after-844 10 and 16: the middle is nearly over Zip, whom that clause exempts except for the side test. The pull to the speaker (.35 per picture height) is far weaker than the .5 for lying over Zip's head. It is a matter of degree: the line does span the child, and the child is waving and asking, but it hangs as much over a neighbour. In the wide picture before the lens comes in it also spans three people.

**Mend after the second reading.** The two-row lettering is the part that matters, since one row cannot fit over the child alone. S.wide is fixed when the line first appears, which is already in stage 'asks', so setting it at line 294 works for the shoulder picture too. Add the stronger pull only for q.who 'Kid', not for all lines while over is false, so Zip's own lines do not move.

## WORDS-5: The three words on offer lie on the bright stream and across passers-by; "bridge" can hardly be read

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** The first line stands empty with keys, 3.5 s after it opens, in the shoulder picture. Seen in every run at both sizes. By touch the words are up at once; no run was made with a finger.

**What the player meets.** Pale gold "bridge", and at 1920 "dragon" too, on sunlit water of nearly the same colour. "star" and "dragon" lie across the legs or chest of a townswoman or a child who walks between. Of three words, one or two can be read.

**Proof (first reader).** after-1920-dragon.jpg 06 and 07; after-1920-lamp-house.jpg 12, 13 and 19 (in 18 "star" is almost gone); after-844-dragon.jpg 07; after-844-lamp-house.jpg 13 and 19.

settleFan (src/city/play-guesses.ts:97-124) moves the row off `sayGround.crowd()`, which is heads only (hud-world.ts:408: soft boxes are left out and no bodies are added), at a weight of .7. Nothing in it knows how bright the ground is. FW1 gave the hint "say anything…" a dark brush stroke (say-line.ts:180-182) but gave these words nothing.

Passers walk through this picture because the walkers keep clear only for Mira (`herFloor`) and the film (src/painted-life.ts:331), not for this scene.

They do fit at 844x390: the row is kept inside the frame and right of the stick (`stickX`), and it kept clear of Zip's body in every still.

**Where.** `src/city/play-guesses.ts` line 103

**Smallest mend (first reader).** Letter the first three words with the dark halo the guessed words already have (`lettersOfLight(..., halo)`), or lay the hint's shade stroke behind each. For the passers, add `|| __vlFirstAsk?.lens` to the `hers` test in painted-life.ts, which is another builder's file.

**Second reader.** The picture is as described, though weaker than the title. At 844 'bridge' stays pale on the water ten seconds after the line opened (after-844-dragon 07, lamp-house 13 and 19), and at 1920 it is washed out in 06 and 12. In 18 'star' is probably only growing in (`grown` rises from .01). In 1920 stills 07, 13 and 19 the row has moved up and all three words read well. settleFan weighs only heads, lines and made things (sayGround.crowd filters out soft boxes and adds no bodies), so passers and bright water cost nothing, and painted-life.ts holds walkers back only for Mira and the film. The stated cause is wrong: these words are not without a dark halo.

**Mend after the second reading.** The proposed halo is already there. The row is 'word', made by makeBead, whose label is lettersOfLight with halo '#1f2540' and an ink edge (bead-look.ts, piece-wheel.ts:59-62). What is missing is the brushed stroke (`stroke: false`). Smaller mend: on the first line, add to settleFan's cost a charge for the low part of the picture where the stream lies, so the row takes the higher place that already reads well at 1920, or lay the hint's shade stroke behind each word. The walkers' line in painted-life.ts is right, for its owner.

## WORDS-6: The baker's "No." is the only line in the air while the walking sign is up, and it holds the child's request back

**Severity:** would notice. **Second reader:** confirmed.

**When it happens.** Every fresh start: "Bread!" at 2.4 s, then "No." from 5.8 to 8.1 s (dried by 8.9 s). The child waves from 3.2 s, waits from 6.1 s, and the walking sign comes at about 6.7 s.

**What the player meets.** The child waves him over, the keys to walk appear, and the one word in the picture, beside the child, is "No." He walks up at once and the child stands silent until the baker has finished. The request then comes at 8.9 s.

**Proof (first reader).** first-ask.ts:119 starts the turn `make-bread` .5 s after the child sets off. That turn has two lines, the second 3.8 s in or later (first-words-town.ts:245-246). first-ask.ts:125 asks only when `!o.town.talking`.

In all six runs in runs-log.txt where he had walked up by then, stage 'asks' falls at 8.08 to 8.10 s, the moment the baker's line ends. Stills 02 at both sizes show the sign and "No." together.

The brief allows the baker one "Bread!" and her loaf as the child runs by, and says: "It must be over before the child speaks. If it delays or crowds the request, leave it for later." So "Bread!" as the child passes is meant; "No." under the walking sign is not. The two never overlap with the request.

**Where.** `src/run/first-ask.ts` line 119

**Smallest mend (first reader).** Leave the turn out of the run: drop the `turnNow` call. The town plays the same turn by itself once the first word has been answered (seen at 18 s in the run where a word was said in the first second).

**Second reader.** first-ask.ts 'runs' calls turnNow('make-bread') at .5 s. That turn has 'Bread!' at .4 and 'No.' at 3.8 s (first-words-town.ts:245-246). The ask needs `!o.town.talking`. The log fits: 'No.' 5.8 to 8.1 s, move sign 6.8 s, stage 'waits' 6.1 s, 'asks' 8.08 to 8.10 s in the runs where he had walked up. Stills 02 at both sizes show the sign and 'No.' together. The cost is up to 2 s of silence for somebody who walks up at once, and nothing for one who walks later. The brief says to leave it for later if it delays or crowds the request.

**Mend after the second reading.** Dropping the turnNow call is the smallest and follows the brief's own fallback. who.due then plays the turn after the first verdict, as in first-second.txt at 18 s. If 'Bread!' as the child passes is to be kept, the turn needs its second line left out in this one call, which means a small option on turnNow in town-life.ts.

## STUCK-2: With a gamepad, opening the line is never counted as learned, so its sign keeps coming back all level

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** A pad player on a fresh start taps X to open his line and says words, any number of times. From the first answered making on, every time his line is shut while he walks, the X sign comes up again.

**What the player meets.** The X sign beside Zip stands up to 14 s, goes for 22 s and returns, through the rest of the level, however often he has opened the line. The sign for holding RB to talk never comes, because it waits for 'say' to be learned. Before the change one sent word ended the X sign.

**Proof (first reader).** hand-signs.ts:39: with __vlFirstAsk.on, 'say' is finished only by `(d.handOpens ?? 0) > 0`; sending no longer finishes it. dream.ts raises handOpens in two places only: onKey (Enter) and onUp (a tap on his chest). The pad opens the line in hands.ts pad.on.release with `dream()!.open(true)`, and dream.ts:410 is `open: (touch = false) => openLine(touch)`, with no count. The comment at handOpens says 'a key, a tap, a pad'. SIGN_TIMES.most has no entry for 'say', so gone() returns clock + away (22 s) every time. wants('talk') requires done.has('say').

**Where.** `src/dream/dream.ts` line 410

**Smallest mend (first reader).** dream.ts:410: `open: (touch = false) => { const ok = openLine(touch); if (ok) handOpens++; return ok; }`. In src it is called only by hands.ts (the pad's X and the held talk key or button), so it is always the player's own hand. The scene's and Mira's openings go through the play's `line.open` and stay uncounted.

**Second reader.** With __vlFirstAsk.on (true for the whole of a fresh run), learn() in hand-signs.ts:39 finishes 'say' only when d.handOpens > 0. handOpens is raised only in dream.ts onKey (Enter, line 137) and onUp (chest tap, line 159). The pad's X goes through hands.ts:161, `dream()!.open(true)`. That is dream.ts:410, `openLine(touch)`, with no count. The pad does not send a synthetic Enter there: it sends K.chest, and Enter only for films and scenes.

So 'say' never enters `done` for a pad player. Once A.answered is true, which holds for good after the first judged making, the X sign becomes eligible whenever the line is shut in 'walk' and Mira does not have the floor. SIGN_TIMES.most has only move and look, so gone() gives clock + 22 s every time. The sign stands up to 14 s, rests 22 s and returns without end.

wants('talk') needs done.has('say'), so the RB sign never comes. In HEAD one sent word finished 'say'.

The same happens to a keyboard player who only ever speaks by holding Tab, because startTalk opens the line at hands.ts:122 through the same uncounted open(true). It is a nuisance, not a blocker.

**Mend after the second reading.** The proposed mend at dream.ts:410 is right: count there when openLine returns true, and still return the boolean, which hands.ts:122 uses. The only src callers of dream().open are hands.ts:122 and 161, both the player's own hand. The scene's and Mira's openings go through line.open at dream.ts:503 and stay uncounted.

## WORDS-4: At 844x390 "say anything…" opens over the child's head, right under the child's own line

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** His line opens by itself while the request is still in the air, about 12 to 14 s in. Two of the builder's three runs at 844 (lamp and house).

**What the player meets.** Two strips of lettering stand one under the other over the child, the lower one reaching the baker's hair: "Can you do a dragon? Not a nice one." and "say anything…". The player's own line reads as a second thing the child or the baker says, at the moment meant to show that it is his.

**Proof (first reader).** after-844-lamp-house.jpg 11, 12, 17 and 18. In 13 and 19 it still stands over the child and touches the baker's hair.

src/kit/say-line.ts takes the cheapest of six places, and the first is up and to the right of his chest, which is where the child stands in this shot. FW1's addition (src/hud-world.ts:417) keeps it off the child's body only from 1.35 m down (`q.y + 1.35`). The air over the child's head costs nothing, so the line sits exactly there.

**Where.** `src/hud-world.ts` line 417

**Smallest mend (first reader).** In that box take the air over the child as well: `q.y + 2.3` in place of `q.y + 1.35` for `hi`, keeping the width as it is now (it is reckoned from the height, so divide it again). The place low on his other side then wins, as at 1920.

**Second reader.** after-844-lamp-house 11, 12, 17 and 18 show 'say anything…' directly under the request, above the child, reaching the baker's hair. In the third 844 run (after-844-dragon 05) it took the low left place. In say-line.ts the first spot is up and right of the chest and costs 0. The FW1 box in sayGround.rects starts at q.y + 1.35, so the air over the child is free. A thread of light does tie the strip to Zip's chest, and it is dark where the town's lines are green, so 'might notice' is the right weight.

**Mend after the second reading.** Keep the present body box and push a second one for the air over the child (from q.y + 1.35 to q.y + 2.3, same px width, also counted three times). That avoids re-reckoning the width. Then look at 844 whether the low left place wins; the running game must show that.

## WORDS-7: The town starts "The usual." while the player has his line open for his second word, so it lies over Zip's own line

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** The first word has been judged (about 23 s). The player opens his line for a second word and sends it at about 30 s. The stall keeper starts "The usual." as he types.

**What the player meets.** A stranger's line in the picture just as the player says his own second idea, then two lines at once for about .8 s: "The usual." drying and "A dragon. It asked me if I'm real." being written. This is inside the first 40 s, where the brief wants one voice.

**Proof (first reader).** house.txt in runs-log.txt: 28.9 line open; 29.7 turn make-usual; 30.4 "The usual."; 30.5 sent; 32.1 both lines in the air; 32.9 only Zip's.

`holds` (first-ask.ts:159) ends 4 s after the judging picture, or when the stage becomes 'over'. town-life.ts:293 then asks who.due() with no look at whether his line is open: it checks only `waiting`, `lines`, `ask` and `barking`.

Other ways two lines can stand together in the first minute, all of the same kind (one drying as the next begins):
- Zip's line and the child's verdict on a second thing: 36.5 s in the same run, about .6 s.
- The request and Zip's own line, when a word is sent before the request has dried. The scene quiets the child at the first letter in stage 'line', and .1 s of overlap was logged at 13.5 s in silent.txt.
- An empty Enter more than .9 s after the scene opened the line, while the request still stands: "I said nothing. Nothing happened. Fair." over it (dream.ts `gaveAt`).

**Where.** `src/run/first-ask.ts` line 159

**Smallest mend (first reader).** Let the town hold while his line is open in the first minute: in `holds` add `|| (now < A.last && !!o.line()?.isOpen)`.

**Second reader.** house.txt shows it: line open 28.9, turn make-usual 29.7, 'The usual.' 30.4, word sent 30.5, both lines in the air at 32.1, only Zip's at 32.9. `holds` ends judgeAt + 4.2 + 4, about 28.5 s. town-life.ts then calls who.due when nothing is waiting, no lines run and the guide is not barking, with no look at his open line. The overlap is a line drying while the next is written, under a second, so 'might notice' is right.

**Mend after the second reading.** The proposed mend works: `|| (now < A.last && !!o.line()?.isOpen)` in `holds`. The line opened at 28.9, before the turn at 29.7, so it would have been held. Once he sends, the made thing waiting for its answer and Zip's own bark keep due() back. It does not cover a turn already begun when he opens the line.

## WORDS-8: At 844x390 the dragon is cut off by the top of the picture while the child judges it

**Severity:** might notice. **Second reader:** confirmed.

**When it happens.** "dragon" is the first word at 844x390 and the child says "…He's nice." in the judging picture.

**What the player meets.** The child, Zip and the words are there, but of the dragon only the underside and tail show at the top edge, in the dark tree. The verdict is on something hardly seen. At 1920 it is whole, dark red and teal against the dark trunk.

**Proof (first reader).** quality/fw1/verdicts-844.jpg, d-dragon 027 and 031. In verdicts-1920.jpg, d-dragon 039 and 043, it is whole.

seeBoth (first-ask.ts:72-86) weighs angles in the plan only and never the height. aim() (first-ask.ts:68) lifts the look by at most .7 m, from `t.y`, and t is `mid`. `mid` is set when the thing is made, still low, and follows it only after the first shot has let go (first-ask.ts:116, and `mid.lerp` in case 'made'), so it lags behind a dragon that is rising. inPicture(), which does test the height, is asked only when no shot is already on.

The verdict itself stood by the child, over nobody else, in all six runs.

**Where.** `src/run/first-ask.ts` line 68

**Smallest mend (first reader).** Take the height from the thing itself and let the lift go further: in aim() use `thing?.().y ?? t.y` in place of `t.y`, eased as it is now, with the cap at about 1.2. Look at the dragon at 844 again; the child must stay in the lower part.

**Second reader.** verdicts-844 d-dragon 027 and 031 show only the underside and wings at the top edge while '…He's nice.' stands by the child. In verdicts-1920 039 and 043 the dragon is whole. In first-ask.ts seeBoth uses only x and z, and aim() lifts the look from z.y + 1.05 by at most .7, so at most to the lens's own height of 1.75 m: the lens never looks up. `mid` also lags, since it follows only once makingShot has ended. inPicture is asked only when no shot is on.

**Mend after the second reading.** The cap is the main fault, more than the lag: `t.y` at about 2.55 m over his feet already reaches .7, so using the thing's own height without raising the cap changes little. Raise the cap to about 1.2 first and look at 844. If the child then sits too low, raise `back` in seeBoth for a thing that is high instead of tilting further.

## Read and found sound

Read from code only; nothing was run.

STAGES. Each stage has a way on by time, by the player, or by Mira. The one stage without a clock is 'line', and Mira's floor ends it.
- 'comes' falls back to 'waits' if he walks on, and 60 s ends both.
- 'made' ends after at most 14 s without an answer.
- 'judged' ends when the want closes (the town lets it go after 40 s idle) or when Mira has the floor.
- The held answer (answerWhen) is let through 8 s after the making at the latest.

WORDS. A blocked or empty word, or one that makes nothing, leaves the stage at 'line'. The line is then shut and the opening sign does come there. Enter or a tap before the child asks works, and that opening is counted. A word said while the child still runs is made and then judged. The empty Enter in the 0.9 s after the scene opens the line is dropped and the line stays open.

MIRA. She always comes.
- Never says a word: by lull if he stands still, or from 84 s if he keeps walking.
- Makes things: 'latest' ignores typing and a busy town; it only waits until 40 s after his FIRST making, and that date is set once.
- Says her name: at once.

WARDEN. His rule in the clock is unchanged: he needs a making or typed letters under her last line. That is why STUCK-1 matters.

LATER STARTS AND RESUME. run=warden, run=wall, run=gate and Continue do not build the scene. window.__vlFirstAsk is then absent, so the line opens on its old timer, the town is not held, the drifting letters stay at full strength and sending counts as learned in the old way. The stage is not saved: Continue gives the old opening behaviour, never a shut line. A resumed morning uses the 150 s limit and no 40 s wait. Film skipped by address: the scene runs from 1.5 s. Back to safe ground: he is moved and the child comes after him.

ask=0. The line timer, signs, words on offer, microphone mark, the length of the making shot, the crowd and Mira's times are all behind the switch. Two looks are not: the brush stroke behind 'say anything...', and the court child's colours and size. With the film and ask=0, two children in the same colours can be in the court for a while.

TOUCH. A tap within 38 px of his chest opens the line, and dream.ts stops that event from going on to the walk, the view or a person. The scene's own listeners only note it, and a tap that does not move is not a drag. The painted thumb waits for the child's wave and then comes.

DEPENDENCY ON ANOTHER BUILDER'S UNLANDED FILE. src/run/first-ask.ts line 13 imports ownFov from src/kit/own-lens.ts, which is untracked and ST1's; first-run.ts imports shotFov from it. FW1 does not build unless that file lands with it. The one-line `judging` test the builder asked for in play-rides.ts is already in the working copy (line 99).

All of this is from reading the code; nothing was run.

WHITE PICTURE AT `run=gate`: the change cannot be its cause; the white is the Gate's own. `start('gate')` calls `toGate()` after 1 s, or later while the Gate's face loads (first-run.ts:350). `toGate()` sets a white veil at +.9 s that takes 1.5 s to fill (run/gate.ts:77; `cross.at .9`, `white 1.5`). It lifts only after the walk begins at +2.5 s, and waits up to 8 s more for the face. So the picture is fully white from about 3.4 s, and 3.5 s falls inside it. On this start `asks` is false: there is no FirstAsk, no page, no lens, and `airAsks` stays at letters 1 and gust 0. A still with `ask=0` at the same moment should be white too.

GLOBALS:
- `window.__vlFirstAsk` is the only new window global. Its readers are hand-signs, hud-world (thumb, the child's box, line placing), play-guesses, dream (microphone mark, `gaveAt`), play.ts (`judging`) and play-rides (`judging`). Each uses `?.` or `=== false` / `=== undefined` safely, and behaves as before when it is absent (`ask=0`, later starts, Continue).
- It is never cleared. After the scene, `first` cannot stay true into later parts: only the player's own making brings the Warden, and a spoken word clears it. The harm of its staying `on` is LATER-1 and LATER-2.
- `__vlSigns.lookNow` and `__vlDream.handOpens` are new members on globals that already existed. `airAsks` is a module value, reset by `end()`.

SAY-LINE: only the brush behind "say anything…" and its full brightness changed, wherever that hint shows. Canvas state is saved and restored. Empty sends are ignored only within .9 s of the game opening the line before anything has been said.

DREAM-AIR: the unmarked shader line multiplies only the drifting letters' alpha by `uLetters`, which is 1 whenever no asking runs. The push is zero without a gust.

WHO ANSWERS / TOWN: `holding`, `tellsWhen` and `staged` do nothing without the scene; `answerWhen` is true once it is over; `stop()` clears them. A dragon request the scene never made may still be made by the town.

FIRST MAKING'S SHOT: a shot of a made thing exists only for the first making. The 3 s length applies only while `judging`; a first making after the scene is over keeps 5.8 s. The shots at the wall and the seal do not read it.

THE CHILD: seed 115 is used only by the court's child. The film's child is hidden with the film's cast at the hand-over, also when the film is skipped. With `ask=0` it walks off as before, so I found no second copy and no missing one. The child's new colours and size do show with `ask=0` and on later starts.

MORNING CLOCK: `run=warden` still calls him at 2 s. For somebody who makes his first thing by about 44 s, Mira's times are unchanged; the numbers that bring the Warden did not move. A resumed morning in which she has not come yet uses 150 s instead of 110 s as her latest moment, the same as a fresh one.

DEPENDS ON UNLANDED WORK: first-ask.ts imports `ownFov` and first-run.ts imports `shotFov` from src/kit/own-lens.ts (task ST1, still untracked), so that file must land with this. The line that holds back the ride's offer during the verdict is in RD1's unlanded src/city/play-rides.ts:99.

I read the diff, both new files and the working code round each change, then the builder's stills and run logs. I did not run the game. No run was made with a real finger, so what I say about touch comes from the code.

**Request**
- It is anchored to the child's own head, stands at least 5.4 s, and is quieted at the first letter in stage 'line'.
- It stayed inside the picture and off the stick at 844x390.
- With the child off screen or behind the lens, the line goes to the edge on the child's side.

**Voices**
- The baker's two lines and the request never overlap: the request waits for them.
- The child's first verdict waits for the first picture to let go, and is said by the child and nobody else.
- An Enter pressed within .9 s of the line opening by itself no longer says "I said nothing".

**Words on offer**
- There are three, alike, only until something has been said, then the old row returns.
- They keep inside the frame and right of the stick.
- With keys they wait 3.5 s; by touch they come at once and larger.

**The unmarked line in dream-air.ts**
- It multiplies the strength of the drifting letters only (`aKind > 1.5`) by `uLetters`. Petals and pollen are unchanged.
- It holds for every air built with this kit, but the value is 1 unless the first-minute scene is running, and `end()` sets it back to 1. With `ask=0`, a later start or a resumed game nothing changes.

**Hand signs**
- One at a time by construction, in the order walk, take or send, then open the line. The turning sign comes after "Don't turn round." or 60 s after the scene is over.
- The key, finger or pad picture follows the device in use. The mouse and Enter in the 844 stills are there because the test typed with keys.
- The painted thumb goes after 14 s or once he has walked and looked round, so with hands off it ends at about the time the line opens.
- The turning sign crosses the end of "Don't turn round." by about .5 s. The brief asks for that timing.

**Microphone mark**
- It is absent on the first line and back from the second. Tab held still listens.

**Dependence on unlanded work**
- src/run/first-ask.ts imports `ownFov` from src/kit/own-lens.ts, which is task ST1's file and is not in git yet. FW1 cannot land without it.

## 26 December 11:40: what was done with these (supervisor, from FW1's second report)

All twelve were taken by FW1 and are landing with this note. Seen running on the RTX, muted, at both sizes unless said: STUCK-1 = LATER-1 = WORDS-2 (a player who touches nothing: the line opens by itself and stays open through Mira's scene, the sign for opening it comes at 110 s, and playing on from there brought the Warden at 213.8 s and 226.3 s; run two builds before the last, not repeated); WORDS-1 ("dragon" and "red dragon" earn "...He's nice.", "scary dragon" earns "...Put him back."; the other fierce words, "tiny", bigger and many are by the data only); WORDS-3 (the request over the child alone, with a stroke to them); WORDS-4 and WORDS-5 (the three words in one row under the line on brushed strokes); WORDS-6 (the baker's early turn dropped); WORDS-7 (done); WORDS-8 (the dragon whole and against the water, framed again if the child is hidden; at 1920x1080 it is still small: ledger W1226-FW1-02); LATER-2 = STUCK-2 (the pad's X counts as having opened the line; by the code, no pad was tried). Later starts: the asking is built only where the address has none of `run`, `pf2`, `pf3`, `ag1`, `beat` or `bench`, and never on Continue. By reading only, older than this task: Mira's scene is still built on the `pf3=seal` start and may come there; the mend is one condition on `openWelcome` in `src/first-run.ts`.
