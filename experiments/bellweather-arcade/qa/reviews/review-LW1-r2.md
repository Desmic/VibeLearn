# LW1: review for landing (24 December 2026)

**Verdict: land with notes, together with ZM1's `zipRide` line and its clip file. Without them the types fail.**

Judged by reading and by the saved sheets. Nothing was run.

## What I read
- The notes and the brief; whole diffs of the seven LW1 source files and two probes; the source of `wall-ride.ts`, `wall-ride-crest.ts`, `wall-ride-try.ts`, `steered-seat.ts` and the data file.
- The other files whose lines name LW1: `court-paint.ts`, `lake-wall.ts`, `clip-library.ts`.
- What the ride leans on: the shot part of `main.ts`, `lens-glide.ts`, `zip-motion.ts` (`act`), `letter-creature.ts`.
- The worker's sums (`_scratch_review/lw1/lens-crest2.mjs`, `lens-crest3.mjs`) and six r2 sheets: board, surfing (both sizes), boat, moon and company, company and crest.

## Files
Every changed hunk in these is LW1's. None mixes tasks, so they can go whole.

| File | Reason |
|---|---|
| `src/kit/steered-seat.ts` | `keep`, `tall`, `rise`; 4 hunks. Names no person or place of the game. |
| `src/city/wall-ride.ts` | 100 added lines carry no mark; all are the same change (finer strokes, sheet of water, stance, way home, lens). The `ZM1` in one line only credits the clips. |
| `src/city/wall-ride-company.ts` | rougher wakes, riders kept off the lens, rows of lamps |
| `src/city/wall-ride-crest.ts` | the lip reaches out and hangs in strands |
| `src/city/wall-ride-try.ts` | 4 unmarked lines, plainly the workbench following the ride |
| `src/worlds/first-words-wall-ride.ts` | the numbers |
| `tools/probes/lw1-look.mjs`, `lw1-patch.mjs` | probe plays; the patch tool also copies ZM1's clip file |
| `tools/probes/lw1-wire-split.py` | new; writes only into build copies |

Not LW1's, though the lines name it:
- `src/city/court-paint.ts`, both hunks: WL1 (mending LW1-D1).
- `src/kit/lake-wall.ts`, its one hunk: WL1 (LW1-D2).
- `src/people/clip-library.ts`, its one hunk: ZM1 (`zipIdle`, `zipLeap`, `zipRide`).

## Needs
- **ZM1.** `wall-ride-try.ts` line 25 calls `useClipFiles('acting', 'zipRide')`. That name is only on ZM1's unlanded line in `clip-library.ts` (line 25), so without it the type check fails. The file `public/characters/zip-ride-clips.json` is new and unlanded too. If only the file is missing, he crouches: `clipFile` catches the error.
- **Not AS1.** See the next part.
- **Not RD1.** `src/worlds/first-words-wall-way.ts` reads LW1's data, not the other way round.

## The special points
- **`Stand` missing: it falls back.** `fitThing` (line 338) asks `getObjectByName('Stand')` first. Without it, line 339 on does the old search by rays and lays the plank. Nothing throws. The notes say AS1's boat is not in `public/`; by `status-public.txt`, `public/props/made/boat.glb` has since changed there, unlanded. Either boat works with this code.
- **Does a cap fight the lens?** No steady cap. `main.ts` 662 to 665 takes the ride's `raw` shot at rate 1000, so place and aim are followed in full. One thing can: if the ride begins without a cut, the hand-over (`HAND.in`, 65 degrees a second) lies over the first picture, and `lens-glide.ts` sets the lens upright meanwhile. It should be over before a crest, which comes at the soonest 3.5 s after the touchdown and 170 m off. Not proven by reading.
- **"Nothing of round two was seen" is too strong.** Runs `m1` to `m5` saw most of it on the RTX. Unseen: the crest's lens, `Stand`, and the lip parting before the lens.
- **Unmarked lines:** plainly LW1's.
- **Kit rule:** kept.

