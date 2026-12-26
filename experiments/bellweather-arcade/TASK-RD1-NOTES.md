# RD1: ride it, climb it, cross it

Model: Claude Opus 5.6 (claude-opus-5-6). Started 23 December 2026, 18:50.
Order since 20:00 (the supervisor, from the lock-in board): 1 the wall ride's wiring, 2 one steered dragon, 3 his own bridge, 4 the rest.

## 25 December: a ride always sets him down (newest; task RD1; model claude-opus-5-6)

**Cause.** A mount going by itself to its landing place braked to a stop once within 1.8 m, or low, but set him down only if the point where it stopped counted as ground to land on; anywhere else it hung there for good.

**Mend.** `src/kit/mount-ride.ts`: the last stretch is one curve from where the mount is, at the speed it has, to the very spot, so it always arrives; it lifts over what stands in the way; the stick gives the ride back in the first 80 % of it (not when the game sends the mount). `src/city/ride-place.ts`: in the court it picks the nearest ground he can stand on with room; the step-off place needs .3 m of room round him, else the nearest standing ground.

**The wait before it lands by itself in the court stays 13 s without the stick** (1.5 s at the gap): long enough to let go and look round. Judged from stills and times, not by hand play.

Seconds of game time, from the end of steering to standing (probe `tools/probes/rd1-land.mjs`, build `b-085b011eae43`, RTX, look runs, muted):

| | before (JB1, `b-d5750b9608a1`, size not split) | 844x390 | 1920x1080 |
|---|---|---|---|
| gap, long kite, hands off | 18 in one run; still up after 40 in another | 3.4, 3.4, 3.4 | 3.6, 3.7, the third never flew (the probe's typed line stayed empty, cause unknown); repeated: 3.6, 3.4, 3.6 |
| court, dragon left alone | still up after 50 | 15.0 near, 16.4 far | 16.6 near, 19.1 far |
| court, held back | about 12 | 10.7 | 25.8 |
| court, steered for 40 s | not measured | still riding | still riding |

Held back was slow (25.8 s once): mended the same afternoon, next section. (The "seven knocks" first reported for that run were wrong: the same sound plays when the ride turns itself back.)

Offline (`_scratch_review/rd1/land/sim.mjs`, older height map, 60 flights over the gap and 34 in the court, all mounts): every ride lands on ground he can stand on; before, 16 to 43 of 60 and 9 to 22 of 34 never did, by mount.

Stills: `_scratch_review/rd1/land-844x390/`, `land-1920x1080/`, `land-1920x1080-b/`. The files before the mend: `_scratch_review/rd1/land/orig/`.

## 25 December, 17:35: getting on is his own act (task RD1)

**Cause of the unasked ride.** `tickKneel` in `ride-place.ts` (mine) brought a hanging mount down in front of him as he walked toward it, and walking on got him on; `play.ts` did the same for whatever hung low. His say line was refused by `dream.ts` line 117 and by the `free` test in `main.ts` line 1166.

**Mend.** `tickOffer`: the nearest mount at rest, within about 3 m, shows the pool's touch ring (E, or a finger's tap); only that, or his word, gets him on. What hangs low goes up as he comes near. In a court ride his line opens and the mount glides while he writes. A large mount rests past the court's edge, and `tickSight` leaves it alone (`rests`).

Seen at 1920x1080 (build `b-c99983599541`, RTX, look run): 14.2 game seconds of walking into the kite, 0.13 m at the nearest, no ride; E gets him on; the line opens on its back; the dragon rests 4.3 to 4.7 m up, off the court, 2 to 14 s after.

Seen at 844x390 too (18:17): 14.1 s of walking into it, 0.01 m at the nearest, no ride; a finger's tap on the ring gets him on; the line opens on its back; the dragon rests 4.2 to 4.7 m up, off the court. Before, same sources: at 1920x1080 a ride began after 1.5 s and carried him 17.8 s, Enter refused; at 844x390 no ride began in that run, but the kite came down and hung between the lens and Zip for the rest of the 14 s (`walkbefore-844x390/walk/s-01-…png`): the picture of V2-21. The ring showed the letter E at 844 because the probe had used keys; its look for a finger was not seen.

Open: a thing said from its back can land off the court. V2-21 (the kite before the lens as he meets the old man) is probably the same cause; not seen. Probe: `tools/probes/rd1-walkin.mjs`. Stills: `_scratch_review/rd1/walkafter-<size>/`, `walkbefore-<size>/`.

## 25 December, 15:35: held back, it goes down (task RD1)

**Cause.** Holding back aimed at no ground. The mount flew on at full pace; low over a place nobody can stand on it turned for one fixed point (where he got on), whatever stood between, crossed good ground too fast to stop, and did it again from the other side.

**Mend.** Held back for .35 s near the ground, up to 1.6 s high up (a shorter pull stays a swoop), it picks the nearest ground he can stand on, a little farther if that has open sky over it, and goes down there. Pushing on, a hard turn, or letting go early gives the ride back.

Game seconds from holding back to standing (same build `b-6452da5b397e`, only the two files swapped; RTX, look runs, one run each; the starts differ a little between runs):

| | 844x390 before | after | 1920x1080 before | after |
|---|---|---|---|---|
| near | 15.2 | 3.4 | 2.1 | 3.2 |
| far out | 8.8 | 8.8 | 7.6 | 7.5 |
| off to the side | 41.5 | 9.2 | 14.1 | 9.4 |

Offline (`_scratch_review/rd1/land2/back.mjs`, 56 dragon rides): never down 7, now 0; median 11.0, now 3.9; longest 48.7, now 9.0.

**The dragon's resting place is not mended.** A perch past the court's edge was tried (`land2/ride-place-with-perch.ts`): it set off for it, but 5 to 8 s later it was elsewhere, about 2 m up, in 3 of 4 perched rides over or right by the court. Likely mover, not proven: `tickSight` in `src/city/play.ts`, which sends what covers the view to a new place through `settleAt`. Taken out before saving.

Stills: `_scratch_review/rd1/pullafter-<size>/`, `pullbefore-<size>/`. Not run again after this change: the gap, steering for 40 s.

