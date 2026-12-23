# WL2: review for landing (24 December 2026)

**Verdict: land-with-notes.** Four source files and five tools, all new, all WL2's. Nothing in the checkout calls the source files, so landing them changes nothing a player sees. They import only committed names. Four things should be mended before the joined build is accepted (D1 to D4); none blocks landing.

Judged by reading only. Nothing was run.

## Read and looked at
- `TASK-WL2-NOTES.md`, `docs/briefs/task-WL2.md`, the four source files whole, `wl2-wire.py` with care, the other four tools.
- What they lean on: `play-problems.ts`, `play-resume.ts`, `play.ts` and its diff (first 272 of 355 lines, plus searches of the file), `kit/kit.ts`, `kit/again.ts`, `court-place.ts` 296-366, `way-out.ts` (PB1), `joins/throw.ts` (JN1), `idle-morning.ts` (IM1), `pb1-wire-split.py`; the notes of AS2, AS3, PB1, TN1, TQ1, JB1, IM1.
- WL2's records: `look1920.txt` (ends `exit 0`), `logic.json`, `look844.txt` (still waiting for the lock at 02:23, nothing taken).
- All eight WL2 sheets and its three full stills; JB1's `walk-844-film-1`, `walk-844-rest-1`, `walk-844-rest-2` (build b-0d357857aa24, which has WL2 wired in); MI1's `round2-cut-letters-1920.jpg`.

## Files
| File | Stage | Reason |
|---|---|---|
| `src/worlds/first-words-creatures.ts` | whole | new, data, no imports |
| `src/city/way-door.ts` | whole | new; imports `loadProp`, `again`, `WAY_DOOR` |
| `src/city/swifts.ts` | whole | new; imports `loaderFor`, `again`, `SWIFTS`, `matt` |
| `src/city/ground-animal.ts` | whole | new; imports `loaderFor`, `again`, `GROUND_ANIMAL`, `matt`, `softSpot` |
| `tools/probes/wl2-build.sh`, `wl2-dry.mjs`, `wl2-look.mjs`, `wl2-sheet.py`, `wl2-wire.py` | whole | new, tools |
| `TASK-WL2-NOTES.md` | whole | the task's own notes |
| `docs/briefs/task-WL2.md` | keep out | shown changed in status.txt, but no diff was prepared: I could not see whose change it is |
| `public/props/life/*`, `public/props/way/*` | keep out | AS3's and AS2's |

No changed known file carries WL2's mark in INDEX.txt, so there are no hunks to divide. The one mention of WL2 in `pb1-wire-split.py` is PB1's text.

**Compiling.** `loadProp`, `loaderFor` (`kit/kit.ts`) and `again` (`kit/again.ts`) are in files with no unlanded lines. The wire script also imports `creatureSound` from `city/living-sounds.ts`: that file is in neither the new nor the changed list, so it is committed. No dependency on another unlanded task.

## Does it do what the notes claim?
- **Door:** yes. Shut, latch up, opening, open and from beyond are on the sheets. `logic.json` shows the middle solid while shut and just after the answer, a gap of about .8 m of standing places when open, and the stone solid throughout.
- **Swifts and animal:** the notes say their colours were wrong at 21:16 and that the mend was "not yet seen". It has since been seen by JB1: in `walk-844-film-1.jpg` the animal is gold and the swifts are dark blue. That is newer than WL2's notes.
- **Boards:** `r1-boards` shows the passage without them, through `sayings=0`. The wire line does the same for the first level.
- **Not done, as the notes say:** 844x390 look by WL2 itself; parts 5 to 8 of the brief (part 5 went to LT1).

## Defects
- **D1, next round.** `src/city/ground-animal.ts` 86 and 100. The visit ends in `sit(1e9)`. `home()` shortens that only when the animal already sits. If `home()` comes while it is still on its way, it arrives, sits for 1e9 seconds and never goes about its business again unless he startles it or stands still near it. IM1 does exactly this: `idle-morning.ts` 111 calls `home()` when the player moves and the turn is let go. Mend: on arrival sit for 1e9 only if `called` is still set.
- **D2, next round.** `src/worlds/first-words-creatures.ts` 32-35. Five swifts cling at z -2.8, the face of the old stone passage. TN1's new gate takes that wall away (TN1's notes, line 88), and no script changes the places. In a build with both, those birds hang in the air. TN1's notes give five new places. They must come in with TN1's gate, not before.
- **D3, next round.** `src/city/way-door.ts` 67 hides the whole old door. With PB1 joined, its star dent and its two strips of light (`way-out.ts` 93-99) hang on the hidden leaf. The player sees WL2's door without the dent and without the light that comes over and under it as a hint. The trembling still works, because it is read from the old leaf's angle, and so do the wind's petals. PB1 has to hang both on `leafL`/`leafR`.
- **D4, next round.** Same line. JN1's thrown star cuts a star-shaped hole into the old leaf (`joins/throw.ts` 28-29, 49). With WL2's door the hole is never seen: the star goes through whole leaves, which then open. WL2's notes name PB1 for this but not JN1.
- **D5, nit.** `src/city/ground-animal.ts` 86. Called to a place it cannot reach within .9 m, it searches the whole ground again about every second (some 1,600 squares) for as long as it is called.
- **From WL2's own notes, still open:** a lamp post before the door (D1 there, not WL2's), signposts behind the opening (D2), the animal may sit in the stream (D3; `animal-by` shows it standing in the water), the open leaves look long from beyond (D4; borne out by `looking-back.jpg`).

