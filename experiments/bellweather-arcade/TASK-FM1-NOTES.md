# TASK FM1: the town says itself (film), FIRST PART

Model: claude-opus-5-6. Only the first part; stop and report after it. Report: `_scratch_review/fm1/report-1.txt`.

## Written (all new files; no shared file is changed; the edits to the held files are made by `tools/probes/fm1-wire.py` in my build copy only)
- `src/kit/hold-to-pass.ts` (`holdToPass`), `src/worlds/first-words-saying.ts` (data, words, `VOICE_LINES`, `roomForSaying`),
  `src/film/town-saying.ts` (`buildTownSaying`), `src/film/saying-sound.ts` (bells and wordless crowd)
- probes `tools/probes/fm1-{build.sh,wire.py,stage.mjs,line.mjs,hold.mjs,sound.mjs,film.mjs,pass.mjs,sheet.py}`; candidate words `_scratch_review/fm1/words.txt`

## The type error others met (23 Dec, evening)
`src/film/town-saying.ts` line 167: "Property 'who' does not exist on type 'Townsperson'" (the probe helper `state()`; my own build 4 found it at 20:34).
My mistake: I left the file in the checkout before it had been type-checked, and every worker's copy carried it. Mended right after build 4.
Before that, from about 19:20, the file also gave errors where it is wired into `cast.ts`, but only in my copy. From now on: check in my copy before the
checkout's file is left. `fm1-build.sh mine` checks my files alone.

