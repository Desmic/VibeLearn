# TASK OR1 notes: the Gate's isle

Model: Claude Opus 5.6 (`claude-opus-5-6`). Brief: `docs/briefs/task-OR1.md`. Started 23 December 2026, 21:15. Scratch: `_scratch_review/or1/`.

**Nothing here has been seen in the game.** Blender stills only; everything beyond the isle in them (halls, water, clouds, court) is a stand-in.

## Done / next

- [x] The plan as data: `src/worlds/first-words-gate-isle.ts` (the Blender script reads the same lines, between `/*plan*/` and `/*end*/`)
- [x] Step one: `quality/or1/crimson-three-ways.jpg` (22:45, LT1's light; stills in `_scratch_review/or1/f2`)
- [x] The supervisor chose A, the lean, with the Gate's head against sky: `quality/or1/crimson-lean-sky.jpg` (stills in `f3`, log `f3.txt`, `tools/probes/or1-sheet2.py`)
  Seen 23 Dec, stills only: sky all round the head in the arrival and in the last picture drawn back, both sizes; small and grey the head reads about as in B. Not met as the
  last picture opens and in "the two of them": there the crown lies on the roof. Drawn back on the phone the band over the roof is thin. Leaves: lean 19.4k triangles, shade tree and low plants 13.0k.
- [x] Step two, the builder (24 Dec, 00:30): `src/city/gate-isle.ts`, wire script `tools/probes/or1-wire.py` (`--check` passes on the checkout). It runs in the joined build: no copy and no look ticket of mine
- [ ] Never seen in the game. After the joined run: judge the shots below, then the light on the low plants, the shade of the rim tree under the name, the cost

### The supervisor's eight points (23 Dec, 23:52)

1. The bough stays. 2. See "Sky over the roof" below. 3. The rim tree's left bough is gone (`rim` in the plan): none of its leaves or wood is in the left of any of the five shots.
4. Every leaf is PT1's kit; the trees go in from my plan. 5. The salmon disc was my Blender stand-in for the court's great tree; see below. 6. `GATE_ISLE_BROAD`, a broad blunt leaf in the kit's masses.
7. The ladder is always there. 8. Below.

### Sky over the roof, counted on the builder's own triangles (`or1-see.mjs`, sheet `quality/or1/isle-from-the-builder.jpg`)

Stand-in light, no shadow, no wind; GT2's new Gate and lenses. Share of the roof's columns with more than 2 px of sky over them, and the middle column's band as a share of the picture's height, 844x390 / 16:9:
he arrives 88 / 89 %, 7.9 / 8.0 %; drawn back 90 / 91 %, 10.3 / 10.4 %; the last picture opens 38 / 39 %, 0.3 / 0.2 %; the same with lens and look .4 m higher 70 / 72 %, 3.1 / 3.0 %; the two of them 46 / 48 %, 0.3 / 0.2 %.
So no hole in the crown and no rim on the roof for now: the arrival has its sky, and the raised lens opens the last picture.

**GT2, please:** (a) last picture's opening: lens (.85, 1.85, 51.7), look (0, 2.9, 46). (b) The court's great tree really stands at (-7, -4.1), 50 m behind the Gate. By projection it falls in the arch's plane at x .05 (opening) and x -.13
(the two of them): dead centre, under the face. It is the town's tree and cannot move; the lens can. With the opening lens at x .1 it falls at -.63, with "two" at x .1 at -.70. (Arrival -.89, drawn back -.87: already off the axis.) Not tried in the game;
what else of the town stands before the tree is not in my pictures.

### Shots for JB1's next joined walk (24 Dec, replaces the older list)

Landscape, muted, 844x390 and 1920x1080, `zip=v5&quality=high`; A2, B1, B4 once more at `quality=low`. In: `python tools/probes/or1-wire.py <copy>/src` (both parts, after WL1's). Needs GT2's lenses, PT1's kit.
A. From the wall ride's set-down and on the way:
1. Standing at (2.5, .13, -53.2), turned to look back along the way to the isle: ground, path, walls and the far tree stand there; no bare rock.
2. The lens over the 42 m line (it is measured from the isle's centre (0, 48): on the middle line about z 6), walking towards the isle and back out (back out it changes at 44 m): three stills 200 ms apart each way. No bare isle, no jump the eye catches when the far tree gives way to the full one.
B. From the Gate (`title=0&run=gate`), by the Gate's own clock:
1. `behind`, 2.5 s in: sky over the roof; no yellow discs, no flag poles, no teal lanterns hanging at the sides of the landing.
2. `two`, 1 s in. 3. The last picture .3 s in, and drawn back with the name standing: is the name easy to read.
4. Ten stills 1 s apart from 1 (a gust): do leaves and bough move together. (Expected NOT to until PT1's line is in: OR1-R1.)
5. Walk into both walls, the old tree's foot, the ladder, the rim tree, the spring (stopped); then through (-3.4, 50.6), (5.6, 48.6), (1, 51.9), (2.3, 53.4) and both sides of the landing (not stopped).
C. From the far shore and high on the wall during the ride, looking to z 48: the crimson reads as one tree, nothing flickers, no bare rock.
D. The old game (`play=old`), one still at the Gate: its own isle, lamps, flags and lanterns still there.
From the page: `__vlGateIsle.stats`.

## Round three, 24 Dec (model: claude-opus-5-6): the review `qa/reviews/review-OR1-1.md`

- R2, R5 mended: a light far copy of the old tree; ground, path and walls stand at every distance; only small things and full trees wait for 42 m.
- R3 mended: the ladder stops him. R4 mended: the stale ladder text. R6 mended: `gateIsleIsNew()` keeps the old game's isle.
- GT2-D4 mended in the wire: `court` step 2 doesn't run the old builder in the first level, and that builder alone makes the yellow discs (`oa-gate-air`) and flag poles (`oa-gate-banner`). A new `solids` step leaves out the two landing lantern posts,
  whose light `kit/lumen.ts` draws even when the post is hidden (found by reading; not seen gone).
- R1 is confirmed by reckoning (`tools/probes/or1-flex.mjs`): leaves and wood part by up to 64 cm in a full gust. It is PT1's kit, `buildPaintedTree`, the `for (const P of S.pads ...)` line. Offered, not tried in the kit:
```ts
for (const P of S.pads ?? []) { const c = V(P.at); let far = Infinity, bi = 0, at = 1; S.boughs.forEach((B, i) => { const q = curve(B.path.map(V)); for (let j = 0; j <= 40; j++) { const d = q.getPointAt(j / 40).distanceTo(c); if (d < far) { far = d; bi = i; at = j / 40; } } }); pads.push({ c, R: P.r[0], along: new T.Vector3(1, 0, 0), bough: bi, flex: .05 + .95 * at * at, tip: c, set: P }); }
```
- The wire touches `src/city/court-place.ts` and `src/island.ts` (GT2's file) only; neither `court-paint.ts` nor `way-dress.ts`. The import now stands before `PLAY_PROBLEMS`; the way-dress import stays.
- Checked: wire `--check` against src (court 2 of 2, island 5 of 5); applied to a text copy and the diff read; whole-project tsc exit 0 on the checkout (the wired lines are NOT compiled); node redraw `_scratch_review/or1/see/r2.jpg`, triangles 66,908 High, far copy 6,972.
- Not seen in the game: everything of this round.

## The place

One path of open books (each step has a gutter down the middle and its two pages lift at the sides) from the landing to the Gate and past it.
Two folded walls on the old hedges' own footprint, low by the arch, lifting to a point over the drop. The near ground goes into dusk colour from z 47 to 49.5,
where the game's name stands. Low dark plants he can walk through. A tree at the west rim (the old lilac's foot, -8.3, 49.4), just out of the last
picture, meant to lay its shade over the path in it: the shade was worked out for LT1's sun, 15 degrees high. Everything crimson is one leaf: a spray of seven pointed folded leaves.

The crimson: one old tree on the Gate's left; its long bough passes over the head with sky under it and comes down on the right to a point against the water. Not taken: `wave` (a bank, no tree), `grove` (three trees on the right); both are still in the data.

## How to rebuild

- `bash tools/probes/or1-blend.sh <log> E:/Projects/VibeLearn/_scratch_review/or1/<folder> [quick] [only=lean] [shots=last,behind] [face=gate-face-r5.glb]`
- `python tools/probes/or1-sheet.py ../../_scratch_review/or1/<folder> quality/or1/crimson-three-ways.jpg`

## For step two

- Sprays are places, outward directions, sizes and a light value: the game draws them as one instanced mesh per tree, so PT1's leaf can replace mine
  by swapping the geometry. Export them from the script (not written yet), so the game has the same tree as the still.
- Boughs, walls, path and floor as one GLB in `public/props/gate-isle/`, painted by TN1's `paint` (baked), or vertex colours if the bake is dear.
- Alive, not built: a gust crossing the crown bough by bough, single leaves let go, two swifts with a nest in the old tree.

## Lines for the owners

**Both are now in `tools/probes/or1-wire.py`** (parts `court` and `solids`, `--check`); the text below says why.

**`src/city/court-place.ts`** (one hand, after WL1's round; fifth of six): the name `buildGateIsle` leaves the import from `./way-dress`, and this line comes in:
`import { buildGateIsle } from './gate-isle';   // (task OR1)`. The call and its tick stay as they are. Not before step two is seen.

**GT2 (or whoever owns `src/island.ts`)**: nothing solid without something seen. The old game's solids go on the new level, and the isle brings its own (`GATE_ISLE_SOLIDS`). Written
against the file of 23 December, found by text; not compiled, not tried. They land together with my import in `court-place.ts`, not before. The old game (`play=old`, `beat=`) keeps its solids.

1. After the line `import { gateView } from './gate-view';` add:
```ts
import { GATE_ISLE_SOLIDS } from './worlds/first-words-gate-isle';   // (task OR1)
```
2. In `buildIsland`, after the line `const g = opts.guide;` add:
```ts
  // (task OR1) in the first level the isle is another place: what stood here for the old game stops nobody, what is seen now does
  const isleP = new URLSearchParams(location.search), newIsle = isleP.get('level') === 'city' && isleP.get('play') !== 'old' && isleP.get('run') !== '0' && !isleP.get('beat');   // the same test as story.ts `runMode`
  const oldSolid: Opts['solid'] = (x, z, r) => { if (!newIsle) opts.solid(x, z, r); };
  if (newIsle) { for (const [x, z, r] of GATE_ISLE_SOLIDS.circles) opts.solid(x, z, r); for (const [x0, x1, z0, z1] of GATE_ISLE_SOLIDS.boxes) opts.addBox(x0, x1, z0, z1); }
```
3. In these seven calls `opts.solid(` becomes `oldSolid(`, each marked `(task OR1)`: the lantern posts (`opts.solid(l.position.x`), the boards (`opts.solid(n.at.x`), the pedestal and the
   relay (`opts.solid(CLASP.x`, `opts.solid(RELAY.x`), the rim's fillers (`opts.solid(ISLE.x + x`), the dressing's trees and spring (`opts.solid(s.x`), the grey trees (`opts.solid(t.position.x`).
4. The hedges: `opts.addBox(ISLE.x + side * 1.7` becomes `if (!newIsle) opts.addBox(ISLE.x + side * 1.7`, the rest of the line as it is.

Not touched: `sealBox` (in `arrive()`), which shuts the arch itself in the old game. Only the old story calls `arrive()` (`src/story.ts` 1462 and 2070), so by the code the arch is open in the first level.
The ladder and its basket always stand (the supervisor, 23 Dec); its place (`GATE_ISLE_PLACES`, `ladder`) is for your old man of the orchard. The other places: cloth, foot, edge.

Also for GT2: drawn back (lens at (.3, 1.75, 55.6), 40 degrees), the last picture sees the ground only from z 50.8 on, and the name covers about z 47 to 51, not 51 to 56 as
your notes ask. By projection, not seen in the game. I darkened z 47 and nearer.

**LT1**: your plan is what the stills use, a sun toward (-16, 4.35, 2.82): from the lens's left, 10 degrees behind it, 15 degrees high; the fill violet; the ground from z 47 toward the landing
in shade, the face the brightest thing. The sky low behind the Gate gold, going to blue above.

## For Desmic when he plays

Nothing. The isle says nothing about the story that the story page does not hold.
