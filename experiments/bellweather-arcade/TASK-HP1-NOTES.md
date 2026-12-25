**The shape and the way up: `HIGH_FORM` in `src/worlds/first-words-high-place.ts`. First look: `quality/hp1/grey-844.jpg`, `grey-1920.jpg`. Second shape, drawn only: `quality/hp1/second-shape-drawn.jpg`.**

# Round 2, 24 December (after the first look and `review-HP1-1.md`). It wins over everything below

Model: Claude Opus 5.6 (`claude-opus-5-6`). No new game window. Type check of the checkout: clean (`_scratch_review/hp1/tsc-3.txt`).

## What the first look showed (build b-4045a33cab7d, RTX 3060; `quality/hp1/grey-844.jpg`, `grey-1920.jpg`)
- **The spot is right.** At both sizes the whole stone, bell and point stand against the water, clear of the red halls.
- **The shape was wrong.** A thin stem with loose wedges: a black thorny branch, or a bird with a yellow beak. The reviewers saw the same.
- **HP1-L1, breaks play: he cannot climb it.** Both runs stopped on the first lip at x 7.6 (844: 20 tries, 1920: 23). So there is NO still from the top.
  Cause: the solid in `src/facade.ts:285` runs from x 7.9 to 9.4, the bed's low top only to 8.72. JG1's leap (`src/kit/leap.ts:224`) calls a solid low only if ONE low top covers more than 60 % of it; here it is 55 %.
  So the bed counts as a wall up to the sky. My plain-node flight had no court solids in it and could not see that. It has them now.

## The second shape (`HIGH_FORM`, `src/worlds/first-words-high-place.ts`)
- It starts at x 7.6. A broad blade, five uneven steps cut across it, solid down into the stone; floor at (12.3, 5.95, -1.75); point at x 15.6, y 8.4.
- The bell is larger (r .42) and hangs from 7.75 m, so a standing man's head goes into it.
- `quality/hp1/second-shape-drawn.jpg`: the shape DRAWN by a script over my own empty first view. Not the game; its place is right to about 30 px. It reads as steps up to a bell. The art is still to come.
- Flown with the court's solids and the line below in memory (`_scratch_review/hp1/fly-2.txt`): reached at jumps of 1.0, 1.1, 1.2 and 1.4 m in 5.6 to 6.9 s, not at .9 m. Without JG1's line nobody gets past the first step.

## For JG1: the line that opens the climb (HP1-L1)
`src/kit/leap.ts:224`: `!all.some(l => share(b, l) > .6)` becomes `all.reduce((s, l) => s + share(b, l), 0) <= .6`. The bed and the rail together cover the solid. The same holds for the bed at z 2.6 to 4.6.

## The Warden, while he is up there (HP1-R2, HP1-R7): my older proposal under "For AF1" is WITHDRAWN
- The 4.8 to 5.8 s were not the climb's time. They were my shot from above (2.2 s) and his glide down (2.6 s), with no control for the player. No code of it exists.
- Better: the Warden does not come while Zip is up. When his time comes it is remembered, and he comes once Zip stands on the paving:
  `const aloft = () => { const p = window.__vlLeap?.pose; return !!p && (p.up || p.stand > .3); }`
- Place, today: `src/first-run.ts:339`, before `$.come()`. With MI1: where `tickMorning` calls `$.come(S.comes)` (`tools/probes/mi1-wire.py:69`); if `S.comes` is true for one frame only, it has to be kept until then.
- It takes away the hard cut, Mira in the air (also from a rail or a bed), and any change to the music's gap. The price: somebody who stays up there keeps him waiting.

## Decided by the supervisor, 24 December
- The stone is not wired before JG1's line is in; the final form of that line will stand under "For HP1" in JG1's notes.
- The Warden does not come while Zip is up or in the air; his coming is remembered and happens once Zip stands on the paving. No shot from above, no glide without control. MI1 is asked where the waiting belongs.
- Batch B9a (commit 9d600eb) holds the FIRST shape, called by nothing. The second shape lands in the next batch, after a review.
- Next for HP1: nothing until JB1's walk has taken the eight shots. Then judge them, the four from the floor (shot 5) first.

## Proposal, NOT to be built yet: one thing that can only be seen from up there
From the floor one looks down on the foam line and along the wall of water to the Gate's isle, and when the old bell rings, something far out answers. The Bell-singer's want then has a direction.
The supervisor decides when stills from the floor exist. It would be a new fact of the world, so it also goes on the sheet for Desmic. FR1 and OR1 would have to say what stands there.

## Rows
| Row | Now |
|---|---|
| R1 | mended: the steps are solid into the stone, and the foot lies under the first one |
| R2, R7 | not mended: the line above, MI1's or AF1's to land |
| R3 | mended: `tools/high-place-plan.mjs` runs again and takes the hold beside spot A |
| R4 | mended: the grey capsule only with `highwho=1` in the address |
| R5 | mended: once in, he has to go .92 m from the bell before it rings again |
| R6 | mended: `hp1-look.mjs` logs `__vlHigh.rings` |
| R8 | mended: the header |
| L1 | JG1's line |

## Shots for JB1's next joined walk (these replace the list below; both sizes, muted)
Needs JG1's line first. `hp1-look.mjs` takes 1 to 7 in one page and stops, naming the step, if the climb fails.
1. The first view, lens untouched: the stone, TN1's roof points, the word lights before its foot.
2. From (6.9, -1.4), looking up at it.
3. The climb, his own lens: steps at (8.1, 1.5, -3.05), (8.9, 2.38, -2.85), (9.72, 3.22, -2.85), (10.5, 4.12, -2.55), (11.22, 5.0, -2.5), floor (12.3, 5.95, -1.75). Start on the bed at (7.1, -2.75).
4. As he comes on to the floor, lens untouched. Are the bell and the far shore both in it?
5. **On the floor, four stills all round, his own lens:** north, east, south, west. This is the view nobody has seen.
6. Into the bell from (11.8, -1.4) to (12.6, -1.35); the court's people one second later.
7. A glide to (-3, 5): in the air, and landed.
8. From the east, over the water: lens at (17, 6.5, 2), looking at (8, 5, -3.5): the stone beside TN1's roofs.
`hp1-look.mjs` does not take 5's four ways or 8 yet: they are for the joined run's own list.

## Who else has to know that it moved
- **CT1:** the foot is now x 7.6 to 8.6, z -3.9 to -2.2. `TOWN_BED.round` about (8.1, -3.05, r 1); the singer at (12.85, -2.4); `TOWN_LOOKS.stone` (12.8, 7.2, -1.3). The low flowers belong at (7.1, -2.75).
- **RD1:** the landing spot is x 11.3 to 13.3, z -2.8 to -.7, y 5.95; the curl takes it from x 13.

---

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
