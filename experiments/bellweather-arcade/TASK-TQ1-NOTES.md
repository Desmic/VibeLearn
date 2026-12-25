# TQ1: every tier the same picture, and a lighter load

Model: claude-opus-5-6 (Opus 5.6). First part only (23 December 2026, evening).

No shared file of the checkout is changed. All of it is in the build copy `_scratch_review/tq1/game-a`, put there by `tools/probes/tq1-wire.py`
(run on the checkout's `src` with the parts wanted, it lands the same lines).

## Done
- **The table**: `node --experimental-strip-types --no-warnings --import ./tools/probes/ts-hook.mjs tools/probes/tq1-tiers.mjs [src] [all]`. Printed copy: `_scratch_review/tq1/tiers.txt`.
- **City's light after a loss** (`tq1-wire.py`, part `loss`): both maps keep their last sun and sky, and draw themselves again when the browser gives the graphics back.
- **Chooser of a person's copy** (part `copies`): `tools/probes/tq1-src/kit/copy-by-size.ts`, `tools/probes/tq1-src/people/people-copies.ts`. `copies=0` in the address: off.
- **Low's glow, edges, lens** (part `tiers`): `post: true` in Low's row of `quality.ts`; `post=0`: as before.
- Tools: `tools/probes/tq1-build.sh`, `tq1-look.mjs` (tiers, court, loss, logic), `tq1-sheet.py`.

## Small faults written down, not mended
- **TQ1-D1** `src/kit/ground-ripple.ts` 60-71: the paving's picture under the lifted plates is drawn once; a graphics loss between that and the ring leaves the plates black for that beat. From the code, not seen.
- **TQ1-D2** `src/kit/gather-pieces.ts` 71, 125-131: a word's captured picture is not taken again after a loss while its pieces are still in the air. From the code, not seen.

- **TQ1-D3** (24 Dec, build b-3baf310d708e, Low, built-in chip, 844x390; `quality/tq1/loss-logic-844.jpg`) **after a graphics loss the court has no sun shadow at all**: the gate's inner wall goes from
  30 to 80 (grey, 0 to 255), the leaf shade, the gate's and Zip's shadow are gone, and stay gone 2.5 s later and after the pause card. The map in question is the sun's own (three's), not TQ1's two maps, which were
  both drawn again. UI1's `quality/ui1/round3-lost-with-card-logic-844.jpg` (a build without TQ1) shows Zip without his shadow after a loss too, so it looks older than TQ1; not proven, the moments differ.
  **Cause (24 Dec, 02:30, from the code)**: the source of that build (commit 2214740) never asked for the sun's map again after a loss, and it is drawn only when asked. The checkout since B8 does: UI1's
  `renderer.shadowMap.needsUpdate=true` in the return of the graphics (`main.ts` 173). (The note here that this had been ruled out was wrong: it was read in today's source, not in the build's.) So it may be mended already.
  Proof: `VL_CHIP=intel node tools/probes/tq1-sun.mjs`, by the picture's greys, on a build of today's source; if the shade does not come back it tries `sun.shadow.map=null` in the same run (part `sun`, by name only).