**Wire script.** Its lines go in directly before `const api`, after `g`, `phase`, `params` and `root` are made, so nothing is read before it exists. Its anchors `$.tickProblems(dt);`, `settleTick: (dt: number) => {` and the `?pf3=gap` comment each stand once in today's text. It went into JB1's build 1, which starts.

## The special questions
1. **Models.** WL2 loads four: `props/way/way-door.glb`, `props/life/swift.glb`, `swift-far.glb`, `ground-animal.glb`. All four are changed on disk. The code needs these names: `Frame`, `LeafL`, `LeafR`, `Latch`, `Charms`, `Seam`, shape `furl`, materials `DoorStone` and `DoorSeam`; clips `Fly`, `Glide`, `Perch`, `Idle`, `Hop`, `Startle`; two wing shapes. WL2's brief, written before AS2's and AS3's third rounds, already lists the parts and clips, and says file names stay. So the committed files should work, with older paint and shapes. This is an inference: I could not open the committed files, and WL2's pictures were taken with whatever was on disk.
2. **The hidden leaf.** See D3 and D4.
3. **MI1-D16, the red disc.** Not WL2's by any reading. WL2 makes no red disc: its only flat round thing is a dark blue-violet spot lying on the ground. MI1's sheet shows the old boards and none of WL2's birds, so that build most likely did not have WL2. Small flat red ovals lie on the paving in WL2's `start-without` still, taken with its things hidden. I did not find which code makes the drifting one.
4. **TQ1-D5, the crown.** Not WL2's: it has no line about the tree. `src/city/court-place.ts` 358 (committed) builds the painted red crown only when the tier is not Low; on Low the model's far copy stands with its own orange leaves. That is a different picture, against the owner's rule. TQ1's notes find the same cause and name PT1's tree as the mend. WL2's own tiers differ only in number: 9, 7, 5 birds near; 24, 16, 10 far.

## Sheets
- `r1-door1-1920`: the door shut, lit four ways, shaken, open and from beyond. Bears out the notes; the lamp post cuts across it.
- `r1-door2-1920`: twelve steps of the opening with the latch rising first. Bears out the notes.
- `r1-court1-1920`: the court with and without the creatures; the animal is pale and hard to see. Bears out the notes' complaint.
- `r1-court2-1920`: birds out, home, scattering and on the nest wall, grey-white. Bears out "grey paper".
- `r1-animal-1920`: the animal at rest, moving, startled and by him, sand on sand; in one still it stands in the stream.
- `r1-warden-1920`: birds before the scene, none under the Warden or after; the return is hardly visible at this size.
- `r1-boards-1920`: the passage and the way without the old boards, bells kept.
- `r1-crop-1920`: enlargements showing the birds' wrong grey. Bears out the fault.
- `shut-near`, `open`, `looking-back`: the door close, open, and from beyond with long leaves.
- JB1 `walk-844-film-1` and `walk-844-rest-2`: gold animal, dark blue swifts, and the door shut and open at 844x390 in the joined build.

## Story facts invented
- The door of the way stands open all morning and the loss shuts it.
- A small golden animal lives in the court and comes to someone who stands still.
- The swifts leave when the Warden comes; one returns alone after the voice is back, then the rest.

No spoken line was added or reworded.

## Not verified
- That it compiles today: no type check was run. JB1 records a clean one with WL2 in at 01:16.
- What the committed models look like, or their contents.
- Motion at true speed, sound, frame rate, any tier but High.
- The birds on the new gate, seen close. D2 rests on TN1's notes and the numbers.
- The morning with PB1's open rail: the door stands open then and WL2 holds nothing in its middle. Whether he can leap out there before the loss should be tried.
- The last part of the `play.ts` diff (lines 273-355) was not read; it carries no WL2 mark by the index.

No secret was found. No line-ending fault can be judged: WL2 has no changed known file.

## Second reader

