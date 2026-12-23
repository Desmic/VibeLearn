# Task LT1: the light plan of the whole level

Model: Claude Opus 5.6 (`claude-opus-5-6`), worker. Brief: `docs/briefs/task-LT1.md`. Started the evening of 23 December 2026.

## Done (step one, no game window)

- `src/kit/light-plan.ts`: `buildLightPlan({ scenes, now, own, release })`. Lays a scene's values on the finished blend of the moods, in place, under `force`.
- `src/worlds/first-words-light-plan.ts`: ten scenes as data (`FIRST_WORDS_LIGHT`), `FIRST_WORDS_LIGHT_OWN` (`wallLight`), `lightNow(at)` (reads `__vlFilm`, `__vlRun`, `__vlPlay` as they stand; no clock).
- `tools/probes/lt1-plan.mjs`: prints the plan, writes `plan.json`, walks the level through the real blending with a made-up run. No game.
- `tools/probes/lt1-grey.py`: grey thumbnails and numbers of any stills; the painted-over court and pool; the plan as a picture.
- Sheets in `quality/lt1/`: `paper-court.jpg`, `paper-pool.jpg`, `plan-table.jpg`, `today-in-grey.jpg`.

Type check clean at 21:52 on 23 December; `lt1-plan.mjs` 19 checks, all ok. Handed back PARTIAL; report in `_scratch_review/lt1/report-1.txt`.

Known risk for step two: nothing casts shade on the pool's near bank (the painted leaf shade stops 16 m from the court's middle), so its dark foreground needs a real or painted shade, not only a sun.

Every number in the plan was chosen on paper. None has been seen in the game.

## `src/worlds/first-words-look.ts` (mine from tonight)

Read whole before any edit: the only task mark in it is `(task G)` (November). No mark of a worker of this wave. Not edited; anything for it is tried in my copy first.

## What I found in the code (read, not seen)

- Today's sun stands 114 degrees round from the way he looks (over his left shoulder, a little behind the lens) and 27 up.
- The painted leaf shade (`COURT_LIGHT`, `src/painted.ts`) today falls round (1.7, 2.7) and (3.4, -10.7): on the people, and nothing before the lens. With the sun at 46 round, 30 up it falls round (-0.4, 10.6) and (1.3, -2.8): before the lens .96 covered, Zip (-1.2, 5.6) 0, the people 0.
  So turning the sun may give the dark near paving without a new line in `COURT_LIGHT`. Only its two crowns are counted here, not the shadow map of the real tree and gate.
- `pf3=inward` starts: the run's phase stays `play` while the play's phase is `words`. `lightNow` takes the light of `after` from either.
- The film: the plan holds off until the film's last cut (`FILM.shots`, last `from`), then the morning's light is there at once. If that shot leans on the old sun, the join shows; look once.
- `wall.tick` takes `sunIntensity / 3.4`; the plan has its own key `wallLight` for `court-place.ts` to multiply by.

## Lines for others (exact text also in `_scratch_review/lt1/report-1.txt`)