## Midnight, 23 to 24 December (the supervisor's pass-ons)
- **Script on today's src:** `python tools/probes/rd1-split-wire.py <src> [wall] [rides] --check` looks for every place and writes nothing; it may be pointed at the checkout. `wall` and then `rides` works as two calls (before tonight the second call did nothing and said "wired already").
- **Rail:** my three lines are out; PB1 and TN1 own it. JB1: the `rd1` entry in `jb1-glue.py` names those lines and would stop now; `rd1-split` without the glue is right.
- **C1, the weak span:** PB1's `pb1-wire-split.py` adds `$.way.fresh(...)` to my line itself. My text there is unchanged, so RD1 first, then PB1.
- **D3:** with SY1 first, SY1's line stays whole and my `Object.assign` goes on the next line. With mine first the text is as before, so JB1's glue still fits.
- **PB1's `also`:** the two texts in `src/city/ride-place.ts` that it hangs on are unchanged.
- **Floors:** `src/facade.ts` gets `addExtraFloor(test)`, which gives back its own remover. `setExtraFloor` stays for the one who calls it now (`src/main.ts`). My bridge uses the new one.

### For JG1
`window.__vlExtraFloor(x, z)` is set by my wire while a bridge of his lies there: its height in world metres (its sag included), null beside it and once the paper one has given way; undefined when there is no bridge. Not run yet.
The one line stands in `walk()` of `src/city/ride-place.ts`: while `window.__vlLeap.up` is true my file lifts him nowhere, lets go of a climb, and does not count him as standing on the bridge. When he comes down on the bridge its floor takes him again on the next step. Not run yet. If your leap lands him on a body of mine (a tower's top), I need `up` to turn false before my next `walk`.

### For HP1
- The floor: `addExtraFloor((x, z) => high.ground.top(x, z, y) !== null)`; keep what it gives back.
- The second landing spot is NOT built. It needs more than a rectangle: a mount knows one ground height, from where it lands to where he gets on again. I build it when your stone is in the joined copy and I can try it: `MOUNT_DECKS` in `src/worlds/first-words-rides.ts`, round HP1's floor at (12.3, 5.95, -1.75); the stone starts at x 7.6 now (HP1's Round 2: read `HIGH_FORM` again when building; my older numbers, x 10.75 to 12.75, are out of date). Until then a dragon held back over the stone carries him on to the court. The stone is not in my height map either: until the map is made again a mount can fly through it.

### AS1's third boat
Nothing to change in my files: the seat is read from the model's `Seat`, and I name no moving part. `Stand` is LW1's. The moving names are AS1's `MADE_MOVES`. To look at: with wings the boat is wider, so the lens stands farther off.

### Shots for the joined run (both sizes; `rd1-look.mjs` and `rd1-wall.mjs` do all of it with `--root <joined build>/out`)
My own two filmed looks (844x390, 1920x1080) were stopped at midnight: one ticket a lane, and it goes to the wall.
1. `film=0&zip=v5`, `rd1-look.mjs --only dragon`: made, on its back, a turn low, climbing, a turn high, let go, the swoop, skimming, off it.
2. The same with `--only kite,boat`, then `tower,wall`: a turn on each; up the tower, on top, off the edge; stopped by the wall.
3. `film=0&zip=v5&pf3=gap`, `--only gap`: the paper bridge lies, sags, folds, hangs; the bridge lies, halfway over, across.
4. `film=0&zip=v5&run=wall`, `rd1-wall.mjs --word "red kite" --steer 1`: the thing waiting over the edge, it comes under him, high on the wall, the rest, set down, the Gate.

## One step when the split is in the checkout
`python tools/probes/rd1-split-wire.py <copy>/src [wall] [rides]` holds every line, for the split files. All its places were found in SP1's
`day-27a6779/committed-new` (23 Dec, 20:25). It refuses to write outside `_scratch_review`; if one place is missing it writes nothing and names it.
`rd1-build.sh` notices the split by itself; before the landing: `SPLIT=<folder with the split src> bash tools/probes/rd1-build.sh`.
`rd1-wire.py` is the same for the unsplit files (rides only) and is dead after the landing.

## 1. The wall of water in the story
New: `src/run/wall-way.ts` (until the split is in the checkout it is kept as `tools/probes/rd1-files/wall-way.ts`; the script puts it in the copy; at the landing move it to `src/run/`), `src/worlds/first-words-wall-way.ts` (all numbers). LW1's files are untouched. Probe: `tools/probes/rd1-wall.mjs`; test address `film=0&run=wall`.
- The seal gives, the ride's things are built behind the wide shot. What he says after his voice is back goes out over the edge by itself, 6.2 s after it was
  made, and waits there with the wall behind it (one wide shot, left at his first steps). He walks to it; it comes under him; LW1's ride begins.
- Nothing said for 20 s: the last thing he ever made goes out. Nobody walks to it for 15 s: his own feet take him. He never made a thing: the Gate as before.
- He says something newer while it waits: that goes instead, the first comes back.
- The Gate waits while any of this goes on (`wallHolds`), and comes 1.1 s after he is down.
- LW1-R1: no `holdPlayer()`; `move()` returns before the keys are cleared. R4: his own ride sets him down first. R5, R10, R11, R13 done. R6: through `story.interrupt()`, which the menu already calls before it places him, so main.ts needs one line, not two.
- LW1-D3: the cause is not proven; read from the code, several places could have written its place (the growing block, the lens's clearing, the float's lifting, the gusts). `takeThing` takes the thing out of the play's
  lists altogether, so nothing writes it; `giveBack` puts it back with its own movement and its home where it stands.
- LW1-D8, measured with the seal shut and open (Intel, 23 Dec): shut, the stone ends between z -53.5 and -54.5. Open, there is a floor to stand on all the way at x 2.5 from z -50 to -60 (a dip of 0.14 m at -54). He lands at z -53.2 on stone at .12 either way. At x 3.4 the walk stops being walkable at z -54: the ride may start there, nobody can stay there.
- None of this has run in the game yet: it type-checks on SP1's split and is built. The first run is queued (`_scratch_review/rd1/w1.log`).