## Seen so far
- The line (FS1-R11) and the yellow-to-blue jump (FZ1-D4), sea and sky alone in software GL: with the old lens the top of the sky goes from yellow to blue between
  12.75 and 13.0 s, where the lens leaves the cloud sea (y -60), and a straight edge of 17 to 23 (of 255) stands at 80 to 85 % down; with the new lens no jump, and 7
  (the sky's own gradient). The first reading of this probe tone-mapped the sea and not the sky and showed an edge of 31 above the sea with BOTH lenses; that was the probe's doing.
- The saying's blocking and faces on the software stage: good after one change (the lens nearer, she stands beside him).
- The town awake on the stage: everything is there, but people are specks before 18 s. Cloths, flock and load made larger (build 6), not seen since.
- NOT seen: any of it in the game. NOT heard: anything.

## State at the hand-back (23 Dec, late evening)
Build 6 compiles clean. `fm1-hold.mjs`: 23 of 23. Stage sheets in `quality/fm1/`. Report written. 
- **FM1-D1, mended on the stage, not seen in the game** (`quality/fm1/stage-saying-mended.jpg`, 43.60): a turn of the head by + lifts the chin on these people; mine were all the wrong way round.
  The same sign was changed for the man, everyone who speaks, the two ringers and the people shaking cloths; the ringers' and cloth people's new heads in the town awake have not been looked at.
- **FM1-D2, OPEN, better** (same sheet, 45.40): her hand is laid by `layHand` now and is upright and open, but it stops in the air before his chest and does not touch his arm. It reads as a hand
  held out to him. Cause not found.
  **What it needs, and from whom:** only FM1 (me), all in `src/film/town-saying.ts`; no other task, no new model or clip. First print, at 45.40 on the stage, which of his arms was chosen and the
  distance from her palm to the spot on it. Then either the other arm, or her place nearer than .65 m (`back.at` in `src/worlds/first-words-saying.ts`). One type check and one stage run.
- Both are in the checkout's `town-saying.ts` (type check clean before it was left) and in `game-a/out`, where only that one compiled file was replaced (`_scratch_review/fm1/mend.mjs`).

## After the split of the checkout (24 Dec, midnight)
- None of my lines were in the four old play files. My edits are for `first-words-film.ts`, `film/cast.ts` and `opening-film.ts`, which were not split. `fm1-wire.py <game folder> --check` (writes
  nothing) tells whether they still find their places: run on the checkout after the split, 17 of 17 do (places only; not compiled against it).
- My queued runs use a build made before Zip's body v5 became the default: every still of Zip from them shows v4.

## Next, in order
1. `_scratch_review/fm1/chain3.log` says "chain3 done": read `pass1.log`, `look-1920.log`, `look-844.log`; the commands are in the report under STILL QUEUED
2. sheets of 9 to 19 s and 34 to 47 s, today's picture of the first city beside mine; judge the line, the gate in the bells shot, the rim, the flock's size
3. FM1-D2. The second part only when the supervisor says so

## New facts (story text made in this task; for the sheet Desmic reads when he plays)
- **What the town says every morning, together: "We are here because we say so."** Chosen by the supervisor, 23 Dec, from four candidates. The child says the same words, a hair
  ahead and too loud; the man of the glass flowers comes in on "because"; the woman who comes back to him says the same words and none of her own.
- Why: it is true of this world, proud and a little cheeky, a whole town can say it at one pace in two seconds, and the Warden's "Every morning you say yourselves again so that you
  will not hear that" then answers something the player has heard and liked.
- The other three. To change it, put one of these words in `CHOSEN` (`src/worlds/first-words-saying.ts`); mouths, chorus and `VOICE_LINES` follow:
  `you-me` "I say you. You say me. Here we are." · `still-here` "Morning. Still here. Still us." · `again` "Say it again, and it stays."

## For the listener (nobody has heard any of this)
`quality/fm1/sound/together.wav` (the bells and the chorus as the film mixes them, made louder for the file); `bells.wav` and `crowd.wav` are each alone; `levels.txt` has the numbers. Please judge:
1. Is the crowd people, or an organ, or a synthesiser? This is the one I doubt most.
2. Does it sound like words you only just do not catch, at the pace of "We are here because we say so"?
3. Is it warm and a little overwhelming, or frightening? Is the child in it, early and bright, or only a squeak?
4. Do the bells sound like bronze in open air? Is the first one, alone over his face, a gift or a shock?
5. Do bells and crowd belong to one key? The crowd's strongest notes measured A4, B4, G#2, G#4, A2, not cleanly the E, G and A of the bells and the film's thread.
6. Is the crowd loud enough over the bells, and does the last bell ring long enough into the quiet by the pool?
In the film itself, later: whether it sits right beside the music, the laughter and HA1's strike.

## For HA1, FS1, BP1 (a tap no longer passes the film; for the day this lands)
- **HA1**, `tools/probes/ha1-skip.mjs` line 10, in place of `await g.page.mouse.click(b[0] / 2, b[1] / 2);`:
  `await g.page.mouse.move(b[0] / 2, b[1] / 2); await g.page.mouse.down(); await g.page.waitForFunction(() => window.__vlFilm.t > 60 || !window.__vlFilm.playing, null, { timeout: 30000 }); await g.page.mouse.up();`
  The film runs on for the 1.4 s of the hold, so he is passed about 1.4 s after the moment asked for: ask that much earlier.
- **FS1**, `tools/probes/fs1-start.mjs` line 96 (scene `skip`), in place of `await page.keyboard.press('a');`:
  `await page.keyboard.down('a'); await sleep(2500); await page.keyboard.up('a');`   His eyes must still be shut 1.4 s later for the case it tests.
- **BP1**, `tools/playserver.mjs`: no change to the code. I found no place where it passes the film by itself (it lets it play and watches), and a tester already has the move that is needed:
  `{type:'hold', x, y, seconds: 2}` or `{type:'hold', key:'a', seconds: 2}`. A `tap` or a `key` no longer passes the film. Do not tell the tester what holding does: the picture has to teach it.

## For TN1 (the town's architect)
- **The bells shot** (film 42.3 to 43.45 s; lens (-.6, 1.42, -6.1) to (-.35, 1.46, -5.85), looking at (1.05, 2.0, -2.2), 42 to 40 degrees) looks at the five bells from the north THROUGH
  the gate's opening (the old one stands at z -5.3 to -3.5). My stage has only the bell frame, so nobody has seen the gate in this shot. The new gate would frame it, which could
  be the better picture: its legs should leave that view of the bells free, or tell me and I move the lens.
- Two people stand under the bells at (0, -3.55) and (2.05, -3.35), inside the way through: keep it open there.
- The bells must keep their places and their own nodes `Bell0` to `Bell4` under an object named `bell-frame`: I turn those five nodes from the strikes. Under another name or parent they would
  hang still while they are heard. Same for the three `oa-bell` in the great tree.
- From 17 to 19 s the lens comes over the south-west rim and the court is seen whole: the gate and bells are in the middle of the town's first sight.
- The hoist I put on the west rim (`town-saying.ts`, `boom`) is a plain bent tube, made before your page: by it, it should be a leaning folded limb with one point. It is mine to
  change once `limb` exists as a model or a TypeScript shape.

## For LT1 (the light plan)
- The rise (9 to 19 s) and the saying (41.7 to 45.6 s) stand in the film's forced `afternoon` (`src/worlds/first-words-film.ts`), low warm sun; I set no light of my own. Changing `afternoon` changes both.
- With the saying in, the day falls 1.6 s later: at 45.2 s, on the end of the words. The moment counts on the light still being warm on the faces until then.
- The cloud sea's own horizon colour (`citySeaHorizon`) and the sky's must stay alike in `afternoon`: where they differ, a straight line comes back across the first sight of the city.
- Faces in the voice shot are seen from the south-west (lens about (-1.4, 1.3, -6.05) to (.08, 1.57, -6.95), looking north): they want light from the lens's side.


## 25 December 2026: the jury's rows on the film (claude-opus-5-6)

Copy: `_scratch_review/fm1/game-a`, build b-5039306d50f6, made from the checkout without the saying (`fm1-build.sh` puts `fm1-wire.py` in only with `FM1_WIRE=1` now).
Stage = software GL on a bare floor (`fm1-stage.mjs`): blocking and shape only. Nobody has heard anything. Before stills: `quality/fm1/before-*`.

| Rows | What was done | Seen |
|---|---|---|
| V1-04, 05, 06 | New `src/film/glass-lilies.ts` in place of `glassTower` (left in set-pieces.ts, unused): a slim stem, a crown of glass lilies over their heads; light first, then paint, from the ground up and from each throat out, as `kit/made-look.ts` does it. It has no maker's brush stroke. It stands at [2.4, -8.15], the people round it; the lens lifts with it | stage |
| V1-09 | Two and two, turned to each other, hands at talk; each notices in turn | stage |
| V1-11, 12, 13, 14 | The rise began 16 m under the cloud sea's top, where the sea paints its own horizon over the sky. The lens starts just above it. Film data only; the sea and the post chain are untouched | game, 24 Dec, 1920 (older build) |
| V1-19 | `src/city/lip-leaves.ts` (new) for the planting on the rim, in `court-paint.ts` buildCourtBody: leaves and flowers for balls and beads. The Gate isle's lip changes too; positions after the first clump move | not seen |
| V1-20 | Guess: the rim's two falls seen edge-on. Top edge softened, less white. A pick in the next run tells | not seen |
| V1-23, 24 | The path is threads of light over clear air, smaller vines, more leaves, flowers; it grows for 12.9 s (was 5.6) so she walks until the cut | not seen (the stage's floor covers it) |
| V1-26, 32, 33 | The lens rises past the heads (45 to 47 s); 8 and 9 of the ring moved off the line behind his head; the scarf seen from the side, both faces | stage |
| V1-15, 16, 17, 18, 28, 34, 35 | Open: picks asked for in the next run name the things | |
| V1-08, 10 | The two posts are in ST1's hide list since | not seen |

Held until seen in the game (supervisor): `court-paint.ts`, `lip-leaves.ts`, `film/set-pieces.ts`; to show with them: the court's first view, the lake from the pool, the Gate isle's lip, before and after.
Runs: `fm1-film.mjs` reads `<out>.json` (parts, pick, views) when its turn comes. Queued: `p1-1920` (7 to 19, 33.4 to 44 s), then `p1-844` (everything). After them: `p2-1920` (everything) on game-a, `b-1920` and `b-844` (before views) on `_scratch_review/jb1/game-b`.

From 24 December: `pass1` rc 0, "all as asked"; `look-1920` rc 0; `look-844` rc 0. Round 2 of review-FM1-1 is in the files by reading (saying-sound, hold-to-pass, first-words-saying, town-saying, fm1-wire); the type check of the checkout is clean on 25 December with them in it. None of it is seen, and nothing in the game calls the saying. STORY-AND-WORLD.md questions its line "We are here because we say so."


### 25 December, late: seen in the game

- b-68d745c0008a at 1920x1080 and 844x390 (`p2-1920`, `p2-844`), before views from JB1's game-b (`b-1920`, `b-844`). Row by row: `qa/reviews/walk-jury-20261225-film.md`.
- V1-34: he dropped to his knees over the first 0.2 s after the cut at 57.8 s, the lens with him. `settle(.3, true)` in `cast.ts` knee5 brings him there at once. Seen at both sizes in b-9754303e2c7a (`p3-1920`, `p3-844`).
- V1-15, V1-17: `city-underside-b` taken out of `first-words-city.ts`; it stood inside the Gate isle's own body. Looked at from the film (13 to 19 s), the Gate isle's rim, the court's side, below, the court's south rim, out over the lake and low on it, both sizes, in b-9754303e2c7a with that one line taken out of the copy. The checkout with the line out has been type-checked, not run.
- Two runs were lost to a copy without `vendor/n8ao` (I had swapped in a bare compile): `_scratch_review/fm1/linkcheck.py <out>` checks every import before a ticket is taken.
- Open: V1-14 (the wave's foot), V1-16 (pink ball trees on the south-west isle), V1-18 (green disc garden), V1-26 (heads at 45.8 s; the great tree's leaf lumps), V1-28 (not seen again; not proven), V1-35 (the blue oval on the paving).

### 25 December, after the kneel: the open small rows (written before their run)

- V1-35: the blue oval is the disc under his own feet (`contact`, main.ts). `move()` returned early while the film played, before the line that moves or hides it, so it lay where he will start. Hidden while the film plays.
- V1-18: the floating rock at the end of the living bridge (`first-words-court-garden.ts` rocks[0], drawn in `kit/half-garden.ts`) was a cone with a flat disc on it. Now ledges, roots, a domed top, leaves and blossom over the rim, a tree with a full crown.
- V1-16: not a tree on a roof: the south-west isle's own blossom tree stands at the isle's middle, where `city-rowhouse-a` was put, so the roofs go through its crown. The south-east isle has the same tree inside `city-dome-a`. Tried in the copy only (the two trees not drawn, their clear ground kept so the streets stay as they are); the source waits for the film's landing, because `first-words-city.ts` is in it.
- V1-26: in p2-1920 at 45.8 s five or six people are seen from the chest up along the edge, not only the tops of heads; left as it is.

Seen (p5 in b-fe8fa782bb86 with the trees left out by a patch of the copy, p6 in b-ad0334fca3f0 from the source; both at 1920x1080 and 844x390):
- V1-16, V1-18, V1-35 mended. V1-16 is now in the source: `bare` on the two southern isles, `undrawn` in city.ts. The south-east isle was not seen: my lens showed only lake.
- V1-28: those near the light have hands raised at 51.0 to 51.6 s, or bow low (one, at the right). V1-14 and V1-26 stay open.
- A run that seeks past 57.8 s shows Zip standing and the child bent: `once()` in cast.ts skips what is over half a second old. Start a stretch before 57.8 s to see the kneel. Nobody playing meets it.
