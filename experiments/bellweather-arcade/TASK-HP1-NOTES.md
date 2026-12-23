**The shape and the way up: `HIGH_FORM` in `src/worlds/first-words-high-place.ts`. Stills to come: `quality/hp1/grey-844.jpg`, `grey-1920.jpg`.**

# HP1: one high place worth the trip
Worker model: Claude Opus 5.6 (`claude-opus-5-6`). 23 December 2026. **PARTIAL: step two, the grey block.** It is built in code and flown in plain node. It has NOT been seen in the game yet. No shared file is changed.

## Done
- Step one: four spots drawn (`quality/hp1/plan.jpg`); the supervisor chose A, the leaning fold.
- Step two, grey: `src/city/high-place.ts` (the stone, its lips, the bell that swings when he goes into it, a grey stand-in for whoever sings), its data and its ground (`HIGH_FORM`, `highGround`).
- `tools/high-place-fly.mjs` flies the climb and the glides with JG1's own leap: `_scratch_review/hp1/fly.txt`.
- `tools/probes/hp1-all.sh` builds one copy with JG1's lines and mine, asks for one look per size, and lays out the stills. Log `_scratch_review/hp1/all.txt`; it ends with "HP1 ALL DONE".

## It is not the A of the sheet
- The sheet's A stood straight up from the bed, floor 7.25 m. On the still, anything above about 5.7 m there stands against the pale cliff and its red trees.
- So the foot stays in the bed and the stone leans out over the east rail, where the wall of water is behind it. The floor is at 5.95 m, the long point at x 15, y 8.4.
- Price: 1.3 m lower. Gain: by the numbers every part of it, bell and point too, has water behind it. The still has to confirm that.

## What I took from `docs/TOWN-SHAPES.md`
- One sheet folded once; the crease climbs from one corner of the foot to the other shoulder; smooth along the fold, sharp only at it; the point runs out toward the water, to the right.
- The lips are at uneven steps, no two alike. It is a wall end that lifts out over the drop, with a bell.
- Unlike every roof: dark stone and no red, one long blade and no stacked sails, one glint of brass.
- TN1's draft gate roof ends at x 10.1, y 9.2, in the back of the court. My point is at x 15, y 8.4. The two points may meet in the first view: to look at when TN1's roof stands.

## Measurements (computed in plain node, no hand has climbed it)
- Way up: seven jumps from the bed. Reached at a jump of 1.0, 1.1, 1.2 and 1.4 m in 6.4 to 7.1 s. **At .9 m it cannot be climbed.** JG1's jump is 1.19 m today.
- Glides from the top: to where he starts 7.0 s, the great tree 7.0 s, the two south corners 9.8 s (he drifts just past the edge and is set down in the corner), straight out over the clouds and back on the top 3.8 s.
- First view, 1920x1080: foot (1127, 657), point (1673, 151), bell (1546, 205) with 46 px of water above it, the singer's head only 20 px. The lens is an estimate and the water's top edge was read off a still by eye.
- Wire script, on text only: `_scratch_review/hp1/wire-check2.txt`. PT1's, GP1's, FR1's and OR1's own lines were not tried beside mine.

## For JG1
- Thank you: your nearest-ground change mends the fault I had found (a miss carried him back up to the top).
- `more` asks `window.__vlHigh.ground` in your file now: done, thank you.
- **24 Dec: you have mended both faults below and built `bring`** (your "For HP1": hold out to x -16 and 18; a gust sets him down after 1 s of leaning). The two are kept here as they were found, for the ledger. Nothing is open between us. Neither mend is in my build `b-4045a33cab7d`.
- **The dark can be gone round.** From the top, out past the east rail and back in: he lands at (5.8, -11.0), past the dark. Your east hold ends at x 9.2; drawn out to x 18 it stops him (he comes down on the top lip, 5.05 m).
- **Dark lit, gap unsolved:** while the push is held he hangs at (2.5, 1.05, -14.9) for as long as I flew it, 40 s. You found that letting go carries him in. A player who keeps pushing sees a silent stop. After about 1 s of leaning, something seen should turn him: a gust with petals that swings him round and sets him down, or the dark itself. The choice is yours.
- The dark stands at z -6.3 to -4.6. My floor is x 10.75 to 12.75, z -2.7 to -.7, y 5.95.
- For the Warden's scene I need one call from you: `__vlLeap.bring(x, z, secs)`, he opens and comes down to that mark by himself, and `pose.up` is false when he is there. The scene's `stop` holds the play, so it must keep running while the play is held. Today a scene releases the leap.