## The dragon, first time in the game (Intel, unsplit build, `_scratch_review/rd1/l1.log`)
- Said, "ride", he is on it, and the stick has it: off at once, 10 m up in 2.5 s, 8 to 9 m/s, leaning 50 to 60 degrees in full turns, dropping at 14 m/s when held back.
- RD1-D1 (mended in `src/kit/mount-ride.ts`, waits for the next run): held forward into a corner of its sky it stood there pushing at nothing. Now the nearer the end is and the straighter it heads for it, the more it comes round by itself.
- RD1-D2 (mended, waits for the next run): held back over the drop it hung in the air at 0.2 m/s and never set him down. Now it carries him low to where he can stand, and goes down there.
- RD1-D3 (mended before this run was built, checked in the sim): a mount that came down never finished coming down.
- The height map of the court and its trees is made from that run and is in `src/worlds/first-words-sky-room.ts` (AS1-D3: the crown is in it, so mount and lens keep out of it).
- RD1-D4 (mended in `src/city/ride-place.ts`, waits for a run): after the paper bridge he stood 1.2 m under the stone. `groundY()` in `src/main.ts` is not the ground but his feet's height, it moves with every `lift`; my file now keeps the height from before any lift.
- RD1-D5 (QM1's core, not looked at in the game): `src/city/play.ts` does `o.lift(g())` when he steps off a block, with the same `g()`, so it may leave him at the block's height. A question, not a proven fault.
- The paper bridge: lay down, he walked on to it, it sank .8 m at a third and 1.4 m at half, gave way there and brought him back to his bank. "bridge" after it counted as the answer, but that run ended before it lay open (the game's clock hardly moved for 7 s, cause unknown), so walking over is not tested.
- The tower, the steps and the wall are not tested: he never got off, because of RD1-D2.

## Lines for the core (exact text: the swap of the same name in `rd1-split-wire.py`)
| file | whose | what |
|---|---|---|
| `src/main.ts`, `move()` | **FT1** | first statement: `if(story?.wallRiding){walkTarget=null;walkMark.visible=false;guideTargetT=null;contact.visible=false;moveAmount=0;return}` (before the `ridePos` line, so before the keys are cleared) |
| `src/main.ts`, 1083 and 1109 | **FT1** | the stick named once: `const rideInput=()=>({x:...,y:...});` before `const story=`; the story's `input:rideInput`; the play's `ride:(p,y,l=0)=>{...},input:rideInput` (the lean, and his seat in the same frame) |
| `src/story.ts` | SV1 | into `buildFirstRun({...})`: `input: o.input, reduced: o.reduced, warm: o.warm`; `get wallRiding()`; first in `interrupt()`: `run?.leaveWall();` |
| `src/first-run.ts` (the core) | whoever holds it | import, `expose<RunWall>`, `frozen`, `wallRiding`, `leaveWall`, `shot`, the seal's opening, the Gate's wait, the tick, the shortcut `run=wall` |
| `src/run/run-ctx.ts` | no owner | the type, three options |
| `src/city/play.ts` (the core) | QM1 | `newestThing`, `takeThing` in the api; the types of `ride` and `input`; its parts, its time, his feet, the lens; `rides` in the api |
| `src/dream/dream.ts` | QM2 | `ride` with a lean, `input` handed on |
| `src/city/play-making.ts` | SY1 | `weak`, `material` on the made thing |
| `src/city/play-problems.ts` | PB1 | a weak span still lies down; his line comes halfway over; `crossGap(t, how, line)` |
| `src/city/play-loss.ts` | its owner | `$.ridePlace.abort()` where a ride is cut short (two places) |
| the rail (`src/facade.ts`, `src/worlds/first-words-court-kit.ts`) | WL1, then WL2 | the opening x 1.2 to 3.8 |

## For SD1 (which flag says he is riding)
- The rides of the court: `__vlPlay.riding`. It stays true for the whole of a steered ride too (`rides.riding` is the same ride seen from my side): nothing to change.
- The wall of water is not the play's ride, so `__vlPlay.riding` is false there. `src/city/living-sounds.ts` line 80, one line: `const carried = !!P?.riding || !!(window as any).__vlRun?.wall?.riding || !!P?.hopping || ...`

## Who waits on this
JB1: `rd1-split-wire.py <copy>/src` (wall and rides). HP1: standing heights, a `MOUNT_LAND` spot outside the court. FT1: the stick lines, landing with the types in `dream.ts` (QM2).

## For PB1
- Nothing of mine opens the dark or the door: no ride, climb or crossing counts on "bell" or on a ringing thing.
- Your replacement for `tools/wholerun.mjs` (walk to the star's bud, back, say "star") is taken as written. It goes in with my own turn at that file, after the split, and only together with your first part.
- "bridge" at the gap stays, but he is no longer carried: the run must walk from (2.5, -12) to (2.5, -20) after the bridge lies down. I write that line.
- The rail: we open the same stretch, x 1.2 to 3.8. `rd1-split-wire.py` now leaves it alone where your script has opened it, so run yours first in a joined copy (JB1). Our two scripts have not been run on one copy yet: both change the "refuse" line in `play-problems.ts`.
- Any five letters at the gap still cross, by the hop that plays itself: mine does not change that.

## For LW1 (nothing here stops the wiring)
- The lines for the surfing clips (LW1-R19, in ZM1's notes) are not in `wall-ride.ts`; I load `zipRide` with `acting` already.
- He stands stiffly on the way back to the walk (the board: "stiffly at the end of the wall ride"): `act(null)` from the rest on.

## Done otherwise
- `src/kit/mount-ride.ts`, `src/kit/thing-body.ts`, `src/worlds/first-words-rides.ts`, `src/worlds/first-words-sky-room.ts` (made by `rd1-logic.mjs --room`), `src/city/ride-place.ts`.
- `tools/probes/rd1-build.sh`, `rd1-sim.mjs` (no window), `rd1-logic.mjs` (Intel), `rd1-look.mjs` (RTX), `lib/rd1-page.mjs`. Build copy: `_scratch_review/rd1/game-a`. `?rides=0`: the rides as before.
- 20:14, from the sim: a mount that came down never finished coming down (its last metre began again every step). Mended.

## For ZP1 (the moment, the feeling)
Getting on: a held breath, then a grin. The first bank: both hands tight, delight. The top of a tower: he goes quiet and looks far. The bridge that sags: looks at his feet, then very still.
The edge by the seal, as his own word waits out there: he cannot believe it is his. `MountSit` is asked for when it exists; until then `CrouchIdle`.

## A jump and a glide (JG1)
Off a flying mount: he drops from up to 16 m; a glide makes that a way to land. Off a tower: a fall today (he lands on his feet); a glide would carry him over the rail.
Over the gap: about 6 m of glide makes his bridge needless. The wall's edge: a leap toward the waiting thing should count as walking to it (`wall-way.ts`, `near`).
The leap is off while `rides.riding`, `rides.foot.state !== 'foot'` or `wallRiding`.

## The wall of water, looked at (24 Dec 01:48, task RD1)
Run w1: RTX, 844x390, older split build (split-try), "red kite", steered. ALL OK; stills in _scratch_review/rd1/w1.
Game seconds: words back 2.9, waits 9.6, comes 15.1, rides 15.8, touch 19.8, carves 21.3 and 25.2, rest 31.6, set down 44.2, Gate 45.3.
The kite, the water, the lean, the rest and the landing all read in the stills. Motion and sound not judged (stills only).
Open: at 2.9 s Enter did not open the say line ("a near shot (run: after) has the camera"), so the probe sent the word straight to the game.
A player's own typing at that moment is NOT shown to work. When the line does open there is not known.

## The logic run l2, read (24 Dec 02:46, task RD1; Intel, Low, build4 b-c3ef42ce8085 = the ride mends, not the midnight changes)
Worked: dragon flown by stick, let go, held back, "turned back" twice, settled in the court at (0.2, 6.6) on walkable stone after 9 s, and he walked on (RD1-D2, D3 seen in the game).
Worked: paper bridge lay down, sank, gave way at half; he came back at y 0.13, not under the stone (RD1-D4 seen in the game).
Worked: the wall held him about 2.5 s of pushing, then he took hold and went over; the tower (4 m) climbed, stood on, dropped from.
Not shown: walking the ordinary bridge; the steps (he never reached them: a planter was in the way); RD1-D1 in the game.
RD1-D6 (open, cause unknown): about 1.4 s after "bridge" (game 25.24) and "steps" (57.46) no frame came for a long while: 12.2 s at the steps, from the bridge to the end of the run (30 s and more).
  The page still answered the probe, no game script ran and no shader was built just before. l1 had it at the bridge too. Not seen at the paper bridge, wall or tower, nor in w1 on the RTX (none of these words were said there).
RD1-D7 (mended in src/kit/mount-ride.ts, sims only): a mount that set out where its body does not fit could never leave (dragon at (4.2, -1.6): moved 0.2 m in 60 s).
  Now it may leave. Sims: dragon 0.2 -> 37.6 m, boat 0.1 -> 34.6 m, dog 0.2 -> 14.1 m; ends of the sky unchanged. Before: _scratch_review/rd1/mount-ride-before-caught.ts.
  Its share of the table's "inside" column: that column was mostly runs begun in a shut place. Read the column again after the next table run.
Left: moon, one wild run of five, 10 % of a minute with its top in stone overhead (3.3 s at the longest). All flyers clip an edge 0.1-2.7 % of the time.
Table: _scratch_review/rd1/l2/table.json (18 words: size, seat, picture share).

## The supervisor's decision on the wall way, and the review's rows (24 Dec, after 03:00; task RD1; model claude-opus-5-6)
Written, type-checked ("tsc 0", types5.log) and built (_scratch_review/rd1/game-a, b-a059544bb2d2). NOT yet seen in the game: log st1.log, ends "ALL OK" or "WRONG: n".
- JB1-D11, R1: no walk by his own feet, no last thing sent out by the clock. Only a word said since his voice came back sends a thing out; only the stick pushed toward it, within 4.3 m, gets him on.
- R8: nothing goes out, cuts or takes him while his say line is open.
- While it waits: it sways, tugs toward the wall every 6.5 s, turns to face him. After 60 s of nothing it comes a little way in to him every 15 s and Zip wonders at it. No line, no card.
- He has said nothing and walks on past z -55.2: the Gate comes there by its own rule, as before (my choice: else he would stand at a dead end).
- R9: the quiet shot comes once, never over an open line, and gives way to Enter or a tap on his chest at once. Lines for first-run.ts and dream.ts are in the wire's `wall` part.
- R2: a steered ride begins only in the court; elsewhere the play's own loop round him, as today.
- R3: what carries him is gone: he comes down where he is, not at 0, 0, 0.
- R4: his bridge is never the thing the limit clears away. R10: it is never lent to the wall.
- R7: the menu's way back starts the Gate's wait afresh. R6: the comment names the right tool. R5 (a new bridge takes the floor for a second): left.
- `know:` is probe-only: rd1-split-wire.py --land leaves it out. The landing lines are made with --land.
- The shortcut run=wall now starts him at (.6, -44.6), where the duel leaves him; (2.5, -50.6) hid JB1-D11.
RD1-D6, without a window: l2's timeline also has stops of 14.2 s (page 72.1, before his line was even opened, nothing made yet) and 10.2 s (page 50.8, at the start), each with no long work on the page or in the shaders it timed.
  So the stops are not tied to "bridge" and "steps". The shaders for "steps" were built 1.5 s before its stop, and wall and tower built as many without one. It looks like the browser or the busy chip, not proven.

## Shots for JB1's next joined walk (task RD1, 24 Dec, for the wall decision; both sizes where the walk does both)
The walk has to start from the duel's end (.6, -44.6), not (2.5, -50.6).
1. After the seal's own picture: one Enter. Is the line open? Note the game time since the seal gave.
2. Say "red kite" by keys. Still as it goes out; still 4 s later as it waits. Can one see it against the red roofs? (the review: a thin red shape)
3. Hands off for 70 s. Stills at 10 s and as it leans in to him (log word `restless`). His place must not change.
4. To it by the stick, along the narrowing stone. Note any place he sticks. Still as it comes under him.
5. Over the edge, the touch, a hard lean, high on the wall, at rest, set down, the Gate. Film if the walk films.
6. In the court: "dragon", ride by stick: getting on, a bank, a dive, held back to land, off. Film.
7. "bridge" at the gap, walked: at the near end, halfway, across. Then "steps": walked up. Do frames keep coming (RD1-D6)?
8. By the seal: "dragon", then "ride" within 5 s: the old loop round him; he stays there.

## The code review's rows (task RD1, 25 Dec, evening): A-01, C-01, C-03, C-05, C-06
- Riding is no longer shut for good: `endRide` only ends the ride he is on. Whether a ride may begin is asked each time (`courtHis`, play-rides.ts): not from the first step to the Gate until he stands in the court again, not on the wall, not in a scene, not while paused.
- `handTouchMark()` (ride-place.ts): the ring with E, the pad's button (HAND_SIGNS.take) or a finger's ring. A quick press on the ring over the thumb stick's corner counts as a tap.
- `rides.rider`: where he is while a mount carries him, for the high bell (court-place.ts needs one line, HP1).
- Probe: `node tools/lock.mjs logic RD1 -- node tools/probes/rd1-again.mjs --root <build>/out --out <folder> [--only home,shut,pause,pad,stick,bell]` (home first: the Gate, the credits, then the rest in the free court). Builds b-34702ae20b38; logs `_scratch_review/rd1/again2.log`, `again3.log`. In again2 the pad line is WRONG by the probe's fault (a stick counts only after it was seen at rest); again3 has it right.
- C-06: the bell's line is in court-place.ts since 19:25 (HP1 not at work).
- RD1-D8, mended 25 Dec, evening (below). What it was: the height map (first-words-sky-room.ts) has two faults. It was drawn before the high stone stood, and my script read the look from under mirrored in x (every ceiling stood on the wrong side of x 3.9: with the layer turned round 236 of 236 undersides have a top over them, as stored 42). The read is mended in `tools/probes/lib/rd1-page.mjs`. The new map is `_scratch_review/rd1/map/room.txt` (493 of 493 right), NOT in the game.
  Sims of 24 rides steered at the bell (`_scratch_review/rd1/rev/bell2.mjs` from the court, `bell3.mjs` from the east): kite through the bell, old map 4 and 1, new map 0 and 4; through the stone, old 17 and 2, new 6 and 6. In the game (again4.log): old map rang 3 times and passed through the stone; the one flight on the new map was carried over the tree and came down, so it says nothing about the bell.
- Not run: the time between the wall and the Gate; the tap in the stick's corner.

## The new height map and the bell (task RD1, 25 Dec, evening; RD1-D8, build b-eb6d52301dcb)
- The map is drawn anew with the mended read and without the high stone (465 of 465 undersides right). The stone comes from HIGH_FORM (`stoneRoom`, ride-place.ts), so it moves when the form does.
- The bell: `MOUNT_NEAR` (first-words-rides.ts): where, how high, from how far one who heads for it is drawn, where only the rider's width has to clear. `Room.near` in kit/mount-ride.ts does the drawing; steering away undoes it.
- Sims, 48 rides: `_scratch_review/rd1/near/sim.mjs map2/room.txt`; coming down: `rev/back-2.mjs`. Kite rings in 47 from the court and 47 from the east (old map 8 and 1); inside the stone 11 frames in 8 rides and none (old 395 and 232 frames, every ride).
- Game, logic lane: again5.log. Look runs with stills: `rd1-round.mjs`, round-1920x1080, round-844x390.
- Open: slow things (moon, cloud, balloon) hardly ever reach the bell (0 of 96; on the old map moon 11 and 6 of 48). A dragon rings in about two of three. With `rd1-logic.mjs --room` the map is written into the checkout.

## Getting off a ride (task RD1, 26 Dec, after the outside tester got stuck on the dragon; model claude-opus-5-6)
- E, the pad's button or a tap on the sign brings him down (`askDown`, ride-place.ts; `bringDown`, kit/mount-ride.ts): it turns and drops at once, the stick does not call it back. With the say line open E is a letter. Held back low still lands.
- The sign: the boarding mark with an arrow under it, to his right on the mount (`placeSign`). Shown for the first 7 s, when the stick rests 2.5 s, after a key or tap that does nothing (Space), and every 22 s to one who steers on. Data: `RIDE_SIGN`, first-words-rides.ts. On the way over the gap too since the readers' rows (below): it ends by itself only with the hands off.
- "Back to safe ground": `safeSpot` in src/run/resume.ts lets go of a ride (`rides.leave`). A way over the gap still answers 'stay'.
- Found on the way: (a) a step outside the landing area (z < -11) E began the play's own loop of about 9 s, which nobody steers and no key ended: the steered ride now begins up to 1.5 m outside, and the loop has the sign, E and the menu too. (b) He could be set down in a pocket behind the planters at about (-7, 7.5) with no way out on foot: only ground joined to the open middle counts now (`link`, read once per ride). (c) A mount could wait behind the rail where he could not call it: `perch` asks for reachable ground, and a small one waits beside him (`beside`).
- Space on a ride: does nothing itself; the sign answers.
- Sim: `node down/sim.mjs` in _scratch_review/rd1 (82 rides a kind, the stick still pushed): every one came down on good ground; median 2.9 to 5.0 s in the air, longest 7.2 s.
- Game: `tools/probes/rd1-down.mjs` (`--loop [--menu]`: the loop by the seal). Logs and stills _scratch_review/rd1/down-*; chosen stills quality/rd1/.

### Getting off a ride: closing notes (26 Dec)
- Last build seen: b-84facc8d6f71, dragon, kite, boat, RTX look runs. 844x390 63 of 63; 1920x1080 62 of 63.
- The one miss ("and he walks", dragon, after the menu): Mira's welcome (`mira-welcome.ts` listen) opened his say line .7 s after he was put down, so the walking keys were written as letters. Not the ride's doing; not changed.
- Where the mount waits: 214 places tried, none out of his call.
- `play-rides.ts` and its ST4 lines (RING-1, 2, 4, 5, STONE-2) changed after that build. tsc is 0 on both together; the two have not been seen together.
- At 844x390 the picture, sign included, is still soft half a second after boarding.

## The readers' rows over the way off a ride (task RD1, 26 Dec, morning; qa/reviews/review-RD1-2.md; model claude-opus-5-6)
- HANDS-1: while he is carried a press on the picture counts only as a tap (let go within .35 s and 12 px: `onTap`). Where it went down, and whether the sign was up then, is asked at the pointerdown. A drag steers, wherever it begins, and lights nothing.
- TRAP-1: `mayAsk` no longer refuses the way over the gap; `askDown` brings him to the far side there. The menu's way back still answers 'stay' on that ride.
- HANDS-2: `setDownT` in play-rides.ts: the thing the loop has just set him down from is not offered for 1.5 s.
- HANDS-4: nothing is asked while the menu is open (the page's class: ride-place sees no flag of the game's own).
- HANDS-5: the pad's B and Y bring the sign (`tickSign`).
- TRAP-2 / LAND-2: "undo" up there sets him down only on joined ground, else at the nearest landing.
- Probe: `tools/probes/rd1-rows.mjs` (`--only court,gap,loop`). The gap is reached by `?pf3=gap` and "long kite" said there.

### For the owner (not my files, not written)
- HANDS-3, src/city/inward-place.ts, `onKey` (ST3's file; SB3 has unlanded lines in it). In the line `if (e.key === 'e' || e.key === 'E') { const S = near(); ...` put
  `const S = (window as unknown as { __vlPlay?: { riding: unknown } }).__vlPlay?.riding ? null : near();   // (HANDS-3) carried: E is the ride's`
- LAND-1, src/city/play-return.ts, `putBackThings` (SV1's file), before `const m0 = t.members[0], d = ...`:
  `const near = (x: number, z: number) => { for (let r = 0; r <= 2.5; r += .5) for (let a = 0; a < 12; a++) if ($.o.walkable(x + Math.cos(a * Math.PI / 6) * r, z + Math.sin(a * Math.PI / 6) * r)) return true; return false; };`
  `if ((t.props.carries ?? 0) >= .5 && (t.props.flies ?? 0) >= .5 && !near(k.at[0], k.at[2])) { for (const m of t.members) { if (m.grow) m.holder.scale.setScalar(m.grow.to); m.grow = null; } return; }   // (LAND-1) it was left out over the open sky: it stays where it was said, by him`

## The lens after a ride and the close shot (W1226-JB1-15; task RD1, 26 Dec)
- What `lens()` in src/city/ride-place.ts does with `cam.fov`: its first line takes `L0.base = cam.fov` whenever the field of view is not the one it set itself a frame ago. After he is off it goes on for 1.15 s (`MOUNT_STEPS.lensOut`) mixing its own 62 or so back to that base, and at the end writes `cam.fov = L0.base`.
- With a close shot in (main.ts, `closeInBlend`, runs before it each frame): (1) the shot narrows the picture, (2) lens() takes the narrowed value as the game's own and writes a mix of it, (3) next frame the value is not the one the shot laid, so the shot does not put its own back, (4) it narrows the mix again. It shrinks every frame. When the ride's lens is out, its last base is the narrowed value, and that stays as the game's.
- The two pieces run in a small loop by themselves (56 degrees, a shot of zoom .75 that takes .8 s): a shot that begins .2, .6 or 1.0 s after he is off leaves a few degrees for good; one that begins at 1.3 s gives 56 back. So the danger is the 1.15 s after he is off, and the same line is at fault when a shot is in as he gets on or while he rides.
- More likely since the new ways down? Yes. The length of the fade and the choice of landing are as before (landings do not ask where people stand). But he now gets off much more often and in the middle of the court, and the menu's way back always puts him at (-1.2, 5.6), among the people, with the 1.15 s still to run. Mira's welcome opened .7 s after he landed there in one of my runs.
- Waiting for ST1's line for `lens()`. main.ts not touched.

### The readers' rows: seen (26 Dec)
- Build b-625b68e76bf1, RTX look runs of `rd1-rows.mjs` at 844x390 and 1920x1080: ALL OK at both. Stills quality/rd1/rows-<size>-*.png; logs _scratch_review/rd1/rows-<size>.log.
- The gap at both sizes with "long kite": the sign, nine seconds of steering on, Space, E (4.7 and 5.1 game s to the far side), a press on the sign (2.1 and 4.5 s).
- By the probe's own hand, not a real one: the pad's B (its reading put in), the finger at 844x390 (sent through the browser), the dragon held over the pocket. The loop was run by the seal, not by the pool.
- ST1's line is in (26 Dec, W1226-JB1-15): `lens()` keeps no base; it mixes from the field as it stands this step, and gives nothing back. Nothing else in ride-place.ts, kit/mount-ride.ts or kit/steered-seat.ts reads the camera's field: all their `fov` are numbers of their own data. Must not land before src/kit/own-lens.ts and ST1's main.ts.
- Proof: `tools/probes/rd1-fov.mjs` (the shot is made to come by the probe over the court scene's own `k`, `pos`, `look`, `zoom`; townspeople's own shots came by themselves too). 844x390 (b-c8a7863333a5) and 1920x1080 (b-648984a311f5): 56 on foot after every case. JB1's own probe, five rides at 1920x1080: 56 each time, but no close shot came in it.
- LENS-HOLD: the fade goes on by the real clock while the play's stands still (`stepped`, `drawnAt` in `lens()`); so it ends by itself in the scene's first moments instead of jumping. No line needed in play.ts. `tools/probes/rd1-hold.mjs`, the Warden brought .5 s after he is off, every picture logged. Before (b-c8a7863333a5): 817 of 817 held pictures leaned, .25 to .76 m and up to 9.7 degrees, still at 14.5 s. After (b-648984a311f5): 3 of 373, the last at .65 s and 6 mm.
- Found by the same run, ST1's: before, the Warden's whole scene was drawn at 46.1 degrees, not 56. A townsperson's close shot was easing in as he came. By reading: `handOver.back()` runs before `ownLens.settle` in `cameraUpdate` and puts the close shot's 46.1 back, which is not what was drawn, so `settle(true)` takes it for the new shot's own field and holds it.
- FW1's line (nothing is offered while the first thing is judged) stands at the front of `free:`. Getting on by E, the pad's button or a tap goes through `offered`, which `free:` decides; `mayAsk()` is only for one who rides. Saying "ride" still takes him on. Not seen running.
- W1226-ST4-05: `open:` in play-rides.ts: no ring of the court's from the seal's platform on (z under WALL_WAY.mark.past) while something lent waits. Probe `rd1-edge.mjs`.
- Correction to the row on the 46.1 degree Warden's scene: that build (b-c8a7863333a5, built 08:08:13) took in an earlier own-lens.ts, with `mark()`. On ST1's present files (saved 08:17; b-648984a311f5) the same case with a close shot put in by the probe (`rd1-hold.mjs --shot`, 1920x1080): 51 while the close shot stands, 56 from the Warden's own shot on, to the end of the log at 12 s. Not run: the old build with the probe's shot, and a townsperson's own shot on the present files.
- W1226-ST4-05 seen at both sizes (`rd1-edge.mjs`, stills `quality/rd1/edge-*`): E goes down the wall on what waits, before and after the second word goes out; never round the loop. The nine rows run once more at 844x390 on the last build.

## The bridge's rail, the slow press, the weak span from the far side (task RD1, 26 Dec, afternoon; model claude-opus-5-6)
- W1226-ST4, the rail. The deck's half width comes from the flat of the sheet (`walkFlat` in src/kit/thing-body.ts), a foot's half width in from its edge: .37 m for an ordinary bridge (floor .36 to either side by the probe), .15 m for a noodle.
- Why it came out .05 to .38 m from load to load: play.ts `tickLow` shrinks what comes between the lens and him, and the bridge was measured while it was being shrunk (inner scale .46 and .70 in two logged runs, 1 in a third). It is now measured whole, and stays whole while it lies there. play.ts not touched. A guess that it was laid while still growing was wrong; that code is out again.
- `tickBridge` holds his feet to that width in the middle of the deck; near the banks it opens to the ground gap-way.ts lays.
- Seen, 1920x1080, build b-a2adb7e2b8cd, `tools/probes/rd1-deck.mjs`: pushed outward along each rail he reached .38 m to the left and to the right, feet and deck heights within .015 m, no leap; stood and turned in the middle; crossed each time.
- "log" said at the gap does not lie down as a bridge: it goes out as letters to leap on. So it says nothing about the rail.
- BACK-3: `layDeck({ fromEnd })` counts from the far end, `layBridge` sets the far bank to go back to. `tools/probes/rd1-weak.mjs`; the route was tried on the logic slot (844x390, Intel): he walked there, the noodle gave at .52 of its length, he was back at z -18.7.
- RIDES-1: a still press on the sign takes him down however long it is held; the farthest the finger went decides, 14 px (over the stick's corner still .35 s and 12 px). First run of the probe: 500 and 900 ms failed, 2.5 s worked. It pressed where the sign had been before a still was taken. It now finds the sign again first.
- The court's ring in the seconds after his first word at the edge: `goesOut` in play-rides.ts. `rd1-edge.mjs --cases first,after`: 1920x1080 and 844x390 all OK.
- ST4's second reader's row (painted anew, the bridge stops dipping): real by reading (talk.ts puts a new body in, `B.bend` held the old one). `tickBridge` now bends the new one. My first check of it (`rd1-deck.mjs --ways red`) proved nothing: in that phase "red" only falls as letters. `rd1-red.mjs` asks it after the credits.
- AP1-21, the lens under a roof (src/kit/mount-ride.ts, `roof` and `high` in `aim`). Three tries. (1) The second reader's search over fixed drops (0, -.6 ... -2.4), looked at on the RTX (b-3d00d4f2d507): no height passed at the very place of the row, it rose as before and the red roof still filled the top. Out again. (2) Coming in closer: no better in the loop. (3) Kept: a roof over him or his bow that the lens stands higher than makes the lens sink to .25 m under that roof (never under his middle); a wall still makes it rise. b-189a22e94431, 1920x1080: at the row's own moment lift -.65 where it was +.87; the roof is a strip along the top, the bow, the sky and the court are seen.
- The same in the small loop over the height map (120 starts, 5 s, cells .75 m, rough), before and after: bow hidden 65.3 / 63.8 % for a boat, 50.7 / 48.1 a dragon, 33.4 / 29.8 a kite; the lens inside something 27.8 / 25.0, 21.1 / 17.9, 16.5 / 12.9. It turns up or down a little more often, a boat 3.2 to 4.4 times a ride.
- The rail at 844x390 (touch, b-a2adb7e2b8cd): .38 to either side on foot, crossed; stood and turned in the middle, crossed. The probe's quick finger made him leap at times; in the air his feet are not held to the width.
- RIDES-1 at 844x390 on the RTX, touch events: all OK (500 ms, 900 ms with 9 px, 2.5 s take him down; drags that begin on the sign steer).
- Repaint row on the logic slot (`rd1-red.mjs`, 844x390, Intel): new body, same shape, dips .13 with the deck. Not looked at on the RTX; the old build was not run for comparison.
- BACK-3 on the RTX at 1920x1080. b-3d00d4f2d507 (keys tapped by the probe): WRONG, he got over whole, z -10.2, the noodle never gave. b-189a22e94431 (keys held): all OK, gave at .51, back at z -18.7. Same ride-place.ts in both.
- OPEN, src/city/leap-place.ts (ST1's): on a weak span his leap says "land, fall, land, fall" while he only walks. By reading: `own` and `begin` take a floor laid for him only when it is higher than the court's (`h > floor() + .02`); the noodle dips to -.29, under it, so the leap thinks he stands on nothing or on the court's height and takes him over. That is the likely cause of the tapped run getting across. Not proved.
- AP1-21 at 844x390, same build: the lens sinks the same way (-.68 to -.82 at the row's moment); the roof stands behind his head, not over the picture. Dragon and kite under the roof were not looked at.

## 26 December, afternoon: the roof again, the held sign, three rows of the uncut walk

**The held sign (the reader of 482b677).** True as the reader wrote it. Touch, 844x390, logic slot, build b-49c4f77e1f6c: the finger down on the
sign, the dragon's ride ends by itself, the finger lifts, he is on again (WRONG). The press now only ever asks him down (`onTap` in
`src/city/ride-place.ts`); build b-19899937c511: lifting it does nothing (OK). Check: `tools/probes/rd1-rows.mjs --only hold`.

**The way out (AP1-21).** `wayOut` in `src/kit/mount-ride.ts` flies the ride ahead in numbers over the height map, one way a frame, sixteen ways, and
picks the first with the bow and him in the open; the mount and the lens turn to it while he gets on. A chosen lift is held at least 1.4 s, one pace.

**The walk's rows** (`quality/ap1/walk/`, build of 2293321).
- 298 s, the glowing ball on him: the lantern he made at 197 s, keeping him company (`src/kit/company.ts`, ST1's; `tag`). Its side of him follows
  the eye's way slowly (`away.lerp`, 1.3 a second), so when the picture is cut round (295-296 s) it goes across him. `tickSight` leaves it alone,
  its mode being `owned`. ST1 already has `cut` in that function for the umbrella; the lanterns do not use it yet.
- 319-321 s, the dragon before the lens: not ridden yet, so not a mount at rest. It is `tickSight` in `src/city/play.ts` (LN1's) that should clear it;
  it did so only after about 3 s (mended since: below). Read, not proved: right after the view is cut round, the place is chosen in a view still going round, and the next
  choice waits 1.4 s.
- 400-404 s: no fault. The cut tool's 2x crop put Zip at the edge; the whole frame holds both of them.

**People and the setting out (16:00 on).** `wayOut` counts who would stand in the hull (`inHull`) at each way and while it lifts to head height; the
place it stands for him is chosen with nobody in it; who is left in the hull steps back to the nearer side (`stepBack`, `src/city/ride-place.ts`).
A first weighing put people before everything: at (-1.4, 6.7) the boat then flew into the arcade's roof and hung there two seconds (build
b-88dfa7dbd6fa, seen). Cause: a way that bumps cost nothing. Now each frame of bumping costs; over 170 starts in numbers the boat's bumps went from 19
to 5. With fourteen people set in a ring round him nobody was in the hull in any frame (logic slot, builds b-88dfa7dbd6fa and b-673b37e1fe55).

**What he made, out of his picture (`tickSight`, `src/city/play.ts`).** Looked at again every .55 s (was 1.4), gone in about half a second (was 2.5
times slower), the place asked of the lens as it stands now, mounts at rest too. Put between the lens and him on purpose, dragon and kite, view
still and turned: over him for .15 s at most (1920x1080). While he rides, what else he made slides off to the nearer side.

**The empty boat (found in the 844x390 burst, build b-251b067a1699).** From 1.8 to 4.2 s of the ride he was not drawn: `fadeZipNear` in `src/main.ts`
thins him by the distance of the game's own lens, which hangs unseen under the ride's and was pressed against him. The ride's lens now has him whole
(`wholeZip`, `src/city/ride-place.ts`). The cleaner mend is in main.ts (measure from the lens that is drawn), which is not this task's file.

Last build seen: b-cfa152047357 (844x390, RTX: two boat rides, nobody in the hull, he is never thinned). While he rides, `tickSight` has a branch of its own.
Checks: `tools/probes/rd1-burst.mjs` (`--sight`, `--crowd`, `--then`), `rd1-burst-sheet.py`, `rd1-whole.mjs`, `rd1-rows.mjs --only hold`. Stills: `quality/rd1/final-*`,
`boat-1920x1080-final-*`, `sight-*`. Open: who steps back slides without a walk; the 1920x1080 rides were seen on the build before `wholeZip`.

## 26 December, evening: the sweep by kind (`qa/reviews/review-generalize-1.md`, "RD1")

**He is whole on a ride at 1920x1080** (RTX, build b-cfa152047357, the source of beac404): boat 218 pictures, kite 230, nobody in the hull, he is
thinned in none. Whether the game would have thinned him on these two rides was not recorded (only its value at the end: 1, whole); that the mend
holds when it does is `rd1-whole.mjs` (logic slot). Boat: the lens's height never turns. He is gold on some of them:
that is his joy (`ZIP_MOOD_SKIN.joy`), not a fault. Stills: `quality/rd1/final2-1920x1080-{boat,kite}.jpg`.

**For the owner of `src/main.ts`** (not edited here):
- RD1-MAIN-1, the empty boat. `fadeZipNear()` (about line 512; called in `cameraUpdate`) thins him by the distance from `camera.position` to him while that is
  still the game's own follow lens; the ride's lens is laid over it later in the same frame (`play.ts` -> `ridePlace.lens`). So a lens nobody sees,
  pressed against him, makes him vanish (.85 to 1.45 m). Mend: call it once the last overlay is laid, so that it measures from the lens that is drawn.
  Then `wholeZip` in `src/city/ride-place.ts` can go. Same kind elsewhere: any overlay lens while the follow lens is squeezed (the stones over
  the gap, the shots of his makings); by reading, not seen.
- G-CONTACT-5 (by reading, not seen): `contact.visible=false` while `ridePos` is set, so no mark under him on a ride at Medium and Low.

**Seen on the old build b-cfa152047357, logic slot, 844x390** (`tools/probes/rd1-else.mjs --only answer,wayback,whole,off`):
- G-ANSWER-1, fault SEEN: "ride a dragon", "I want to ride a boat": made, he stays on his feet 11 s. MENDED IN SOURCE, NOT YET RUN IN THE GAME:
  `said.ts` (`then: 'ride'`), `talk.ts` (`boarding`), `first-words-said.ts` (ASKING). The reader alone, in node, gives the wanted answer for 22 lines
  but one ("me riding a dragon" is still met as company). "make a dragon and ride it" also made a RIDE creature; not now.
- G-WAYBACK-1, fault SEEN: holding a tower's wall, the menu's way back leaves him at (3.72, .74, 2.47), still holding. MENDED IN SOURCE, NOT YET RUN: `resume.ts`
  (`letGo`). Open: standing on top of a thing, `letGo` clears `feetY` without `o.lift(g())`; he may stay at that height. By reading.
- G-GIVEWAY-4: tried once, a chair at .22 of its size when "bigger" was said: it ended 2.84 times as big, not 36. Not shown; no mend. A cat could not be got before the lens.
- G-GIVEWAY-5: not tested (the horse never came between the lens and him). No mend.
- G-LENS-3: dragon and boat turned about 200 degrees, then off by E: the lens never nearer than 2.63 and 3.54 m. But both landed with the lens only 30 to 60 degrees
  from where the view went, so the opposite case is NOT tested. After the boat the lens looks some 37 degrees past him, so he may stand near the edge: not looked at.