- `src/kit/sky-mood.ts` (mine, on the supervisor's word): `lay(f)` and its call before `if (forced)`.
- `src/main.ts` (FG1, else TQ1): the import and one line after `__vlMood` is set.
- `src/city/court-place.ts` (WL1, then WL2): `wallLight` in `tickWall`.

## Step two: where it stands (24 December, after midnight)

NOTHING OF THE PLAN HAS BEEN SEEN IN THE GAME. All colours below come from a small model of the painted light (`tools/probes/lt1-colour.py`), all shade
from casting rays at PT1's tree (`lt1-tree.mjs`). My two look runs were stopped before they took a picture (supervisor, 00:05); the shots are data below.

- In the checkout: `kit/sky-mood.ts` (`lay`, three lines), `kit/light-plan.ts`, `worlds/first-words-light-plan.ts`. The plan lights nothing until FG1's lines are in main.ts.
- Shared files: `python tools/probes/lt1-wire.py --check src` says what fits today's src, and writes nothing. `wallLight` is in already.
  The two painted.ts lines added last (clone mend, no rim on floors) have not been through a type check or a build.
- Changed tonight: the bounce is paler and stronger (morning `#5a38e0` .6 is now `#a9b6ff` .9; the other scenes that keep colour alike), because the tone curve turned
  the strong violet to ink (stone `#0a005e`). The morning's sun went from 46 round, 30 up to **42 round, 27 up**, for the new tree (below).
- `_scratch_review/lt1/game-a` is old (before the split, before all of this). Do not judge from it.
- `quality/lt1/plan-table.jpg` and `paper-*.jpg` show step one's light, not this.

## For GP1

Morning light now: sun `#ffcf8c` 4.7 at 42 round, 27 up; bounce in shade `#a9b6ff` x .9; fill `#7fa4ff` / `#a8607e` .17; exposure .93. Your page reads it from the data.

| on screen | aim (painting 34) | how, in your data (my model, not the game) |
|---|---|---|
| stone in shade, in the open | `#262a4e` to `#343b63` | `dark.stone` 1.2 with NO lift gives `#1f1d78`; 1.47 gives `#292684`. Still bluer than the aim. A small lift takes the blue down: at 1.2, `stone.lift` `#c3ff01` x .09 gives `#2d336f` |
| stone under the leaves (some sun comes through, .18) | `#4f4d74` | at 1.2: `#523f7a` without lift, `#5b4f75` with it |
| stone in full sun | `#eebb80` to `#f6bf79` | `stone.sunlit` [1.97, 2.74, 2.56] at `dark.stone` 1.2 (at 1.47: [1.59, 2.22, 2.07]) gives `#eebb80` |
| sweep in full sun | `#f74f3a` | `sweep.sunlit` [.76, .95, 1.36] with the lift below |
| sweep in shade | `#b0423b`, deepest `#63353f` | `sweep.lift` `#aaffd3` x .72 gives `#a53a42`; under leaves `#bf3e40` |

- Your red lifts (`#ffab9c`, `#ff9c98`) push the wrong way: in the dark the tone curve removes the weakest channel, so it is green that is missing.
- Start from the stone's `sunlit` and `dark.stone`; use the lifts only for what is still too blue on your page. The rim no longer falls on floors once TQ1 has my line; until then shade looks more plum.
- **Light thrown up by the sweep onto figures:** colour `#ff5a3c`, linear [.31, .025, .012] at the ankles, fading as e^(-height / .45 m) (a third at the knee, nothing at the chest),
  only within .9 m of the sweep and only where the sweep itself is in sun. From sunlit stone: `#ffb78b`, linear [.12, .06, .03] at the ankles, same fading. My estimate.
- When the great tree lands, its real shadow falls on your ground. Your own leaf shade and COURT_LIGHT's circles must go then, or it darkens twice.

## For PT1 and TQ1: the court under the great tree

Asked: do the court's numbers change with that much shade? **The sun does, the rest does not.** With PT1's tree as it stood in src on 24 December (High, leaves at rest, nothing else casting), share in sun:

| sun (round, up) | Zip's paving | his body | his head | near paving before the lens | among the people | their faces |
|---|---|---|---|---|---|---|
| 46, 30 (before) | 50 % | 0 | 0 | 33 % | 25 % | 46 % |
| **42, 27 (now)** | 100 % | 100 % | 100 % | 29 % | 21 % | 33 % |
| 42, 28 | 100 % | 100 % | 100 % | 17 % | 21 % | 25 % |
| 42, 29 | 100 % | 100 % | 29 % | 13 % | 17 % | 42 % |

- Under the old sun he stood wholly in the tree's shade, and he is the picture's bright spot. Now a gap lets the sun onto him and the paving before the lens stays about 70 % dark.
- It hangs on a gap in one crown: a changed seed, bough or pad can close it, and the gust was not tried. PT1: after a change run `node tools/probes/lt1-tree.mjs <folder> 42,27` from the game folder (Zip's three numbers should stay near 100).
- Bounce, fill and exposure stay. If the middle still reads too dark, take shot `b` below (`#c1d2ff` 1.04), not more exposure.
- The dark violet trunk with ember strokes on its near side is right: keep it.
- TQ1: take the two circles out in the SAME landing as the tree. The circles without the tree, or both together, are wrong. Until then the circles give the shade.
- TQ1, from my wire script: `styleTex.clone = () => styleTex;` three copies textures when it copies a material's uniforms, and the copy never hears `needsUpdate`, so new light reaches
  materials already drawn only by luck (GP1 found it, I read it in three's code). Without it no two lights in one window can be compared. Today's look may shift a little too.
  Also there: the cloud's shade, and no rim on floors.

## For FR1

- Your shore takes the wall's light, so it dims with the plan. Wall's light by scene (today 1.09): morning .88, warden .69, taken .61, emptied .57, dark .64, gap .68, pool .50, seal .58, voice 1.35, gate .93.
- The sun is on the lake's side in every scene (west, 42 to 100 round), never behind the wall. `light.fromLake` .4 can stay.
- The morning keeps its sky and haze, so your tint [.56, .86, 1.12] stands there. Pool and seal have a greyer, bluer distance (pool `#6b98c6` / `#cfdce0`), the drained scenes a pale grey one: there it may turn too blue. Look at the pool first; if so, tint nearer 1, 1, 1.

## For TN1

- Agreed on both. The gate's front in shade with burning edges is wanted; keep it. The lit gap is what carries the middle of the picture.
- The bounce is paler since you looked, so your lilac shade should come out closer to its own paint and less violet; do not add blue. The opening sun moved 4 degrees round and 3 lower.
- `TownLit` .95 to .18 in the dark fits the drained scenes.

## For FG1

- main.ts: the import and the `__vlLight` line, exact text in `lt1-wire.py`. Nothing of the plan shows without them.
- In the first view 21 % of the ground among the people and a third of their faces are in sun, and the sun is ahead: faces live by your warm light from the paving. Its colour and strength are under "For GP1".

## Shots for the joined run

Needs FG1's lines, TQ1's lines (the clone mend above all) and the great tree. The steps are code in `tools/probes/lt1-look.mjs` (`court`, `pool`, `film`, `low`); both sizes, 844x390 and 1920x1080, `zip=v5`, muted.

1. Court, `film=0`: stand at (-1.2, 5.6), yaw -.35, zoom 3.4. Stills `a` (the plan), `b` (`#c1d2ff` 1.04, fill .2), `c` (`#8492fa` .85), `today` (`__vlLight.hold('')`). Step .6 s after each change so the shadow map follows.
2. A face with the sun behind it, from 1.05 m and from 2.3 m, plan and today.
3. Pool, `film=0&pf3=inward`, heron touched: stand at (2.5, -26.6). Stills `a`, cloud over him, no cloud, sun 4.2, a wide one, today.
4. The film's last cut into play: a strip of 16 frames.
5. Low and Medium: still `a` and today at the court.

Look for: is he in the sun; is stone in shade blue and not ink; does the near paving go dark; is there a milky veil at the left edge; does the film join show.

## Next

1. Look at those shots, choose a, b or c, and check the pool's cloud. 2. Sheets into `quality/lt1/`. 3. The plan table again.
