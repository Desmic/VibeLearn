# RD1: review for landing (24 December 2026)

**Verdict: land with notes. The new files can land. Nothing in the game calls them yet. Do not put the wire script's lines into the checkout until defects 1 to 4 below are mended.**

Wired: by a wire script only (`tools/probes/rd1-split-wire.py`, into copies under `_scratch_review`).

Paths below are from `experiments/bellweather-arcade` unless they start with `docs/`.

## What I read and looked at

- The task's notes, report 1, the ledger rows RD1 names, and the lists of changed and new files.
- All of RD1's new source files and tools, except the long data string in `first-words-sky-room.ts`.
- The parts of the committed game they touch: the steered seat, the wall ride, the split run and play, the say line.
- `_scratch_review/rd1/w1`: the log, most of the timeline, and stills 02, 04, 05, 08, 09, 10, 11 and 12. There are no sheets in `quality/rd1/`.
- I started no program. Nothing was type-checked, built or run by me.

## Does it do what the notes claim

- By reading, yes: the files hold a steered mount, a body to climb and stand on, a bridge walked on his own feet, and the ride on the wall of water.
- The notes and report say plainly that the player has nothing new yet. That is right: nothing in `src/` calls these files.
- Only the wall of water was seen in the game. It was an older build of 23 December, a shortcut start, and the word "red kite" was sent straight to the game. A player's typing was not tested.
- Report 1 says the other mounts, climbing, the tower, the steps and the wall are built and untested.

## What the stills show

- 02: Zip close, mouth open, bright specks round him as the word comes. Clear and handsome.
- 04: he stands on the stone. The waiting kite is a thin red shape right behind him and is hard to see as an invitation.
- 05: the kite comes to his back on the walk.
- 08: he leans on the red kite at the foot of the wall of water, with lanterns and streaks of speed. This is the strongest picture.
- 09: a hard lean with a white wake, on nearly flat water. In this run he is never high on the wall.
- 10: arms up, at rest on still water.
- 11: back on the walk, the kite at the left.
- 12: the Gate scene follows, inside a white fade.

## Files