By reading only; nothing was run. Paths are under `experiments/bellweather-arcade`.

- **D1, `src/city/ground-animal.ts` 86 and 100: holds.** `home()` clears `called` but shortens the stay only in mode `sit`. The callback made at line 86 still runs `sit(1e9)` on arrival. After that only a fright, somebody standing still near it, the Warden, or another `visit` moves it. IM1 calls `home()` this way (`src/city/idle-morning.ts` 100 and 111). IM1 is not in JB1's build 1, so nobody has met it yet.
- **D2, `src/worlds/first-words-creatures.ts` 32-35: holds, only once TN1's gate is in.** All five perches are at z -2.8. TN1's notes (line 88) say that wall goes. I found no perch change in the tn1, jb1, pb1, jn1 or im1 scripts under `tools/probes`. TN1's places also change `out`, not only `at`. That the birds hang in the air is by the numbers; no picture seen.
- **D3, `src/city/way-door.ts` 67: holds.** `old.visible = false` is set every tick on the whole group. PB1 adds the dent and both strips to `userData.leaf` (`src/city/way-out.ts` 94-99), which is in that group. The player sees WL2's door with its own seam of light, its shake and PB1's separate bird, but no dent and no light over or under the door.
- **D4, same line: holds.** `src/city/joins/throw.ts` 28-29 adds the hole to the same hidden leaf. The sparks and the glow (line 49) still show; the hole does not.
- **D5, `src/city/ground-animal.ts` 86: holds, a nit.** More than .9 m from the called place it asks again after 1 s (after `sit(2 to 4)` too, since that branch looks at `t > 1`). The grid is 48 x 35 = 1,680 squares.

## Staging risks

- No changed known file carries a WL2 mark, so there are no hunks to divide and no line-ending change to judge.
- The four source files import only `three`, its `SkeletonUtils`, `loadProp` and `loaderFor` (`src/kit/kit.ts`), `again` (`src/kit/again.ts`) and each other. Both kit files are in neither the changed nor the new list, so they are committed. The four must land together: `swifts.ts` and `ground-animal.ts` import `matt` and `softSpot` from `way-door.ts`, and all three import `first-words-creatures.ts`. No other unlanded task is needed.
- `tools/probes/wl2-wire.py`: its anchors stand once in today's `play.ts`, `play-resume.ts` and `main.ts`. Its block goes before `const api` (`play.ts` 702), after `root` (100), `phase` (110) and `params` (691), so nothing is read too early. `ground: $.g` is read there, after `g` is made. `creatureSound` is in `src/city/living-sounds.ts`, committed.
- The other four tools were read whole: no secret, nothing of another task.
- Models: `way-door.glb`, `swift.glb`, `swift-far.glb`, `ground-animal.glb` are changed on disk and are AS2's and AS3's. The code compiles without them. AS3's notes say the third round kept the file names; AS2's list no renamed door part. I could not open the committed files. Best to land AS2's and AS3's models before or with the wiring, since every WL2 picture was taken with files from disk.
- `docs/briefs/task-WL2.md`: read whole; it is WL2's own brief and holds no secret. No diff was prepared, so what changed in it is unknown. Keep it out of the code commit or let the supervisor look at its diff.

## Missed

- MI1-D16, a likely source, not proven: `src/city/court-paint.ts` 250-268 (`oa-petals`, committed). Forty flat oval petals, some coral `#f45d46`, fall from the great tree's crown and turn as they fall. One near the lens is a flat red oval like the one in `quality/mi1/round2-cut-letters-1920.jpg`. They have no rule that keeps them off the lens. They belong to the tree (PT1, WL1), not to WL2. WL2 makes no red thing. They are built only when the tier is not Low, so a run on Low would show whether this is right.
- For the wiring note: PB1's hint bird sits at (2.95, 2.72, -10.95) (`src/worlds/first-words-way-out.ts` 49), made for the old lintel. WL2's latch tip is near (3.05, ground + 1.96, -10.77) (`src/city/way-door.ts` 88). With both joined the bird does not sit on the latch made for it. Whether it rests on the stone ring or hangs before it was not seen. PB1 should take `wayDoor.tip()`.
- On the open morning door: PB1 opens the rail from the start of the game (`tools/probes/pb1-wire-split.py` 113), and WL2 holds the middle only after an answer (`src/city/way-door.ts` 42, 71). The old door was not there in the morning either, so WL2 does not make this worse. It still needs a try in the joined build.
- TQ1-D5: confirmed not WL2's. `src/city/court-place.ts` 358 skips the crown on Low.

Final verdict: **land-with-notes**. All five defects hold; none can be met while the code is not wired in, and none blocks landing. D1 to D4 and the bird's perch go to the next round, before the joined build is accepted.