- **TQ1-D5** (the coordinator's, `quality/tq1/tiers-1-1920.jpg`) Low's great tree is another tree and its gate wall is tan. ONE cause: `src/city/court-place.ts` 358, `if (!low) treeFx = leafCards(...)`: on Low the painted crown is
  never built, and the old model's far copy (`place-tree-far.glb`, line 308) stands with its big flat orange leaves. The wall: Low does draw the sun's shadow (1024), but the crown that shades the wall is not there to cast it (at dusk, sun
  elsewhere, the wall is alike on all tiers). PT1's first edit in `pt1-wire.py` replaces that line and grows its tree on EVERY tier, casting on every tier, from the same colours: that is the mend. Nothing in `quality.ts`.
  **CLOSED 24 Dec, 03:29**, build b-058bb9577495 (commit 24140b5), Low, built-in chip, 844x390; `quality/tq1/loss-sun-844.jpg` (before, after with main.ts alone, in play, 2.5 s later, card open, card closed).
  Wall / paving in grey: before 27.3 / 173.4; main.ts alone 26.6 / 173.2; in play 24.8 / 166.8; 2.5 s later 25.3 / 167.1; after the card 24.6 / 161.1. (The fault: wall 80.) No line added; part `sun` is not wanted.
  The run itself ends `1 FAILED`: the paving after the card is 12.3 darker than before, the limit is 12. Not the fault, which makes it brighter: the shade stands on the still, and the sun had turned between the first loss and the second
  (-50, 27, 27 to -47, 27, 14 in the log). The probe should take a new `before` for each loss. Its record of shadow draws stayed empty after every return, so nothing rests on it.
  **For `loss`**: with TQ1's two maps NOT drawn again this view looked the same. What `loss` mends has not been seen in any picture; it needs the view of the lower town and the brass, High, on the RTX, before it may land.
- **TQ1-D4** (same build, RTX) on Medium and on Low with its glow, bright paving throws a milky haze over what stands on it: Zip's legs in the first view at 844, a white streak before his feet in `tree` at both sizes. High has none.
  The tiers' glow starts at a quarter size with four rings. To be compared once LT1's light is in.

## Order changed by the coordinator (23 Dec, from docs/reviews/AAA-BAR-20261223.md, line 18)
The look comes first: LT1 decides the light of every scene on High. Until its first scenes are in, only what does not depend on the light is matched
(edges, glow, colours). So light shafts and contact shadow on Medium are NOT compared or tuned in this round. First out: a Medium sheet of the court at both
sizes (the board found no still marked Medium). Lines LT1, FG1 or GP1 need in `src/painted.ts` go through TQ1. Turns at `src/main.ts`: FT1, JG1, HN1, FG1, TQ1, SV1.

## For who comes after in shared files
- **MI1 (MI1-D10, a person's file asked for again)**: with TQ1's `copies` part every copy of a person is asked for in ONE place, the `loaderFor().loadAsync(`/characters/${who}${copy}.glb`)` line of
  `loadFile(who, copy)` in `src/people/real-people.ts`. MI1's retry goes round that call. MI1 lands first; `tq1-wire.py` then looks for the old text of `loadFile`, does not find it and stops: its
  second step (`the files by copy`) is to be written again round MI1's lines: `copy` added to the address and to the map's key, nothing else.
- `src/main.ts`: TQ1's turn is after FT1, JG1, HN1, FG1 (two lines: an import and `peopleSeenBy(...)`).

- `src/warden-figure.ts` is AF1's; not touched here. `src/kit/compile.ts`: MW1 first; TQ1 has no change there (the table only reads its numbers).

### For FG1
- TQ1 changes nothing in `src/painted.ts` in this part. `vec3 vlBase = directionalLights[ i ].color;` stays as it is; any change to it will be announced here before it is made.

### For LT1 (`src/worlds/first-words-look.ts`: grade, glow, Zip's fill light)
- One set of values for every tier: nothing in the grade, the glow's strength, radius and threshold, or the fill light may ask for the tier. The tiers differ in how it is drawn, not in the numbers.
- Medium and Low have no contact shadow, no shafts, no painted strokes and no mirrors. A scene must read by its key, fill, rim and haze alone; if a figure stands out only through one of those four, it is lost on a phone.
- The glow is drawn at a quarter size on Medium (half on High): a very thin bright line glows less evenly there. Prefer a broader light to a thin one where the glow carries the meaning.
- Low draws no glow, no smooth edges and no soft background until TQ1's `post: true` lands (it is in TQ1's copy only).

## Timing
One quiet window, named by the coordinator, back to back: JB1, FG1, then TQ1. No timing run before that.

## The build copy comes from the last commit
`tq1-build.sh` takes `git archive HEAD` (reads only): twice on 23 Dec the checkout held another worker's half-saved file and the build broke. `TQ1_FROM=tree`: the checkout as it lies.

## Landing (JB1's joined build, after FT1, JG1, HN1, FG1)
- `python tools/probes/tq1-wire.py <copy>/src --check` writes nothing, says for every step whether its place is found, ends 1 if one is not. 24 Dec 00:01, on the checkout after the split:
  all 26 steps found, the parts `tiers` and `crown` included. Without `--check` it writes.
- **Named with no part it now does `loss copies` only.** `tiers` (Low's glow) is not decided; `crown` is not to be applied yet: both by name, on the supervisor's word.
- `src/main.ts`: the import, and `peopleSeenBy(camera,...)` after the camera is made. If MI1's retry is in before it, the step "the files by copy" is written again round it (above).
- **`crown`, for the day PT1's great tree lands**: takes the one use of `COURT_LIGHT` out of `src/painted.ts` (both painted circles: x -5.4 z 5.8 and x -3.7 z -7.6), nothing else. `vlBase`,
  `#include <shadowmap_vertex>` and `vDirectionalShadowCoord` are not touched by any part.
- For PT1 and GP1: `src/city/ground-paint.ts` (194-206) paints a leaf shade of its own on the new ground (`uGpFalls`). `crown` does not touch that one; under a 21 m crown it may be the second shadow too.

## Shots for the joined run (the two court tickets were given back)
Address: `film=0&zip=v5&quality=high`, 844x390 and 1920x1080. Steps and stills are in `tools/probes/tq1-look.mjs`, `court`:
1. people's copies: each person at 420 to 24 px tall (900 to 34 at full size), front and behind, full / low / far; three walkers, full beside chosen; first view and wide view, everybody full beside by size.
2. `lose`: he at (1.7, -7.5): the picture before, the first after, 2.5 s later; as it was, mended in play, mended with the pause card open.

- Also for that run, 844x390 and 1920x1080: a person's face close at quality=low and quality=medium (the `face` moment of `tiers` framed four people and left Zip out of focus: it shows the lens works, not a face).
- The loss on the RTX, High, three ways: `loss-was`, in play, pause card open; look at the gate's wall and the paving, not at the counts.

## The painted.ts lines asked of TQ1 (24 Dec, 01:39)
- **LT1's six** (`lt1-wire.py`): taken. Read; they fit with TQ1's on today's checkout. `styleTex.clone = () => styleTex` is the mend GP1 asks for in "For the owner of painted.ts": taken, that one line answers both.
  With it every mood's rim, haze and bounce reaches what is already drawn, so pictures may change where they had stuck: not seen.
- **One of them did nothing on the court's ground**: `ground-paint.ts` writes `vlLit = gpLit * ...` after LT1's cloud shade and wipes it. `tq1-wire.py <src> cloud`, after `lt1-wire.py`, puts the cloud last.
- **PT1**: `crown`, in the same landing as the great tree, with GP1's `falls: []` (PT1's notes, line 78). Not before.
- Order on a copy: `tq1-wire.py loss copies tiers` (or fewer), `lt1-wire.py`, `tq1-wire.py cloud`, and with the tree `tq1-wire.py crown`.
- JB1-D1: TQ1's wire reads nothing of the play while it is built; `peopleSeenBy` is given the renderer's height as a function.

## What may land, and what waits (24 Dec)
**May land now: files nothing in the game calls**
- `tools/probes/tq1-wire.py`, `tq1-build.sh`, `tq1-tiers.mjs`, `tq1-look.mjs`, `tq1-sun.mjs`, `tq1-sheet.py`
- `tools/probes/tq1-src/kit/copy-by-size.ts`, `tools/probes/tq1-src/people/people-copies.ts` (the wire tool copies them into a build's `src`)
- `TASK-TQ1-NOTES.md`, the sheets in `quality/tq1/`

**Waits to be seen in build 2: lines in shared files, put in by the wire tool**
- `tiers`: `src/quality.ts`. Seen on stills in the old build; its cost is not measured.
- `cloud`: `src/painted.ts`, after `lt1-wire.py`. Type checked, not seen.
- `crown`: `src/painted.ts`, only together with PT1's tree and GP1's `falls: []`. Type checked, not seen.

**Waits for its own pictures**
- `loss`: `src/city/city-shadow.ts`, `src/city/gen-probe.ts`. TQ1-D3 is closed; not needed for the court. One loss on the RTX, High, looking at the lower town and the brass, with and without it: if no difference shows, it is dropped.
- `copies`: the two new files into `src/`, `src/people/real-people.ts`, `src/main.ts`. The people's sheets; before MI1's retry or rewritten round it.
- `sun`: `src/main.ts`, one line. Not wanted (TQ1-D3 closed without it).

## Where it stands (24 Dec, 01:39)
The three runs are through, sheets in `quality/tq1/` (tiers-1..3, close-*, loss-logic). **Low's `post: true`: yes.** With it Low has Medium's edges, glow and soft background; what still makes Low another picture is the tree
without its crown (it also leaves the gate in sun that lies in shade on High), no garlands on the bell posts, no lanterns, no boats. `loss` waits for TQ1-D3; `copies` waits for its sheets.
What Low's `post` costs is not measured: Low, `post=0` beside `post=1`, in the quiet window, and on a phone.