## Defects
1. **Fix next round. `src/city/wall-ride.ts` 509, with `src/kit/steered-seat.ts` 134 to 138: the crest's lens holds the water under him, not him.** `keep` measures from the seat's place to 1.9 m over it. He stands `lift` metres higher, and line 509 makes up only part of that, and only over .7 m. The worker's sums leave the lift out too (`lens-crest3.mjs`, `H = seat.pos + 1.9`), so "his head outside: 0%" holds only for a thing with no height. My reckoning: on "teapot" (feet .88 m up) with the lens held at its limit at 52 degrees, his head is near 29 to 30 degrees up, and the picture ends at 26. A moon is worse; a kite is about at the edge. Still better than before. Mend: give the seat the rider's lift, and measure from there.
2. **Fix next round. LW1-D9, open.** On a ridden word in a hard turn the low letters go .4 to .6 m under and his back foot stands on none (`r2-surfing-1920x1080.jpg`, pictures 6 and 7). The mend in LW1's own hands is `RIDE_FEELS.odd.lean` .8 to about .35 (`first-words-wall-ride.ts` 59). It is one number; I would take it.
3. **Nit. `src/city/wall-ride-crest.ts` 37: the lip may vanish just where it should hang over him.** Everything nearer the lens than 7 to 23 m (by strand) is dropped, and the lens stands about 5 m behind him. The best crest picture (`r2-company-and-crest`, picture 4) is from before this line. Look before trusting it; a smaller reach may do.
4. **Nit. `src/city/wall-ride.ts` 525 and 533:** the far boats and `far-net` are set visible in the leap, the lift back and `leave()`, whatever they were before. Something that hid one earlier would find it shown again. I found nothing in `story.ts` that hides `far-net` now.
5. **Nit. `src/city/wall-ride.ts` 416:** `ashore` without `aside` gives 0, so the thing is set down on the spot where he stands. The workbench passes 2.6.
6. **Known limits, not new:** home takes 14.9 to 16.2 s against the 10 to 15 wanted (the supervisor left it for play); LW1-D5 (the court's word lights during the ride) is mended only in the wire script, not in the checkout.

## Story and voice
No new spoken lines and none reworded. New in the world: two rows of lamps on the water leading in from the wall's foot, lanterns rising over the still place, and a wooden seat laid across a hull that has none of its own.

## Not verified: what needs a look
- The climb and the crest on a kite, a word and a moon: head and feet in the picture, a jolt at the top, the lip over him and not filling the lens.
- AS1's boat with `Stand`: on the stern deck, no plank, the wings not hiding him.
- The first seconds when the ride begins without a cut (the hand-over above).
- The floor where he walks on after the landing (LW1-D8); the thing beside him.
- The Low tier, sound, frame rate, a thumb on a phone, the ride inside the story.
- Types: the notes say `tsc14` was clean over the whole checkout, not over this batch alone.
- Whether the notes and the r2 sheets are already known to git: the status list does not cover them.

Line endings: no diff shows a whole file changed. No secrets seen.

## Second reader

LW1, 24 December 2026. By reading the code, the diffs and three r2 sheets. Nothing was run.

1. **Holds** (`src/city/wall-ride.ts` 509, `src/kit/steered-seat.ts` 134-138). The lens keeps `pos` to `pos + 1.9` in the picture, and `pos` is the seat on the water. He stands `fit.lift` higher. Line 509 gives back about .13 m of teapot's .88. With the head held at its limit (.82 of the half height), the missing .75 m at about 5 m is about .15 of the tangent: .40 + .15 = .55, and the picture ends at .49. His head is out by a little. My own sum; not seen running.
2. **Holds** (`src/worlds/first-words-wall-ride.ts` 59). `lean: .8` is up to 46 degrees, and the word's ends are about 2.1 m from his feet. `r2-surfing-1920x1080.jpg` pictures 6 and 7 show it: only four and three letters are above the water.
3. **Holds, nit** (`src/city/wall-ride-crest.ts` 37). The line drops every part nearer than `7 + 16 * strand + 5 * (n - .5)` m. The lens is about 5 m behind him, so most of the lip over his head is inside that. `r2-company-and-crest`, picture 4, is from build lw1-1814, before this line. How much is left needs a look.
4. **Holds as written, harmless today, nit** (`src/city/wall-ride.ts` 525, 533). Both lines set `visible = true` without the old value. I found no code that hides `oa-boat-*` or `far-net` in play: only the bench switch in `main.ts` 1640. `court-paint.ts` `buildLakeLife` does not write `visible` in what I read.
5. **Holds, nit** (`src/city/wall-ride.ts` 416). `A.aside ?? 0` gives his own spot. No caller today does it: the workbench passes 2.6, and RD1's data hands on the whole `WALL_RIDE_TRY.ashore`, which has it.

## Staging risks

- The seven known LW1 source and probe diffs I read hold LW1's lines only. The unmarked lines in `wall-ride.ts` are plainly LW1's: they serve the sheet of water, the plank, the stance, the way home and the finer strokes. No diff is a whole-file line-ending change.
- `src/city/wall-ride-try.ts` 25 needs `zipRide` in `src/people/clip-library.ts`, which is only ZM1's unlanded line. The types fail without it. Stage that line and `public/characters/zip-ride-clips.json` with or before LW1.
- `clip-library.ts` has three ZM1 lines in one hunk. If only `zipRide` is taken, leave out `zipIdle` and `zipLeap`; if all three are taken, their two json files must come too.
- `tools/probes/lw1-patch.mjs` copies `zip-ride-clips.json` first and stops if it is not there.
- `Stand` and AS1's boat: no dependency. Without the object the code takes the old search (`wall-ride.ts` 338-350). It does not throw.
- `keep`, `tall` and `rise` in `steered-seat.ts` are optional, so other users of the kit file are unchanged. No game names in it.

## Missed

- **A cap on the lens does arrive, with CM2, not with LW1.** Committed `main.ts` 662 starts a hand-over of 65 degrees a second when the ride begins without a cut. Committed `lens-glide.ts` ends it on time. CM2's unlanded lines (`src/kit/lens-glide.ts` 63-67, CM2-R14) make the move WAIT while the picture turns faster than that, down to 12% of its pace. A ride that begins without a cut and turns fast can then stay under the hand-over for several seconds, with the lens held upright. So "over before a crest" is less sure once CM2 lands. Look at the first ten seconds then. Not a reason to hold LW1.
- **Nit, `src/city/wall-ride.ts` 427 and 534.** A winged thing (dragon) is moved to its place beside him, but its size and turn are not eased as the others' are (line 434). `leave()` then puts back its old size and turn in one frame, while it may be in the picture. State: say "dragon", ride, be set down.
- **Nit, `src/city/wall-ride-company.ts` 59.** A rider who comes within 11 m of the lens is pushed out to about 11 m, but his wake (line 60) stays on his real track, and his height is not worked out again for the new place. Passing close to the lens he slides sideways off his own wake, and may stand over or in a wave.
- **Zip's body.** The surfing clips are ZM1's for Zip v5. The committed default is Zip v4 (`main.ts` 261 in the diff); v5 as default is ZM1's unlanded line. If only the clip line and file land, the default Zip surfs with clips I cannot show were ever seen on him. Look at him once, or land ZM1 whole.

Needs a look on the running game: the crest on a kite, a word and a moon (head, feet, lip, jolt); the lip parting; AS1's boat with `Stand`; the start without a cut; the dragon at the landing; the floor past z -53.5; Low tier, sound, frame rate, a thumb on a phone.

**Final verdict: land with notes, together with ZM1's `zipRide` line and clip file.**