Safe to stage whole (new, wholly RD1's):

- `src/kit/mount-ride.ts`: the steered mount. Names no person or place of this game. Its imports exist.
- `src/kit/thing-body.ts`: the shape he climbs and stands on. Names no person or place. Its import exists.
- `src/city/ride-place.ts`: rides, climbing and bridge in the court. It imports only RD1's files. Line 221 is marked JG1 and only reads an optional value, so it needs nothing from JG1.
- `src/worlds/first-words-rides.ts`: its data and two new lines.
- `src/worlds/first-words-sky-room.ts`: a height map of the court, made by a tool.
- `src/worlds/first-words-wall-way.ts`: data for the wall ride. The name it imports is there.
- `tools/probes/rd1-files/wall-way.ts`: kept under tools on purpose. **It must not move to `src/run/` before the wire is in**: it uses names the committed run does not have. The type check covers only `src/`, so it does no harm where it is.
- `tools/probes/rd1-split-wire.py`, `rd1-build.sh`, `rd1-logic.mjs`, `rd1-look.mjs`, `rd1-sim.mjs`, `rd1-wall.mjs`, `lib/rd1-page.mjs`: its tools. Other tasks' scripts (JB1, LW1, PB1, MW1) name the split wire.

Keep out:

- `tools/probes/rd1-wire.py`: for the old unsplit files. The notes call it dead. `rd1-build.sh:14` names it only for a copy without the split.
- `docs/briefs/task-RD1.md`: marked as changed, but there is no diff in the review folder. I could not review it.

`TASK-RD1-NOTES.md` is in neither list I was given. I do not know its git state.

No other changed file carries an RD1 mark. There are no mixed hunks.

## Does it need another task to compile

No. The steered seat, the ray test and the wall ride's data are in the checkout and are not among the new or changed files. The wiring, later, does have an order: RD1 before PB1; the rail opening is PB1's and TN1's; the `move()` line in `main.ts` is FT1's. The type `tickWall` belongs to `court-place.ts` and RD1 does not use it; RD1's own name is `wallTick`.

## Two special questions

**When does his say line open after the seal gives?** His voice is back at 1.2 s. The line is refused until the opening shot ends, at 5.0 s, or until he has walked 1.1 m. From about 6.7 s, a player who stands still for 2.5 s gets the quiet drifting shot, and the line is refused again for as long as it lasts, about 20 s. A step gets out of it. So a player who stands still has under two seconds in which Enter works. The cause is in code already committed (`src/main.ts:1148`, `src/dream.ts:115`, `src/first-run.ts:204`), but RD1's ride depends on it.

**What if no word is said?** 20 s after his voice is back, the last thing he made that still exists goes out over the edge. If there is none, the wall ride is dropped and the Gate comes by its old rule.

## Defects

None blocks landing the files, because nothing calls them. All four "next round" ones must be mended before the wire goes in.

1. **Next round. The wall ride starts with no word and no action.** `tools/probes/rd1-files/wall-way.ts:96-97`, with the patience of 15 s at `src/worlds/first-words-wall-way.ts:17`. The player says nothing and touches nothing after the seal. At about 21 s the last thing goes out. 15 s later his own feet walk him to it, and the ride begins by itself. The rule is that a ride never starts without the player's word or action. The brief gave a fallback for the word, not for the walk. It is worse with the refused say line: a still player who presses Enter is refused, then taken.
2. **Next round. A steered ride begun outside the court throws him and may never end.** `src/city/ride-place.ts:109-110`, the limits at `src/worlds/first-words-rides.ts:51,53`, and the wire's startRide line (`tools/probes/rd1-split-wire.py:140`), which does not ask where he is. His voice is back at the seal (z about -50). He says "dragon", then "ride". The sky for flying ends at z -30 and the ground for a dog at -11, so in the first tick he jumps about 20 m, or about 40 m. Landing is allowed only in the court, and "home" is where he got on, so a player who does not steer is left hovering, and the Gate waits for him. The committed ride handles this place with a loop round him; the new path skips it.
3. **Next round. If what he rides is gone, he is put at the middle of the world.** `src/city/ride-place.ts:99`, with 90 and 122-124. The step becomes "off" at its end, but the place to put him was never set and is still 0, 0, 0. The limit of 28 things spares the one he rides, so I found no player action that does this today. It is a missing guard.
4. **Next round. A bridge can vanish before he has crossed, and no new one counts.** `src/city/ride-place.ts:192` with `src/city/play-making.ts:105` and `src/city/play-problems.ts` (the gap is marked solved when a strong bridge is made). He makes a bridge, does not walk over, then makes 28 more things. The oldest thing is taken away, and the new code does not protect the bridge. The floor goes, and the gap is already solved. Rare. Today he is carried over at once, so it cannot happen now.
5. **Nit. A new bridge takes the floor from under him.** `src/city/ride-place.ts:184`. He stands on a paper bridge and a new one is laid: for about a second there is no floor.
6. **Nit. A comment names a tool that does not exist.** `src/city/ride-place.ts:54` says `rd1-room.mjs`; the map is made by `rd1-logic.mjs --room`.
7. **Nit. The menu's way back during the wall ride may bring the Gate at once.** `tools/probes/rd1-files/wall-way.ts:113` ends the wall ride while the Gate's own clock has been running.

Also mind: the wire puts a probe-only `know:` into the play's list, marked "in the copy only". It must not reach the checkout. The height map is from an older build and must be made again after buildings move; the notes say so.

## Getting off

In the court, by reading: held low, the mount settles. Over ground he cannot stand on, it carries him home. Left alone for 13 s, it brings him home. On the wall, it comes to rest and sets him down on the walk; this was seen in the run. If a paper bridge gives way, he lands on the near bank.

## New lines and facts

- "It was a very good bridge until I was on it." and "Nobody told me about up here." (Zip, `src/worlds/first-words-rides.ts:75-79`). No voice clips yet.
- What he says after the seal goes out over the edge by itself and waits for him there.
- No existing spoken line was reworded.

## Not verified

- The type check, the build, and the wire script on today's text (I matched its places by eye only).
- The rides, climbing and bridge on the split build. RD1's own mends for the corner of the sky, coming down, and his feet's height after a fall from the bridge.
- A player's own typing after the seal, both fallbacks of the wall ride, and the menu's leave during it.
- 1920x1080, motion, sound, speed.
- The change to the brief, and the git state of the notes.
- Two different faults are both called RD1-D1: the corner of the sky in the notes, and the refused Enter in `qa/found-20261222.md:1303`. One should be renamed.

No key, token or email address was seen.

## Second reader

By reading only. Paths are from `experiments/bellweather-arcade`.

### Defects
1. **Holds.** The wall ride starts with no word and no action. `tools/probes/rd1-files/wall-way.ts:90` sends the last thing out after 20 s; line 97 walks him after 15 s more; line 96 then starts the ride. Nothing on that path asks for the player.
2. **Holds.** A steered ride begun at the seal is thrown and cannot end. `src/kit/steered-seat.ts:168` clamps his place to the sky's ends in one step, so z -50 becomes z -30 (a dog: -11). Landing asks for the court (`src/city/ride-place.ts:70`), and "home" is z -50, which he can never reach. The end of the ride never comes, so the Gate (`src/run/gate.ts:60`) and the wall ride (`wall-way.ts:88`) both wait. A player who steers into the court can still get down there.
3. **Holds, as a missing guard.** `ride-place.ts:99` goes to "off" at its end; line 124 then uses `offTo`, still 0, 0, 0. I found no action today that removes the ridden thing either: the limit spares it.
4. **Holds.** `src/city/play-making.ts:105` spares only the ridden thing and the page's catcher. `ride-place.ts:192` then takes the floor away. `play-problems.ts:242` skips a solved gap, so no new bridge is laid. The way on stays shut. Once wired only.
5. **Holds (nit).** `ride-place.ts:184` clears the floor; the new one opens 1.15 s later.
6. **Holds (nit).** `ride-place.ts:54` names `rd1-room.mjs`. There is no such file.
7. **Holds (nit).** After `wallLeave` the state is "over", so `wallHolds` is false. `src/first-run.ts:383` then sends the Gate at once if 26 s have gone since the seal gave.

### Imports
All names the new `src` files import exist in committed text: `steeredSeat`, `SeatFeel`, `SeatLens` (`kit/steered-seat.ts`), `meshFirstHit` (`kit/tri-bvh.ts`), `WALL_RIDE_TRY` (`worlds/first-words-wall-ride.ts`). None of those three files is changed or new. The rest are RD1's own files, so the six `src` files must land together. No other task is needed. The two kit files import only the kit and three, and name no person or place of the game.

### Staging risks
- `tools/probes/rd1-files/wall-way.ts`: must stay under `tools/`. In `src/run/` it breaks the type check (`$.wall...` names, `o.input`, `o.reduced`, `o.warm` are not in the committed run).
- `src/city/ride-place.ts`: line 221 is marked JG1. It reads an optional value on the window and needs nothing of JG1's.
- `src/worlds/first-words-sky-room.ts`: a map made from an older build. Make it again before wiring.
- `tools/probes/rd1-split-wire.py`: a tool only. It adds a probe-only `know:` to the play's list, which must not reach the checkout. I found no value read before it is made.
- `tools/probes/rd1-wire.py` and `docs/briefs/task-RD1.md`: keep out, as the first reader says.

### Missed (all in code that is not wired; none holds the landing)
- `tools/probes/rd1-files/wall-way.ts:97` and `:67`: his own feet do not ask whether the say line is open. A player who said "red kite" and is typing a second word when 15 s are up is walked off, his line is closed and what he typed is lost. The ride begins. Line 90 also sends a thing out, with a cut, while he is still typing his first word.
- `src/first-run.ts:204` with `wall-way.ts:107`: the quiet shot starts again each time it ends (at least 4 s), as long as he has said nothing. Today the Gate ends that at 26 s. With the wall ride holding the Gate it goes on until his feet are taken, so a player who stands still is refused the say line nearly all of that time.
- `tools/probes/rd1-split-wire.py:64`: `canGo` does not leave out his bridge. If the bridge over the gap is the last thing he made and he says nothing after the seal, the bridge itself is taken from the gap and becomes the ride.

### Not verified
No type check, build or run. I looked at one still (s-04) and the log of w1: the run held, but the word was sent by the probe, not typed. In s-04 the kite is a thin red shape behind his shoulder, against red roofs: hard to see, as the first reader says.

**Final verdict: land with notes. The new files may land; do not run the wire into the checkout until defects 1 to 4 and the three missed points are mended.**