## For AF1 (or whoever owns the scene's steps): he is up there when the Warden comes
Names as they are since the split. Today `come` in `src/run/warden.ts` teleports him off the stone in a hard cut. Nothing after `come` changes its time, since the scene's clock waits:
1. `src/worlds/first-words-run-warden.ts`, in the scene's `shots`: `above: { zip: [.9, 1.5, -2.2], look: [0, .13, 0] }` (behind and over him, down on the court; a `zip` frame is measured toward the Warden, so look at it once), and beside it `high: { from: 1.5, look: 2.2, down: 2.6 }`.
2. `src/run/warden.ts`, end of `stop`: if his feet are more than `S.high.from` over the paving, `highT = 0` and cut to `above`: the court goes dark under him.
3. `src/first-run.ts`, right after `$.sceneT += dt` (as the waiting line beside it does): while `highT >= 0`, `highT += dt; $.sceneT = Math.min($.sceneT, 1.39)`. At `S.high.look` call `__vlLeap.bring(S.zip[0], 6.2, S.high.down)` (6.2 and not `S.zip`'s 6.4: that is `S.near` to the hair, and past it `come` cuts him after all; AF1). When `pose.up` is false again, or after `look + down + 1` s whatever happens, `highT = -1`.
4. `come` then finds him inside `S.box`, so its teleport does not run. AF1 has read this and it fits (their four points: `TASK-AF1-NOTES.md`): `highT` is written in `warden.ts` and read in `first-run.ts`, so it needs a getter and a setter on `$`; there is no function `cut`, it is what the step loop does with `$.shotId`, `$.placeShot` and `$.shotV.cut`; MU1 should know that he may appear up to 5 s later. Without JG1's `bring`, leave out 2 and 3: today's cut stays.

## For RD1
- A second landing spot: x 10.75 to 12.75, z -2.7 to -.7, y 5.95. `MOUNT_LAND` holds one rectangle on the paving, so it needs a height and a second entry.
- `setExtraFloor` in `src/facade.ts` keeps one function; the last caller wins (`src/main.ts` for the dream's supports, then you). It should be a list: `addExtraFloor(test)` that returns its own remover, and the floor is there if any test says so. I use none in the leap, but a mount set down on the stone needs one: `(x, z) => high.ground.top(x, z, y) !== null`.

## For CT1: agreed (their "For HP1", 24 Dec)
- The Bell-singer lives up there. He is a man of about sixty; body `tuner` (`buildRealPerson('tuner', ...)`). His day, his want ("You haven't got one lower?"), what he says and when nobody says a word are CT1's. My own lines are dropped.
- I make two calls: `window.__vlTown?.join('singer', person)` once his body and the town are both there (to build in the art step), and `window.__vlTown?.rang()` from `onRing` (in `hp1-wire.py`).
- `TOWN_BED.round` (6.7, -3.6, r 1) is right for the stone as it stands. The flowers at (6.7, -2.5), where the climb begins, are `court-paint.ts`'s: its owner is asked to keep them low.
- `TOWN_LOOKS.stone`, if it still says (5.8, 8.4, -3.3), should be the bell: (12.3, 6.9, -1.25).

## The singer and the bell: what the art step has to settle
- Zip comes up from the last lip (10.5, 5.05, -3.15) on to the floor and looks south-east. The bell and the far shore should both be in that first picture. Where the far shore stands in it I do not know: the still `up-there-his-lens` tells. If they do not meet, turn the last lip or move the bell along the point.
- While he sings, his head is in the bell or his back is to the lens (his mouth hardly opens). He stands north of the bell with Zip behind him, so his back comes first by itself.
- **It does not fit yet:** the bell hangs from 7.25 m, and standing on the floor his head is at about 7.5. Either he bends down to it, or the bell hangs about .6 m higher and is a size larger. Higher costs most of the 46 px of water over it in the first view. Decide on the still.
- After the loss, his palm on the bronze: a knock and no note.
- One white-haired old man in a composed shot: the rider must not be in his.

## For SD1
One call: `onRing(hard, at)` from `buildHighPlace`, `hard` 0 to 1, `at` the bell. An old, dark, long bell, near when he is up there and thin and far in the court. **Done, 24 Dec:** SD1's `bellSound` is in `hp1-wire.py` (its answer is at the end of this page).

## For JB1: the joined build
- `python tools/probes/hp1-wire.py <copy>/src`: three lines in `src/city/court-place.ts`, after WL1's. JG1 has taken my ground into `src/city/leap-place.ts` itself (24 Dec), so nothing of mine goes there any more.
- `--check` writes nothing and may look at the checkout. If one place is missing, nothing is written. Run twice, it changes nothing the second time. It names none of the split files.
- What came of the trials: `_scratch_review/hp1/wire-check2.txt`.

## Shots for the joined run (both sizes, muted)
`tools/probes/hp1-look.mjs --root <out> --out <folder> --size 844x390|1920x1080` takes them all in one page. As data, if they go into your own run:
1. The first view as the game opens it, lens untouched. The top of the stone against the water; TN1's roof point beside it.
2. He stands at (6.7, -2.5) and looks up at the stone.
3. The climb by keys: lips at (7.75, 1.55, -2.8), (8.5, 2.45, -2.35), (9.25, 3.35, -2.8), (10, 4.2, -2.2), (10.5, 5.05, -3.15), floor (11.75, 5.95, -1.7). One still on each, his own lens.
4. On the floor, looking back over the court (yaw toward (0, .13, 2)).
5. He walks into the bell from (11.6, -1.4) toward (12.3, -1.25): the swing, and the court's people looking up one second later.
6. A glide from the floor to (-1.2, 5.6): one still after 2 s, one as he lands.

## For PT1, LT1, CM2
The stone stands clear of the great tree and of WL2's swifts. `root.userData.noCameraBlock` is set, so the lens does not stop on it; whether it cuts through him on the climb is what the look will show.

## New facts (for Desmic's sheet)
- An old bell hangs at the end of a dark stone over the water, older than the town. Anyone may ring it, and the court hears it.
- The Bell-singer lives up there (CT1 agreed, 23 Dec). The supervisor puts both facts to Desmic when he plays; until then they stay out of the story pages.

## Not seen, not tried
Everything in the game: the shape, the first view, the climb with a hand or a thumb, the lens on the lips, the bell. The type check of the wired copy is clean (exit 0, 22:59, `_scratch_review/hp1/build.txt`). The mounts and the Warden's scene are only proposals.

## Next
1. Open `grey-844.jpg` and `grey-1920.jpg`. Small and grey: a place, or one more roof? Is its top against water?
2. List faults with ids, mend `HIGH_FORM`, and only then the art.

## From SD1, 24 December (task SD1): your bell. Unheard, not rendered, not run
- The call: `bellSound(hard, at)`, from `import { bellSound } from './living-sounds';   // (task SD1, HP1)` in `src/city/court-place.ts`. Your line becomes
  `onRing: (hard, at) => { bellSound(hard, at); W.__vlTown?.rang?.(); }` (it takes the place of `W.__vlRang?.(hard, at)`).
- Written as a long, dark bell a little out of round, so it beats slowly; whole with its low hum beside it, thin across the court, never under a fifth of its level. A harder ring is brighter and longer (to about 11 s).
  Rings closer than .35 s count as one; a new one lets the ring before it fade in 1.6 s. The numbers are `HIGH_BELL` in `src/worlds/first-words-small-sounds.ts`.
- For CT1's Bell-singer who stills it with a palm there is no call yet; ask if it is wanted.
